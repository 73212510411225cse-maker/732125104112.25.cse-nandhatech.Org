import React from 'react';
import { useApp } from '../../context/AppContext';
import { MapPin, Bell, ShoppingBag, ChevronDown, Sparkles } from 'lucide-react';

export const HeaderBar: React.FC = () => {
  const {
    selectedAddress,
    setShowAddressModal,
    setShowNotificationsModal,
    unreadNotificationsCount,
    cartTotals,
    setShowCartDrawer,
    user,
    setActiveTab,
  } = useApp();

  return (
    <header className="sticky top-0 z-30 w-full px-4 py-3 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 flex items-center justify-between gap-3">
      {/* Location Selector */}
      <button
        id="location-picker-btn"
        onClick={() => setShowAddressModal(true)}
        className="flex items-center gap-2 text-left group max-w-[210px] sm:max-w-xs focus:outline-none"
      >
        <div className="w-8 h-8 rounded-xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center flex-shrink-0 group-hover:bg-orange-500/20 transition-all">
          <MapPin className="w-4 h-4 text-orange-400" />
        </div>
        <div className="overflow-hidden">
          <div className="flex items-center gap-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-orange-400">
              Deliver To
            </span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 font-semibold">
              {selectedAddress.label}
            </span>
            <ChevronDown className="w-3 h-3 text-slate-400 group-hover:text-orange-400 transition-transform group-hover:translate-y-0.5" />
          </div>
          <p className="text-xs font-semibold text-slate-100 truncate">
            {selectedAddress.street}
          </p>
        </div>
      </button>

      {/* Right Controls */}
      <div className="flex items-center gap-2">
        {/* User Points Badge */}
        {user && (
          <button
            id="user-points-badge"
            onClick={() => setActiveTab('profile')}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-semibold hover:bg-purple-500/20 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>{user.points} pts</span>
          </button>
        )}

        {/* Notifications Icon */}
        <button
          id="notif-btn"
          onClick={() => setShowNotificationsModal(true)}
          className="relative w-9 h-9 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center text-slate-300 hover:text-white hover:border-orange-500/40 transition-all"
        >
          <Bell className="w-4 h-4" />
          {unreadNotificationsCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-orange-500 text-white text-[9px] font-bold flex items-center justify-center shadow-lg shadow-orange-500/40 animate-pulse">
              {unreadNotificationsCount}
            </span>
          )}
        </button>

        {/* Cart Button */}
        <button
          id="header-cart-btn"
          onClick={() => setShowCartDrawer(true)}
          className="relative w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-orange-500/25 hover:brightness-110 active:scale-95 transition-all"
        >
          <ShoppingBag className="w-4 h-4" />
          {cartTotals.itemCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 min-w-[18px] rounded-full bg-purple-600 border-2 border-slate-900 text-white text-[10px] font-extrabold flex items-center justify-center shadow-md">
              {cartTotals.itemCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
