-- K.E Digital Solutions — Digital Business Hub 2027
-- Supabase PostgreSQL Schema & Row Level Security (RLS) Policies
-- Tables: users, product_categories, products, product_files, orders, order_items,
--         payment_transactions, downloads, courses, course_enrollments,
--         applications, subscriptions, memberships, coupons, service_inquiries, site_settings

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. USERS & ROLES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT,
  organization TEXT,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'educator', 'corporate', 'admin')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);

-- Helper function to check admin role safely inside RLS policies
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- ============================================================================
-- 2. PRODUCT CATEGORIES, PRODUCTS & DIGITAL FILES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.product_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES public.product_categories(id) ON DELETE RESTRICT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  short_description TEXT NOT NULL,
  description TEXT NOT NULL,
  price_myr NUMERIC(10, 2) NOT NULL CHECK (price_myr >= 0),
  compare_at_price_myr NUMERIC(10, 2) CHECK (compare_at_price_myr IS NULL OR compare_at_price_myr >= 0),
  tags TEXT[] NOT NULL DEFAULT '{}',
  preview_image_url TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_bestseller BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  delivery_format TEXT NOT NULL DEFAULT 'Digital Download',
  license_type TEXT NOT NULL DEFAULT 'Single Educator / Personal Use',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_active_featured ON public.products(is_active, is_featured);

CREATE TABLE IF NOT EXISTS public.product_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_format TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL DEFAULT 0 CHECK (file_size_bytes >= 0),
  storage_path TEXT NOT NULL,
  version_label TEXT NOT NULL DEFAULT '1.0',
  is_primary BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_files_product ON public.product_files(product_id);

-- ============================================================================
-- 3. COUPONS, ORDERS, ORDER ITEMS, PAYMENTS & DOWNLOADS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed_myr')),
  discount_value NUMERIC(10, 2) NOT NULL CHECK (discount_value > 0),
  min_order_myr NUMERIC(10, 2) NOT NULL DEFAULT 0,
  max_uses INTEGER,
  used_count INTEGER NOT NULL DEFAULT 0,
  valid_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  valid_until TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  coupon_id UUID REFERENCES public.coupons(id) ON DELETE SET NULL,
  subtotal_myr NUMERIC(10, 2) NOT NULL CHECK (subtotal_myr >= 0),
  discount_myr NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (discount_myr >= 0),
  total_myr NUMERIC(10, 2) NOT NULL CHECK (total_myr >= 0),
  currency TEXT NOT NULL DEFAULT 'MYR',
  status TEXT NOT NULL DEFAULT 'pending_payment' CHECK (
    status IN ('pending_payment', 'pending_verification', 'paid', 'failed', 'cancelled', 'refunded')
  ),
  customer_email TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_user ON public.orders(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);

CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  item_type TEXT NOT NULL DEFAULT 'product' CHECK (item_type IN ('product', 'course', 'membership', 'application')),
  item_title TEXT NOT NULL,
  unit_price_myr NUMERIC(10, 2) NOT NULL CHECK (unit_price_myr >= 0),
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  line_total_myr NUMERIC(10, 2) NOT NULL CHECK (line_total_myr >= 0)
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);

CREATE TABLE IF NOT EXISTS public.payment_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  gateway TEXT NOT NULL DEFAULT 'duitnow_qr' CHECK (gateway IN ('duitnow_qr', 'manual_qr')),
  gateway_reference TEXT UNIQUE,
  transfer_reference TEXT,
  amount_myr NUMERIC(10, 2) NOT NULL CHECK (amount_myr >= 0),
  status TEXT NOT NULL DEFAULT 'initiated' CHECK (
    status IN ('initiated', 'pending_verification', 'succeeded', 'failed', 'refunded')
  ),
  gateway_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payment_tx_order ON public.payment_transactions(order_id);

CREATE TABLE IF NOT EXISTS public.downloads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  product_file_id UUID NOT NULL REFERENCES public.product_files(id) ON DELETE CASCADE,
  download_count INTEGER NOT NULL DEFAULT 0,
  max_downloads INTEGER NOT NULL DEFAULT 10,
  last_downloaded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, order_id, product_file_id)
);

CREATE INDEX IF NOT EXISTS idx_downloads_user ON public.downloads(user_id);

-- ============================================================================
-- 4. AI ACADEMY (COURSES & ENROLLMENTS)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  track TEXT NOT NULL,
  level TEXT NOT NULL CHECK (level IN ('Beginner', 'Intermediate', 'Executive')),
  duration_label TEXT NOT NULL,
  format_label TEXT NOT NULL,
  short_description TEXT NOT NULL,
  syllabus JSONB NOT NULL DEFAULT '[]'::jsonb,
  price_myr NUMERIC(10, 2) NOT NULL CHECK (price_myr >= 0),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.course_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'completed', 'cancelled')),
  progress_percent INTEGER NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, course_id)
);

CREATE INDEX IF NOT EXISTS idx_course_enrollments_user ON public.course_enrollments(user_id);

