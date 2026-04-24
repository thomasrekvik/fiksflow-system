import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const oreToKr = (ore: number) =>
  (ore / 100).toLocaleString("nb-NO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Norwegian regulation 2026:
// - Max 38 NOK per reminder fee (1/10 of inkassosats)
// - Max 2 fees total (e.g. 2 reminders, or 1 reminder + 1 inkassovarsel)
// - Cannot charge fee earlier than 14 days after original due date
// - Final inkassovarsel must give 14 days payment deadline
// - No VAT on reminder fees
const REMINDER_FEE_ORE = 3800; // 38 NOK
const MAX_REMINDERS = 2;
const MIN_DAYS_AFTER_DUE_FOR_FEE = 14;
const FINAL_NOTICE_DEADLINE_DAYS = 14;
const STANDARD_REMINDER_DEADLINE_DAYS = 14;

function daysBetween(a: Date, b: Date): number {
  const ms = b.getTime() - a.getTime();
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

function addDays(d: Date, n: number): string {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x.toISOString().slice(0, 10);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const authHeader = req.headers.get("Authorization");
    if (!authHeader)
      return new Response(JSON.stringify({ error: "Mangler auth" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    const userClient = createClient(url, anonKey, { global: { headers: { Authorization: authHeader } } });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user)
      return new Response(JSON.stringify({ error: "Ugyldig sesjon" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    const admin = createClient(url, serviceKey);
    const { data: isSuper } = await admin.rpc("is_superadmin", { _user_id: user.id });
    if (!isSuper)
      return new Response(JSON.stringify({ error: "Krever superadmin" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    const { invoice_id, charge_fee, is_final_notice } = await req.json();
    if (!invoice_id)
      return new Response(JSON.stringify({ error: "Mangler invoice_id" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    const { data: invoice } = await admin.from("invoices").select("*").eq("id", invoice_id).maybeSingle();
    if (!invoice)
      return new Response(JSON.stringify({ error: "Faktura ikke funnet" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    if (invoice.status === "paid")
      return new Response(JSON.stringify({ error: "Faktura er allerede betalt" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    if (invoice.status === "draft")
      return new Response(JSON.stringify({ error: "Faktura må sendes før purring" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    const today = new Date();
    const dueDate = new Date(invoice.due_date);
    const daysOverdue = daysBetween(dueDate, today);
    if (daysOverdue < 1)
      return new Response(JSON.stringify({ error: "Fakturaen er ikke forfalt ennå" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    const currentReminderCount: number = invoice.reminder_count ?? 0;
    if (currentReminderCount >= MAX_REMINDERS)
      return new Response(JSON.stringify({ error: `Maks ${MAX_REMINDERS} purringer er allerede sendt` }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    // Determine if fee is allowed
    let appliedFee = 0;
    let feeRejectedReason: string | null = null;
    if (charge_fee) {
      if (daysOverdue < MIN_DAYS_AFTER_DUE_FOR_FEE) {
        feeRejectedReason = `Purregebyr kan først legges på etter ${MIN_DAYS_AFTER_DUE_FOR_FEE} dager etter forfall.`;
        return new Response(JSON.stringify({ error: feeRejectedReason }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      appliedFee = REMINDER_FEE_ORE;
    }

    const newReminderCount = currentReminderCount + 1;
    const newFeeTotal = (invoice.reminder_fee_ore ?? 0) + appliedFee;
    const newSubtotal = (invoice.subtotal_ore ?? 0) + appliedFee;
    // No VAT on reminder fee per Norwegian rules
    const newTotal = newSubtotal + (invoice.vat_ore ?? 0);

    const isFinal = !!is_final_notice;
    const deadlineDays = isFinal ? FINAL_NOTICE_DEADLINE_DAYS : STANDARD_REMINDER_DEADLINE_DAYS;
    const newDueDate = addDays(today, deadlineDays);

    // Look up tenant + settings
    const { data: tenant } = await admin.from("tenants")
      .select("name, contact_name").eq("id", invoice.tenant_id).maybeSingle();
    const { data: settings } = await admin.from("company_settings")
      .select("billing_email, email").eq("tenant_id", invoice.tenant_id).maybeSingle();
    const recipient = settings?.billing_email || settings?.email;
    if (!recipient)
      return new Response(JSON.stringify({ error: "Ingen fakturaadresse på bedriften" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    // Update invoice with fee, totals, status, reminder count
    const { error: updErr } = await admin.from("invoices").update({
      reminder_count: newReminderCount,
      last_reminder_at: today.toISOString(),
      reminder_fee_ore: newFeeTotal,
      subtotal_ore: newSubtotal,
      total_ore: newTotal,
      status: "overdue",
    }).eq("id", invoice_id);
    if (updErr) throw updErr;

    // Add invoice line for the fee (so it shows on PDF if regenerated)
    if (appliedFee > 0) {
      const { count } = await admin.from("invoice_items")
        .select("id", { count: "exact", head: true }).eq("invoice_id", invoice_id);
      await admin.from("invoice_items").insert({
        invoice_id,
        description: isFinal ? "Inkassovarsel – purregebyr" : `Purregebyr (purring ${newReminderCount})`,
        quantity: 1,
        unit_price_ore: appliedFee,
        total_ore: appliedFee,
        sort_order: (count ?? 0) + 1,
      });
    }

    // Send email
    const { data: emailRes, error: emailError } = await admin.functions.invoke("send-transactional-email", {
      body: {
        templateName: "invoice-reminder",
        recipientEmail: recipient,
        idempotencyKey: `reminder-${invoice_id}-${newReminderCount}`,
        fromAddress: "faktura@fiksflow.no",
        templateData: {
          contactName: tenant?.contact_name || undefined,
          companyName: tenant?.name || undefined,
          invoiceNumber: invoice.invoice_number,
          originalDueDate: invoice.due_date,
          newDueDate,
          totalKr: oreToKr(newTotal),
          feeKr: oreToKr(appliedFee),
          reminderNumber: newReminderCount,
          isFinalNotice: isFinal,
          pdfUrl: invoice.pdf_url || undefined,
          bankAccount: "1234.56.78901",
        },
      },
    });
    if (emailError) {
      console.error("Reminder email failed", emailError);
      return new Response(JSON.stringify({ error: `Kunne ikke sende purring: ${emailError.message}` }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({
      success: true,
      recipient,
      reminder_count: newReminderCount,
      fee_charged_ore: appliedFee,
      new_total_ore: newTotal,
      new_due_date: newDueDate,
      email: emailRes,
    }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Ukjent feil";
    console.error("send-reminder error:", message);
    return new Response(JSON.stringify({ error: message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});