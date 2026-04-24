
CREATE TYPE public.device_type AS ENUM ('mobil', 'PC', 'nettbrett', 'smartklokke');
CREATE TYPE public.location_type AS ENUM ('IFIKS MADLA', 'IFIKS KVADRAT', 'IFIKS STAVANGER', 'IFIKS SANDNES');
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.repairs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  reference_number TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  device_type device_type NOT NULL,
  brand_model TEXT NOT NULL,
  problem_description TEXT NOT NULL,
  preferred_time TEXT,
  location location_type NOT NULL DEFAULT 'IFIKS STAVANGER',
  status INTEGER NOT NULL DEFAULT 1 CHECK (status >= 1 AND status <= 6),
  technician_notes TEXT,
  estimated_price TEXT,
  technician_name TEXT,
  forwarded BOOLEAN NOT NULL DEFAULT false,
  forwarded_from TEXT,
  forwarded_to TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

ALTER TABLE public.repairs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE OR REPLACE FUNCTION public.generate_reference_number()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.reference_number := LPAD(FLOOR(RANDOM() * 100000)::TEXT, 5, '0');
  WHILE EXISTS (SELECT 1 FROM public.repairs WHERE reference_number = NEW.reference_number) LOOP
    NEW.reference_number := LPAD(FLOOR(RANDOM() * 100000)::TEXT, 5, '0');
  END LOOP;
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_reference_number
  BEFORE INSERT ON public.repairs
  FOR EACH ROW
  EXECUTE FUNCTION public.generate_reference_number();

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_repairs_updated_at
  BEFORE UPDATE ON public.repairs
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE POLICY "Anyone can create a repair" ON public.repairs FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can read repairs" ON public.repairs FOR SELECT USING (true);
CREATE POLICY "Admins can update repairs" ON public.repairs FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete repairs" ON public.repairs FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users can read own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage roles" ON public.user_roles FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.inventory (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  sku TEXT UNIQUE,
  price NUMERIC(10,2) NOT NULL DEFAULT 0,
  quantity_in_stock INTEGER NOT NULL DEFAULT 0,
  category TEXT,
  location text DEFAULT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view inventory" ON public.inventory FOR SELECT USING (true);
CREATE POLICY "Admins can insert inventory" ON public.inventory FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update inventory" ON public.inventory FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete inventory" ON public.inventory FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER update_inventory_updated_at BEFORE UPDATE ON public.inventory FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.repair_parts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  repair_id UUID NOT NULL REFERENCES public.repairs(id) ON DELETE CASCADE,
  inventory_id UUID NOT NULL REFERENCES public.inventory(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price NUMERIC(10,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.repair_parts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view repair parts" ON public.repair_parts FOR SELECT USING (true);
CREATE POLICY "Admins can insert repair parts" ON public.repair_parts FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update repair parts" ON public.repair_parts FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete repair parts" ON public.repair_parts FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.store_hours (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  location TEXT NOT NULL,
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  open_time TIME,
  close_time TIME,
  is_closed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (location, day_of_week)
);
ALTER TABLE public.store_hours ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view store hours" ON public.store_hours FOR SELECT USING (true);
CREATE POLICY "Admins can insert store hours" ON public.store_hours FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update store hours" ON public.store_hours FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete store hours" ON public.store_hours FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE TRIGGER update_store_hours_updated_at BEFORE UPDATE ON public.store_hours FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.store_hours (location, day_of_week, open_time, close_time, is_closed) VALUES
  ('IFIKS MADLA', 1, '10:00', '18:00', false),('IFIKS MADLA', 2, '10:00', '18:00', false),('IFIKS MADLA', 3, '10:00', '18:00', false),
  ('IFIKS MADLA', 4, '10:00', '18:00', false),('IFIKS MADLA', 5, '10:00', '18:00', false),('IFIKS MADLA', 6, '10:00', '16:00', false),('IFIKS MADLA', 0, NULL, NULL, true),
  ('IFIKS KVADRAT', 1, '10:00', '20:00', false),('IFIKS KVADRAT', 2, '10:00', '20:00', false),('IFIKS KVADRAT', 3, '10:00', '20:00', false),
  ('IFIKS KVADRAT', 4, '10:00', '20:00', false),('IFIKS KVADRAT', 5, '10:00', '20:00', false),('IFIKS KVADRAT', 6, '10:00', '18:00', false),('IFIKS KVADRAT', 0, NULL, NULL, true),
  ('IFIKS STAVANGER', 1, '10:00', '18:00', false),('IFIKS STAVANGER', 2, '10:00', '18:00', false),('IFIKS STAVANGER', 3, '10:00', '18:00', false),
  ('IFIKS STAVANGER', 4, '10:00', '18:00', false),('IFIKS STAVANGER', 5, '10:00', '18:00', false),('IFIKS STAVANGER', 6, '10:00', '16:00', false),('IFIKS STAVANGER', 0, NULL, NULL, true),
  ('IFIKS SANDNES', 1, '10:00', '18:00', false),('IFIKS SANDNES', 2, '10:00', '18:00', false),('IFIKS SANDNES', 3, '10:00', '18:00', false),
  ('IFIKS SANDNES', 4, '10:00', '18:00', false),('IFIKS SANDNES', 5, '10:00', '18:00', false),('IFIKS SANDNES', 6, '10:00', '16:00', false),('IFIKS SANDNES', 0, NULL, NULL, true);

CREATE TABLE public.inventory_transactions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  inventory_id uuid NOT NULL REFERENCES public.inventory(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('receipt', 'internal_transfer', 'repair_usage')),
  quantity integer NOT NULL,
  from_location text,
  to_location text,
  notes text,
  created_by uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);
ALTER TABLE public.inventory_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage inventory transactions" ON public.inventory_transactions FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Anyone can view inventory transactions" ON public.inventory_transactions FOR SELECT TO public USING (true);

CREATE TABLE public.suppliers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL, email TEXT, phone TEXT, address TEXT, org_number TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view suppliers" ON public.suppliers FOR SELECT TO public USING (true);
CREATE POLICY "Admins can manage suppliers" ON public.suppliers FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE TABLE public.repair_status_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  repair_id UUID NOT NULL REFERENCES public.repairs(id) ON DELETE CASCADE,
  status INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.repair_status_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view status history" ON public.repair_status_history FOR SELECT TO public USING (true);
CREATE POLICY "Admins can manage status history" ON public.repair_status_history FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE TABLE public.product_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  parent_id UUID REFERENCES public.product_categories(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view categories" ON public.product_categories FOR SELECT TO public USING (true);
CREATE POLICY "Admins can manage categories" ON public.product_categories FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE TABLE public.product_variants (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  inventory_id UUID NOT NULL REFERENCES public.inventory(id) ON DELETE CASCADE,
  variant_type TEXT NOT NULL,
  variant_value TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view variants" ON public.product_variants FOR SELECT TO public USING (true);
CREATE POLICY "Admins can manage variants" ON public.product_variants FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE TABLE public.inventory_prices (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  inventory_id UUID NOT NULL REFERENCES public.inventory(id) ON DELETE CASCADE,
  location TEXT NOT NULL,
  sell_price NUMERIC NOT NULL DEFAULT 0,
  purchase_price NUMERIC NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(inventory_id, location)
);
ALTER TABLE public.inventory_prices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view prices" ON public.inventory_prices FOR SELECT TO public USING (true);
CREATE POLICY "Admins can manage prices" ON public.inventory_prices FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

ALTER TABLE public.inventory ADD COLUMN supplier_id UUID REFERENCES public.suppliers(id);
ALTER TABLE public.inventory ADD COLUMN barcode TEXT;
ALTER TABLE public.inventory ADD COLUMN category_id UUID REFERENCES public.product_categories(id);
ALTER TABLE public.inventory ADD COLUMN available_all_locations BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE public.inventory_transactions ADD COLUMN supplier_id UUID REFERENCES public.suppliers(id);

CREATE OR REPLACE FUNCTION public.log_repair_status_change()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status) THEN
    INSERT INTO public.repair_status_history (repair_id, status) VALUES (NEW.id, NEW.status);
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_repair_status_change AFTER INSERT OR UPDATE ON public.repairs FOR EACH ROW EXECUTE FUNCTION public.log_repair_status_change();

ALTER TABLE public.repairs ADD COLUMN internal_notes text;

CREATE TABLE public.product_locations (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  inventory_id uuid NOT NULL REFERENCES public.inventory(id) ON DELETE CASCADE,
  location text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(inventory_id, location)
);
ALTER TABLE public.product_locations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage product locations" ON public.product_locations FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Anyone can view product locations" ON public.product_locations FOR SELECT TO public USING (true);

CREATE TABLE public.bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  device_type TEXT NOT NULL,
  brand_model TEXT NOT NULL,
  problem_description TEXT NOT NULL,
  location TEXT NOT NULL,
  preferred_time TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  converted_repair_id UUID REFERENCES public.repairs(id) ON DELETE SET NULL,
  cancellation_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can create a booking" ON public.bookings FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Anyone can view bookings" ON public.bookings FOR SELECT TO public USING (true);
CREATE POLICY "Admins can update bookings" ON public.bookings FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete bookings" ON public.bookings FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.repair_images (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  repair_id UUID NOT NULL REFERENCES public.repairs(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.repair_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view repair images" ON public.repair_images FOR SELECT TO public USING (true);
CREATE POLICY "Admins can manage repair images" ON public.repair_images FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE TABLE public.activity_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  user_email TEXT,
  action TEXT NOT NULL,
  table_name TEXT,
  record_id TEXT,
  details JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view activity log" ON public.activity_log FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can insert activity log" ON public.activity_log FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE TABLE public.user_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  email TEXT,
  phone text,
  force_password_change boolean NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view all profiles" ON public.user_profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can update own profile" ON public.user_profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage profiles" ON public.user_profiles FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON public.user_profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO storage.buckets (id, name, public) VALUES ('repair-images', 'repair-images', true);
CREATE POLICY "Anyone can view repair images storage" ON storage.objects FOR SELECT USING (bucket_id = 'repair-images');
CREATE POLICY "Admins can upload repair images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'repair-images' AND has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete repair images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'repair-images' AND has_role(auth.uid(), 'admin'::app_role));

CREATE TABLE public.inventory_counts (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  location text NOT NULL,
  category_filter text NULL,
  status text NOT NULL DEFAULT 'in_progress',
  counted_by uuid NULL,
  counted_by_email text NULL,
  completed_at timestamptz NULL,
  notes text NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.inventory_counts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage inventory counts" ON public.inventory_counts FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE TABLE public.inventory_count_items (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  count_id uuid NOT NULL REFERENCES public.inventory_counts(id) ON DELETE CASCADE,
  inventory_id uuid NOT NULL REFERENCES public.inventory(id) ON DELETE CASCADE,
  product_name text NOT NULL,
  system_quantity integer NOT NULL DEFAULT 0,
  counted_quantity integer NULL,
  discrepancy integer GENERATED ALWAYS AS (counted_quantity - system_quantity) STORED,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.inventory_count_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage inventory count items" ON public.inventory_count_items FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

ALTER TABLE public.inventory ADD COLUMN min_quantity integer NOT NULL DEFAULT 0;

CREATE TABLE public.inventory_stock (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  inventory_id uuid NOT NULL REFERENCES public.inventory(id) ON DELETE CASCADE,
  location text NOT NULL,
  quantity integer NOT NULL DEFAULT 0,
  ordered boolean NOT NULL DEFAULT false,
  ordered_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(inventory_id, location)
);
ALTER TABLE public.inventory_stock ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage inventory stock" ON public.inventory_stock FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Anyone can view inventory stock" ON public.inventory_stock FOR SELECT TO public USING (true);

ALTER TABLE public.inventory ADD COLUMN warehouse_type text NOT NULL DEFAULT 'accessories';
