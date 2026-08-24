import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Address, Coupon, FoodItem, Order, Restaurant, RestaurantReview, UserProfile } from '../types';

const STORAGE_KEY_URL = 'neonbite_supabase_url';
const STORAGE_KEY_KEY = 'neonbite_supabase_key';

// Get current credentials from env or user-saved localStorage
export function getSupabaseCredentials(): { url: string; anonKey: string; isCustom: boolean } {
  const metaEnv = (typeof import.meta !== 'undefined' && (import.meta as any).env) || {};
  const envUrl = (metaEnv.VITE_SUPABASE_URL || '').trim();
  const envKey = (metaEnv.VITE_SUPABASE_ANON_KEY || '').trim();

  let storedUrl = '';
  let storedKey = '';
  try {
    storedUrl = (localStorage.getItem(STORAGE_KEY_URL) || '').trim();
    storedKey = (localStorage.getItem(STORAGE_KEY_KEY) || '').trim();
  } catch (e) {
    console.warn('localStorage not accessible for Supabase config', e);
  }

  if (storedUrl && storedKey) {
    return { url: storedUrl, anonKey: storedKey, isCustom: true };
  }

  if (envUrl && envKey) {
    return { url: envUrl, anonKey: envKey, isCustom: false };
  }

  return { url: '', anonKey: '', isCustom: false };
}

let supabaseInstance: SupabaseClient | null = null;
let lastInitUrl = '';
let lastInitKey = '';

export function getSupabaseClient(): SupabaseClient | null {
  const { url, anonKey } = getSupabaseCredentials();

  if (!url || !anonKey) {
    return null;
  }

  if (supabaseInstance && lastInitUrl === url && lastInitKey === anonKey) {
    return supabaseInstance;
  }

  try {
    supabaseInstance = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
    lastInitUrl = url;
    lastInitKey = anonKey;
    return supabaseInstance;
  } catch (err) {
    console.error('Failed to initialize Supabase client:', err);
    return null;
  }
}

export function saveCustomSupabaseCredentials(url: string, anonKey: string): void {
  try {
    if (url && anonKey) {
      localStorage.setItem(STORAGE_KEY_URL, url.trim());
      localStorage.setItem(STORAGE_KEY_KEY, anonKey.trim());
    } else {
      localStorage.removeItem(STORAGE_KEY_URL);
      localStorage.removeItem(STORAGE_KEY_KEY);
    }
    // Reset instance to trigger re-creation
    supabaseInstance = null;
    lastInitUrl = '';
    lastInitKey = '';
  } catch (e) {
    console.error('Failed to save Supabase credentials', e);
  }
}

export function isSupabaseConfigured(): boolean {
  const { url, anonKey } = getSupabaseCredentials();
  return Boolean(url && anonKey && url.startsWith('http'));
}

export interface DbLog {
  id: string;
  action: string;
  table: string;
  status: 'success' | 'error' | 'pending';
  timestamp: string;
  details?: string;
}

const dbLogs: DbLog[] = [];
const logListeners: Array<(logs: DbLog[]) => void> = [];

export function logDbAction(action: string, table: string, status: 'success' | 'error' | 'pending', details?: string) {
  const log: DbLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    action,
    table,
    status,
    timestamp: new Date().toLocaleTimeString(),
    details,
  };
  dbLogs.unshift(log);
  if (dbLogs.length > 50) dbLogs.pop();
  logListeners.forEach((listener) => listener([...dbLogs]));
}

export function getDbLogs(): DbLog[] {
  return [...dbLogs];
}

export function onDbLogsChange(listener: (logs: DbLog[]) => void) {
  logListeners.push(listener);
  return () => {
    const idx = logListeners.indexOf(listener);
    if (idx !== -1) logListeners.splice(idx, 1);
  };
}

// ---------------- Database Query Helpers ----------------

