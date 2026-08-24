import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Store,
  Bike,
  ShieldCheck,
  TrendingUp,
  DollarSign,
  Clock,
  CheckCircle,
  AlertCircle,
  Package,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Database,
} from 'lucide-react';

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({ isOpen, onClose }) => {
  const {
    orders,
    foods,
    restaurants,
    advanceOrderStatus,
    supabaseStatus,
    setShowSupabaseModal,
  } = useApp();

  const [activePortal, setActivePortal] = useState<'restaurant' | 'driver' | 'admin'>('restaurant');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-t-[32px] sm:rounded-[32px] h-[640px] max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">NeonBite Partner & Admin Suite</h3>
              <span className="text-[10px] text-slate-400 font-mono">Live Operations Hub</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSupabaseModal(true)}
              className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-xs font-bold text-emerald-400 flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Database className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Supabase DB</span>
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  supabaseStatus === 'connected' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
            </button>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Portal Selector Tabs */}
        <div className="px-5 pt-3">
          <div className="grid grid-cols-3 bg-slate-950 p-1 rounded-2xl border border-slate-800">
            <button
              onClick={() => setActivePortal('restaurant')}
              className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                activePortal === 'restaurant'
                  ? 'bg-orange-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>Restaurant Kitchen</span>
            </button>

            <button
              onClick={() => setActivePortal('driver')}
              className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                activePortal === 'driver'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Bike className="w-3.5 h-3.5" />
              <span>Rider Courier</span>
            </button>

            <button
              onClick={() => setActivePortal('admin')}
              className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                activePortal === 'admin'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>SuperAdmin Analytics</span>
            </button>
          </div>
        </div>

        {/* PORTAL 1: RESTAURANT KITCHEN MANAGER */}
        {activePortal === 'restaurant' && (
          <div className="flex-1 overflow-y-auto p-5 space-y-4 no-scrollbar">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-black text-white">Live Kitchen Order KDS</h4>
                <p className="text-[10px] text-slate-400">Incoming tickets and prep queue</p>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full">
                ● POS ONLINE
              </span>
            </div>

            <div className="space-y-3">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-black text-white">Ticket #{ord.orderNumber}</span>
                      <span className="text-[10px] text-slate-400 block font-mono">
                        {ord.restaurantName} • {ord.timeline.confirmedAt}
                      </span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 font-bold font-mono">
                      {ord.status}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs text-slate-300">
                    {ord.items.map((it) => (
                      <div key={it.id} className="flex justify-between">
                        <span>{it.quantity}x {it.food.name}</span>
                        {it.specialInstructions && (
                          <span className="text-[10px] text-amber-400 font-mono">
                            Note: {it.specialInstructions}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-800">
                    <span className="text-xs font-bold text-emerald-400 font-mono">
                      Ticket Total: ${ord.total.toFixed(2)}
                    </span>
                    <button
                      onClick={() => advanceOrderStatus(ord.id)}
                      className="px-3 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-[11px] shadow"
                    >
                      Advance Status ⏭️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PORTAL 2: DELIVERY RIDER COURIER HUB */}
        {activePortal === 'driver' && (
          <div className="flex-1 overflow-y-auto p-5 space-y-4 no-scrollbar">
            {/* Rider Stats Bar */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-center">
                <span className="text-[10px] text-slate-400 block">Today's Earnings</span>
                <span className="text-sm font-black text-emerald-400 font-mono">$184.20</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-center">
                <span className="text-[10px] text-slate-400 block">Trips Completed</span>
                <span className="text-sm font-black text-purple-400 font-mono">14 Trips</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-center">
                <span className="text-[10px] text-slate-400 block">Courier Rating</span>
                <span className="text-sm font-black text-amber-400 font-mono">4.98 ★</span>
              </div>
            </div>

            <h4 className="text-xs font-black text-white uppercase tracking-wider">
              Assigned Active Deliveries
            </h4>

            <div className="space-y-3">
              {orders
                .filter((o) => o.status !== 'Delivered')
                .map((ord) => (
                  <div
                    key={ord.id}
                    className="p-4 rounded-2xl bg-slate-950 border border-purple-500/40 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-purple-400" />
                        <span className="text-xs font-bold text-white">Order {ord.orderNumber}</span>
                      </div>
                      <span className="text-xs font-mono font-bold text-emerald-400">
                        Payout: $12.50
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-slate-400">
                      <div>Pickup: <strong className="text-slate-200">{ord.restaurantName}</strong></div>
                      <div>Dropoff: <strong className="text-slate-200">{ord.deliveryAddress.street}</strong></div>
                    </div>

                    <button
                      onClick={() => advanceOrderStatus(ord.id)}
                      className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md"
                    >
                      Update Stage to Next 🚀
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* PORTAL 3: SUPERADMIN PLATFORM METRICS */}
        {activePortal === 'admin' && (
          <div className="flex-1 overflow-y-auto p-5 space-y-4 no-scrollbar">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-mono">TOTAL PLATFORM GMV</span>
                <span className="text-lg font-black text-emerald-400 font-mono">$48,290.40</span>
                <span className="text-[10px] text-emerald-500 font-bold mt-1 block">↑ 24% this week</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-mono">AVG DISPATCH TIME</span>
                <span className="text-lg font-black text-orange-400 font-mono">18.4 min</span>
                <span className="text-[10px] text-emerald-500 font-bold mt-1 block">↓ 2.1 min faster</span>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Active Partner Restaurants</span>
                <span className="text-white font-mono font-bold">{restaurants.length}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Curated Menu Items Listed</span>
                <span className="text-white font-mono font-bold">{foods.length}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Platform Take-Rate / Fee</span>
                <span className="text-purple-400 font-mono font-bold">12.5%</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Server Uptime</span>
                <span className="text-emerald-400 font-mono font-bold">99.98%</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
