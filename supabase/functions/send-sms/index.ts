// Edge function: send-sms
// Sender SMS via Twilio gateway og logger til sms_send_log for fakturering.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const GATEWAY_URL = "https://connector-gateway.lovable.dev/twilio";

interface SendSmsBody {
  to: string;              // E.164 format, f.eks. +4712345678
  message: string;
  repairId?: string;
  triggeredByStatus?: number;
}

function normalizePhone(input: string, defaultCountryCode = "+47"): string | null {
  if (!input) return null;
  const trimmed = input.trim().replace(/[\s\-()]/g, "");
  if (trimmed.startsWith("+")) return trimmed;
  // norsk default: 8 sifre → +47XXXXXXXX
  if (/^\d{8}$/.test(trimmed)) return `${defaultCountryCode}${trimmed}`;
  if (/^\d{6,15}$/.test(trimmed)) return `+${trimmed}`;
  return null;
}

// Twilio alphanumeric Sender ID: A–Z, 0–9, space. Maks 11 tegn.
function sanitizeSenderId(input?: string | null): string | null {
  if (!input) return null;
  // Fjern ugyldige tegn (æ→a, ø→o, å→a)
  const normalized = input
    .replace(/[æÆ]/g, "a")
    .replace(/[øØ]/g, "o")
    .replace(/[åÅ]/g, "a")
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .trim()
    .slice(0, 11)
    .trim();
  if (!normalized) return null;
  // Må inneholde minst én bokstav (ikke bare tall — da tolkes det som nummer)
  if (!/[a-zA-Z]/.test(normalized)) return null;
  return normalized;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  const TWILIO_API_KEY = Deno.env.get("TWILIO_API_KEY");
  const TWILIO_FROM_NUMBER = Deno.env.get("TWILIO_FROM_NUMBER");
  const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!LOVABLE_API_KEY || !TWILIO_API_KEY || !TWILIO_FROM_NUMBER) {
    return new Response(
      JSON.stringify({ error: "SMS-tjenesten er ikke konfigurert (mangler Twilio-credentials)." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  let body: SendSmsBody;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Ugyldig JSON" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const to = normalizePhone(body.to);
  const message = body.message?.trim();
  if (!to || !message) {
    return new Response(JSON.stringify({ error: "Mangler 'to' eller 'message'" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  if (message.length > 1600) {
    return new Response(JSON.stringify({ error: "Melding for lang (maks 1600 tegn)" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const admin = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);

  // Hent tenant + pris fra repair (hvis tilknyttet) eller bruk default
  let tenantId: string | null = null;
  let priceOre = 150;
  let senderId: string | null = null;
  if (body.repairId) {
    const { data: repair } = await admin
      .from("repairs")
      .select("tenant_id")
      .eq("id", body.repairId)
      .maybeSingle();
    tenantId = repair?.tenant_id ?? null;
  }
  if (tenantId) {
    const { data: settings } = await admin
      .from("company_settings")
      .select("sms_price_ore, notify_by_sms, sms_sender_name, name")
      .eq("tenant_id", tenantId)
      .maybeSingle();
    if (settings?.sms_price_ore) priceOre = settings.sms_price_ore;
    if (settings && settings.notify_by_sms === false) {
      return new Response(
        JSON.stringify({ skipped: true, reason: "SMS-varsling er deaktivert for denne bedriften" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
    // Foretrekk eksplisitt sms_sender_name, fall tilbake til bedriftsnavn
    senderId = sanitizeSenderId(settings?.sms_sender_name) ?? sanitizeSenderId(settings?.name);
  }

  try {
    const twilioRes = await fetch(`${GATEWAY_URL}/Messages.json`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "X-Connection-Api-Key": TWILIO_API_KEY,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ To: to, From: senderId ?? TWILIO_FROM_NUMBER, Body: message }),
    });
    const twilioData = await twilioRes.json();

    if (!twilioRes.ok) {
      await admin.from("sms_send_log").insert({
        tenant_id: tenantId,
        recipient_phone: to,
        message,
        status: "failed",
        error_message: typeof twilioData === "object" ? JSON.stringify(twilioData) : String(twilioData),
        price_ore: 0,
        repair_id: body.repairId ?? null,
        triggered_by_status: body.triggeredByStatus ?? null,
      });
      return new Response(JSON.stringify({ error: "Twilio-feil", details: twilioData }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    await admin.from("sms_send_log").insert({
      tenant_id: tenantId,
      recipient_phone: to,
      message,
      status: "sent",
      twilio_message_sid: twilioData.sid ?? null,
      price_ore: priceOre,
      repair_id: body.repairId ?? null,
      triggered_by_status: body.triggeredByStatus ?? null,
    });

    return new Response(JSON.stringify({ success: true, sid: twilioData.sid, priceOre }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Ukjent feil";
    await admin.from("sms_send_log").insert({
      tenant_id: tenantId,
      recipient_phone: to,
      message,
      status: "failed",
      error_message: errorMessage,
      price_ore: 0,
      repair_id: body.repairId ?? null,
      triggered_by_status: body.triggeredByStatus ?? null,
    });
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});