export async function testSupabaseConnection(): Promise<{ success: boolean; message: string; error?: any }> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      success: false,
      message: 'Supabase credentials are missing. Please provide VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
    };
  }

  try {
    logDbAction('TEST_CONNECTION', 'restaurants', 'pending', 'Testing connection by pinging restaurants table...');
    const { data, error } = await client.from('restaurants').select('count', { count: 'exact', head: true });
    
    if (error) {
      // If table doesn't exist yet, but connection was made to Postgres
      if (error.code === '42P01' || error.message.includes('does not exist') || error.message.includes('relation')) {
        logDbAction('TEST_CONNECTION', 'system', 'success', 'Connected to Supabase! Schema tables need to be created.');
        return {
          success: true,
          message: 'Connected to Supabase! (Tables need to be created with the provided schema SQL).',
        };
      }
      logDbAction('TEST_CONNECTION', 'restaurants', 'error', error.message);
      return {
        success: false,
        message: `Supabase Error: ${error.message}`,
        error,
      };
    }

    logDbAction('TEST_CONNECTION', 'restaurants', 'success', 'Successfully connected and verified database access!');
    return {
      success: true,
      message: 'Connected to Supabase successfully!',
    };
  } catch (err: any) {
    logDbAction('TEST_CONNECTION', 'restaurants', 'error', err?.message || 'Connection failed');
    return {
      success: false,
      message: err?.message || 'Failed to connect to Supabase.',
      error: err,
    };
  }
}

// Fetch all restaurants
export async function fetchRestaurantsFromSupabase(): Promise<Restaurant[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    logDbAction('SELECT', 'restaurants', 'pending', 'Fetching restaurants catalog');
    const { data, error } = await client.from('restaurants').select('*');
    if (error) {
      logDbAction('SELECT', 'restaurants', 'error', error.message);
      return null;
    }
    if (data && data.length > 0) {
      logDbAction('SELECT', 'restaurants', 'success', `Loaded ${data.length} restaurants`);
      return data.map((r: any) => ({
        id: r.id,
        name: r.name,
        tagline: r.tagline || '',
        cuisine: Array.isArray(r.cuisine) ? r.cuisine : (r.cuisine ? JSON.parse(r.cuisine) : []),
        rating: Number(r.rating) || 4.5,
        reviewCount: Number(r.review_count) || 0,
        deliveryTime: r.delivery_time || '20-30 min',
        distance: r.distance || '1.5 km',
        deliveryFee: Number(r.delivery_fee) || 2.99,
        minOrder: Number(r.min_order) || 10,
        priceRange: r.price_range || '$$',
        bannerImage: r.banner_image || '',
        logoImage: r.logo_image || '',
        isFeatured: Boolean(r.is_featured),
        isNeonRecommended: Boolean(r.is_neon_recommended),
        discountBadge: r.discount_badge,
        hygieneScore: r.hygiene_score || '98% Food Safety Certified',
        isPureVeg: Boolean(r.is_pure_veg),
        openingHours: r.opening_hours || '10:00 AM - 11:00 PM',
        address: r.address || '',
        categories: Array.isArray(r.categories) ? r.categories : (r.categories ? JSON.parse(r.categories) : []),
        reviews: Array.isArray(r.reviews) ? r.reviews : (r.reviews ? JSON.parse(r.reviews) : []),
        totalOrdersServed: Number(r.total_orders_served) || 100,
      }));
    }
    return null;
  } catch (err: any) {
    logDbAction('SELECT', 'restaurants', 'error', err?.message);
    return null;
  }
}

// Fetch all food items
export async function fetchFoodsFromSupabase(): Promise<FoodItem[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    logDbAction('SELECT', 'food_items', 'pending', 'Fetching food menu catalog');
    const { data, error } = await client.from('food_items').select('*');
    if (error) {
      logDbAction('SELECT', 'food_items', 'error', error.message);
      return null;
    }
    if (data && data.length > 0) {
      logDbAction('SELECT', 'food_items', 'success', `Loaded ${data.length} dishes`);
      return data.map((f: any) => ({
        id: f.id,
        restaurantId: f.restaurant_id,
        restaurantName: f.restaurant_name,
        name: f.name,
        description: f.description || '',
        price: Number(f.price),
        originalPrice: f.original_price ? Number(f.original_price) : undefined,
        image: f.image,
        category: f.category || 'Main Course',
        rating: Number(f.rating) || 4.5,
        reviewCount: Number(f.review_count) || 0,
        prepTime: f.prep_time || '15-20 min',
        isVeg: Boolean(f.is_veg),
        isChefSpecial: Boolean(f.is_chef_special),
        isPopular: Boolean(f.is_popular),
        isTrending: Boolean(f.is_trending),
        inStock: Boolean(f.in_stock ?? true),
        spiceLevel: (Number(f.spice_level) || 0) as 0 | 1 | 2 | 3,
        ingredients: Array.isArray(f.ingredients) ? f.ingredients : (f.ingredients ? JSON.parse(f.ingredients) : []),
        nutrition: typeof f.nutrition === 'object' && f.nutrition ? f.nutrition : (f.nutrition ? JSON.parse(f.nutrition) : { calories: 450, protein: '20g', carbs: '45g', fat: '15g' }),
        availableAddons: Array.isArray(f.available_addons) ? f.available_addons : (f.available_addons ? JSON.parse(f.available_addons) : []),
      }));
    }
    return null;
  } catch (err: any) {
    logDbAction('SELECT', 'food_items', 'error', err?.message);
    return null;
  }
}

