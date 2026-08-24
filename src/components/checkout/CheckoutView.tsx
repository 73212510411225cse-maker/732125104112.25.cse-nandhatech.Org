import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ArrowLeft,
  MapPin,
  CreditCard,
  Wallet,
  DollarSign,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Sparkles,
  Zap,
} from 'lucide-react';

export const CheckoutView: React.FC = () => {
  const {
    selectedAddress,
    setShowAddressModal,
    cartTotals,
    placeOrder,
    setShowCheckout,
    user,
  } = useApp();

  const [paymentMethod, setPaymentMethod] = useState<
    'credit_card' | 'debit_card' | 'upi' | 'wallet' | 'cash_on_delivery'
  >('credit_card');

  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8829');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('942');
  const [cardHolder, setCardHolder] = useState('KAI CYBERVANCE');
  const [deliveryNote, setDeliveryNote] = useState('Leave at door, please do not ring bell.');
  const [deliverySpeed, setDeliverySpeed] = useState<'express' | 'standard'>('express');
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePlaceOrder = async () => {
    setIsProcessing(true);
    try {
      await placeOrder(selectedAddress, paymentMethod, deliveryNote);
    } catch {
      alert('Order placement failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex-1 pb-24 overflow-y-auto no-scrollbar">
      {/* Header */}
      <div className="sticky top-0 z-30 w-full px-4 py-3 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 flex items-center justify-between">
        <button
          onClick={() => setShowCheckout(false)}
          className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h3 className="text-sm font-black text-white">Final Checkout</h3>
        <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
          <Lock className="w-3 h-3" />
          <span>256-Bit SSL</span>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Delivery Address Card */}
        <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-black text-white">Delivery Destination</span>
                <span className="text-[10px] text-slate-400 block font-mono">
                  {selectedAddress.label} • {selectedAddress.city}
                </span>
              </div>
            </div>
            <button
              onClick={() => setShowAddressModal(true)}
              className="text-xs text-orange-400 font-bold hover:underline"
            >
              Change
            </button>
          </div>

          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800/80">
            <p className="text-xs text-slate-200 font-medium">{selectedAddress.street}</p>
            {selectedAddress.apartment && (
              <p className="text-[11px] text-slate-400 mt-0.5">{selectedAddress.apartment}</p>
            )}
          </div>
        </div>

        {/* Delivery Speed Options */}
        <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
          <span className="text-xs font-black text-white block">Select Delivery Priority</span>
          <div className="grid grid-cols-2 gap-2.5">
            <div
              onClick={() => setDeliverySpeed('express')}
              className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                deliverySpeed === 'express'
                  ? 'bg-orange-500/15 border-orange-500 text-white shadow-[0_0_12px_rgba(255,107,0,0.2)]'
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              <div className="flex items-center gap-1.5 text-orange-400 font-bold text-xs mb-1">
                <Zap className="w-3.5 h-3.5" />
                <span>Hyper Express</span>
              </div>
              <span className="text-[11px] text-slate-300 block">15-20 min direct rider</span>
              <span className="text-[10px] text-emerald-400 font-bold">Fastest</span>
            </div>

            <div
              onClick={() => setDeliverySpeed('standard')}
              className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                deliverySpeed === 'standard'
                  ? 'bg-orange-500/15 border-orange-500 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              <div className="text-xs font-bold text-slate-200 mb-1">Standard</div>
              <span className="text-[11px] text-slate-400 block">25-35 min delivery</span>
              <span className="text-[10px] text-slate-500">Included</span>
            </div>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
          <span className="text-xs font-black text-white block">Choose Payment Method</span>

          {/* Method Selector Tabs */}
          <div className="grid grid-cols-4 gap-1.5 bg-slate-950 p-1 rounded-2xl border border-slate-800">
            {[
              { id: 'credit_card', label: 'Card', icon: CreditCard },
              { id: 'upi', label: 'UPI / QR', icon: QrCode },
              { id: 'wallet', label: 'Wallet', icon: Wallet },
              { id: 'cash_on_delivery', label: 'Cash', icon: DollarSign },
            ].map((m) => {
              const Icon = m.icon;
              const isSelected = paymentMethod === m.id;

              return (
                <button
                  key={m.id}
                  onClick={() => setPaymentMethod(m.id as any)}
                  className={`py-2 rounded-xl text-[11px] font-bold flex flex-col items-center gap-1 transition-all ${
                    isSelected
                      ? 'bg-orange-500 text-white shadow-md shadow-orange-500/25'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          {/* Interactive Credit Card Preview & Inputs */}
          {paymentMethod === 'credit_card' && (
            <div className="space-y-3 pt-1">
              {/* Holographic Cyber Card Visual */}
              <div className="relative w-full h-44 rounded-2xl bg-gradient-to-tr from-purple-900 via-indigo-800 to-orange-700 p-4 text-white shadow-xl border border-white/20 flex flex-col justify-between overflow-hidden">
                <div className="absolute -right-8 -top-8 w-32 h-32 bg-orange-400/20 rounded-full blur-2xl pointer-events-none" />

                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span className="text-xs font-mono font-black tracking-widest">NEON CARD</span>
                  </div>
                  <span className="text-xs font-black italic">VISA CYBER</span>
                </div>

                <div className="font-mono text-sm font-bold tracking-widest drop-shadow-md">
                  {cardNumber}
                </div>

                <div className="flex justify-between items-end text-[10px] font-mono">
                  <div>
                    <span className="text-slate-300 block text-[8px]">CARDHOLDER</span>
                    <span className="font-bold uppercase tracking-wider">{cardHolder}</span>
                  </div>
                  <div>
                    <span className="text-slate-300 block text-[8px]">EXPIRES</span>
                    <span className="font-bold">{cardExpiry}</span>
                  </div>
                </div>
              </div>

              {/* Form Inputs */}
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="Card Number"
                  className="col-span-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 font-mono"
                />
                <input
                  type="text"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  placeholder="MM/YY"
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 font-mono"
                />
                <input
                  type="password"
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value)}
                  placeholder="CVV (e.g. 942)"
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 font-mono"
                />
              </div>
            </div>
          )}

          {/* UPI Option */}
          {paymentMethod === 'upi' && (
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-2">
              <div className="w-24 h-24 mx-auto bg-white p-2 rounded-xl flex items-center justify-center">
                <QrCode className="w-20 h-20 text-slate-900" />
              </div>
              <p className="text-xs font-bold text-slate-200">Scan & Pay with Any UPI App</p>
              <p className="text-[10px] text-slate-400">GPay, PhonePe, Paytm or Apple Pay</p>
            </div>
          )}

          {/* Wallet Option */}
          {paymentMethod === 'wallet' && (
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Neon Cyber Wallet Balance</span>
                <span className="text-sm font-black text-emerald-400 font-mono">
                  ${user?.walletBalance.toFixed(2) || '84.50'}
                </span>
              </div>
              <p className="text-[10px] text-slate-400">
                Instant one-tap deduction with 2% cashback credited to points.
              </p>
            </div>
          )}

          {/* COD Option */}
          {paymentMethod === 'cash_on_delivery' && (
            <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center gap-2 text-xs text-slate-300">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              <span>Please keep exact change ready for the courier.</span>
            </div>
          )}
        </div>

        {/* Special Delivery Note */}
        <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <span className="text-xs font-black text-white block">Courier Instructions</span>
          <textarea
            value={deliveryNote}
            onChange={(e) => setDeliveryNote(e.target.value)}
            placeholder="e.g. Call when outside, leave at door..."
            rows={2}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 placeholder-slate-500 focus:border-orange-500 focus:outline-none"
          />
        </div>

        {/* Order Bill Summary */}
        <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
          <div className="flex justify-between text-slate-400">
            <span>Items Subtotal</span>
            <span className="font-mono text-white">${cartTotals.subtotal.toFixed(2)}</span>
          </div>
          {cartTotals.discountAmount > 0 && (
            <div className="flex justify-between text-emerald-400">
              <span>Promo Discount</span>
              <span className="font-mono">-${cartTotals.discountAmount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-400">
            <span>Delivery & Platform Fee</span>
            <span className="font-mono text-white">
              ${(cartTotals.deliveryFee + cartTotals.platformFee).toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Taxes & Courier Tip</span>
            <span className="font-mono text-white">
              ${(cartTotals.tax + cartTotals.tip).toFixed(2)}
            </span>
          </div>
          <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-sm font-black text-white">
            <span>Total Payable</span>
            <span className="text-lg font-extrabold text-orange-400 font-mono">
              ${cartTotals.total.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Sticky Place Order CTA */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-slate-900/95 backdrop-blur-xl border-t border-slate-800 z-40 max-w-lg mx-auto">
        <button
          id="confirm-place-order-btn"
          disabled={isProcessing}
          onClick={handlePlaceOrder}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:brightness-110 active:scale-[0.99] text-white font-black text-sm flex items-center justify-between shadow-2xl shadow-orange-500/30 transition-all disabled:opacity-50"
        >
          {isProcessing ? (
            <div className="w-full flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Transmitting Order to Kitchen...</span>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>Slide To Pay & Order</span>
              </div>
              <span className="text-base font-mono font-black">
                ${cartTotals.total.toFixed(2)}
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
