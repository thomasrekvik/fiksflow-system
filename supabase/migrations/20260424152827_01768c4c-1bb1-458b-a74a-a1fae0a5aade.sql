
CREATE TABLE public.chat_messages (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  sender_name text NOT NULL,
  sender_location text,
  message text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view chat messages" ON public.chat_messages FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can send chat messages" ON public.chat_messages FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin') AND auth.uid() = user_id);
CREATE POLICY "Admins can delete own chat messages" ON public.chat_messages FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin') AND auth.uid() = user_id);
CREATE INDEX idx_chat_messages_created_at ON public.chat_messages (created_at DESC);
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;

CREATE TABLE public.company_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  org_number text, address text, phone text, email text,
  logo_url text, primary_color text DEFAULT '#0ea5e9',
  setup_completed boolean NOT NULL DEFAULT false,
  country_code text DEFAULT '+47', postal_code text, city text,
  country text DEFAULT 'Norge', website text, vat_number text,
  bank_account text, currency text DEFAULT 'NOK', invoice_footer text,
  language text DEFAULT 'nb', timezone text DEFAULT 'Europe/Oslo',
  default_vat_rate numeric DEFAULT 25.00, date_format text DEFAULT 'DD.MM.YYYY',
  repair_number_prefix text, default_warranty_days integer DEFAULT 90,
  repair_terms text, privacy_policy_url text, sms_sender_name text,
  accent_color text DEFAULT '#8b5cf6', tagline text,
  notify_by_sms boolean NOT NULL DEFAULT false,
  notify_by_email boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view company settings" ON public.company_settings FOR SELECT USING (true);
CREATE POLICY "Admins can insert company settings" ON public.company_settings FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update company settings" ON public.company_settings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete company settings" ON public.company_settings FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Allow initial setup insert" ON public.company_settings FOR INSERT WITH CHECK (NOT EXISTS (SELECT 1 FROM public.company_settings));
CREATE TRIGGER update_company_settings_updated_at BEFORE UPDATE ON public.company_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  address text, phone text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  country_code text DEFAULT '+47', postal_code text, city text, email text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view locations" ON public.locations FOR SELECT USING (true);
CREATE POLICY "Admins can manage locations" ON public.locations FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Allow initial location setup" ON public.locations FOR INSERT WITH CHECK (NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin'));
CREATE TRIGGER update_locations_updated_at BEFORE UPDATE ON public.locations FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.company_settings (name, setup_completed, primary_color) VALUES ('iFIKS', true, '#0ea5e9');
INSERT INTO public.locations (name, sort_order) VALUES
  ('IFIKS MADLA', 1),('IFIKS KVADRAT', 2),('IFIKS STAVANGER', 3),('IFIKS SANDNES', 4);

INSERT INTO storage.buckets (id, name, public) VALUES ('company-assets', 'company-assets', true);
CREATE POLICY "Public can view company assets" ON storage.objects FOR SELECT USING (bucket_id = 'company-assets');
CREATE POLICY "Admins can upload company assets" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'company-assets' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update company assets" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'company-assets' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete company assets" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'company-assets' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Allow initial setup asset upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'company-assets' AND NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin'));

ALTER TABLE public.repairs 
  ALTER COLUMN location DROP DEFAULT,
  ALTER COLUMN location TYPE text USING location::text,
  ALTER COLUMN location SET DEFAULT '';
DROP TYPE IF EXISTS public.location_type;

CREATE TABLE public.pos_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  width text NOT NULL DEFAULT 'normal',
  is_active boolean NOT NULL DEFAULT true,
  model_options text[],
  model_label text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.pos_section_tabs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id uuid NOT NULL REFERENCES public.pos_sections(id) ON DELETE CASCADE,
  title text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  model_options text[],
  model_label text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_pos_section_tabs_section ON public.pos_section_tabs(section_id, sort_order);

CREATE TABLE public.pos_buttons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id uuid NOT NULL REFERENCES public.pos_sections(id) ON DELETE CASCADE,
  tab_id uuid REFERENCES public.pos_section_tabs(id) ON DELETE CASCADE,
  label text NOT NULL,
  product_name text NOT NULL,
  price numeric NOT NULL DEFAULT 0,
  color text,
  size text NOT NULL DEFAULT 'medium',
  inventory_id uuid,
  group_label text,
  group_cols integer NOT NULL DEFAULT 1,
  model_placement text NOT NULL DEFAULT 'none',
  use_inventory_price boolean NOT NULL DEFAULT false,
  sort_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_pos_buttons_section ON public.pos_buttons(section_id, sort_order);
CREATE INDEX idx_pos_buttons_tab ON public.pos_buttons(tab_id);
CREATE INDEX idx_pos_sections_sort ON public.pos_sections(sort_order);

ALTER TABLE public.pos_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pos_section_tabs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pos_buttons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view pos sections" ON public.pos_sections FOR SELECT USING (true);
CREATE POLICY "Anyone can view pos buttons" ON public.pos_buttons FOR SELECT USING (true);
CREATE POLICY "Anyone can view pos section tabs" ON public.pos_section_tabs FOR SELECT USING (true);
CREATE POLICY "Admins can manage pos sections" ON public.pos_sections FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage pos buttons" ON public.pos_buttons FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage pos section tabs" ON public.pos_section_tabs FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE TRIGGER trg_pos_sections_updated BEFORE UPDATE ON public.pos_sections FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_pos_buttons_updated BEFORE UPDATE ON public.pos_buttons FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_pos_section_tabs_updated BEFORE UPDATE ON public.pos_section_tabs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.pos_sections (id, title, sort_order, width) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Deksler', 0, 'normal'),
  ('22222222-2222-2222-2222-222222222222', 'Beskyttelse', 1, 'normal'),
  ('33333333-3333-3333-3333-333333333333', 'Tilbehør', 2, 'normal'),
  ('44444444-4444-4444-4444-444444444444', 'Tjenester', 3, 'normal');

INSERT INTO public.pos_buttons (section_id, label, product_name, price, group_label, sort_order) VALUES
  ('22222222-2222-2222-2222-222222222222', 'Glass', 'Glass Telefon', 299, 'Glass', 0),
  ('22222222-2222-2222-2222-222222222222', 'Glass Privacy', 'Glass Privacy Telefon', 349, 'Glass', 1),
  ('22222222-2222-2222-2222-222222222222', 'Linsebeskytter', 'Linsebeskytter iPhone', 199, 'Glass', 2),
  ('22222222-2222-2222-2222-222222222222', 'Hydrogel', 'Hydrogel Telefon', 299, 'Hydrogel', 3),
  ('22222222-2222-2222-2222-222222222222', 'Hydrogel Privacy', 'Hydrogel Privacy Telefon', 349, 'Hydrogel', 4),
  ('22222222-2222-2222-2222-222222222222', 'Glass Nettbrett', 'Glass Nettbrett', 349, 'Tablet', 5),
  ('22222222-2222-2222-2222-222222222222', 'Hydrogel Nettbrett', 'Hydrogel Nettbrett', 349, 'Tablet', 6);

DO $$
DECLARE samsung_tab_id uuid;
BEGIN
  INSERT INTO public.pos_section_tabs (section_id, title, sort_order, model_options, model_label)
  VALUES (
    '11111111-1111-1111-1111-111111111111', 'Samsung', 1,
    ARRAY['Galaxy S21','Galaxy S21+','Galaxy S21 Ultra','Galaxy S22','Galaxy S22+','Galaxy S22 Ultra','Galaxy S23','Galaxy S23+','Galaxy S23 Ultra','Galaxy S23 FE','Galaxy S24','Galaxy S24+','Galaxy S24 Ultra','Galaxy S24 FE','Galaxy S25','Galaxy S25+','Galaxy S25 Ultra','Galaxy S25 Edge','Galaxy A15','Galaxy A16','Galaxy A25','Galaxy A26','Galaxy A35','Galaxy A36','Galaxy A55','Galaxy A56'],
    'Velg Samsung-modell'
  ) RETURNING id INTO samsung_tab_id;
  
  INSERT INTO public.pos_buttons (section_id, tab_id, label, product_name, price, color, size, group_label, group_cols, model_placement, sort_order) VALUES
    ('11111111-1111-1111-1111-111111111111', samsung_tab_id, 'BLÅ', 'MAGRING deksel - BLÅ', 199, '#3B82F6', 'medium', 'Magring 199,-', 2, 'suffix', 0),
    ('11111111-1111-1111-1111-111111111111', samsung_tab_id, 'LILLA', 'MAGRING deksel - LILLA', 199, '#8B5CF6', 'medium', 'Magring 199,-', 2, 'suffix', 1),
    ('11111111-1111-1111-1111-111111111111', samsung_tab_id, 'GRØNN', 'MAGRING deksel - GRØNN', 199, '#22C55E', 'medium', 'Magring 199,-', 2, 'suffix', 2),
    ('11111111-1111-1111-1111-111111111111', samsung_tab_id, 'GRÅ', 'MAGRING deksel - GRÅ', 199, '#9CA3AF', 'medium', 'Magring 199,-', 2, 'suffix', 3),
    ('11111111-1111-1111-1111-111111111111', samsung_tab_id, 'ORANGE', 'MAGRING deksel - ORANGE', 199, '#F97316', 'medium', 'Magring 199,-', 2, 'suffix', 4),
    ('11111111-1111-1111-1111-111111111111', samsung_tab_id, 'SVART', 'MAGRING deksel - SVART', 199, '#1F2937', 'medium', 'Magring 199,-', 2, 'suffix', 5),
    ('11111111-1111-1111-1111-111111111111', samsung_tab_id, 'BLÅ', 'SILIKON deksel - BLÅ', 199, '#3B82F6', 'medium', 'Silikon 199,-', 2, 'suffix', 6),
    ('11111111-1111-1111-1111-111111111111', samsung_tab_id, 'LILLA', 'SILIKON deksel - LILLA', 199, '#8B5CF6', 'medium', 'Silikon 199,-', 2, 'suffix', 7),
    ('11111111-1111-1111-1111-111111111111', samsung_tab_id, 'GRØNN', 'SILIKON deksel - GRØNN', 199, '#22C55E', 'medium', 'Silikon 199,-', 2, 'suffix', 8),
    ('11111111-1111-1111-1111-111111111111', samsung_tab_id, 'GRÅ', 'SILIKON deksel - GRÅ', 199, '#9CA3AF', 'medium', 'Silikon 199,-', 2, 'suffix', 9),
    ('11111111-1111-1111-1111-111111111111', samsung_tab_id, 'ORANGE', 'SILIKON deksel - ORANGE', 199, '#F97316', 'medium', 'Silikon 199,-', 2, 'suffix', 10),
    ('11111111-1111-1111-1111-111111111111', samsung_tab_id, 'SVART', 'SILIKON deksel - SVART', 199, '#1F2937', 'medium', 'Silikon 199,-', 2, 'suffix', 11),
    ('11111111-1111-1111-1111-111111111111', samsung_tab_id, 'Transparent', 'Transparent deksel', 199, NULL, 'medium', 'Andre deksler', 1, 'suffix', 12),
    ('11111111-1111-1111-1111-111111111111', samsung_tab_id, 'Lommebok', 'Lommebok deksel', 299, NULL, 'medium', 'Andre deksler', 1, 'suffix', 13),
    ('11111111-1111-1111-1111-111111111111', samsung_tab_id, 'Andre', 'Andre deksel', 199, NULL, 'medium', 'Andre deksler', 1, 'suffix', 14),
    ('11111111-1111-1111-1111-111111111111', samsung_tab_id, 'Design ditt deksel', 'Design ditt deksel', 299, NULL, 'medium', NULL, 1, 'suffix', 15);
END $$;

CREATE TABLE public.lost_customers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_name TEXT NOT NULL,
  inventory_id UUID NULL,
  pos_button_id UUID NULL,
  list_price NUMERIC NOT NULL DEFAULT 0,
  reason TEXT NOT NULL,
  location TEXT NULL,
  registered_by UUID NULL,
  registered_by_email TEXT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.lost_customers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view lost customers" ON public.lost_customers FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can insert lost customers" ON public.lost_customers FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete lost customers" ON public.lost_customers FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE INDEX idx_lost_customers_created_at ON public.lost_customers (created_at DESC);
CREATE INDEX idx_lost_customers_location ON public.lost_customers (location);

CREATE TABLE public.lost_customer_reasons (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  label TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.lost_customer_reasons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone authenticated can view reasons" ON public.lost_customer_reasons FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage reasons" ON public.lost_customer_reasons FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
INSERT INTO public.lost_customer_reasons (label, sort_order) VALUES
  ('For dyrt', 1),('Tar det heller på forsikring', 2),('Skal tenke på det', 3),('Tar for lang tid', 4);

ALTER TABLE public.repair_status_history
  ADD COLUMN note TEXT NULL,
  ADD COLUMN visible_to_customer BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN forwarded_to_location TEXT NULL,
  ADD COLUMN created_by UUID NULL,
  ADD COLUMN created_by_email TEXT NULL;

ALTER TABLE public.repair_images ADD COLUMN is_internal BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE public.bookings
  ADD COLUMN preferred_date DATE NULL,
  ADD COLUMN preferred_time_slot TEXT NULL;

CREATE TABLE public.booking_images (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.booking_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can insert booking images" ON public.booking_images FOR INSERT TO public WITH CHECK (EXISTS (SELECT 1 FROM public.bookings WHERE id = booking_id));
CREATE POLICY "Anyone can view booking images" ON public.booking_images FOR SELECT TO public USING (true);
CREATE POLICY "Admins can delete booking images" ON public.booking_images FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

INSERT INTO storage.buckets (id, name, public) VALUES ('booking-images', 'booking-images', true) ON CONFLICT (id) DO NOTHING;
CREATE POLICY "Anyone can upload booking images" ON storage.objects FOR INSERT TO public WITH CHECK (bucket_id = 'booking-images');
CREATE POLICY "Admins can delete booking images storage" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'booking-images' AND has_role(auth.uid(), 'admin'::app_role));
