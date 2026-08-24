import React from 'react';
import { useApp } from '../../context/AppContext';
import { Home, Compass, ShoppingBag, Receipt, User } from 'lucide-react';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, cartTotals, orders } = useApp();

  const activeOrdersCount = orders.filter(
    (o) => o.status !== 'Delivered' && o.status !== 'Cancelled'
  ).length;

  interface NavTab {
    id: 'home' | 'search' | 'cart' | 'orders' | 'profile';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number | null;
    pulse?: boolean;
  }

  const tabs: NavTab[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'search', label: 'Explore', icon: Compass },
    {
      id: 'cart',
      label: 'Cart',
      icon: ShoppingBag,
      badge: cartTotals.itemCount > 0 ? cartTotals.itemCount : null,
    },
    {
      id: 'orders',
      label: 'Orders',
      icon: Receipt,
      badge: activeOrdersCount > 0 ? activeOrdersCount : null,
      pulse: activeOrdersCount > 0,
    },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <nav className="sticky bottom-0 z-30 w-full bg-slate-900/95 backdrop-blur-xl border-t border-slate-800 px-3 py-2 flex items-center justify-around">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            id={`nav-tab-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={`relative flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all duration-200 ${
              isActive ? 'text-orange-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {/* Active Pill Glow */}
            {isActive && (
              <div className="absolute -top-2 w-8 h-1 rounded-full bg-orange-500 shadow-[0_0_8px_#FF6B00]" />
            )}

            <div className="relative">
              <Icon
                className={`w-5 h-5 transition-transform ${
                  isActive ? 'scale-110 text-orange-400' : 'group-hover:scale-105'
                }`}
              />

              {tab.badge && (
                <span
                  className={`absolute -top-1.5 -right-2 px-1 min-w-[15px] h-[15px] rounded-full text-[9px] font-extrabold flex items-center justify-center text-white ${
                    tab.pulse
                      ? 'bg-emerald-500 shadow-[0_0_8px_#22C55E] animate-bounce'
                      : 'bg-orange-500 shadow-[0_0_6px_#FF6B00]'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </div>

            <span className="text-[10px] mt-1 tracking-tight">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
