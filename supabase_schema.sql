-- ==============================================================================
-- NEONBITE FOOD DELIVERY - SUPABASE POSTGRESQL DATABASE SCHEMA
-- Execute this script in your Supabase Project -> SQL Editor to initialize all tables
-- ==============================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Restaurants Table
CREATE TABLE IF NOT EXISTS public.restaurants (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    tagline TEXT,
    cuisine JSONB DEFAULT '[]'::jsonb,
    rating NUMERIC(3, 2) DEFAULT 4.5,
    review_count INTEGER DEFAULT 0,
    delivery_time TEXT DEFAULT '20-30 min',
    distance TEXT DEFAULT '1.5 km',
    delivery_fee NUMERIC(6, 2) DEFAULT 2.99,
    min_order NUMERIC(6, 2) DEFAULT 10.00,
    price_range TEXT DEFAULT '$$',
    banner_image TEXT,
    logo_image TEXT,
    is_featured BOOLEAN DEFAULT false,
    is_neon_recommended BOOLEAN DEFAULT false,
    discount_badge TEXT,
    hygiene_score TEXT DEFAULT '98% Food Safety Certified',
    is_pure_veg BOOLEAN DEFAULT false,
    opening_hours TEXT DEFAULT '10:00 AM - 11:00 PM',
    address TEXT,
    categories JSONB DEFAULT '[]'::jsonb,
    reviews JSONB DEFAULT '[]'::jsonb,
    total_orders_served INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Food Items Menu Table
CREATE TABLE IF NOT EXISTS public.food_items (
    id TEXT PRIMARY KEY,
    restaurant_id TEXT REFERENCES public.restaurants(id) ON DELETE CASCADE,
    restaurant_name TEXT,
    name TEXT NOT NULL,
    description TEXT,
    price NUMERIC(6, 2) NOT NULL,
    original_price NUMERIC(6, 2),
    image TEXT,
    category TEXT DEFAULT 'Main Course',
    rating NUMERIC(3, 2) DEFAULT 4.5,
    review_count INTEGER DEFAULT 0,
    prep_time TEXT DEFAULT '15-20 min',
    is_veg BOOLEAN DEFAULT false,
    is_chef_special BOOLEAN DEFAULT false,
    is_popular BOOLEAN DEFAULT false,
    is_trending BOOLEAN DEFAULT false,
    in_stock BOOLEAN DEFAULT true,
    spice_level INTEGER DEFAULT 0,
    ingredients JSONB DEFAULT '[]'::jsonb,
    nutrition JSONB DEFAULT '{"calories": 450, "protein": "20g", "carbs": "45g", "fat": "15g"}'::jsonb,
    available_addons JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Customer Orders Table
CREATE TABLE IF NOT EXISTS public.orders (
    id TEXT PRIMARY KEY,
    order_number TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    restaurant_id TEXT,
    restaurant_name TEXT,
    restaurant_image TEXT,
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    subtotal NUMERIC(8, 2) NOT NULL,
    discount_amount NUMERIC(8, 2) DEFAULT 0.00,
    coupon_code TEXT,
    delivery_fee NUMERIC(6, 2) DEFAULT 0.00,
    platform_fee NUMERIC(6, 2) DEFAULT 0.00,
    tax NUMERIC(6, 2) DEFAULT 0.00,
    tip NUMERIC(6, 2) DEFAULT 0.00,
    total NUMERIC(8, 2) NOT NULL,
    delivery_address JSONB NOT NULL,
    payment_method TEXT DEFAULT 'credit_card',
    payment_status TEXT DEFAULT 'paid',
    status TEXT DEFAULT 'Order Confirmed',
    estimated_arrival TEXT,
    delivery_notes TEXT,
    driver JSONB,
    chat_messages JSONB DEFAULT '[]'::jsonb,
    timeline JSONB NOT NULL,
    invoice_number TEXT,
    customer_rating INTEGER,
    customer_feedback TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Saved Addresses Table
CREATE TABLE IF NOT EXISTS public.addresses (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    label TEXT DEFAULT 'Home',
    street TEXT NOT NULL,
    apartment TEXT,
    city TEXT DEFAULT 'San Francisco',
    zip TEXT DEFAULT '94016',
    is_default BOOLEAN DEFAULT false,
    coordinates JSONB DEFAULT '{"lat": 37.7749, "lng": -122.4194}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Promo Coupons Table
CREATE TABLE IF NOT EXISTS public.coupons (
    code TEXT PRIMARY KEY,
    discount_percent INTEGER,
    discount_amount NUMERIC(6, 2),
    min_order NUMERIC(6, 2) DEFAULT 0.00,
    description TEXT,
    expiry_date TEXT,
    is_highlighted BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. User Profiles Table
CREATE TABLE IF NOT EXISTS public.user_profiles (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE,
    name TEXT,
    phone TEXT,
    avatar TEXT,
    role TEXT DEFAULT 'customer',
    tier TEXT DEFAULT 'Neon Bronze',
    points INTEGER DEFAULT 150,
    wallet_balance NUMERIC(8, 2) DEFAULT 50.00,
    favorite_restaurant_ids JSONB DEFAULT '[]'::jsonb,
    favorite_food_ids JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.food_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- Allow public read access to restaurants, food catalog, and coupons
CREATE POLICY "Public read restaurants" ON public.restaurants FOR SELECT USING (true);
CREATE POLICY "Public read food items" ON public.food_items FOR SELECT USING (true);
CREATE POLICY "Public read coupons" ON public.coupons FOR SELECT USING (true);

-- Allow all operations for anon/authenticated clients for easy integration
CREATE POLICY "Allow public insert/update restaurants" ON public.restaurants FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public insert/update food items" ON public.food_items FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public insert/update orders" ON public.orders FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public insert/update addresses" ON public.addresses FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public insert/update user profiles" ON public.user_profiles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public insert/update coupons" ON public.coupons FOR ALL USING (true) WITH CHECK (true);

-- Enable Realtime for live order tracking & dispatch updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
ALTER PUBLICATION supabase_realtime ADD TABLE public.food_items;