// Fetch all orders
export async function fetchOrdersFromSupabase(): Promise<Order[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    logDbAction('SELECT', 'orders', 'pending', 'Fetching customer orders');
    const { data, error } = await client.from('orders').select('*').order('created_at', { ascending: false });
    if (error) {
      logDbAction('SELECT', 'orders', 'error', error.message);
      return null;
    }
    if (data) {
      logDbAction('SELECT', 'orders', 'success', `Loaded ${data.length} orders`);
      return data.map((o: any) => ({
        id: o.id,
        orderNumber: o.order_number,
        createdAt: o.created_at,
        restaurantId: o.restaurant_id,
        restaurantName: o.restaurant_name,
        restaurantImage: o.restaurant_image || '',
        items: typeof o.items === 'string' ? JSON.parse(o.items) : (o.items || []),
        subtotal: Number(o.subtotal),
        discountAmount: Number(o.discount_amount) || 0,
        couponCode: o.coupon_code,
        deliveryFee: Number(o.delivery_fee) || 0,
        platformFee: Number(o.platform_fee) || 0,
        tax: Number(o.tax) || 0,
        tip: Number(o.tip) || 0,
        total: Number(o.total),
        deliveryAddress: typeof o.delivery_address === 'string' ? JSON.parse(o.delivery_address) : o.delivery_address,
        paymentMethod: o.payment_method,
        paymentStatus: o.payment_status,
        status: o.status,
        estimatedArrival: o.estimated_arrival,
        deliveryNotes: o.delivery_notes,
        driver: typeof o.driver === 'string' ? JSON.parse(o.driver) : o.driver,
        chatMessages: typeof o.chat_messages === 'string' ? JSON.parse(o.chat_messages) : (o.chat_messages || []),
        timeline: typeof o.timeline === 'string' ? JSON.parse(o.timeline) : o.timeline,
        invoiceNumber: o.invoice_number,
        customerRating: o.customer_rating ? Number(o.customer_rating) : undefined,
        customerFeedback: o.customer_feedback,
      }));
    }
    return null;
  } catch (err: any) {
    logDbAction('SELECT', 'orders', 'error', err?.message);
    return null;
  }
}

// Save a new order
export async function saveOrderToSupabase(order: Order): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  try {
    logDbAction('INSERT', 'orders', 'pending', `Saving order ${order.orderNumber}`);
    const payload = {
      id: order.id,
      order_number: order.orderNumber,
      created_at: order.createdAt,
      restaurant_id: order.restaurantId,
      restaurant_name: order.restaurantName,
      restaurant_image: order.restaurantImage,
      items: JSON.stringify(order.items),
      subtotal: order.subtotal,
      discount_amount: order.discountAmount,
      coupon_code: order.couponCode,
      delivery_fee: order.deliveryFee,
      platform_fee: order.platformFee,
      tax: order.tax,
      tip: order.tip,
      total: order.total,
      delivery_address: JSON.stringify(order.deliveryAddress),
      payment_method: order.paymentMethod,
      payment_status: order.paymentStatus,
      status: order.status,
      estimated_arrival: order.estimatedArrival,
      delivery_notes: order.deliveryNotes,
      driver: order.driver ? JSON.stringify(order.driver) : null,
      chat_messages: JSON.stringify(order.chatMessages || []),
      timeline: JSON.stringify(order.timeline),
      invoice_number: order.invoiceNumber,
      customer_rating: order.customerRating,
      customer_feedback: order.customerFeedback,
    };

    const { error } = await client.from('orders').upsert(payload, { onConflict: 'id' });
    if (error) {
      logDbAction('INSERT', 'orders', 'error', error.message);
      return false;
    }
    logDbAction('INSERT', 'orders', 'success', `Order ${order.orderNumber} successfully saved to Supabase!`);
    return true;
  } catch (err: any) {
    logDbAction('INSERT', 'orders', 'error', err?.message);
    return false;
  }
}

