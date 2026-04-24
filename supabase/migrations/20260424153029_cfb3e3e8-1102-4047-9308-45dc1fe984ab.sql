
ALTER TABLE public.repairs
  ADD COLUMN warranty_type text,
  ADD COLUMN warranty_days integer,
  ADD COLUMN imei text,
  ADD COLUMN device_passcode text,
  ADD COLUMN imei_unreadable boolean NOT NULL DEFAULT false,
  ADD COLUMN device_marks text;
CREATE INDEX idx_repairs_imei ON public.repairs (imei);

ALTER TABLE public.repairs DROP CONSTRAINT IF EXISTS repairs_status_check;
ALTER TABLE public.repairs ADD CONSTRAINT repairs_status_check CHECK (status >= 1 AND status <= 20);
ALTER TABLE public.product_categories ADD COLUMN icon text;

CREATE TABLE public.tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE,
  plan TEXT NOT NULL DEFAULT 'solo',
  status TEXT NOT NULL DEFAULT 'active',
  contact_email TEXT,
  contact_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON public.tenants FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.company_settings ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.locations ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.store_hours ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.repairs ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.repair_parts ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.repair_images ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.repair_status_history ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.bookings ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.booking_images ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.inventory ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.inventory_prices ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.inventory_stock ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.inventory_transactions ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.inventory_counts ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.inventory_count_items ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.product_categories ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.product_variants ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.product_locations ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.suppliers ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.pos_sections ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.pos_section_tabs ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.pos_buttons ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.lost_customers ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.lost_customer_reasons ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.user_roles ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.user_profiles ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.activity_log ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.chat_messages ADD COLUMN tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;

CREATE OR REPLACE FUNCTION public.get_user_tenant_id(_user_id UUID)
RETURNS UUID LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT tenant_id FROM public.user_roles WHERE user_id = _user_id LIMIT 1;
$$;

CREATE POLICY "Admins can insert tenants" ON public.tenants FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update tenants" ON public.tenants FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete tenants" ON public.tenants FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Users can view their own tenant" ON public.tenants FOR SELECT TO authenticated USING (id = public.get_user_tenant_id(auth.uid()));
CREATE POLICY "Allow tenant creation during signup" ON public.tenants FOR INSERT TO public WITH CHECK (true);

CREATE INDEX idx_repairs_tenant ON public.repairs(tenant_id);
CREATE INDEX idx_bookings_tenant ON public.bookings(tenant_id);
CREATE INDEX idx_inventory_tenant ON public.inventory(tenant_id);
CREATE INDEX idx_locations_tenant ON public.locations(tenant_id);
CREATE INDEX idx_user_roles_tenant ON public.user_roles(tenant_id);
CREATE INDEX idx_user_profiles_tenant ON public.user_profiles(tenant_id);
CREATE INDEX idx_pos_sections_tenant ON public.pos_sections(tenant_id);
CREATE INDEX idx_pos_buttons_tenant ON public.pos_buttons(tenant_id);
CREATE INDEX idx_company_settings_tenant ON public.company_settings(tenant_id);

CREATE OR REPLACE FUNCTION public.current_tenant_id()
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT tenant_id FROM public.user_roles WHERE user_id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.set_tenant_id()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.tenant_id IS NULL THEN
    NEW.tenant_id := public.current_tenant_id();
  END IF;
  RETURN NEW;
END;
$$;

DO $$
DECLARE t text;
  tables text[] := ARRAY['company_settings','locations','repairs','repair_images','repair_parts','repair_status_history',
    'bookings','booking_images','inventory','inventory_prices','inventory_stock','inventory_transactions',
    'inventory_counts','inventory_count_items','product_categories','product_locations','product_variants',
    'suppliers','pos_sections','pos_section_tabs','pos_buttons','store_hours','lost_customers',
    'lost_customer_reasons','chat_messages','activity_log','user_profiles','user_roles'];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS set_tenant_id_trigger ON public.%I', t);
    EXECUTE format('CREATE TRIGGER set_tenant_id_trigger BEFORE INSERT ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_tenant_id()', t);
  END LOOP;
END $$;

