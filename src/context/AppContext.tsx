import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  Address,
  AppNotification,
  CartItem,
  Coupon,
  DriverInfo,
  FoodAddon,
  FoodItem,
  Order,
  OrderStatus,
  Restaurant,
  UserProfile,
  UserRole,
} from '../types';
import { MOCK_COUPONS, MOCK_DRIVER, MOCK_FOODS, MOCK_RESTAURANTS } from '../data/mockData';
import {
  fetchFoodsFromSupabase,
  fetchOrdersFromSupabase,
  fetchRestaurantsFromSupabase,
  getDbLogs,
  getSupabaseClient,
  getSupabaseCredentials,
  isSupabaseConfigured,
  logDbAction,
  onDbLogsChange,
  saveCustomSupabaseCredentials,
  saveOrderToSupabase,
  seedInitialDataToSupabase,
  testSupabaseConnection,
  updateOrderStatusInSupabase,
  DbLog,
} from '../lib/supabase';

interface AppContextType {
  // Auth & Profile
  user: UserProfile | null;
  isLoggedIn: boolean;
  login: (email: string, pass?: string) => Promise<boolean>;
  register: (name: string, email: string, phone: string, pass?: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (data: Partial<UserProfile>) => void;
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  deviceMode: 'mobile' | 'fullscreen';
  setDeviceMode: (mode: 'mobile' | 'fullscreen') => void;

  // Catalog
  restaurants: Restaurant[];
  foods: FoodItem[];
  addRestaurantFood: (food: FoodItem) => void;
  updateRestaurantFood: (food: FoodItem) => void;
  toggleFoodStock: (foodId: string) => void;
  addRestaurant: (restaurant: Restaurant) => void;

  // Cart
  cart: CartItem[];
  addToCart: (food: FoodItem, quantity?: number, addons?: FoodAddon[], spiceLevel?: 0 | 1 | 2 | 3, notes?: string) => void;
  updateCartItemQuantity: (itemId: string, delta: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  tipAmount: number;
  setTipAmount: (tip: number) => void;
  cartTotals: {
    subtotal: number;
    discountAmount: number;
    deliveryFee: number;
    platformFee: number;
    tax: number;
    tip: number;
    total: number;
    itemCount: number;
  };

  // Orders
  orders: Order[];
  activeOrder: Order | null;
  setActiveOrderId: (orderId: string | null) => void;
  placeOrder: (
    address: Address,
    paymentMethod: 'credit_card' | 'debit_card' | 'upi' | 'wallet' | 'cash_on_delivery',
    deliveryNotes?: string
  ) => Promise<Order>;
  cancelOrder: (orderId: string, reason?: string) => void;
  rateOrder: (orderId: string, rating: number, feedback?: string) => void;
  sendOrderChatMessage: (orderId: string, text: string) => void;
  advanceOrderStatus: (orderId: string, newStatus?: OrderStatus) => void;

  // Favorites
  favoriteRestaurantIds: string[];
  favoriteFoodIds: string[];
  toggleFavoriteRestaurant: (id: string) => void;
  toggleFavoriteFood: (id: string) => void;

  // Addresses
  addresses: Address[];
  selectedAddress: Address;
  addAddress: (address: Omit<Address, 'id'>) => void;
  deleteAddress: (id: string) => void;
  setSelectedAddress: (addr: Address) => void;

  // Notifications
  notifications: AppNotification[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  unreadNotificationsCount: number;

  // Supabase Backend Integration
  supabaseStatus: 'connected' | 'checking' | 'disconnected' | 'error';
  supabaseConfig: { url: string; anonKey: string; isCustom: boolean };
  saveSupabaseConfig: (url: string, key: string) => Promise<{ success: boolean; message: string }>;
  syncDataWithSupabase: () => Promise<{ success: boolean; message: string }>;
  seedSupabaseDatabase: () => Promise<{ success: boolean; message: string }>;
  showSupabaseModal: boolean;
  setShowSupabaseModal: (show: boolean) => void;

  // Navigation State
  activeTab: 'home' | 'search' | 'cart' | 'orders' | 'profile';
  setActiveTab: (tab: 'home' | 'search' | 'cart' | 'orders' | 'profile') => void;
  selectedRestaurantId: string | null;
  setSelectedRestaurantId: (id: string | null) => void;
  selectedFoodForModal: FoodItem | null;
  setSelectedFoodForModal: (food: FoodItem | null) => void;
  showLiveTracking: boolean;
  setShowLiveTracking: (show: boolean) => void;
  showCheckout: boolean;
  setShowCheckout: (show: boolean) => void;
  showCartDrawer: boolean;
  setShowCartDrawer: (show: boolean) => void;
  showAuthModal: boolean;
  setShowAuthModal: (show: boolean) => void;
  showNotificationsModal: boolean;
  setShowNotificationsModal: (show: boolean) => void;
  showAddressModal: boolean;
  setShowAddressModal: (show: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategoryFilter: string | null;
  setSelectedCategoryFilter: (cat: string | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const INITIAL_ADDRESSES: Address[] = [
  {
    id: 'addr-1',
    label: 'Home',
    street: '404 Neon Cyber Tower, Penthouse B',
    apartment: 'Floor 42',
    city: 'San Francisco',
    zip: '94105',
    isDefault: true,
    coordinates: { lat: 37.7749, lng: -122.4194 },
  },
  {
    id: 'addr-2',
    label: 'Work',
    street: '888 Matrix Quantum Plaza, Suite 300',
    apartment: 'Building A',
    city: 'San Francisco',
    zip: '94107',
    isDefault: false,
    coordinates: { lat: 37.7833, lng: -122.4167 },
  },
];

const INITIAL_USER: UserProfile = {
  id: 'usr-101',
  name: 'Kai CyberVance',
  email: 'kai.vance@neonbite.io',
  phone: '+1 (555) 749-0192',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  role: 'customer',
  tier: 'Neon Gold',
  points: 1250,
  walletBalance: 84.5,
  savedAddresses: INITIAL_ADDRESSES,
  defaultAddressId: 'addr-1',
  favoriteRestaurantIds: ['rest-1', 'rest-3'],
  favoriteFoodIds: ['food-101', 'food-201'],
};

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: '⚡ 50% Flash Offer Unlocked!',
    message: 'Use code NEON50 for up to $12 off on your favourite smash burgers.',
    timestamp: '10m ago',
    type: 'promo',
    isRead: false,
  },
  {
    id: 'notif-2',
    title: '🌟 +150 Neon Points Credited',
    message: 'Thank you for your review on CyberBite Gourmet Burgers!',
    timestamp: '2h ago',
    type: 'reward',
    isRead: false,
  },
  {
    id: 'notif-3',
    title: '🛵 Order #NB-8921 Delivered',
    message: 'Your Hot Honey Cyber Pepperoni was delivered safely. Enjoy your meal!',
    timestamp: 'Yesterday',
    type: 'order',
    isRead: true,
  },
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // State Initialization from LocalStorage or Defaults
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('neonbite_user');
    return saved ? JSON.parse(saved) : INITIAL_USER;
  });

  const [activeRole, setActiveRole] = useState<UserRole>('customer');
  const [deviceMode, setDeviceMode] = useState<'mobile' | 'fullscreen'>('mobile');

  const [restaurants, setRestaurants] = useState<Restaurant[]>(() => {
    const saved = localStorage.getItem('neonbite_restaurants');
    return saved ? JSON.parse(saved) : MOCK_RESTAURANTS;
  });

  const [foods, setFoods] = useState<FoodItem[]>(() => {
    const saved = localStorage.getItem('neonbite_foods');
    return saved ? JSON.parse(saved) : MOCK_FOODS;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('neonbite_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [tipAmount, setTipAmount] = useState<number>(3.0);

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('neonbite_orders');
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: 'ord-901',
            orderNumber: 'NB-8921',
            createdAt: '2026-08-23T19:30:00Z',
            restaurantId: 'rest-3',
            restaurantName: 'Lumina Wood-Fired Pizza',
            restaurantImage: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&auto=format&fit=crop&q=80',
            items: [
              {
                id: 'ci-prev-1',
                foodId: 'food-301',
                food: MOCK_FOODS[4],
                quantity: 1,
                selectedAddons: [],
                spiceLevel: 2,
                itemTotal: 18.99,
              },
            ],
            subtotal: 18.99,
            discountAmount: 5.0,
            couponCode: 'LUMINA10',
            deliveryFee: 2.49,
            platformFee: 0.99,
            tax: 1.62,
            tip: 3.0,
            total: 22.09,
            deliveryAddress: INITIAL_ADDRESSES[0],
            paymentMethod: 'credit_card',
            paymentStatus: 'paid',
            status: 'Delivered',
            estimatedArrival: 'Delivered',
            timeline: {
              confirmedAt: '07:30 PM',
              preparingAt: '07:35 PM',
              pickedUpAt: '07:48 PM',
              onTheWayAt: '07:50 PM',
              deliveredAt: '08:02 PM',
            },
            invoiceNumber: 'INV-2026-8921',
            driver: MOCK_DRIVER,
            chatMessages: [
              {
                id: 'msg-1',
                sender: 'driver',
                text: 'Hey! I have picked up your pizza. Arriving in 10 mins!',
                timestamp: '07:52 PM',
              },
              {
                id: 'msg-2',
                sender: 'user',
                text: 'Awesome, thanks! Please leave it on the porch table.',
                timestamp: '07:53 PM',
              },
            ],
            customerRating: 5,
            customerFeedback: 'Crispy hot pizza and super fast delivery!',
          },
        ];
  });

  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);

