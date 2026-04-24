// Small helpers around supabase.auth + user_roles.
// These centralize the most-duplicated auth lookups in the app
// (getSession + user_roles role check + tenant_id lookup).
//
// They intentionally stay thin — no caching, no extra state — so they
// can be dropped in as direct replacements for inline duplicates.

import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type AppRole = Database["public"]["Enums"]["app_role"];

/** Return the current authenticated user, or null. */
export const getCurrentUser = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.user ?? null;
};

/** Return the tenant_id for the current user, or null if not signed in / no role row. */
export const getCurrentUserTenantId = async (): Promise<string | null> => {
  const user = await getCurrentUser();
  if (!user) return null;
  const { data } = await supabase
    .from("user_roles")
    .select("tenant_id")
    .eq("user_id", user.id)
    .maybeSingle();
  return data?.tenant_id ?? null;
};

/** Check whether a specific user has a given role. */
export const userHasRole = async (userId: string, role: AppRole): Promise<boolean> => {
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", role);
  return !!data && data.length > 0;
};

/** Convenience: check role for the currently signed-in user. */
export const currentUserHasRole = async (role: AppRole): Promise<boolean> => {
  const user = await getCurrentUser();
  if (!user) return false;
  return userHasRole(user.id, role);
};