-- ============================================================================
-- 5. AI APPS, MEMBERSHIPS & SUBSCRIPTIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  features TEXT[] NOT NULL DEFAULT '{}',
  monthly_price_myr NUMERIC(10, 2) NOT NULL CHECK (monthly_price_myr >= 0),
  annual_price_myr NUMERIC(10, 2) NOT NULL CHECK (annual_price_myr >= 0),
  has_free_trial BOOLEAN NOT NULL DEFAULT TRUE,
  demo_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  target_audience TEXT NOT NULL,
  description TEXT NOT NULL,
  monthly_price_myr NUMERIC(10, 2) NOT NULL CHECK (monthly_price_myr >= 0),
  annual_price_myr NUMERIC(10, 2) NOT NULL CHECK (annual_price_myr >= 0),
  benefits JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  plan_type TEXT NOT NULL CHECK (plan_type IN ('application', 'membership')),
  application_id UUID REFERENCES public.applications(id) ON DELETE SET NULL,
  membership_id UUID REFERENCES public.memberships(id) ON DELETE SET NULL,
  billing_cycle TEXT NOT NULL CHECK (billing_cycle IN ('monthly', 'annual')),
  status TEXT NOT NULL DEFAULT 'incomplete' CHECK (
    status IN ('incomplete', 'trialing', 'active', 'past_due', 'cancelled')
  ),
  gateway TEXT CHECK (gateway IN ('billplz', 'toyyibpay', 'stripe')),
  gateway_subscription_id TEXT,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    (plan_type = 'application' AND application_id IS NOT NULL AND membership_id IS NULL) OR
    (plan_type = 'membership' AND membership_id IS NOT NULL AND application_id IS NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON public.subscriptions(user_id);

-- ============================================================================
-- 6. SERVICE INQUIRIES & SITE SETTINGS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.service_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  inquiry_type TEXT NOT NULL CHECK (inquiry_type IN ('corporate', 'creative_studio', 'training', 'general')),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  organization TEXT,
  service_package TEXT,
  budget_range TEXT,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'quoted', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_service_inquiries_status ON public.service_inquiries(status, created_at DESC);

CREATE TABLE IF NOT EXISTS public.site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.downloads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Users: self read/update + admin full access
CREATE POLICY users_select_own ON public.users FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY users_update_own ON public.users FOR UPDATE USING (auth.uid() = id OR public.is_admin());

-- Public catalog read policies (active items only)
CREATE POLICY categories_public_read ON public.product_categories FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY categories_admin_write ON public.product_categories FOR ALL USING (public.is_admin());

CREATE POLICY products_public_read ON public.products FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY products_admin_write ON public.products FOR ALL USING (public.is_admin());

CREATE POLICY courses_public_read ON public.courses FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY courses_admin_write ON public.courses FOR ALL USING (public.is_admin());

CREATE POLICY apps_public_read ON public.applications FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY apps_admin_write ON public.applications FOR ALL USING (public.is_admin());

CREATE POLICY memberships_public_read ON public.memberships FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY memberships_admin_write ON public.memberships FOR ALL USING (public.is_admin());

CREATE POLICY settings_public_read ON public.site_settings FOR SELECT USING (TRUE);
CREATE POLICY settings_admin_write ON public.site_settings FOR ALL USING (public.is_admin());

-- Protected product files: only customers with a PAID order for that product or admins
CREATE POLICY product_files_paid_read ON public.product_files FOR SELECT USING (
  public.is_admin() OR EXISTS (
    SELECT 1 FROM public.downloads d
    JOIN public.orders o ON o.id = d.order_id
    WHERE d.product_file_id = product_files.id
      AND d.user_id = auth.uid()
      AND o.status = 'paid'
  )
);
CREATE POLICY product_files_admin_write ON public.product_files FOR ALL USING (public.is_admin());

-- Coupons: admin manage only (public coupon validation happens via server API)
CREATE POLICY coupons_admin_all ON public.coupons FOR ALL USING (public.is_admin());

-- Orders & order items: owner read, admin full access (writes via server service role)
CREATE POLICY orders_owner_read ON public.orders FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY orders_admin_write ON public.orders FOR ALL USING (public.is_admin());

CREATE POLICY order_items_owner_read ON public.order_items FOR SELECT USING (
  public.is_admin() OR EXISTS (
    SELECT 1 FROM public.orders o WHERE o.id = order_items.order_id AND o.user_id = auth.uid()
  )
);
CREATE POLICY order_items_admin_write ON public.order_items FOR ALL USING (public.is_admin());

CREATE POLICY payment_tx_owner_read ON public.payment_transactions FOR SELECT USING (
  public.is_admin() OR EXISTS (
    SELECT 1 FROM public.orders o WHERE o.id = payment_transactions.order_id AND o.user_id = auth.uid()
  )
);
CREATE POLICY payment_tx_admin_write ON public.payment_transactions FOR ALL USING (public.is_admin());

CREATE POLICY downloads_owner_read ON public.downloads FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY downloads_admin_write ON public.downloads FOR ALL USING (public.is_admin());

CREATE POLICY enrollments_owner_read ON public.course_enrollments FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY enrollments_admin_write ON public.course_enrollments FOR ALL USING (public.is_admin());

CREATE POLICY subscriptions_owner_read ON public.subscriptions FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY subscriptions_admin_write ON public.subscriptions FOR ALL USING (public.is_admin());

-- Service inquiries: anyone can submit via server/authenticated insert, admins read/manage
CREATE POLICY inquiries_insert_any ON public.service_inquiries FOR INSERT WITH CHECK (TRUE);
CREATE POLICY inquiries_owner_or_admin_read ON public.service_inquiries FOR SELECT USING (
  public.is_admin() OR (user_id IS NOT NULL AND auth.uid() = user_id)
);
CREATE POLICY inquiries_admin_update ON public.service_inquiries FOR UPDATE USING (public.is_admin());
