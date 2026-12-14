-- ============================================================================
-- MN WASHOUSE — Supabase RLS Policies & Initial Catalog Seed Script
-- Run this in your Supabase SQL Editor if your catalog tables are empty or
-- you want to verify strict customer/admin Row Level Security (RLS).
-- ============================================================================

-- 1. Enable RLS on all tables
ALTER TABLE public.vehicle_wash_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.additional_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.special_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_additional_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Helper function to check authorized admin membership
CREATE OR REPLACE FUNCTION public.is_mn_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
  );
$$;

-- 2. Public READ policies (active catalog & business settings ONLY)
DROP POLICY IF EXISTS "Public read active vehicle_wash_prices" ON public.vehicle_wash_prices;
CREATE POLICY "Public read active vehicle_wash_prices"
  ON public.vehicle_wash_prices FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_mn_admin());

DROP POLICY IF EXISTS "Public read active additional_services" ON public.additional_services;
CREATE POLICY "Public read active additional_services"
  ON public.additional_services FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_mn_admin());

DROP POLICY IF EXISTS "Public read active special_packages" ON public.special_packages;
CREATE POLICY "Public read active special_packages"
  ON public.special_packages FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_mn_admin());

DROP POLICY IF EXISTS "Public read business_settings" ON public.business_settings;
CREATE POLICY "Public read business_settings"
  ON public.business_settings FOR SELECT
  TO anon, authenticated
  USING (true);

-- 3. Strict Bookings RLS: Customers can ONLY INSERT (never SELECT/UPDATE/DELETE)
DROP POLICY IF EXISTS "Public insert bookings" ON public.bookings;
CREATE POLICY "Public insert bookings"
  ON public.bookings FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin read bookings" ON public.bookings;
CREATE POLICY "Admin read bookings"
  ON public.bookings FOR SELECT
  TO authenticated
  USING (public.is_mn_admin());

DROP POLICY IF EXISTS "Admin update bookings" ON public.bookings;
CREATE POLICY "Admin update bookings"
  ON public.bookings FOR UPDATE
  TO authenticated
  USING (public.is_mn_admin())
  WITH CHECK (public.is_mn_admin());

-- 4. Admin-only write policies on catalog & settings
DROP POLICY IF EXISTS "Admin manage vehicle_wash_prices" ON public.vehicle_wash_prices;
CREATE POLICY "Admin manage vehicle_wash_prices"
  ON public.vehicle_wash_prices FOR ALL
  TO authenticated
  USING (public.is_mn_admin())
  WITH CHECK (public.is_mn_admin());

DROP POLICY IF EXISTS "Admin manage additional_services" ON public.additional_services;
CREATE POLICY "Admin manage additional_services"
  ON public.additional_services FOR ALL
  TO authenticated
  USING (public.is_mn_admin())
  WITH CHECK (public.is_mn_admin());

DROP POLICY IF EXISTS "Admin manage special_packages" ON public.special_packages;
CREATE POLICY "Admin manage special_packages"
  ON public.special_packages FOR ALL
  TO authenticated
  USING (public.is_mn_admin())
  WITH CHECK (public.is_mn_admin());

DROP POLICY IF EXISTS "Admin manage business_settings" ON public.business_settings;
CREATE POLICY "Admin manage business_settings"
  ON public.business_settings FOR ALL
  TO authenticated
  USING (public.is_mn_admin())
  WITH CHECK (public.is_mn_admin());

-- 5. Admin users table: authenticated user may ONLY check their own row
DROP POLICY IF EXISTS "Admin read own admin_users row" ON public.admin_users;
CREATE POLICY "Admin read own admin_users row"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- 6. Seed MN WASHOUSE initial catalog (only inserts if tables are currently empty)
INSERT INTO public.business_settings (business_name, slogan, sub_tagline, house_call_fee, location, phone_whatsapp, email)
SELECT
  'MN WASHOUSE',
  'CLEANER CARS. HAPPIER DRIVERS.',
  'Shine • Protect • Drive Happy',
  30,
  'In the heart of Polokwane, close to Town',
  '067 200 3883',
  'mncarwash@gmail.com'
WHERE NOT EXISTS (SELECT 1 FROM public.business_settings);

INSERT INTO public.vehicle_wash_prices (vehicle_type, examples, basic_wash_price, full_wash_price, is_active)
SELECT * FROM (VALUES
  ('Small cars', 'Polo, Picanto', 50, 80, true),
  ('Sedans', 'BMW 3 Series, Corolla', 60, 90, true),
  ('SUVs', 'X3, Tiguan, Fortuner', 100, 130, true),
  ('Double Cab Bakkies', NULL, 100, 150, true),
  ('Minibuses', NULL, 140, 180, true),
  ('Small Buses', NULL, 250, 300, true),
  ('Small Trucks', NULL, 250, 300, true),
  ('Large Buses', NULL, 800, 900, true),
  ('Large Trucks', NULL, 900, 1200, true)
) AS v(vehicle_type, examples, basic_wash_price, full_wash_price, is_active)
WHERE NOT EXISTS (SELECT 1 FROM public.vehicle_wash_prices);

INSERT INTO public.additional_services (service_name, description, price, is_active)
SELECT * FROM (VALUES
  ('Interior Vacuuming', 'Thorough vacuum of seats, mats, boot & crevices', 30, true),
  ('Dashboard Polishing', 'Dust removal & protective satin UV dash finish', 25, true),
  ('Tyre Shining', 'Deep wet-look gloss tyre dressing', 20, true),
  ('Engine Bay Cleaning', 'Safe degreaser wash & engine bay dressing', 100, true),
  ('Seat Cleaning', 'Deep stain removal & fabric/leather seat refresh', 120, true),
  ('Carpet Cleaning', 'Deep extraction cleaning for vehicle carpets & floor mats', 50, true),
  ('Full Interior Detailing', 'Complete deep cabin sanitizing, seats, carpets, trim & glass', 250, true)
) AS s(service_name, description, price, is_active)
WHERE NOT EXISTS (SELECT 1 FROM public.additional_services);

INSERT INTO public.special_packages (package_name, included_services, price, is_active)
SELECT * FROM (VALUES
  ('The Fresh Start', 'Basic exterior wash + Tyre shine', 100, true),
  ('The Executive', 'Exterior wash + Vacuuming + Dashboard polish + Tyre shine', 160, true),
  ('The Ultimate Shine', 'Full wash + Interior cleaning + Dashboard polish + Tyre shine', 270, true)
) AS p(package_name, included_services, price, is_active)
WHERE NOT EXISTS (SELECT 1 FROM public.special_packages);