DROP POLICY IF EXISTS "Admins can delete company settings" ON public.company_settings;
DROP POLICY IF EXISTS "Admins can insert company settings" ON public.company_settings;
DROP POLICY IF EXISTS "Admins can update company settings" ON public.company_settings;
DROP POLICY IF EXISTS "Allow initial setup insert" ON public.company_settings;
DROP POLICY IF EXISTS "Anyone can view company settings" ON public.company_settings;
CREATE POLICY "Tenant admins manage company settings" ON public.company_settings FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Public can view company settings" ON public.company_settings FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Admins can manage locations" ON public.locations;
DROP POLICY IF EXISTS "Allow initial location setup" ON public.locations;
DROP POLICY IF EXISTS "Anyone can view locations" ON public.locations;
CREATE POLICY "Tenant admins manage locations" ON public.locations FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Public can view locations" ON public.locations FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Admins can delete repairs" ON public.repairs;
DROP POLICY IF EXISTS "Admins can update repairs" ON public.repairs;
DROP POLICY IF EXISTS "Anyone can create a repair" ON public.repairs;
DROP POLICY IF EXISTS "Anyone can read repairs" ON public.repairs;
CREATE POLICY "Tenant admins manage repairs" ON public.repairs FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Public can create repair" ON public.repairs FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Public can view repairs" ON public.repairs FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Admins can manage repair images" ON public.repair_images;
DROP POLICY IF EXISTS "Anyone can view repair images" ON public.repair_images;
CREATE POLICY "Tenant admins manage repair images" ON public.repair_images FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Public can view repair images" ON public.repair_images FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Admins can delete repair parts" ON public.repair_parts;
DROP POLICY IF EXISTS "Admins can insert repair parts" ON public.repair_parts;
DROP POLICY IF EXISTS "Admins can update repair parts" ON public.repair_parts;
DROP POLICY IF EXISTS "Anyone can view repair parts" ON public.repair_parts;
CREATE POLICY "Tenant admins manage repair parts" ON public.repair_parts FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Public can view repair parts" ON public.repair_parts FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Admins can manage status history" ON public.repair_status_history;
DROP POLICY IF EXISTS "Anyone can view status history" ON public.repair_status_history;
CREATE POLICY "Tenant admins manage status history" ON public.repair_status_history FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Public can view status history" ON public.repair_status_history FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Admins can delete bookings" ON public.bookings;
DROP POLICY IF EXISTS "Admins can update bookings" ON public.bookings;
DROP POLICY IF EXISTS "Anyone can create a booking" ON public.bookings;
DROP POLICY IF EXISTS "Anyone can view bookings" ON public.bookings;
CREATE POLICY "Tenant admins manage bookings" ON public.bookings FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Public can create booking" ON public.bookings FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Public can view bookings" ON public.bookings FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Admins can delete booking images" ON public.booking_images;
DROP POLICY IF EXISTS "Anyone can insert booking images" ON public.booking_images;
DROP POLICY IF EXISTS "Anyone can view booking images" ON public.booking_images;
CREATE POLICY "Tenant admins manage booking images" ON public.booking_images FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Public can insert booking images" ON public.booking_images FOR INSERT TO public WITH CHECK (EXISTS (SELECT 1 FROM bookings WHERE bookings.id = booking_images.booking_id));
CREATE POLICY "Public can view booking images" ON public.booking_images FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Admins can delete inventory" ON public.inventory;
DROP POLICY IF EXISTS "Admins can insert inventory" ON public.inventory;
DROP POLICY IF EXISTS "Admins can update inventory" ON public.inventory;
DROP POLICY IF EXISTS "Anyone can view inventory" ON public.inventory;
CREATE POLICY "Tenant admins manage inventory" ON public.inventory FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Public can view inventory" ON public.inventory FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Admins can manage prices" ON public.inventory_prices;
DROP POLICY IF EXISTS "Anyone can view prices" ON public.inventory_prices;
CREATE POLICY "Tenant admins manage prices" ON public.inventory_prices FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Public can view prices" ON public.inventory_prices FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Admins can manage inventory stock" ON public.inventory_stock;
DROP POLICY IF EXISTS "Anyone can view inventory stock" ON public.inventory_stock;
CREATE POLICY "Tenant admins manage inventory stock" ON public.inventory_stock FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Public can view inventory stock" ON public.inventory_stock FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Admins can manage inventory transactions" ON public.inventory_transactions;
DROP POLICY IF EXISTS "Anyone can view inventory transactions" ON public.inventory_transactions;
CREATE POLICY "Tenant admins manage inventory transactions" ON public.inventory_transactions FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Public can view inventory transactions" ON public.inventory_transactions FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Admins can manage inventory counts" ON public.inventory_counts;
CREATE POLICY "Tenant admins manage inventory counts" ON public.inventory_counts FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));

DROP POLICY IF EXISTS "Admins can manage inventory count items" ON public.inventory_count_items;
CREATE POLICY "Tenant admins manage inventory count items" ON public.inventory_count_items FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));

