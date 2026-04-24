import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Generates draft invoices for previous month based on sms_send_log
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(url, serviceKey);

    const body = await req.json().catch(() => ({}));
    // Period defaults to previous month
    const now = new Date();
    const periodStart = body.period_start
      ? new Date(body.period_start)
      : new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const periodEnd = body.period_end
      ? new Date(body.period_end)
      : new Date(now.getFullYear(), now.getMonth(), 0);
    const startISO = periodStart.toISOString().slice(0, 10);
    const endISO = periodEnd.toISOString().slice(0, 10);

    // Fetch all active tenants
    const { data: tenants, error: tErr } = await admin
      .from("tenants")
      .select("id, name, status, subscription_price_ore, discount_type, discount_value, discount_label")
      .eq("status", "active");
    if (tErr) throw tErr;

    const created: any[] = [];
    const skipped: any[] = [];

    for (const tenant of tenants ?? []) {
      // Skip if invoice already exists for this period+tenant
      const { data: existing } = await admin
        .from("invoices")
        .select("id")
        .eq("tenant_id", tenant.id)
        .eq("period_start", startISO)
        .eq("period_end", endISO)
        .limit(1);
      if (existing && existing.length > 0) {
        skipped.push({ tenant_id: tenant.id, reason: "exists" });
        continue;
      }

      // Settings
      const { data: settings } = await admin
        .from("company_settings")
        .select("billing_mode, default_vat_rate, currency, sms_price_ore, tenant_id")
        .eq("tenant_id", tenant.id)
        .maybeSingle();

      const billingMode = settings?.billing_mode ?? "consolidated";
      const vatRate = Number(settings?.default_vat_rate ?? 25);
      const currency = settings?.currency ?? "NOK";

      // Sms log for tenant within period (sent successfully)
      const { data: smsRows } = await admin
        .from("sms_send_log")
        .select("price_ore, repair_id, status")
        .eq("tenant_id", tenant.id)
        .eq("status", "sent")
        .gte("created_at", periodStart.toISOString())
        .lt("created_at", new Date(periodEnd.getTime() + 86400000).toISOString());

      const totalSms = smsRows?.length ?? 0;
      // Note: We always create an invoice (subscription line is always billed),
      // even if there are no SMS for the period.

      // Locations for split mode
      const { data: locations } = await admin
        .from("locations")
        .select("id, name")
        .eq("tenant_id", tenant.id)
        .eq("is_active", true);

      const issueDate = new Date().toISOString().slice(0, 10);
      const dueDate = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);

      const createInvoice = async (locName: string | null, items: Array<{ desc: string; qty: number; unit: number; loc?: string | null }>) => {
        const subtotal = items.reduce((s, i) => s + i.qty * i.unit, 0);
        const vat = Math.round(subtotal * vatRate / 100);
        const { data: inv, error: invErr } = await admin
          .from("invoices")
          .insert({
            tenant_id: tenant.id,
            billing_mode: billingMode,
            location_name: locName,
            currency,
            vat_rate: vatRate,
            subtotal_ore: subtotal,
            vat_ore: vat,
            total_ore: subtotal + vat,
            period_start: startISO,
            period_end: endISO,
            issue_date: issueDate,
            due_date: dueDate,
            status: "draft",
          })
          .select("id")
          .single();
        if (invErr) throw invErr;

        const itemsToInsert = items.map((it, idx) => ({
          invoice_id: inv.id,
          description: it.desc,
          quantity: it.qty,
          unit_price_ore: it.unit,
          total_ore: it.qty * it.unit,
          location_name: it.loc ?? null,
          sort_order: idx,
        }));
        await admin.from("invoice_items").insert(itemsToInsert);
        created.push({ tenant_id: tenant.id, invoice_id: inv.id, total_ore: subtotal + vat });
      };

      // Per-tenant monthly subscription price (in øre).
      const subscriptionOre = Number((tenant as any).subscription_price_ore ?? 0);
      const discountType = (tenant as any).discount_type ?? "none";
      const discountValue = Number((tenant as any).discount_value ?? 0);
      const discountLabel = (tenant as any).discount_label as string | null;

      // Compute discount on subscription only (negative øre amount)
      const computeDiscountOre = (subOre: number): number => {
        if (subOre <= 0 || discountType === "none" || discountValue <= 0) return 0;
        if (discountType === "fixed") return -Math.min(Math.round(discountValue), subOre);
        if (discountType === "percent") return -Math.round((subOre * Math.min(discountValue, 100)) / 100);
        return 0;
      };
      const discountDesc = (pct?: boolean) => {
        if (discountLabel) return discountLabel;
        if (discountType === "percent") return `Rabatt (${discountValue}%)`;
        return "Rabatt";
      };
      const monthLabel = periodStart.toLocaleDateString("nb-NO", { month: "long", year: "numeric" });

      if (billingMode === "per_location" && locations && locations.length > 0) {
        // Distribute SMS evenly per location count (simplified)
        const perLoc = Math.floor(totalSms / locations.length);
        const remainder = totalSms - perLoc * locations.length;
        const subPerLoc = Math.round(subscriptionOre / locations.length);
        for (let i = 0; i < locations.length; i++) {
          const qty = perLoc + (i < remainder ? 1 : 0);
          const items: Array<{ desc: string; qty: number; unit: number; loc?: string | null }> = [];
          if (subPerLoc > 0) {
            items.push({ desc: `FiksFlow månedsabonnement – ${monthLabel}`, qty: 1, unit: subPerLoc, loc: locations[i].name });
            const disc = computeDiscountOre(subPerLoc);
            if (disc < 0) items.push({ desc: discountDesc(), qty: 1, unit: disc, loc: locations[i].name });
          }
          if (qty > 0) {
            items.push({
              desc: `SMS-varsler til kunder (${startISO} – ${endISO})`,
              qty,
              unit: settings?.sms_price_ore ?? 150,
              loc: locations[i].name,
            });
          }
          if (items.length > 0) await createInvoice(locations[i].name, items);
        }
      } else {
        const items: Array<{ desc: string; qty: number; unit: number; loc?: string | null }> = [];
        if (subscriptionOre > 0) {
          items.push({ desc: `FiksFlow månedsabonnement – ${monthLabel}`, qty: 1, unit: subscriptionOre });
          const disc = computeDiscountOre(subscriptionOre);
          if (disc < 0) items.push({ desc: discountDesc(), qty: 1, unit: disc });
        }
        if (totalSms > 0) {
          items.push({
            desc: `SMS-varsler til kunder (${startISO} – ${endISO})`,
            qty: totalSms,
            unit: settings?.sms_price_ore ?? 150,
          });
        }
        if (items.length === 0) {
          skipped.push({ tenant_id: tenant.id, reason: "no_subscription_or_sms" });
          continue;
        }
        await createInvoice(null, items);
      }
    }

    return new Response(JSON.stringify({ success: true, created, skipped, period: { startISO, endISO } }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Ukjent feil";
    console.error("generate-monthly-invoices error:", message);
    return new Response(JSON.stringify({ error: message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
