import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { DeviceFrame } from './components/common/DeviceFrame';
import { BottomNav } from './components/common/BottomNav';
import { SplashScreen } from './components/auth/SplashScreen';
import { OnboardingCarousel } from './components/auth/OnboardingCarousel';
import { AuthModal } from './components/auth/AuthModal';
import { HomeView } from './components/home/HomeView';
import { SearchView } from './components/search/SearchView';
import { OrdersView } from './components/orders/OrdersView';
import { WishlistView } from './components/wishlist/WishlistView';
import { ProfileView } from './components/profile/ProfileView';
import { RestaurantDetailsView } from './components/restaurant/RestaurantDetailsView';
import { FoodDetailsModal } from './components/restaurant/FoodDetailsModal';
import { CartDrawer } from './components/cart/CartDrawer';
import { CheckoutView } from './components/checkout/CheckoutView';
import { LiveTrackingView } from './components/tracking/LiveTrackingView';
import { NotificationsModal } from './components/notifications/NotificationsModal';
import { AddressModal } from './components/common/AddressModal';
import { AdminDashboardModal } from './components/admin/AdminDashboardModal';
import { SupabaseDatabaseModal } from './components/admin/SupabaseDatabaseModal';
import { ShieldCheck, Database } from 'lucide-react';

const AppContent: React.FC = () => {
  const {
    showSplash,
    showOnboarding,
    activeTab,
    selectedRestaurantId,
    selectedFoodForModal,
    setSelectedFoodForModal,
    showCheckout,
    showLiveTracking,
    supabaseStatus,
    showSupabaseModal,
    setShowSupabaseModal,
  } = useApp();

  const [showAdminModal, setShowAdminModal] = useState(false);

  // 1. Splash Screen
  if (showSplash) {
    return <SplashScreen />;
  }

  // 2. Onboarding Carousel
  if (showOnboarding) {
    return <OnboardingCarousel />;
  }

  // Render view based on priority states
  const renderCurrentView = () => {
    // If Live Tracking is active
    if (showLiveTracking) {
      return <LiveTrackingView />;
    }

    // If Checkout is open
    if (showCheckout) {
      return <CheckoutView />;
    }

    // If a Restaurant is selected
    if (selectedRestaurantId) {
      return <RestaurantDetailsView />;
    }

    // Otherwise render active tab
    switch (activeTab) {
      case 'home':
        return <HomeView />;
      case 'search':
        return <SearchView />;
      case 'cart':
        return <HomeView />;
      case 'orders':
        return <OrdersView />;
      case 'wishlist':
        return <WishlistView />;
      case 'profile':
        return <ProfileView />;
      default:
        return <HomeView />;
    }
  };

  const isFullScreenFlow = showLiveTracking || showCheckout;

  return (
    <DeviceFrame>
      <div className="flex flex-col h-full bg-[#0F172A] text-slate-100 relative overflow-hidden">
        {/* Floating Quick Admin & Supabase DB trigger badges */}
        <div className="absolute top-2.5 right-4 z-40 flex items-center gap-1.5">
          <button
            onClick={() => setShowSupabaseModal(true)}
            className="px-2 py-1 rounded-full bg-slate-900/90 hover:bg-slate-850 border border-slate-700/70 text-[9px] font-mono text-emerald-400 font-bold flex items-center gap-1 shadow-lg transition-transform hover:scale-105 active:scale-95"
            title="Open Supabase Database Hub & Query Inspector"
          >
            <Database className="w-3 h-3 text-emerald-400" />
            <span>Supabase DB</span>
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                supabaseStatus === 'connected' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
          </button>

          <button
            onClick={() => setShowAdminModal(true)}
            className="px-2 py-1 rounded-full bg-slate-900/90 hover:bg-slate-850 border border-slate-700/70 text-[9px] font-mono text-purple-300 font-bold flex items-center gap-1 shadow-lg transition-transform hover:scale-105 active:scale-95"
            title="Open Admin, Restaurant POS & Courier Hub"
          >
            <ShieldCheck className="w-3 h-3 text-purple-400" />
            <span>Partner Hub</span>
          </button>
        </div>

        {/* Active View Container */}
        {renderCurrentView()}

        {/* Global Bottom Navigation (hide during full-screen checkout/tracking) */}
        {!isFullScreenFlow && !selectedRestaurantId && <BottomNav />}

        {/* Global Modals & Drawers */}
        <AuthModal />
        <FoodDetailsModal
          food={selectedFoodForModal}
          onClose={() => setSelectedFoodForModal(null)}
        />
        <CartDrawer />
        <NotificationsModal />
        <AddressModal />
        <AdminDashboardModal
          isOpen={showAdminModal}
          onClose={() => setShowAdminModal(false)}
        />
        <SupabaseDatabaseModal
          isOpen={showSupabaseModal}
          onClose={() => setShowSupabaseModal(false)}
        />
      </div>
    </DeviceFrame>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
