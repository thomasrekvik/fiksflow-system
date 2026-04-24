import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { jsPDF } from "https://esm.sh/jspdf@2.5.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const oreToKr = (ore: number) => (ore / 100).toLocaleString("nb-NO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const MONTHS_NB = ["januar","februar","mars","april","mai","juni","juli","august","september","oktober","november","desember"];
function periodLabel(periodStart: string): string {
  const d = new Date(periodStart);
  if (isNaN(d.getTime())) return periodStart;
  return `${MONTHS_NB[d.getMonth()]} ${d.getFullYear()}`;
}

function buildInvoicePdf(args: {
  invoice: any; items: any[]; tenantName: string; settings: any;
}): Uint8Array {
  const { invoice, items, tenantName, settings } = args;
  const sender = {
    name: "FiksFlow AS", address: "Storgata 1", city: "0155 Oslo",
    orgNo: "933 444 555 MVA", email: "faktura@fiksflow.no", web: "www.fiksflow.no",
    bank: "1234.56.78901",
  };
  const doc = new jsPDF();
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  doc.setFillColor(14, 165, 233);
  doc.rect(0, 0, pageW, 38, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold").setFontSize(26).text("FiksFlow", 20, 22);
  doc.setFont("helvetica", "normal").setFontSize(9).text("Verkstedsystem for proffer", 20, 29);
  doc.setFont("helvetica", "bold").setFontSize(20).text("FAKTURA", pageW - 20, 22, { align: "right" });
  doc.setFont("helvetica", "normal").setFontSize(9);
  doc.text(`Nr: ${invoice.invoice_number ?? invoice.id.slice(0, 8).toUpperCase()}`, pageW - 20, 29, { align: "right" });

  doc.setTextColor(30, 30, 30);
  let y = 50;

  doc.setFillColor(245, 247, 250);
  doc.rect(pageW - 80, y, 60, 28, "F");
  doc.setFontSize(8).setTextColor(110, 110, 110).setFont("helvetica", "bold");
  doc.text("FAKTURADATO", pageW - 77, y + 6);
  doc.text("FORFALL", pageW - 77, y + 14);
  doc.text("PERIODE", pageW - 77, y + 22);
  doc.setFont("helvetica", "normal").setTextColor(30, 30, 30).setFontSize(9);
  doc.text(invoice.issue_date, pageW - 22, y + 6, { align: "right" });
  doc.text(invoice.due_date, pageW - 22, y + 14, { align: "right" });
  doc.text(`${invoice.period_start} – ${invoice.period_end}`, pageW - 22, y + 22, { align: "right" });

  doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(110, 110, 110).text("FRA", 20, y + 4);
  doc.setTextColor(30, 30, 30).setFontSize(11).text(sender.name, 20, y + 11);
  doc.setFont("helvetica", "normal").setFontSize(9);
  doc.text(sender.address, 20, y + 17);
  doc.text(sender.city, 20, y + 22);
  doc.text(`Org.nr: ${sender.orgNo}`, 20, y + 27);
  y += 40;

  doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(110, 110, 110).text("FAKTURERES TIL", 20, y);
  doc.setTextColor(30, 30, 30).setFontSize(11).text(tenantName ?? "—", 20, y + 7);
  doc.setFont("helvetica", "normal").setFontSize(9);
  let ty = y + 13;
  const billAddr = settings?.billing_address ?? settings?.address;
  if (billAddr) { doc.text(billAddr, 20, ty); ty += 5; }
  const cityLine = `${settings?.billing_postal_code ?? settings?.postal_code ?? ""} ${settings?.billing_city ?? settings?.city ?? ""}`.trim();
  if (cityLine) { doc.text(cityLine, 20, ty); ty += 5; }
  if (settings?.org_number) { doc.text(`Org.nr: ${settings.org_number}`, 20, ty); ty += 5; }
  if (settings?.billing_email) { doc.text(settings.billing_email, 20, ty); ty += 5; }
  if (invoice.location_name) {
    doc.setFont("helvetica", "bold").text(`Avdeling: ${invoice.location_name}`, 20, ty);
    doc.setFont("helvetica", "normal");
  }
  y = Math.max(ty, y + 28) + 8;

  doc.setFillColor(14, 165, 233);
  doc.rect(20, y, pageW - 40, 8, "F");
  doc.setTextColor(255, 255, 255).setFont("helvetica", "bold").setFontSize(9);
  doc.text("BESKRIVELSE", 23, y + 5.5);
  doc.text("ANTALL", 120, y + 5.5, { align: "right" });
  doc.text("PRIS", 152, y + 5.5, { align: "right" });
  doc.text("SUM", pageW - 23, y + 5.5, { align: "right" });
  y += 11;

  doc.setTextColor(30, 30, 30).setFont("helvetica", "normal").setFontSize(10);
  let row = 0;
  for (const it of items ?? []) {
    if (row % 2 === 0) {
      doc.setFillColor(250, 251, 253);
      doc.rect(20, y - 4, pageW - 40, 8, "F");
    }
    doc.text(it.description, 23, y + 1);
    doc.text(String(it.quantity), 120, y + 1, { align: "right" });
    doc.text(`${oreToKr(it.unit_price_ore)}`, 152, y + 1, { align: "right" });
    doc.text(`${oreToKr(it.total_ore)}`, pageW - 23, y + 1, { align: "right" });
    y += 8;
    row++;
  }

  y += 4;
  const totalsX = 120;
  doc.setDrawColor(220, 220, 220);
  doc.line(totalsX, y, pageW - 20, y);
  y += 6;
  doc.setFont("helvetica", "normal").setFontSize(10);
  doc.text("Subtotal", totalsX, y);
  doc.text(`${oreToKr(invoice.subtotal_ore)} kr`, pageW - 20, y, { align: "right" });
  y += 6;
  doc.text(`MVA (${invoice.vat_rate}%)`, totalsX, y);
  doc.text(`${oreToKr(invoice.vat_ore)} kr`, pageW - 20, y, { align: "right" });
  y += 4;
  doc.line(totalsX, y, pageW - 20, y);
  y += 7;
  doc.setFillColor(14, 165, 233);
  doc.rect(totalsX - 3, y - 5, pageW - 20 - (totalsX - 3), 9, "F");
  doc.setTextColor(255, 255, 255).setFont("helvetica", "bold").setFontSize(12);
  doc.text("TOTALT", totalsX, y + 1);
  doc.text(`${oreToKr(invoice.total_ore)} ${invoice.currency}`, pageW - 22, y + 1, { align: "right" });

  y += 18;
  doc.setTextColor(30, 30, 30);
  doc.setFillColor(245, 247, 250);
  doc.rect(20, y, pageW - 40, 22, "F");
  doc.setFont("helvetica", "bold").setFontSize(10).text("Betalingsinformasjon", 23, y + 6);
  doc.setFont("helvetica", "normal").setFontSize(9);
  doc.text(`Bankkonto: ${sender.bank}`, 23, y + 12);
  doc.text(`KID / Melding: ${invoice.invoice_number ?? invoice.id.slice(0, 8).toUpperCase()}`, 23, y + 17);
  doc.text(`Forfallsdato: ${invoice.due_date}`, pageW - 23, y + 12, { align: "right" });
  doc.text(`Beløp: ${oreToKr(invoice.total_ore)} ${invoice.currency}`, pageW - 23, y + 17, { align: "right" });

  y += 30;
  if (invoice.notes) {
    doc.setFont("helvetica", "italic").setFontSize(9).setTextColor(80, 80, 80);
    doc.text(`Notat: ${invoice.notes}`, 20, y);
  }

  doc.setDrawColor(220, 220, 220);
  doc.line(20, pageH - 18, pageW - 20, pageH - 18);
  doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(120, 120, 120);
  doc.text(`${sender.name} • ${sender.email} • ${sender.web}`, pageW / 2, pageH - 12, { align: "center" });
  doc.text("Takk for at du bruker FiksFlow!", pageW / 2, pageH - 7, { align: "center" });

  return new Uint8Array(doc.output("arraybuffer"));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return new Response(JSON.stringify({ error: "Mangler auth" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const userClient = createClient(url, anonKey, { global: { headers: { Authorization: authHeader } } });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) return new Response(JSON.stringify({ error: "Ugyldig sesjon" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const admin = createClient(url, serviceKey);
    const { data: isSuper } = await admin.rpc("is_superadmin", { _user_id: user.id });
    if (!isSuper) return new Response(JSON.stringify({ error: "Krever superadmin" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { invoice_id } = await req.json();
    const { data: invoice } = await admin.from("invoices").select("*").eq("id", invoice_id).maybeSingle();
    if (!invoice) return new Response(JSON.stringify({ error: "Faktura ikke funnet" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    // Generate invoice_number if missing
    let invoiceNumber = invoice.invoice_number;
    if (!invoiceNumber) {
      const { count } = await admin.from("invoices").select("id", { count: "exact", head: true }).not("invoice_number", "is", null);
      const next = (count ?? 0) + 1001;
      invoiceNumber = `${new Date().getFullYear()}-${String(next).padStart(4, "0")}`;
      await admin.from("invoices").update({ invoice_number: invoiceNumber }).eq("id", invoice_id);
    }

    // Look up tenant + settings for recipient + billing data
    const { data: tenant } = await admin.from("tenants").select("name, contact_name").eq("id", invoice.tenant_id).maybeSingle();
    const { data: settings } = await admin.from("company_settings").select("*").eq("tenant_id", invoice.tenant_id).maybeSingle();
    const recipient = settings?.billing_email || settings?.email;
    if (!recipient) return new Response(JSON.stringify({ error: "Ingen fakturaadresse på bedriften" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    // Build PDF and upload to private invoices bucket
    const { data: items } = await admin.from("invoice_items").select("*").eq("invoice_id", invoice_id).order("sort_order");
    const pdfBytes = buildInvoicePdf({ invoice: { ...invoice, invoice_number: invoiceNumber }, items: items ?? [], tenantName: tenant?.name ?? "—", settings });
    const filename = `faktura-${invoiceNumber}.pdf`;
    const storagePath = `${invoice.tenant_id}/${invoice_id}/${filename}`;
    const { error: uploadError } = await admin.storage.from("invoices").upload(storagePath, pdfBytes, {
      contentType: "application/pdf", upsert: true,
    });
    if (uploadError) {
      console.error("PDF upload failed", uploadError);
      return new Response(JSON.stringify({ error: `Kunne ikke laste opp PDF: ${uploadError.message}` }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    // Signed URL valid for 30 days
    const { data: signed, error: signError } = await admin.storage.from("invoices").createSignedUrl(storagePath, 60 * 60 * 24 * 30);
    if (signError || !signed?.signedUrl) {
      console.error("Signed URL failed", signError);
      return new Response(JSON.stringify({ error: "Kunne ikke generere nedlastingslenke" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Save pdf_url on invoice
    await admin.from("invoices").update({ pdf_url: signed.signedUrl }).eq("id", invoice_id);

    // Send transactional email from faktura@fiksflow.no
    const totalKr = oreToKr(invoice.total_ore);
    const { data: emailRes, error: emailError } = await admin.functions.invoke("send-transactional-email", {
      body: {
        templateName: "invoice-issued",
        recipientEmail: recipient,
        idempotencyKey: `invoice-${invoice_id}-${invoiceNumber}`,
        fromAddress: "faktura@fiksflow.no",
        templateData: {
          contactName: tenant?.contact_name || undefined,
          companyName: tenant?.name || undefined,
          invoiceNumber,
          issueDate: invoice.issue_date,
          dueDate: invoice.due_date,
          totalKr,
          periodLabel: periodLabel(invoice.period_start),
          pdfUrl: signed.signedUrl,
          bankAccount: "1234.56.78901",
        },
      },
    });
    if (emailError) {
      console.error("Email send failed", emailError);
      return new Response(JSON.stringify({ error: `Kunne ikke sende e-post: ${emailError.message}` }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Mark sent
    await admin.from("invoices").update({ status: "sent", sent_at: new Date().toISOString() }).eq("id", invoice_id);

    return new Response(JSON.stringify({ success: true, invoice_number: invoiceNumber, recipient, email: emailRes }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Ukjent feil";
    console.error("send-invoice error:", message);
    return new Response(JSON.stringify({ error: message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
