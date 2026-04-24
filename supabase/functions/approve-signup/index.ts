import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function generatePassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const symbols = "!@#$%&*";
  let pw = "";
  for (let i = 0; i < 10; i++) pw += chars[Math.floor(Math.random() * chars.length)];
  pw += symbols[Math.floor(Math.random() * symbols.length)];
  pw += Math.floor(Math.random() * 10);
  return pw;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Ikke autorisert" }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user: caller } } = await callerClient.auth.getUser();
    if (!caller) return json({ error: "Ikke autorisert" }, 401);

    const admin = createClient(supabaseUrl, serviceKey);

    // Verify caller is superadmin
    const { data: superRoles } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", caller.id)
      .eq("role", "superadmin");
    if (!superRoles || superRoles.length === 0) {
      return json({ error: "Kun superadmin kan godkjenne bestillinger" }, 403);
    }

    const { signup_id, plan, billing_mode } = await req.json();
    if (!signup_id) return json({ error: "signup_id mangler" }, 400);

    // Load signup
    const { data: signup, error: signupErr } = await admin
      .from("signups")
      .select("*")
      .eq("id", signup_id)
      .maybeSingle();
    if (signupErr || !signup) return json({ error: "Bestilling ikke funnet" }, 404);
    if (signup.status === "converted") return json({ error: "Allerede konvertert" }, 400);

    // 1. Create tenant
    const { data: tenant, error: tenantErr } = await admin
      .from("tenants")
      .insert({
        name: signup.company_name,
        plan: plan || "business",
        status: "active",
        contact_email: signup.email,
        contact_name: signup.contact_name,
      })
      .select()
      .single();
    if (tenantErr) return json({ error: `Tenant: ${tenantErr.message}` }, 500);

    // 2. Create company_settings
    await admin.from("company_settings").insert({
      name: signup.company_name,
      tenant_id: tenant.id,
      org_number: signup.org_number,
      phone: signup.phone,
      email: signup.email,
      billing_mode: billing_mode || "consolidated",
      billing_email: signup.email,
      setup_completed: false,
      onboarding_completed: false,
    });

    // 3. Avdelinger opprettes av admin etter første innlogging — ikke automatisk her.

    // 4. Create admin user
    const tempPassword = generatePassword();

    // Check if auth user already exists
    const { data: existing } = await admin.auth.admin.listUsers();
    const existingUser = existing?.users?.find(u => u.email?.toLowerCase() === signup.email.toLowerCase());

    let userId: string;
    if (existingUser) {
      userId = existingUser.id;
      // Reset password for existing user
      await admin.auth.admin.updateUserById(userId, { password: tempPassword });
    } else {
      const { data: newUser, error: createErr } = await admin.auth.admin.createUser({
        email: signup.email,
        password: tempPassword,
        email_confirm: true,
      });
      if (createErr) return json({ error: `Bruker: ${createErr.message}` }, 500);
      userId = newUser.user.id;
    }

    // 5. Profile + role (linked to tenant)
    await admin.from("user_profiles").upsert({
      user_id: userId,
      display_name: signup.contact_name,
      email: signup.email,
      phone: signup.phone,
      tenant_id: tenant.id,
      force_password_change: true,
    }, { onConflict: "user_id" });

    // Remove any prior roles for this user in this tenant, then add admin
    await admin.from("user_roles")
      .delete()
      .eq("user_id", userId)
      .eq("tenant_id", tenant.id);
    await admin.from("user_roles").insert({
      user_id: userId,
      role: "admin",
      tenant_id: tenant.id,
    });

    // 6. Update signup
    await admin.from("signups").update({
      status: "converted",
      converted_at: new Date().toISOString(),
      converted_tenant_id: tenant.id,
    }).eq("id", signup_id);

    // 7. Send welcome email
    const loginUrl = `${(req.headers.get("origin") || "https://fiksflow.no").replace(/\/$/, "")}/admin/login`;

    let emailOk = false;
    let emailError: string | null = null;
    try {
      const emailRes = await fetch(`${supabaseUrl}/functions/v1/send-transactional-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: authHeader,
          apikey: anonKey,
        },
        body: JSON.stringify({
          templateName: "welcome-tenant",
          recipientEmail: signup.email,
          idempotencyKey: `welcome-tenant-${tenant.id}`,
          templateData: {
            contactName: signup.contact_name,
            companyName: signup.company_name,
            loginEmail: signup.email,
            tempPassword,
            loginUrl,
          },
        }),
      });
      const emailBody = await emailRes.text();
      emailOk = emailRes.ok;
      if (!emailOk) {
        emailError = `HTTP ${emailRes.status}: ${emailBody}`;
        console.error("Welcome email failed:", emailError);
      } else {
        console.log("Welcome email queued:", emailBody);
      }
    } catch (err) {
      emailError = err instanceof Error ? err.message : String(err);
      console.error("Welcome email exception:", emailError);
    }

    return json({
      success: true,
      tenant_id: tenant.id,
      user_id: userId,
      email_sent: emailOk,
      email_error: emailError,
      // Returned so superadmin can copy/paste manually if email fails
      temp_password: tempPassword,
    }, 200);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Ukjent feil";
    console.error("approve-signup error:", msg);
    return json({ error: msg }, 500);
  }
});

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
