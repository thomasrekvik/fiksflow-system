import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export type CompanySettings = {
  id: string;
  name: string;
  org_number: string | null;
  vat_number?: string | null;
  bank_account?: string | null;
  address: string | null;
  postal_code?: string | null;
  city?: string | null;
  country?: string | null;
  country_code?: string | null;
  phone: string | null;
  email: string | null;
  website?: string | null;
  currency?: string | null;
  invoice_footer?: string | null;
  logo_url: string | null;
  primary_color: string | null;
  accent_color?: string | null;
  tagline?: string | null;
  language?: string | null;
  timezone?: string | null;
  default_vat_rate?: number | null;
  date_format?: string | null;
  repair_number_prefix?: string | null;
  default_warranty_days?: number | null;
  repair_terms?: string | null;
  privacy_policy_url?: string | null;
  sms_sender_name?: string | null;
  notify_by_sms?: boolean;
  notify_by_email?: boolean;
  setup_completed: boolean;
  onboarding_completed?: boolean;
  booking_buffer_minutes?: number | null;
};

export type Location = {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  postal_code?: string | null;
  city?: string | null;
  country_code?: string | null;
  email?: string | null;
  sort_order: number;
  is_active: boolean;
};

type CompanyContextValue = {
  company: CompanySettings | null;
  locations: Location[];
  /** Convenience: just the active location names, in sort order. */
  locationNames: string[];
  loading: boolean;
  refresh: () => Promise<void>;
};

const CompanyContext = createContext<CompanyContextValue>({
  company: null, locations: [], locationNames: [], loading: true, refresh: async () => {},
});

export const CompanyProvider = ({ children }: { children: ReactNode }) => {
  const [company, setCompany] = useState<CompanySettings | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    // If a user is logged in, scope to their tenant. Otherwise (public pages
    // like /pricing, /checkout, /admin/login before sign-in) fall back to the
    // first row — which is fine because public pages don't show tenant data.
    const { data: { session } } = await supabase.auth.getSession();
    let tenantId: string | null = null;
    if (session?.user) {
      const { data: roleRow } = await supabase
        .from("user_roles")
        .select("tenant_id")
        .eq("user_id", session.user.id)
        .maybeSingle();
      tenantId = roleRow?.tenant_id ?? null;
    }

    let csQuery = supabase.from("company_settings").select("*");
    let locsQuery = supabase.from("locations").select("*").eq("is_active", true).order("sort_order");
    if (tenantId) {
      csQuery = csQuery.eq("tenant_id", tenantId);
      locsQuery = locsQuery.eq("tenant_id", tenantId);
    }

    const [{ data: cs }, { data: locs }] = await Promise.all([
      csQuery.maybeSingle(),
      locsQuery,
    ]);
    setCompany(cs as CompanySettings | null);
    setLocations((locs || []) as Location[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
    // Re-fetch when auth state changes so login/logout updates the company.
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      refresh();
    });
    return () => subscription.unsubscribe();
  }, [refresh]);

  return (
    <CompanyContext.Provider value={{ company, locations, locationNames: locations.map(l => l.name), loading, refresh }}>
      {children}
    </CompanyContext.Provider>
  );
};

export const useCompany = () => useContext(CompanyContext);