DROP POLICY IF EXISTS "Admins can manage categories" ON public.product_categories;
DROP POLICY IF EXISTS "Anyone can view categories" ON public.product_categories;
CREATE POLICY "Tenant admins manage categories" ON public.product_categories FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Public can view categories" ON public.product_categories FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Admins can manage product locations" ON public.product_locations;
DROP POLICY IF EXISTS "Anyone can view product locations" ON public.product_locations;
CREATE POLICY "Tenant admins manage product locations" ON public.product_locations FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Public can view product locations" ON public.product_locations FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Admins can manage variants" ON public.product_variants;
DROP POLICY IF EXISTS "Anyone can view variants" ON public.product_variants;
CREATE POLICY "Tenant admins manage variants" ON public.product_variants FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Public can view variants" ON public.product_variants FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Admins can manage suppliers" ON public.suppliers;
DROP POLICY IF EXISTS "Anyone can view suppliers" ON public.suppliers;
CREATE POLICY "Tenant admins manage suppliers" ON public.suppliers FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Authenticated tenant can view suppliers" ON public.suppliers FOR SELECT TO authenticated USING (tenant_id = current_tenant_id());

DROP POLICY IF EXISTS "Admins can manage pos sections" ON public.pos_sections;
DROP POLICY IF EXISTS "Anyone can view pos sections" ON public.pos_sections;
CREATE POLICY "Tenant admins manage pos sections" ON public.pos_sections FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Public can view pos sections" ON public.pos_sections FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Admins can manage pos section tabs" ON public.pos_section_tabs;
DROP POLICY IF EXISTS "Anyone can view pos section tabs" ON public.pos_section_tabs;
CREATE POLICY "Tenant admins manage pos section tabs" ON public.pos_section_tabs FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Public can view pos section tabs" ON public.pos_section_tabs FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Admins can manage pos buttons" ON public.pos_buttons;
DROP POLICY IF EXISTS "Anyone can view pos buttons" ON public.pos_buttons;
CREATE POLICY "Tenant admins manage pos buttons" ON public.pos_buttons FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Public can view pos buttons" ON public.pos_buttons FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Admins can delete store hours" ON public.store_hours;
DROP POLICY IF EXISTS "Admins can insert store hours" ON public.store_hours;
DROP POLICY IF EXISTS "Admins can update store hours" ON public.store_hours;
DROP POLICY IF EXISTS "Anyone can view store hours" ON public.store_hours;
CREATE POLICY "Tenant admins manage store hours" ON public.store_hours FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Public can view store hours" ON public.store_hours FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Admins can delete lost customers" ON public.lost_customers;
DROP POLICY IF EXISTS "Admins can insert lost customers" ON public.lost_customers;
DROP POLICY IF EXISTS "Admins can view lost customers" ON public.lost_customers;
CREATE POLICY "Tenant admins manage lost customers" ON public.lost_customers FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));

DROP POLICY IF EXISTS "Admins can manage reasons" ON public.lost_customer_reasons;
DROP POLICY IF EXISTS "Anyone authenticated can view reasons" ON public.lost_customer_reasons;
CREATE POLICY "Tenant admins manage reasons" ON public.lost_customer_reasons FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Tenant users view reasons" ON public.lost_customer_reasons FOR SELECT TO authenticated USING (tenant_id = current_tenant_id());

DROP POLICY IF EXISTS "Admins can delete own chat messages" ON public.chat_messages;
DROP POLICY IF EXISTS "Admins can send chat messages" ON public.chat_messages;
DROP POLICY IF EXISTS "Admins can view chat messages" ON public.chat_messages;
CREATE POLICY "Tenant admins view chat" ON public.chat_messages FOR SELECT TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Tenant admins send chat" ON public.chat_messages FOR INSERT TO authenticated WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin') AND auth.uid() = user_id);
CREATE POLICY "Tenant admins delete own chat" ON public.chat_messages FOR DELETE TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin') AND auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can insert activity log" ON public.activity_log;
DROP POLICY IF EXISTS "Admins can view activity log" ON public.activity_log;
CREATE POLICY "Tenant admins view activity log" ON public.activity_log FOR SELECT TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Tenant admins insert activity log" ON public.activity_log FOR INSERT TO authenticated WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));

