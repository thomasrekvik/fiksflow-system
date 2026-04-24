import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function generateTempPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let pw = "";
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  for (let i = 0; i < 12; i++) pw += chars[bytes[i] % chars.length];
  return pw + "!9";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { email, company_name, full_name, plan } = body ?? {};

    if (!email || !company_name || !full_name || !plan) {
      return new Response(
        JSON.stringify({ error: "Mangler påkrevde felt" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!["solo", "business", "enterprise"].includes(plan)) {
      return new Response(
        JSON.stringify({ error: "Ugyldig pakke" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const tempPassword = generateTempPassword();

    // Create tenant first
    const slug = company_name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) + "-" + Math.random().toString(36).slice(2, 6);

    const { data: tenant, error: tenantErr } = await admin
      .from("tenants")
      .insert({
        name: company_name,
        slug,
        plan,
        status: "active",
        contact_email: email,
        contact_name: full_name,
      })
      .select()
      .single();

    if (tenantErr || !tenant) {
      return new Response(
        JSON.stringify({ error: tenantErr?.message ?? "Kunne ikke opprette bedrift" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create user (auto-confirm so they can sign in immediately)
    const { data: created, error: createErr } = await admin.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: { full_name, company_name, plan, tenant_id: tenant.id },
    });

    if (createErr || !created.user) {
      // Roll back tenant
      await admin.from("tenants").delete().eq("id", tenant.id);
      return new Response(
        JSON.stringify({ error: createErr?.message ?? "Kunne ikke opprette bruker" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = created.user.id;

    // Assign admin role tied to tenant
    await admin.from("user_roles").insert({ user_id: userId, role: "admin", tenant_id: tenant.id });

    // Create profile tied to tenant
    await admin.from("user_profiles").insert({
      user_id: userId,
      email,
      display_name: full_name,
      force_password_change: true,
      tenant_id: tenant.id,
    });

    // Create initial company_settings for this tenant so the new admin
    // sees their own brand (name/logo) instead of falling back to another
    // tenant's settings on the login screen and dashboard.
    await admin.from("company_settings").insert({
      tenant_id: tenant.id,
      name: company_name,
      email,
      setup_completed: true,
    });

    return new Response(
      JSON.stringify({
        success: true,
        email,
        temp_password: tempPassword,
        tenant_id: tenant.id,
        login_url: "/admin/login",
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Ukjent feil" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});