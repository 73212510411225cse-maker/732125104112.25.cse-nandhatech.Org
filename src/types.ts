export type UserRole = 'customer' | 'restaurant' | 'driver' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  role: UserRole;
  tier: 'Neon Bronze' | 'Neon Silver' | 'Neon Gold' | 'Cyber VIP';
  points: number;
  walletBalance: number;
  savedAddresses: Address[];
  defaultAddressId?: string;
  favoriteRestaurantIds: string[];
  favoriteFoodIds: string[];
}

export interface Address {
  id: string;
  label: 'Home' | 'Work' | 'Other';
  street: string;
  apartment?: string;
  city: string;
  zip: string;
  isDefault: boolean;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface FoodAddon {
  id: string;
  name: string;
  price: number;
  selected?: boolean;
}

export interface FoodNutrition {
  calories: number;
  protein: string;
  carbs: string;
  fat: string;
}

export interface FoodItem {
  id: string;
  restaurantId: string;
  restaurantName: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  rating: number;
  reviewCount: number;
  prepTime: string;
  isVeg: boolean;
  isChefSpecial?: boolean;
  isPopular?: boolean;
  isTrending?: boolean;
  inStock: boolean;
  spiceLevel: 0 | 1 | 2 | 3; // 0=None, 1=Mild, 2=Medium, 3=Extra Hot
  ingredients: string[];
  nutrition: FoodNutrition;
  availableAddons: FoodAddon[];
}

export interface RestaurantReview {
  id: string;
  userName: string;
  userAvatar: string;
  rating: number;
  date: string;
  comment: string;
  dishRecommended?: string;
  likes: number;
}

export interface Restaurant {
  id: string;
  name: string;
  tagline: string;
  cuisine: string[];
  rating: number;
  reviewCount: number;
  deliveryTime: string; // e.g. "15-25 min"
  distance: string; // e.g. "1.4 km"
  deliveryFee: number;
  minOrder: number;
  priceRange: '$' | '$$' | '$$$' | '$$$$';
  bannerImage: string;
  logoImage: string;
  isFeatured?: boolean;
  isNeonRecommended?: boolean;
  discountBadge?: string; // e.g. "50% OFF up to $10"
  hygieneScore: string; // e.g. "98% Food Safety Certified"
  isPureVeg: boolean;
  openingHours: string;
  address: string;
  categories: string[];
  reviews: RestaurantReview[];
  totalOrdersServed: number;
}

export interface CartItem {
  id: string; // unique item instance id
  foodId: string;
  food: FoodItem;
  quantity: number;
  selectedAddons: FoodAddon[];
  spiceLevel: 0 | 1 | 2 | 3;
  specialInstructions?: string;
  itemTotal: number;
}

export type OrderStatus =
  | 'Order Confirmed'
  | 'Preparing'
  | 'Picked Up'
  | 'On the Way'
  | 'Delivered'
  | 'Cancelled';

export interface DriverInfo {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  rating: number;
  totalDeliveries: number;
  vehicle: string; // e.g. "Neon Cyber Bike (CB-88)"
  plateNumber: string;
  currentLat: number;
  currentLng: number;
}

export interface OrderChatMessage {
  id: string;
  sender: 'user' | 'driver' | 'system';
  text: string;
  timestamp: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  restaurantId: string;
  restaurantName: string;
  restaurantImage: string;
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  deliveryFee: number;
  platformFee: number;
  tax: number;
  tip: number;
  total: number;
  deliveryAddress: Address;
  paymentMethod: 'credit_card' | 'debit_card' | 'upi' | 'wallet' | 'cash_on_delivery';
  paymentStatus: 'paid' | 'pending';
  status: OrderStatus;
  estimatedArrival: string;
  deliveryNotes?: string;
  driver?: DriverInfo;
  chatMessages: OrderChatMessage[];
  timeline: {
    confirmedAt: string;
    preparingAt?: string;
    pickedUpAt?: string;
    onTheWayAt?: string;
    deliveredAt?: string;
    cancelledAt?: string;
  };
  invoiceNumber: string;
  customerRating?: number;
  customerFeedback?: string;
}

export interface Coupon {
  code: string;
  discountPercent?: number;
  discountAmount?: number;
  minOrder: number;
  description: string;
  expiryDate: string;
  isHighlighted?: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'order' | 'promo' | 'reward' | 'system';
  isRead: boolean;
  orderId?: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  image: string;
}
