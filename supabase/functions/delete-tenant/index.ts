import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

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
      return json({ error: "Kun superadmin kan slette bedrifter" }, 403);
    }

    const { tenant_id } = await req.json();
    if (!tenant_id) return json({ error: "tenant_id mangler" }, 400);

    // Find all users belonging to this tenant (via user_roles)
    const { data: roleRows } = await admin
      .from("user_roles")
      .select("user_id")
      .eq("tenant_id", tenant_id);
    const userIds = Array.from(new Set((roleRows || []).map(r => r.user_id)));

    // Delete tenant-scoped data. Order matters for FK chains.
    // Children of repairs/bookings/invoices first.
    const tenantTables = [
      "repair_status_history",
      "repair_parts",
      "repair_images",
      "booking_images",
      "invoice_items",
      "inventory_count_items",
      "inventory_counts",
      "inventory_transactions",
      "inventory_stock",
      "inventory_prices",
      "product_locations",
      "product_variants",
      "pos_buttons",
      "pos_section_tabs",
      "pos_sections",
      "lost_customers",
      "lost_customer_reasons",
      "chat_messages",
      "store_hours",
      "sms_send_log",
      "activity_log",
      "bookings",
      "repairs",
      "inventory",
      "product_categories",
      "suppliers",
      "locations",
      "company_settings",
      "invoices",
      "user_profiles",
      "user_roles",
    ];

    // invoice_items doesn't have tenant_id directly — delete via invoices
    // Handle separately:
    const { data: invoiceIds } = await admin
      .from("invoices")
      .select("id")
      .eq("tenant_id", tenant_id);
    if (invoiceIds && invoiceIds.length > 0) {
      await admin.from("invoice_items").delete().in("invoice_id", invoiceIds.map(i => i.id));
    }

    for (const table of tenantTables) {
      if (table === "invoice_items") continue;
      const { error } = await admin.from(table).delete().eq("tenant_id", tenant_id);
      if (error && !/column .* does not exist/i.test(error.message)) {
        console.warn(`Delete from ${table} failed:`, error.message);
      }
    }

    // Unlink signups that pointed at this tenant
    await admin.from("signups")
      .update({ converted_tenant_id: null, status: "rejected" })
      .eq("converted_tenant_id", tenant_id);

    // Delete the tenant itself
    const { error: tenantErr } = await admin.from("tenants").delete().eq("id", tenant_id);
    if (tenantErr) return json({ error: `Bedrift: ${tenantErr.message}` }, 500);

    // Delete auth users that no longer have any role (avoid wiping superadmins or shared users)
    let deletedUsers = 0;
    for (const uid of userIds) {
      const { data: remaining } = await admin
        .from("user_roles")
        .select("id")
        .eq("user_id", uid)
        .limit(1);
      if (!remaining || remaining.length === 0) {
        const { error: delErr } = await admin.auth.admin.deleteUser(uid);
        if (!delErr) deletedUsers++;
        else console.warn(`Failed to delete auth user ${uid}:`, delErr.message);
      }
    }

    return json({ success: true, deleted_users: deletedUsers }, 200);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Ukjent feil";
    console.error("delete-tenant error:", msg);
    return json({ error: msg }, 500);
  }
});

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}