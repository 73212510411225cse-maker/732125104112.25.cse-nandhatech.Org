import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ArrowLeft,
  Phone,
  MessageSquare,
  CheckCircle2,
  Clock,
  MapPin,
  Bike,
  Shield,
  Star,
  Receipt,
  Sparkles,
  Send,
  X,
  Mic,
  Volume2,
  PhoneOff,
  Navigation,
  ChevronRight,
  Flame,
} from 'lucide-react';
import { OrderStatus } from '../../types';

export const LiveTrackingView: React.FC = () => {
  const {
    activeOrder,
    setShowLiveTracking,
    sendOrderChatMessage,
    advanceOrderStatus,
    rateOrder,
    orders,
  } = useApp();

  const order = activeOrder || orders[0];

  const [showChatModal, setShowChatModal] = useState(false);
  const [showCallModal, setShowCallModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [callDuration, setCallDuration] = useState(0);
  const [isCalling, setIsCalling] = useState(true);
  const [ratingStars, setRatingStars] = useState(5);
  const [feedbackNotes, setFeedbackNotes] = useState('');
  const [reviewSaved, setReviewSaved] = useState(false);

  // Call timer effect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (showCallModal) {
      setIsCalling(true);
      const ringTimeout = setTimeout(() => setIsCalling(false), 2500);
      timer = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
      return () => {
        clearTimeout(ringTimeout);
        clearInterval(timer);
      };
    } else {
      setCallDuration(0);
    }
  }, [showCallModal]);

  if (!order) {
    return (
      <div className="flex-1 p-6 text-center text-slate-400">
        <p>No active orders found.</p>
        <button
          onClick={() => setShowLiveTracking(false)}
          className="mt-4 px-4 py-2 rounded-xl bg-orange-500 text-white font-bold text-xs"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendOrderChatMessage(order.id, chatInput);
    setChatInput('');
  };

  const handleRateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    rateOrder(order.id, ratingStars, feedbackNotes);
    setReviewSaved(true);
  };

  // Determine stage index
  const statusSteps: OrderStatus[] = [
    'Order Confirmed',
    'Preparing',
    'Picked Up',
    'On the Way',
    'Delivered',
  ];
  const currentStepIdx = statusSteps.indexOf(order.status);

  // Rider position offset on map
  const riderProgress = Math.min(1, Math.max(0, (currentStepIdx - 1) / 3));

  return (
    <div className="flex-1 pb-24 overflow-y-auto no-scrollbar relative">
      {/* Top Header */}
      <div className="sticky top-0 z-30 w-full px-4 py-3 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 flex items-center justify-between">
        <button
          onClick={() => setShowLiveTracking(false)}
          className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div className="text-center">
          <h3 className="text-xs font-black text-white flex items-center justify-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Live GPS Order Tracker</span>
          </h3>
          <span className="text-[10px] text-slate-400 font-mono">Order {order.orderNumber}</span>
        </div>

        <button
          onClick={() => setShowInvoiceModal(true)}
          className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white"
          title="Digital Invoice"
        >
          <Receipt className="w-4 h-4 text-orange-400" />
        </button>
      </div>

      {/* Cyberpunk Interactive GPS Map Simulation */}
      <div className="relative h-72 w-full bg-[#090D16] overflow-hidden border-b border-slate-800 select-none">
        {/* SVG Neon Grid Roads and Route */}
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          {/* Cyber Grid Lines */}
          <defs>
            <pattern id="cyber-grid" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#1E293B" strokeWidth="0.8" opacity="0.6" />
            </pattern>
            <linearGradient id="neonRouteGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF6B00" />
              <stop offset="50%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#22C55E" />
            </linearGradient>
            <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect width="100%" height="100%" fill="url(#cyber-grid)" />

          {/* City Road Network */}
          <path d="M 20 80 Q 120 40 220 80 T 420 80" stroke="#334155" strokeWidth="6" fill="none" opacity="0.5" />
          <path d="M 50 200 L 160 160 L 280 220 L 380 180" stroke="#334155" strokeWidth="6" fill="none" opacity="0.5" />
          <path d="M 80 40 L 80 240" stroke="#334155" strokeWidth="4" fill="none" opacity="0.4" />
          <path d="M 320 30 L 320 250" stroke="#334155" strokeWidth="4" fill="none" opacity="0.4" />

          {/* Active Glowing Delivery Path */}
          <path
            d="M 60 70 C 130 60, 160 180, 240 140 S 330 210, 360 190"
            stroke="url(#neonRouteGrad)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="6 4"
            fill="none"
            filter="url(#neonGlow)"
            className="animate-pulse"
          />

          {/* Origin Node (Restaurant) */}
          <g transform="translate(60, 70)">
            <circle r="14" fill="#FF6B00" opacity="0.25" className="animate-ping" />
            <circle r="8" fill="#FF6B00" stroke="#FFF" strokeWidth="2" />
          </g>

          {/* Destination Node (User Penthouse) */}
          <g transform="translate(360, 190)">
            <circle r="16" fill="#22C55E" opacity="0.3" className="animate-ping" />
            <circle r="9" fill="#22C55E" stroke="#FFF" strokeWidth="2" />
          </g>
        </svg>

        {/* Floating Labels on Map */}
        <div className="absolute top-4 left-6 px-2.5 py-1 rounded-xl bg-slate-900/90 border border-orange-500/40 text-[10px] font-mono text-orange-400 flex items-center gap-1.5 shadow-lg">
          <Flame className="w-3 h-3 text-orange-400" />
          <span>{order.restaurantName}</span>
        </div>

        <div className="absolute bottom-5 right-6 px-2.5 py-1 rounded-xl bg-slate-900/90 border border-emerald-500/40 text-[10px] font-mono text-emerald-400 flex items-center gap-1.5 shadow-lg">
          <MapPin className="w-3 h-3 text-emerald-400" />
          <span>Your Penthouse</span>
        </div>

        {/* Animated Moving Driver Pin on Route */}
        {order.status !== 'Delivered' && (
          <div
            className="absolute z-20 flex flex-col items-center transition-all duration-1000 ease-in-out pointer-events-none"
            style={{
              left: `${20 + riderProgress * 65}%`,
              top: `${25 + riderProgress * 45}%`,
            }}
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 border-2 border-white flex items-center justify-center text-white shadow-[0_0_20px_#8B5CF6] transform -translate-x-1/2 -translate-y-1/2 animate-bounce">
              <Bike className="w-5 h-5" />
            </div>
            <div className="px-2 py-0.5 rounded-md bg-slate-950/90 border border-purple-500 text-[9px] font-mono text-purple-300 font-bold -mt-1 shadow">
              Volt (Rider)
            </div>
          </div>
        )}

        {/* Simulation Fast-Forward Controller Button */}
        <div className="absolute bottom-3 left-4 z-20">
          <button
            onClick={() => advanceOrderStatus(order.id)}
            className="px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-850 border border-orange-500/40 text-[10px] font-bold text-orange-400 flex items-center gap-1 shadow-lg backdrop-blur-md active:scale-95"
            title="Advance the delivery simulation stage"
          >
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>Next Stage ⏭️</span>
          </button>
        </div>
      </div>

      {/* Main Status Timeline & Driver Card */}
      <div className="p-4 space-y-4">
        {/* Estimated Arrival Banner */}
        <div className="p-4 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-slate-800 shadow-xl flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] text-orange-400 font-mono uppercase font-bold tracking-wider">
              {order.status === 'Delivered' ? 'DELIVERY COMPLETED' : 'ESTIMATED ARRIVAL TIME'}
            </span>
            <div className="text-xl font-black text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-orange-400" />
              <span>{order.status === 'Delivered' ? 'Delivered' : order.estimatedArrival}</span>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-slate-400 block font-mono">STATUS</span>
            <span className="text-xs font-bold text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30">
              {order.status}
            </span>
          </div>
        </div>

        {/* 5-Step Visual Timeline Progress */}
        <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
          <h4 className="text-xs font-black text-white uppercase tracking-wider">
            Order Progress
          </h4>

          <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
            {statusSteps.map((step, idx) => {
              const isCompleted = idx <= currentStepIdx;
              const isCurrent = idx === currentStepIdx;

              return (
                <div key={step} className="relative flex items-center justify-between">
                  <div
                    className={`absolute -left-6 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${
                      isCompleted
                        ? 'bg-orange-500 border-orange-400 text-white shadow-[0_0_8px_#FF6B00]'
                        : 'bg-slate-950 border-slate-700'
                    }`}
                  >
                    {isCompleted && <CheckCircle2 className="w-3 h-3" />}
                  </div>

                  <span
                    className={`text-xs font-semibold ${
                      isCurrent
                        ? 'text-orange-400 font-black'
                        : isCompleted
                        ? 'text-slate-200'
                        : 'text-slate-500'
                    }`}
                  >
                    {step}
                  </span>

                  <span className="text-[10px] font-mono text-slate-500">
                    {step === 'Order Confirmed' && order.timeline.confirmedAt}
                    {step === 'Preparing' && (order.timeline.preparingAt || 'In progress')}
                    {step === 'Picked Up' && (order.timeline.pickedUpAt || 'Pending')}
                    {step === 'On the Way' && (order.timeline.onTheWayAt || 'Pending')}
                    {step === 'Delivered' && (order.timeline.deliveredAt || 'Pending')}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Driver Contact & Profile Card */}
        {order.driver && (
          <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={order.driver.avatar}
                  alt={order.driver.name}
                  className="w-12 h-12 rounded-2xl object-cover border-2 border-purple-500/40"
                />
                <div>
                  <h4 className="text-xs font-black text-white">{order.driver.name}</h4>
                  <p className="text-[10px] text-slate-400">{order.driver.vehicle}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span className="text-[10px] text-slate-300 font-bold">
                      {order.driver.rating}
                    </span>
                    <span className="text-[9px] text-slate-500">
                      ({order.driver.totalDeliveries}+ deliveries)
                    </span>
                  </div>
                </div>
              </div>

              {/* Interactive Call & Chat Buttons */}
              <div className="flex items-center gap-2">
                <button
                  id="call-driver-btn"
                  onClick={() => setShowCallModal(true)}
                  className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 hover:bg-emerald-500/25 text-emerald-400 flex items-center justify-center transition-colors shadow-md"
                  title="Voice Call Driver"
                >
                  <Phone className="w-4 h-4" />
                </button>

                <button
                  id="chat-driver-btn"
                  onClick={() => setShowChatModal(true)}
                  className="w-10 h-10 rounded-2xl bg-purple-500/15 border border-purple-500/40 hover:bg-purple-500/25 text-purple-300 flex items-center justify-center transition-colors shadow-md"
                  title="Direct Message Driver"
                >
                  <MessageSquare className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
              <span>License Plate: <strong className="text-slate-200 font-mono">{order.driver.plateNumber}</strong></span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <Shield className="w-3 h-3" />
                Verified Courier
              </span>
            </div>
          </div>
        )}

        {/* Ordered Dishes List in this order */}
        <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black text-white">Order Summary</h4>
            <span className="text-[10px] text-slate-400 font-mono">{order.items.length} items</span>
          </div>

          <div className="divide-y divide-slate-800/80">
            {order.items.map((item) => (
              <div key={item.id} className="py-2 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-orange-400 font-mono font-bold">{item.quantity}x</span>
                  <span className="text-slate-200">{item.food.name}</span>
                </div>
                <span className="font-mono text-slate-300">${item.itemTotal.toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-xs font-bold text-white">
            <span>Total Paid</span>
            <span className="font-mono text-orange-400 text-sm">${order.total.toFixed(2)}</span>
          </div>
        </div>

        {/* Review prompt when Delivered */}
        {order.status === 'Delivered' && (
          <div className="p-4 rounded-3xl bg-gradient-to-r from-purple-900/40 via-slate-900 to-slate-900 border border-purple-500/40 space-y-3">
            <div className="flex items-center gap-2 text-purple-300 text-xs font-bold">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>How was your neon meal experience?</span>
            </div>

            {reviewSaved ? (
              <p className="text-xs text-emerald-400 font-medium">
                Thank you for rating! +50 Neon Points credited to your account.
              </p>
            ) : (
              <form onSubmit={handleRateSubmit} className="space-y-2">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setRatingStars(s)}
                      className="p-1 text-amber-400 hover:scale-125 transition-transform"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          s <= ratingStars ? 'fill-amber-400' : 'text-slate-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <textarea
                  value={feedbackNotes}
                  onChange={(e) => setFeedbackNotes(e.target.value)}
                  placeholder="Share feedback on packaging and taste..."
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none"
                />

                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md"
                >
                  Submit Review
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      {/* MODAL 1: LIVE INTERACTIVE CHAT WITH DRIVER */}
      {showChatModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-t-[32px] sm:rounded-[32px] h-[540px] max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Header */}
            <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src={order.driver?.avatar}
                  alt="Driver"
                  className="w-8 h-8 rounded-full object-cover"
                />
                <div>
                  <h4 className="text-xs font-bold text-white">{order.driver?.name}</h4>
                  <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    Online & Riding
                  </span>
                </div>
              </div>
              <button
                onClick={() => setShowChatModal(false)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {order.chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl text-xs ${
                      msg.sender === 'user'
                        ? 'bg-orange-500 text-white rounded-br-none'
                        : msg.sender === 'driver'
                        ? 'bg-purple-600/90 text-white rounded-bl-none'
                        : 'bg-slate-800 text-slate-300 text-[11px]'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[9px] text-slate-500 mt-1 px-1">{msg.timestamp}</span>
                </div>
              ))}
            </div>

            {/* Chat Input */}
            <form
              onSubmit={handleSendMessage}
              className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type a message to your courier..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none"
              />
              <button
                type="submit"
                className="w-9 h-9 rounded-xl bg-orange-500 hover:bg-orange-600 text-white flex items-center justify-center flex-shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: INTERACTIVE LIVE VOICE CALL SIMULATION */}
      {showCallModal && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex flex-col items-center justify-between p-8 text-center select-none">
          <div className="w-full flex justify-end">
            <button
              onClick={() => setShowCallModal(false)}
              className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              <img
                src={order.driver?.avatar}
                alt="Driver"
                className="w-24 h-24 rounded-full object-cover border-4 border-emerald-500/50 shadow-[0_0_30px_#22C55E]"
              />
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-slate-950 flex items-center justify-center">
                <Phone className="w-3 h-3 text-white" />
              </div>
            </div>

            <div>
              <h3 className="text-lg font-black text-white">{order.driver?.name}</h3>
              <p className="text-xs text-slate-400 font-mono">{order.driver?.vehicle}</p>
            </div>

            <div className="px-4 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-emerald-400">
              {isCalling
                ? 'Ringing Cyber e-Bike Intercom...'
                : `Connected • 00:${callDuration < 10 ? `0${callDuration}` : callDuration}`}
            </div>

            {/* Sound wave visualizer animation */}
            <div className="flex items-center gap-1 h-6">
              {[8, 16, 24, 12, 20, 14, 22, 10].map((h, i) => (
                <div
                  key={i}
                  className="w-1 bg-emerald-400 rounded-full animate-pulse"
                  style={{
                    height: `${h}px`,
                    animationDelay: `${i * 120}ms`,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Call Controls */}
          <div className="flex items-center gap-6">
            <button className="w-12 h-12 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center">
              <Mic className="w-5 h-5" />
            </button>

            <button
              onClick={() => setShowCallModal(false)}
              className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-700 active:scale-95 text-white flex items-center justify-center shadow-lg shadow-red-600/40"
            >
              <PhoneOff className="w-7 h-7" />
            </button>

            <button className="w-12 h-12 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center">
              <Volume2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* MODAL 3: DIGITAL RECEIPT & INVOICE */}
      {showInvoiceModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h4 className="text-sm font-black text-white">Digital Tax Invoice</h4>
                <span className="text-[10px] text-slate-400 font-mono">{order.invoiceNumber}</span>
              </div>
              <button
                onClick={() => setShowInvoiceModal(false)}
                className="w-7 h-7 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">Restaurant</span>
                <span className="font-bold text-white">{order.restaurantName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Delivery Address</span>
                <span className="font-medium text-right max-w-[180px] truncate">{order.deliveryAddress.street}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Payment Status</span>
                <span className="text-emerald-400 font-bold font-mono">PAID (CONFIRMED)</span>
              </div>
            </div>

            {/* Items */}
            <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
              {order.items.map((it) => (
                <div key={it.id} className="flex justify-between">
                  <span>{it.quantity}x {it.food.name}</span>
                  <span className="font-mono text-white">${it.itemTotal.toFixed(2)}</span>
                </div>
              ))}
              <div className="pt-2 border-t border-slate-800 flex justify-between font-black text-orange-400">
                <span>Total Billed</span>
                <span className="font-mono">${order.total.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={() => {
                alert('Invoice downloaded as PDF to device.');
                setShowInvoiceModal(false);
              }}
              className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md transition-colors"
            >
              Download PDF Receipt
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