DROP POLICY IF EXISTS "Admins can manage profiles" ON public.user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.user_profiles;
DROP POLICY IF EXISTS "Users can view all profiles" ON public.user_profiles;
CREATE POLICY "Tenant admins manage profiles" ON public.user_profiles FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin')) WITH CHECK (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Users update own profile" ON public.user_profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Tenant users view profiles" ON public.user_profiles FOR SELECT TO authenticated USING (tenant_id = current_tenant_id());

DROP POLICY IF EXISTS "Admins can manage roles" ON public.user_roles;
DROP POLICY IF EXISTS "Users can read own roles" ON public.user_roles;
CREATE POLICY "Tenant admins manage roles" ON public.user_roles FOR ALL TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(),'admin'));
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

ALTER TABLE public.company_settings
  ADD COLUMN booking_buffer_minutes integer NOT NULL DEFAULT 30,
  ADD COLUMN onboarding_completed boolean NOT NULL DEFAULT false;

CREATE TABLE public.email_send_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id TEXT,
  template_name TEXT NOT NULL,
  recipient_email TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'sent', 'suppressed', 'failed', 'bounced', 'complained', 'dlq')),
  error_message TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.email_send_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role can read send log" ON public.email_send_log FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert send log" ON public.email_send_log FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role can update send log" ON public.email_send_log FOR UPDATE USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');
CREATE INDEX idx_email_send_log_created ON public.email_send_log(created_at DESC);
CREATE INDEX idx_email_send_log_recipient ON public.email_send_log(recipient_email);
CREATE INDEX idx_email_send_log_message ON public.email_send_log(message_id);
CREATE UNIQUE INDEX idx_email_send_log_message_sent_unique ON public.email_send_log(message_id) WHERE status = 'sent';

CREATE TABLE public.email_send_state (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  retry_after_until TIMESTAMPTZ,
  batch_size INTEGER NOT NULL DEFAULT 10,
  send_delay_ms INTEGER NOT NULL DEFAULT 200,
  auth_email_ttl_minutes INTEGER NOT NULL DEFAULT 15,
  transactional_email_ttl_minutes INTEGER NOT NULL DEFAULT 60,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO public.email_send_state (id) VALUES (1) ON CONFLICT DO NOTHING;
ALTER TABLE public.email_send_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role can manage send state" ON public.email_send_state FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

CREATE TABLE public.suppressed_emails (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  reason TEXT NOT NULL CHECK (reason IN ('unsubscribe', 'bounce', 'complaint')),
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(email)
);
ALTER TABLE public.suppressed_emails ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role can read suppressed emails" ON public.suppressed_emails FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert suppressed emails" ON public.suppressed_emails FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE INDEX idx_suppressed_emails_email ON public.suppressed_emails(email);

CREATE TABLE public.email_unsubscribe_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  used_at TIMESTAMPTZ
);
ALTER TABLE public.email_unsubscribe_tokens ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role can read tokens" ON public.email_unsubscribe_tokens FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Service role can insert tokens" ON public.email_unsubscribe_tokens FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role can mark tokens as used" ON public.email_unsubscribe_tokens FOR UPDATE USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');
CREATE INDEX idx_unsubscribe_tokens_token ON public.email_unsubscribe_tokens(token);

ALTER TABLE public.user_profiles ADD COLUMN language text DEFAULT 'nb';
ALTER TABLE public.bookings ADD COLUMN language text DEFAULT 'nb';
ALTER TABLE public.repairs ADD COLUMN language text DEFAULT 'nb';
ALTER TABLE public.bookings ADD COLUMN customer_email text;
ALTER TABLE public.repairs ADD COLUMN customer_email text;

ALTER TABLE public.company_settings ADD COLUMN sms_price_ore INTEGER NOT NULL DEFAULT 150;

CREATE TABLE public.sms_send_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE,
  recipient_phone TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  twilio_message_sid TEXT,
  error_message TEXT,
  price_ore INTEGER NOT NULL DEFAULT 150,
  repair_id UUID REFERENCES public.repairs(id) ON DELETE SET NULL,
  triggered_by_status INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_sms_send_log_tenant_created ON public.sms_send_log(tenant_id, created_at DESC);
CREATE INDEX idx_sms_send_log_repair ON public.sms_send_log(repair_id);
ALTER TABLE public.sms_send_log ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER set_tenant_id_sms_send_log BEFORE INSERT ON public.sms_send_log FOR EACH ROW EXECUTE FUNCTION public.set_tenant_id();
CREATE POLICY "Tenant admins view sms log" ON public.sms_send_log FOR SELECT TO authenticated USING (tenant_id = current_tenant_id() AND has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Service role manages sms log" ON public.sms_send_log FOR ALL TO public USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');
