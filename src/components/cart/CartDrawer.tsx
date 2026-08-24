import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Plus,
  Minus,
  Trash2,
  Tag,
  ArrowRight,
  Sparkles,
  ShoppingBag,
  CheckCircle2,
} from 'lucide-react';
import { MOCK_COUPONS } from '../../data/mockData';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    updateCartItemQuantity,
    removeFromCart,
    clearCart,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    tipAmount,
    setTipAmount,
    cartTotals,
    showCartDrawer,
    setShowCartDrawer,
    setShowCheckout,
    setSelectedRestaurantId,
  } = useApp();

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ text: string; error?: boolean } | null>(null);

  if (!showCartDrawer) return null;

  const handleApplyCoupon = (codeToApply?: string) => {
    const code = codeToApply || couponInput;
    if (!code) return;
    const res = applyCoupon(code);
    if (res.success) {
      setCouponMsg({ text: res.message });
      setCouponInput('');
    } else {
      setCouponMsg({ text: res.message, error: true });
    }
  };

  const handleProceedToCheckout = () => {
    setShowCartDrawer(false);
    setShowCheckout(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-t-[32px] sm:rounded-[32px] max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-orange-500/20 border border-orange-500/30 flex items-center justify-center text-orange-400">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">Your Neon Cart</h3>
              <span className="text-[10px] text-slate-400 font-mono">
                {cartTotals.itemCount} items from {cart[0]?.food.restaurantName || 'Restaurant'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-[11px] text-red-400 hover:text-red-300 font-semibold px-2 py-1"
              >
                Clear
              </button>
            )}
            <button
              onClick={() => setShowCartDrawer(false)}
              className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Cart Items & Details */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-5 space-y-5">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-16 h-16 mx-auto rounded-3xl bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-600 shadow-inner">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h4 className="text-sm font-bold text-white">Your cart is currently empty</h4>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Explore delicious cyber smash burgers, tonkotsu ramen, and artisan wood-fired pizzas!
              </p>
              <button
                onClick={() => setShowCartDrawer(false)}
                className="mt-2 px-5 py-2.5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-lg shadow-orange-500/25"
              >
                Explore Foods
              </button>
            </div>
          ) : (
            <>
              {/* Itemized List */}
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800/90 flex gap-3 shadow-md"
                  >
                    <img
                      src={item.food.image}
                      alt={item.food.name}
                      className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="text-xs font-bold text-white truncate">{item.food.name}</h4>
                        <span className="text-xs font-extrabold text-orange-400 font-mono">
                          ${item.itemTotal.toFixed(2)}
                        </span>
                      </div>

                      {/* Addon Pills */}
                      {item.selectedAddons.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {item.selectedAddons.map((a) => (
                            <span
                              key={a.id}
                              className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300"
                            >
                              +{a.name}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Special Notes */}
                      {item.specialInstructions && (
                        <p className="text-[10px] text-slate-400 italic mt-0.5">
                          "{item.specialInstructions}"
                        </p>
                      )}

                      {/* Quantity & Delete Actions */}
                      <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-800/80">
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-slate-500 hover:text-red-400 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-0.5">
                          <button
                            onClick={() => updateCartItemQuantity(item.id, -1)}
                            className="w-6 h-6 rounded-lg bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold text-white">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartItemQuantity(item.id, 1)}
                            className="w-6 h-6 rounded-lg bg-orange-500 hover:bg-orange-600 text-white flex items-center justify-center"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Promo Coupon Applicator */}
              <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-orange-400" />
                    <span>Apply Promo Coupon</span>
                  </span>
                  {appliedCoupon && (
                    <button
                      onClick={removeCoupon}
                      className="text-[10px] text-red-400 hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>

                {appliedCoupon ? (
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-emerald-400">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span className="text-xs font-bold">{appliedCoupon.code} Applied</span>
                    </div>
                    <span className="text-xs font-bold font-mono">
                      -${cartTotals.discountAmount.toFixed(2)}
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Enter code (e.g. NEON50)"
                        className="flex-1 bg-slate-900 border border-slate-800 uppercase focus:border-orange-500 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
                      />
                      <button
                        onClick={() => handleApplyCoupon()}
                        className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md"
                      >
                        Apply
                      </button>
                    </div>

                    {/* Quick Coupon Suggestions */}
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
                      {MOCK_COUPONS.slice(0, 3).map((cp) => (
                        <button
                          key={cp.code}
                          type="button"
                          onClick={() => handleApplyCoupon(cp.code)}
                          className="text-[10px] font-mono px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-orange-400 hover:bg-slate-850 flex-shrink-0"
                        >
                          {cp.code}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {couponMsg && (
                  <p
                    className={`text-[10px] ${
                      couponMsg.error ? 'text-red-400' : 'text-emerald-400'
                    }`}
                  >
                    {couponMsg.text}
                  </p>
                )}
              </div>

              {/* Courier Tip Selection */}
              <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                <span className="text-[11px] font-bold text-slate-300 block">
                  Tip Your Cyber Courier (100% goes to driver)
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {[0, 2, 3, 5].map((tip) => (
                    <button
                      key={tip}
                      type="button"
                      onClick={() => setTipAmount(tip)}
                      className={`py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        tipAmount === tip
                          ? 'bg-purple-600 text-white border-purple-500 shadow-[0_0_8px_rgba(139,92,246,0.3)]'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {tip === 0 ? 'No Tip' : `$${tip}`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bill Breakdown */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Item Subtotal</span>
                  <span className="text-white font-mono">${cartTotals.subtotal.toFixed(2)}</span>
                </div>

                {cartTotals.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span className="font-mono">-${cartTotals.discountAmount.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-400">
                  <span>Delivery Fee</span>
                  <span className="text-white font-mono">
                    {cartTotals.deliveryFee === 0 ? (
                      <span className="text-emerald-400 font-bold">FREE</span>
                    ) : (
                      `$${cartTotals.deliveryFee.toFixed(2)}`
                    )}
                  </span>
                </div>

                <div className="flex justify-between text-slate-400">
                  <span>Platform Service Fee</span>
                  <span className="text-white font-mono">${cartTotals.platformFee.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-slate-400">
                  <span>Estimated Taxes (8.25%)</span>
                  <span className="text-white font-mono">${cartTotals.tax.toFixed(2)}</span>
                </div>

                {cartTotals.tip > 0 && (
                  <div className="flex justify-between text-purple-300">
                    <span>Driver Tip</span>
                    <span className="font-mono">${cartTotals.tip.toFixed(2)}</span>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-sm font-black text-white">
                  <span>Total Amount</span>
                  <span className="text-base font-extrabold text-orange-400 font-mono">
                    ${cartTotals.total.toFixed(2)}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Bottom Checkout CTA */}
        {cart.length > 0 && (
          <div className="p-4 bg-slate-900 border-t border-slate-800">
            <button
              id="proceed-checkout-btn"
              onClick={handleProceedToCheckout}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:brightness-110 active:scale-[0.99] text-white font-black text-sm flex items-center justify-between shadow-xl shadow-orange-500/25 transition-all"
            >
              <span>Proceed to Checkout</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-base">${cartTotals.total.toFixed(2)}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
