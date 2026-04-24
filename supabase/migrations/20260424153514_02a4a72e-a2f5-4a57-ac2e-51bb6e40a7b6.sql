-- Helper to detect platform owners
CREATE OR REPLACE FUNCTION public.is_superadmin(_user_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = 'superadmin'
  )
$$;

-- ============================================================
-- signups
-- ============================================================
CREATE TABLE IF NOT EXISTS public.signups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name text NOT NULL,
  contact_name text NOT NULL,
  email text NOT NULL,
  phone text,
  org_number text,
  num_locations integer NOT NULL DEFAULT 1,
  message text,
  status text NOT NULL DEFAULT 'new',
  internal_note text,
  source text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  contacted_at timestamptz,
  converted_at timestamptz,
  converted_tenant_id uuid REFERENCES public.tenants(id) ON DELETE SET NULL,
  CONSTRAINT signups_status_check CHECK (status IN ('new','contacted','converted','rejected'))
);

CREATE INDEX IF NOT EXISTS idx_signups_status ON public.signups(status);
CREATE INDEX IF NOT EXISTS idx_signups_created_at ON public.signups(created_at DESC);

ALTER TABLE public.signups ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "anyone can create signup" ON public.signups FOR INSERT WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "superadmin can view signups" ON public.signups FOR SELECT
    USING (public.is_superadmin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "superadmin can update signups" ON public.signups FOR UPDATE
    USING (public.is_superadmin(auth.uid())) WITH CHECK (public.is_superadmin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "superadmin can delete signups" ON public.signups FOR DELETE
    USING (public.is_superadmin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DROP TRIGGER IF EXISTS signups_updated_at ON public.signups;
CREATE TRIGGER signups_updated_at BEFORE UPDATE ON public.signups
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================
-- invoices
-- ============================================================
CREATE TABLE IF NOT EXISTS public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  invoice_number text UNIQUE,
  period_start date NOT NULL,
  period_end date NOT NULL,
  issue_date date NOT NULL DEFAULT CURRENT_DATE,
  due_date date NOT NULL DEFAULT (CURRENT_DATE + INTERVAL '14 days'),
  subtotal_ore bigint NOT NULL DEFAULT 0,
  vat_ore bigint NOT NULL DEFAULT 0,
  total_ore bigint NOT NULL DEFAULT 0,
  vat_rate numeric(5,2) NOT NULL DEFAULT 25.00,
  currency text NOT NULL DEFAULT 'NOK',
  status text NOT NULL DEFAULT 'draft',
  billing_mode text NOT NULL DEFAULT 'consolidated',
  location_name text,
  pdf_url text,
  ehf_url text,
  notes text,
  internal_note text,
  sent_at timestamptz,
  paid_at timestamptz,
  reminder_count integer NOT NULL DEFAULT 0,
  last_reminder_at timestamptz,
  reminder_fee_ore bigint NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT invoices_status_check CHECK (status IN ('draft','sent','paid','overdue','cancelled')),
  CONSTRAINT invoices_billing_mode_check CHECK (billing_mode IN ('consolidated','per_location'))
);

CREATE INDEX IF NOT EXISTS idx_invoices_tenant ON public.invoices(tenant_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON public.invoices(status);
CREATE INDEX IF NOT EXISTS idx_invoices_period ON public.invoices(period_start, period_end);

ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "superadmin can manage all invoices" ON public.invoices FOR ALL
    USING (public.is_superadmin(auth.uid())) WITH CHECK (public.is_superadmin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "tenant can view own invoices" ON public.invoices FOR SELECT
    USING (tenant_id = public.current_tenant_id());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DROP TRIGGER IF EXISTS invoices_updated_at ON public.invoices;
CREATE TRIGGER invoices_updated_at BEFORE UPDATE ON public.invoices
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================
-- invoice_items
-- ============================================================
CREATE TABLE IF NOT EXISTS public.invoice_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  description text NOT NULL,
  quantity numeric(12,2) NOT NULL DEFAULT 1,
  unit_price_ore bigint NOT NULL DEFAULT 0,
  total_ore bigint NOT NULL DEFAULT 0,
  location_name text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice ON public.invoice_items(invoice_id);

ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "superadmin can manage invoice items" ON public.invoice_items FOR ALL
    USING (public.is_superadmin(auth.uid())) WITH CHECK (public.is_superadmin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "tenant can view own invoice items" ON public.invoice_items FOR SELECT
    USING (EXISTS (SELECT 1 FROM public.invoices i WHERE i.id = invoice_items.invoice_id AND i.tenant_id = public.current_tenant_id()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Superadmin read-everywhere policies
DO $$ BEGIN CREATE POLICY "Superadmins can view email send log" ON public.email_send_log FOR SELECT TO authenticated USING (public.is_superadmin(auth.uid())); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "Superadmins view all tenants" ON public.tenants FOR SELECT TO authenticated USING (public.is_superadmin(auth.uid())); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "Superadmins view all user_profiles" ON public.user_profiles FOR SELECT TO authenticated USING (public.is_superadmin(auth.uid())); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "Superadmins view all repairs" ON public.repairs FOR SELECT TO authenticated USING (public.is_superadmin(auth.uid())); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "Superadmins view all bookings" ON public.bookings FOR SELECT TO authenticated USING (public.is_superadmin(auth.uid())); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "Superadmins view all sms_log" ON public.sms_send_log FOR SELECT TO authenticated USING (public.is_superadmin(auth.uid())); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "Superadmins view all user_roles" ON public.user_roles FOR SELECT TO authenticated USING (public.is_superadmin(auth.uid())); EXCEPTION WHEN duplicate_object THEN NULL; END $$;