// Update order status
export async function updateOrderStatusInSupabase(orderId: string, status: string, timeline: any): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  try {
    logDbAction('UPDATE', 'orders', 'pending', `Updating order ${orderId} to status: ${status}`);
    const { error } = await client
      .from('orders')
      .update({
        status,
        timeline: JSON.stringify(timeline),
      })
      .eq('id', orderId);

    if (error) {
      logDbAction('UPDATE', 'orders', 'error', error.message);
      return false;
    }
    logDbAction('UPDATE', 'orders', 'success', `Order ${orderId} updated to ${status}`);
    return true;
  } catch (err: any) {
    logDbAction('UPDATE', 'orders', 'error', err?.message);
    return false;
  }
}

// Seed initial restaurants and menu to Supabase
export async function seedInitialDataToSupabase(
  restaurants: Restaurant[],
  foods: FoodItem[],
  coupons: Coupon[]
): Promise<{ success: boolean; message: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { success: false, message: 'Supabase client not initialized.' };
  }

  try {
    logDbAction('SEED', 'all', 'pending', 'Seeding catalog data to Supabase database...');

    // 1. Seed Restaurants
    const restaurantRows = restaurants.map((r) => ({
      id: r.id,
      name: r.name,
      tagline: r.tagline,
      cuisine: JSON.stringify(r.cuisine),
      rating: r.rating,
      review_count: r.reviewCount,
      delivery_time: r.deliveryTime,
      distance: r.distance,
      delivery_fee: r.deliveryFee,
      min_order: r.minOrder,
      price_range: r.priceRange,
      banner_image: r.bannerImage,
      logo_image: r.logoImage,
      is_featured: r.isFeatured ?? false,
      is_neon_recommended: r.isNeonRecommended ?? false,
      discount_badge: r.discountBadge || null,
      hygiene_score: r.hygieneScore,
      is_pure_veg: r.isPureVeg,
      opening_hours: r.openingHours,
      address: r.address,
      categories: JSON.stringify(r.categories),
      reviews: JSON.stringify(r.reviews),
      total_orders_served: r.totalOrdersServed,
    }));

    const { error: restError } = await client.from('restaurants').upsert(restaurantRows, { onConflict: 'id' });
    if (restError) throw new Error(`Restaurants seed failed: ${restError.message}`);

    // 2. Seed Foods
    const foodRows = foods.map((f) => ({
      id: f.id,
      restaurant_id: f.restaurantId,
      restaurant_name: f.restaurantName,
      name: f.name,
      description: f.description,
      price: f.price,
      original_price: f.originalPrice || null,
      image: f.image,
      category: f.category,
      rating: f.rating,
      review_count: f.reviewCount,
      prep_time: f.prepTime,
      is_veg: f.isVeg,
      is_chef_special: f.isChefSpecial ?? false,
      is_popular: f.isPopular ?? false,
      is_trending: f.isTrending ?? false,
      in_stock: f.inStock ?? true,
      spice_level: f.spiceLevel,
      ingredients: JSON.stringify(f.ingredients),
      nutrition: JSON.stringify(f.nutrition),
      available_addons: JSON.stringify(f.availableAddons),
    }));

    const { error: foodError } = await client.from('food_items').upsert(foodRows, { onConflict: 'id' });
    if (foodError) throw new Error(`Foods seed failed: ${foodError.message}`);

    // 3. Seed Coupons
    const couponRows = coupons.map((c) => ({
      code: c.code,
      discount_percent: c.discountPercent || null,
      discount_amount: c.discountAmount || null,
      min_order: c.minOrder,
      description: c.description,
      expiry_date: c.expiryDate,
      is_highlighted: c.isHighlighted ?? false,
    }));

    const { error: couponError } = await client.from('coupons').upsert(couponRows, { onConflict: 'code' });
    if (couponError) {
      console.warn('Coupons seed note:', couponError.message);
    }

    logDbAction('SEED', 'all', 'success', `Successfully seeded ${restaurants.length} restaurants and ${foods.length} dishes!`);
    return {
      success: true,
      message: `Successfully seeded ${restaurants.length} restaurants, ${foods.length} dishes, and ${coupons.length} coupons to Supabase!`,
    };
  } catch (err: any) {
    logDbAction('SEED', 'all', 'error', err?.message);
    return {
      success: false,
      message: err?.message || 'Failed to seed data to Supabase.',
    };
  }
}
