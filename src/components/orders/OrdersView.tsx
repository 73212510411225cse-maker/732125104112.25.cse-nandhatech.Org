import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Clock,
  CheckCircle2,
  XCircle,
  Receipt,
  RotateCcw,
  Navigation,
  ChevronRight,
  Sparkles,
  ShoppingBag,
} from 'lucide-react';
import { Order } from '../../types';

export const OrdersView: React.FC = () => {
  const {
    orders,
    setActiveOrderId,
    setShowLiveTracking,
    cancelOrder,
    addToCart,
    setShowCartDrawer,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'past'>('all');
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<Order | null>(null);

  const activeOrders = orders.filter(
    (o) => o.status !== 'Delivered' && o.status !== 'Cancelled'
  );
  const pastOrders = orders.filter(
    (o) => o.status === 'Delivered' || o.status === 'Cancelled'
  );

  const displayedOrders =
    activeTab === 'active' ? activeOrders : activeTab === 'past' ? pastOrders : orders;

  const handleTrackOrder = (order: Order) => {
    setActiveOrderId(order.id);
    setShowLiveTracking(true);
  };

  const handleReorder = (order: Order) => {
    order.items.forEach((it) => {
      addToCart(it.food, it.quantity, it.selectedAddons, it.spiceLevel, it.specialInstructions);
    });
    setShowCartDrawer(true);
  };

  return (
    <div className="flex-1 pb-24 overflow-y-auto no-scrollbar">
      {/* Header */}
      <div className="sticky top-0 z-30 w-full px-4 py-3 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 flex items-center justify-between">
        <h2 className="text-sm font-black text-white flex items-center gap-2">
          <Receipt className="w-4 h-4 text-orange-400" />
          <span>My Orders & History</span>
        </h2>
        <span className="text-[10px] text-slate-400 font-mono">
          {orders.length} total orders
        </span>
      </div>

      {/* Tabs */}
      <div className="px-4 mt-3">
        <div className="grid grid-cols-3 bg-slate-950 p-1 rounded-2xl border border-slate-800">
          <button
            onClick={() => setActiveTab('all')}
            className={`py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'all'
                ? 'bg-orange-500 text-white shadow-md shadow-orange-500/25'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('active')}
            className={`py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'active'
                ? 'bg-orange-500 text-white shadow-md shadow-orange-500/25'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Active ({activeOrders.length})
          </button>
          <button
            onClick={() => setActiveTab('past')}
            className={`py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'past'
                ? 'bg-orange-500 text-white shadow-md shadow-orange-500/25'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            History ({pastOrders.length})
          </button>
        </div>
      </div>

      {/* Orders List */}
      <div className="p-4 space-y-4">
        {displayedOrders.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-16 h-16 mx-auto rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-600">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h4 className="text-sm font-bold text-white">No orders found in this category</h4>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">
              Place an order from our mouthwatering restaurant selection to track live!
            </p>
          </div>
        ) : (
          displayedOrders.map((ord) => {
            const isActive = ord.status !== 'Delivered' && ord.status !== 'Cancelled';

            return (
              <div
                key={ord.id}
                className={`p-4 rounded-3xl border transition-all space-y-3 ${
                  isActive
                    ? 'bg-slate-900/95 border-orange-500/50 shadow-[0_0_20px_rgba(255,107,0,0.15)]'
                    : 'bg-slate-900 border-slate-800'
                }`}
              >
                {/* Restaurant Banner & Status Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={ord.restaurantImage}
                      alt={ord.restaurantName}
                      className="w-12 h-12 rounded-2xl object-cover border border-slate-700"
                    />
                    <div>
                      <h4 className="text-xs font-black text-white">{ord.restaurantName}</h4>
                      <span className="text-[10px] text-slate-400 font-mono">
                        Order #{ord.orderNumber} • {ord.timeline.confirmedAt}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                      ord.status === 'Delivered'
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                        : ord.status === 'Cancelled'
                        ? 'bg-red-500/15 border-red-500/30 text-red-400'
                        : 'bg-orange-500/15 border-orange-500/40 text-orange-400 animate-pulse'
                    }`}
                  >
                    {ord.status}
                  </span>
                </div>

                {/* Items in this Order */}
                <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800/80 space-y-1.5 text-xs">
                  {ord.items.map((item) => (
                    <div key={item.id} className="flex justify-between items-center text-slate-300">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-orange-400">{item.quantity}x</span>
                        <span className="truncate max-w-[180px]">{item.food.name}</span>
                      </div>
                      <span className="font-mono text-slate-400">${item.itemTotal.toFixed(2)}</span>
                    </div>
                  ))}

                  <div className="pt-2 border-t border-slate-800 flex justify-between items-center font-bold text-white text-xs">
                    <span>Total Amount</span>
                    <span className="text-orange-400 font-mono font-black text-sm">
                      ${ord.total.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  {isActive ? (
                    <>
                      <button
                        onClick={() => handleTrackOrder(ord)}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-orange-500/25 transition-all"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        <span>Live GPS Tracking</span>
                      </button>

                      <button
                        onClick={() => cancelOrder(ord.id)}
                        className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-red-400 font-semibold text-xs transition-colors"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => handleReorder(ord)}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/40 text-orange-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Order Again</span>
                      </button>

                      <button
                        onClick={() => {
                          setActiveOrderId(ord.id);
                          setShowLiveTracking(true);
                        }}
                        className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs flex items-center gap-1"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        <span>Details</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