  const [addresses, setAddresses] = useState<Address[]>(INITIAL_ADDRESSES);
  const [selectedAddress, setSelectedAddress] = useState<Address>(INITIAL_ADDRESSES[0]);

  const [favoriteRestaurantIds, setFavoriteRestaurantIds] = useState<string[]>(
    user?.favoriteRestaurantIds || ['rest-1', 'rest-3']
  );
  const [favoriteFoodIds, setFavoriteFoodIds] = useState<string[]>(
    user?.favoriteFoodIds || ['food-101', 'food-201']
  );

  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);

  // Supabase state
  const [supabaseStatus, setSupabaseStatus] = useState<'connected' | 'checking' | 'disconnected' | 'error'>(
    isSupabaseConfigured() ? 'checking' : 'disconnected'
  );
  const [supabaseConfig, setSupabaseConfig] = useState(getSupabaseCredentials());
  const [showSupabaseModal, setShowSupabaseModal] = useState<boolean>(false);

  // Navigation State
  const [activeTab, setActiveTab] = useState<'home' | 'search' | 'cart' | 'orders' | 'profile'>('home');
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string | null>(null);
  const [selectedFoodForModal, setSelectedFoodForModal] = useState<FoodItem | null>(null);
  const [showLiveTracking, setShowLiveTracking] = useState<boolean>(false);
  const [showCheckout, setShowCheckout] = useState<boolean>(false);
  const [showCartDrawer, setShowCartDrawer] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState<boolean>(false);
  const [showAddressModal, setShowAddressModal] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);

  // Persistence effects
  useEffect(() => {
    if (user) localStorage.setItem('neonbite_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('neonbite_restaurants', JSON.stringify(restaurants));
  }, [restaurants]);

  useEffect(() => {
    localStorage.setItem('neonbite_foods', JSON.stringify(foods));
  }, [foods]);

  useEffect(() => {
    localStorage.setItem('neonbite_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('neonbite_orders', JSON.stringify(orders));
  }, [orders]);

  // Initial Supabase connection check & data pull
  useEffect(() => {
    const initSupabase = async () => {
      const config = getSupabaseCredentials();
      setSupabaseConfig(config);

      if (!config.url || !config.anonKey) {
        setSupabaseStatus('disconnected');
        return;
      }

      setSupabaseStatus('checking');
      const testRes = await testSupabaseConnection();

      if (testRes.success) {
        setSupabaseStatus('connected');
        // Fetch fresh data from Supabase
        try {
          const [remoteRest, remoteFoods, remoteOrders] = await Promise.all([
            fetchRestaurantsFromSupabase(),
            fetchFoodsFromSupabase(),
            fetchOrdersFromSupabase(),
          ]);

          if (remoteRest && remoteRest.length > 0) setRestaurants(remoteRest);
          if (remoteFoods && remoteFoods.length > 0) setFoods(remoteFoods);
          if (remoteOrders && remoteOrders.length > 0) setOrders(remoteOrders);
        } catch (e) {
          console.warn('Could not pull initial Supabase data:', e);
        }
      } else {
        setSupabaseStatus('error');
      }
    };

    initSupabase();
  }, []);

  // Supabase Realtime channel setup for Orders
  useEffect(() => {
    const client = getSupabaseClient();
    if (!client || supabaseStatus !== 'connected') return;

    try {
      const channel = client
        .channel('public:orders')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'orders' },
          (payload: any) => {
            logDbAction('REALTIME_EVENT', 'orders', 'success', `Received real-time event: ${payload.eventType}`);
            if (payload.eventType === 'INSERT') {
              const newOrd = payload.new;
              setOrders((prev) => {
                if (prev.some((o) => o.id === newOrd.id)) return prev;
                return [
                  {
                    ...newOrd,
                    items: typeof newOrd.items === 'string' ? JSON.parse(newOrd.items) : newOrd.items,
                    deliveryAddress:
                      typeof newOrd.delivery_address === 'string'
                        ? JSON.parse(newOrd.delivery_address)
                        : newOrd.delivery_address,
                    timeline: typeof newOrd.timeline === 'string' ? JSON.parse(newOrd.timeline) : newOrd.timeline,
                    driver: typeof newOrd.driver === 'string' ? JSON.parse(newOrd.driver) : newOrd.driver,
                    chatMessages:
                      typeof newOrd.chat_messages === 'string'
                        ? JSON.parse(newOrd.chat_messages)
                        : newOrd.chat_messages || [],
                  },
                  ...prev,
                ];
              });
            } else if (payload.eventType === 'UPDATE') {
              const updated = payload.new;
              setOrders((prev) =>
                prev.map((o) => {
                  if (o.id !== updated.id) return o;
                  return {
                    ...o,
                    status: updated.status || o.status,
                    timeline: updated.timeline
                      ? typeof updated.timeline === 'string'
                        ? JSON.parse(updated.timeline)
                        : updated.timeline
                      : o.timeline,
                  };
                })
              );
            }
          }
        )
        .subscribe();

      return () => {
        client.removeChannel(channel);
      };
    } catch (e) {
      console.warn('Realtime channel error:', e);
    }
  }, [supabaseStatus]);

  // Live order automatic simulation ticker
  const activeOrder = useMemo(() => {
    if (activeOrderId) {
      return orders.find((o) => o.id === activeOrderId) || null;
    }
    const currentActive = orders.find(
      (o) => o.status !== 'Delivered' && o.status !== 'Cancelled'
    );
    return currentActive || orders[0] || null;
  }, [orders, activeOrderId]);

  // Simulation timer for active orders: automatically moves order forward smoothly
  useEffect(() => {
    if (!activeOrder || activeOrder.status === 'Delivered' || activeOrder.status === 'Cancelled') {
      return;
    }

    const timer = setInterval(() => {
      setOrders((prevOrders) =>
        prevOrders.map((ord) => {
          if (ord.id !== activeOrder.id) return ord;

          const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

          if (ord.status === 'Order Confirmed') {
            const updatedTimeline = { ...ord.timeline, preparingAt: nowStr };
            if (supabaseStatus === 'connected') {
              updateOrderStatusInSupabase(ord.id, 'Preparing', updatedTimeline);
            }
            return {
              ...ord,
              status: 'Preparing',
              estimatedArrival: '18-22 min',
              timeline: updatedTimeline,
            };
          } else if (ord.status === 'Preparing') {
            const updatedTimeline = { ...ord.timeline, pickedUpAt: nowStr };
            if (supabaseStatus === 'connected') {
              updateOrderStatusInSupabase(ord.id, 'Picked Up', updatedTimeline);
            }
            return {
              ...ord,
              status: 'Picked Up',
              estimatedArrival: '12-15 min',
              driver: ord.driver || MOCK_DRIVER,
              timeline: updatedTimeline,
            };
          } else if (ord.status === 'Picked Up') {
            const updatedTimeline = { ...ord.timeline, onTheWayAt: nowStr };
            if (supabaseStatus === 'connected') {
              updateOrderStatusInSupabase(ord.id, 'On the Way', updatedTimeline);
            }
            return {
              ...ord,
              status: 'On the Way',
              estimatedArrival: '6-8 min',
              timeline: updatedTimeline,
            };
          } else if (ord.status === 'On the Way') {
            const updatedTimeline = { ...ord.timeline, deliveredAt: nowStr };
            if (supabaseStatus === 'connected') {
              updateOrderStatusInSupabase(ord.id, 'Delivered', updatedTimeline);
            }
            return {
              ...ord,
              status: 'Delivered',
              estimatedArrival: 'Delivered just now',
              timeline: updatedTimeline,
            };
          }
          return ord;
        })
      );
    }, 14000); // Progresses smoothly every 14 seconds for a dynamic live demo

    return () => clearInterval(timer);
  }, [activeOrder, supabaseStatus]);

  // Auth Methods
  const login = async (email: string) => {
    const newUser: UserProfile = {
      ...INITIAL_USER,
      email: email || INITIAL_USER.email,
      name: email.split('@')[0] || 'Cyber User',
    };
    setUser(newUser);
    setShowAuthModal(false);
    return true;
  };

  const register = async (name: string, email: string, phone: string) => {
    const newUser: UserProfile = {
      ...INITIAL_USER,
      name: name || 'New Neon Citizen',
      email: email || 'user@neonbite.io',
      phone: phone || '+1 (555) 000-0000',
    };
    setUser(newUser);
    setShowAuthModal(false);
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('neonbite_user');
  };

  const updateProfile = (data: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...data };
    setUser(updated);
  };

  // Cart Calculations
  const cartTotals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + item.itemTotal, 0);
    const firstItemRestId = cart[0]?.food.restaurantId;
    const rest = restaurants.find((r) => r.id === firstItemRestId);
    let deliveryFee = subtotal > 0 ? (rest ? rest.deliveryFee : 1.99) : 0;
    const platformFee = subtotal > 0 ? 0.99 : 0;
    const tax = Number((subtotal * 0.0825).toFixed(2));

    let discountAmount = 0;
    if (appliedCoupon && subtotal >= appliedCoupon.minOrder) {
      if (appliedCoupon.discountPercent) {
        discountAmount = (subtotal * appliedCoupon.discountPercent) / 100;
      } else if (appliedCoupon.discountAmount) {
        discountAmount = appliedCoupon.discountAmount;
      }
    }

    if (appliedCoupon?.code === 'FREEDEL') {
      deliveryFee = 0;
    }

    discountAmount = Math.min(discountAmount, subtotal);
    const total = Math.max(0, subtotal - discountAmount + deliveryFee + platformFee + tax + tipAmount);
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    return {
      subtotal: Number(subtotal.toFixed(2)),
      discountAmount: Number(discountAmount.toFixed(2)),
      deliveryFee: Number(deliveryFee.toFixed(2)),
      platformFee: Number(platformFee.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      tip: Number(tipAmount.toFixed(2)),
      total: Number(total.toFixed(2)),
      itemCount,
    };
  }, [cart, appliedCoupon, tipAmount, restaurants]);

  // Cart actions
  const addToCart = (
    food: FoodItem,
    quantity = 1,
    addons: FoodAddon[] = [],
    spiceLevel: 0 | 1 | 2 | 3 = 1,
    notes = ''
  ) => {
    if (cart.length > 0 && cart[0].food.restaurantId !== food.restaurantId) {
      if (
        !window.confirm(
          `Your cart contains dishes from "${cart[0].food.restaurantName}". Starting a new order from "${food.restaurantName}" will clear existing items. Proceed?`
        )
      ) {
        return;
      }
      setCart([]);
    }

    const addonsCost = addons.reduce((sum, a) => sum + a.price, 0);
    const singlePrice = food.price + addonsCost;
    const itemTotal = singlePrice * quantity;

    const newItem: CartItem = {
      id: `cart-item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      foodId: food.id,
      food,
      quantity,
      selectedAddons: addons,
      spiceLevel,
      specialInstructions: notes,
      itemTotal: Number(itemTotal.toFixed(2)),
    };

    setCart((prev) => [...prev, newItem]);
    setShowCartDrawer(true);
  };

  const updateCartItemQuantity = (itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === itemId) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;
            const singlePrice = item.itemTotal / item.quantity;
            return {
              ...item,
              quantity: newQty,
              itemTotal: Number((singlePrice * newQty).toFixed(2)),
            };
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  const applyCoupon = (code: string) => {
    const found = MOCK_COUPONS.find((c) => c.code.toUpperCase() === code.trim().toUpperCase());
    if (!found) {
      return { success: false, message: 'Invalid promo code' };
    }
    if (cartTotals.subtotal < found.minOrder) {
      return {
        success: false,
        message: `Min. order of $${found.minOrder} required for ${found.code}`,
      };
    }
    setAppliedCoupon(found);
    return { success: true, message: `Promo code ${found.code} applied!` };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  // Place Order
  const placeOrder = async (
    address: Address,
    paymentMethod: 'credit_card' | 'debit_card' | 'upi' | 'wallet' | 'cash_on_delivery',
    deliveryNotes?: string
  ): Promise<Order> => {
    const orderNum = `NB-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: orderNum,
      createdAt: new Date().toISOString(),
      restaurantId: cart[0]?.food.restaurantId || 'rest-1',
      restaurantName: cart[0]?.food.restaurantName || 'CyberBite Gourmet Burgers',
      restaurantImage:
        cart[0]?.food.image ||
        'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&auto=format&fit=crop&q=80',
      items: [...cart],
      subtotal: cartTotals.subtotal,
      discountAmount: cartTotals.discountAmount,
      couponCode: appliedCoupon?.code,
      deliveryFee: cartTotals.deliveryFee,
      platformFee: cartTotals.platformFee,
      tax: cartTotals.tax,
      tip: cartTotals.tip,
      total: cartTotals.total,
      deliveryAddress: address,
      paymentMethod,
      paymentStatus: 'paid',
      status: 'Order Confirmed',
      estimatedArrival: '20-25 min',
      deliveryNotes,
      driver: MOCK_DRIVER,
      chatMessages: [
        {
          id: `msg-${Date.now()}`,
          sender: 'system',
          text: `Order ${orderNum} confirmed! Kitchen is prepping your neon feast.`,
          timestamp: nowTime,
        },
      ],
      timeline: {
        confirmedAt: nowTime,
      },
      invoiceNumber: `INV-2026-${orderNum.replace('NB-', '')}`,
    };

    // Update wallet if used
    if (paymentMethod === 'wallet' && user) {
      setUser({
        ...user,
        walletBalance: Math.max(0, user.walletBalance - cartTotals.total),
        points: user.points + Math.round(cartTotals.total * 10),
      });
    } else if (user) {
      setUser({
        ...user,
        points: user.points + Math.round(cartTotals.total * 10),
      });
    }

    // Persist to state
    setOrders((prev) => [newOrder, ...prev]);
    setActiveOrderId(newOrder.id);
    clearCart();
    setShowCheckout(false);
    setShowCartDrawer(false);
    setShowLiveTracking(true);

    // Save to Supabase
    if (supabaseStatus === 'connected') {
      saveOrderToSupabase(newOrder);
    }

    // Trigger celebration confetti
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#FF6B00', '#8B5CF6', '#22C55E', '#FFFFFF'],
    });

    // Add in-app notification
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: `⚡ Order ${orderNum} Placed!`,
      message: `Your food from ${newOrder.restaurantName} is now being prepared.`,
      timestamp: 'Just now',
      type: 'order',
      isRead: false,
      orderId: newOrder.id,
    };
    setNotifications((prev) => [newNotif, ...prev]);

    return newOrder;
  };

  const cancelOrder = (orderId: string, reason?: string) => {
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const newTimeline = { ...ord.timeline, cancelledAt: nowStr };
          if (supabaseStatus === 'connected') {
            updateOrderStatusInSupabase(ord.id, 'Cancelled', newTimeline);
          }
          return {
            ...ord,
            status: 'Cancelled',
            timeline: newTimeline,
            customerFeedback: reason || 'Cancelled by user',
          };
        }
        return ord;
      })
    );
  };

  const rateOrder = (orderId: string, rating: number, feedback?: string) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, customerRating: rating, customerFeedback: feedback } : ord))
    );
    if (user) {
      setUser({
        ...user,
        points: user.points + 50,
      });
    }
  };

  const sendOrderChatMessage = (orderId: string, text: string) => {
    const userMsg = {
      id: `msg-${Date.now()}`,
      sender: 'user' as const,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          return {
            ...ord,
            chatMessages: [...ord.chatMessages, userMsg],
          };
        }
        return ord;
      })
    );

    // Auto driver response simulation after 1.8 seconds
    setTimeout(() => {
      const driverReplies = [
        "Got it! I'm on the cyber bike right now, almost there!",
        "Thanks for the update! I will make sure your food is handled with care.",
        "Understood! Following your delivery instructions carefully.",
        "I'm at the signal right around the corner, 2 mins away!",
      ];
      const randomReply = driverReplies[Math.floor(Math.random() * driverReplies.length)];
      const driverMsg = {
        id: `msg-drv-${Date.now()}`,
        sender: 'driver' as const,
        text: randomReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setOrders((prev) =>
        prev.map((ord) => {
          if (ord.id === orderId) {
            return {
              ...ord,
              chatMessages: [...ord.chatMessages, driverMsg],
            };
          }
          return ord;
        })
      );
    }, 1800);
  };

  const advanceOrderStatus = (orderId: string, newStatus?: OrderStatus) => {
    const statusOrder: OrderStatus[] = [
      'Order Confirmed',
      'Preparing',
      'Picked Up',
      'On the Way',
      'Delivered',
    ];

    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id !== orderId) return ord;
        const currentIdx = statusOrder.indexOf(ord.status);
        const targetStatus = newStatus || (currentIdx < statusOrder.length - 1 ? statusOrder[currentIdx + 1] : ord.status);
        const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        const updatedTimeline = {
          ...ord.timeline,
          preparingAt: targetStatus === 'Preparing' ? nowStr : ord.timeline.preparingAt,
          pickedUpAt: targetStatus === 'Picked Up' ? nowStr : ord.timeline.pickedUpAt,
          onTheWayAt: targetStatus === 'On the Way' ? nowStr : ord.timeline.onTheWayAt,
          deliveredAt: targetStatus === 'Delivered' ? nowStr : ord.timeline.deliveredAt,
        };

        if (supabaseStatus === 'connected') {
          updateOrderStatusInSupabase(ord.id, targetStatus, updatedTimeline);
        }

        return {
          ...ord,
          status: targetStatus,
          timeline: updatedTimeline,
        };
      })
    );
  };

  // Favorites
  const toggleFavoriteRestaurant = (id: string) => {
    setFavoriteRestaurantIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      if (user) {
        setUser({ ...user, favoriteRestaurantIds: next });
      }
      return next;
    });
  };

  const toggleFavoriteFood = (id: string) => {
    setFavoriteFoodIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      if (user) {
        setUser({ ...user, favoriteFoodIds: next });
      }
      return next;
    });
  };

  // Addresses
  const addAddress = (addr: Omit<Address, 'id'>) => {
    const newAddress: Address = {
      ...addr,
      id: `addr-${Date.now()}`,
    };
    setAddresses((prev) => [...prev, newAddress]);
    if (addr.isDefault) {
      setSelectedAddress(newAddress);
    }
  };

  const deleteAddress = (id: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    if (selectedAddress.id === id && addresses.length > 1) {
      const fallback = addresses.find((a) => a.id !== id);
      if (fallback) setSelectedAddress(fallback);
    }
  };

  // Notifications
  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  // Multi-role catalog management
  const addRestaurantFood = (food: FoodItem) => {
    setFoods((prev) => [food, ...prev]);
  };

  const updateRestaurantFood = (updatedFood: FoodItem) => {
    setFoods((prev) => prev.map((f) => (f.id === updatedFood.id ? updatedFood : f)));
  };

  const toggleFoodStock = (foodId: string) => {
    setFoods((prev) => prev.map((f) => (f.id === foodId ? { ...f, inStock: !f.inStock } : f)));
  };

  const addRestaurant = (newRest: Restaurant) => {
    setRestaurants((prev) => [newRest, ...prev]);
  };

  // Supabase Backend Management Functions
  const saveSupabaseConfig = async (url: string, key: string) => {
    saveCustomSupabaseCredentials(url, key);
    const updatedConfig = getSupabaseCredentials();
    setSupabaseConfig(updatedConfig);

    if (!url || !key) {
      setSupabaseStatus('disconnected');
      return { success: true, message: 'Supabase configuration cleared. Running in local mode.' };
    }

    setSupabaseStatus('checking');
    const res = await testSupabaseConnection();
    if (res.success) {
      setSupabaseStatus('connected');
      // pull data
      const [remoteRest, remoteFoods, remoteOrders] = await Promise.all([
        fetchRestaurantsFromSupabase(),
        fetchFoodsFromSupabase(),
        fetchOrdersFromSupabase(),
      ]);
      if (remoteRest && remoteRest.length > 0) setRestaurants(remoteRest);
      if (remoteFoods && remoteFoods.length > 0) setFoods(remoteFoods);
      if (remoteOrders && remoteOrders.length > 0) setOrders(remoteOrders);
      return { success: true, message: 'Connected to Supabase successfully!' };
    } else {
      setSupabaseStatus('error');
      return { success: false, message: res.message || 'Failed to connect to Supabase.' };
    }
  };

  const syncDataWithSupabase = async () => {
    setSupabaseStatus('checking');
    const testRes = await testSupabaseConnection();
    if (!testRes.success) {
      setSupabaseStatus('error');
      return { success: false, message: testRes.message };
    }

    try {
      const [remoteRest, remoteFoods, remoteOrders] = await Promise.all([
        fetchRestaurantsFromSupabase(),
        fetchFoodsFromSupabase(),
        fetchOrdersFromSupabase(),
      ]);

      let pulledCount = 0;
      if (remoteRest && remoteRest.length > 0) {
        setRestaurants(remoteRest);
        pulledCount += remoteRest.length;
      }
      if (remoteFoods && remoteFoods.length > 0) {
        setFoods(remoteFoods);
        pulledCount += remoteFoods.length;
      }
      if (remoteOrders && remoteOrders.length > 0) {
        setOrders(remoteOrders);
        pulledCount += remoteOrders.length;
      }

      setSupabaseStatus('connected');
      return {
        success: true,
        message: `Synchronized successfully! Pulled ${pulledCount} records from Supabase.`,
      };
    } catch (e: any) {
      setSupabaseStatus('error');
      return { success: false, message: e?.message || 'Sync failed.' };
    }
  };

  const seedSupabaseDatabase = async () => {
    const res = await seedInitialDataToSupabase(restaurants, foods, MOCK_COUPONS);
    if (res.success) {
      setSupabaseStatus('connected');
    }
    return res;
  };

  return (
    <AppContext.Provider
      value={{
        user,
        isLoggedIn: !!user,
        login,
        register,
        logout,
        updateProfile,
        activeRole,
        setActiveRole,
        deviceMode,
        setDeviceMode,

        restaurants,
        foods,
        addRestaurantFood,
        updateRestaurantFood,
        toggleFoodStock,
        addRestaurant,

        cart,
        addToCart,
        updateCartItemQuantity,
        removeFromCart,
        clearCart,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        tipAmount,
        setTipAmount,
        cartTotals,

        orders,
        activeOrder,
        setActiveOrderId,
        placeOrder,
        cancelOrder,
        rateOrder,
        sendOrderChatMessage,
        advanceOrderStatus,

        favoriteRestaurantIds,
        favoriteFoodIds,
        toggleFavoriteRestaurant,
        toggleFavoriteFood,

        addresses,
        selectedAddress,
        addAddress,
        deleteAddress,
        setSelectedAddress,

        notifications,
        markNotificationRead,
        markAllNotificationsRead,
        unreadNotificationsCount,

        supabaseStatus,
        supabaseConfig,
        saveSupabaseConfig,
        syncDataWithSupabase,
        seedSupabaseDatabase,
        showSupabaseModal,
        setShowSupabaseModal,

        activeTab,
        setActiveTab,
        selectedRestaurantId,
        setSelectedRestaurantId,
        selectedFoodForModal,
        setSelectedFoodForModal,
        showLiveTracking,
        setShowLiveTracking,
        showCheckout,
        setShowCheckout,
        showCartDrawer,
        setShowCartDrawer,
        showAuthModal,
        setShowAuthModal,
        showNotificationsModal,
        setShowNotificationsModal,
        showAddressModal,
        setShowAddressModal,
        searchQuery,
        setSearchQuery,
        selectedCategoryFilter,
        setSelectedCategoryFilter,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
