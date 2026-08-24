import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  User,
  Wallet,
  MapPin,
  CreditCard,
  Bell,
  Globe,
  Moon,
  HelpCircle,
  LogOut,
  ChevronRight,
  Shield,
  Award,
  Sparkles,
  Plus,
  Send,
  X,
  Lock,
  Headphones,
  Database,
} from 'lucide-react';
import { Address } from '../../types';

export const ProfileView: React.FC = () => {
  const {
    user,
    addresses,
    selectedAddress,
    setSelectedAddress,
    addAddress,
    logout,
    setShowAuthModal,
    updateWalletBalance,
    supabaseStatus,
    setShowSupabaseModal,
  } = useApp();

  const [showAddAddressModal, setShowAddAddressModal] = useState(false);
  const [showTopUpModal, setShowTopUpModal] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('50');

  // Address form
  const [newLabel, setNewLabel] = useState('Home');
  const [newStreet, setNewStreet] = useState('');
  const [newApt, setNewApt] = useState('');
  const [newCity, setNewCity] = useState('Neo-Tokyo Metro');

  // Support bot state
  const [supportMessages, setSupportMessages] = useState<
    Array<{ sender: 'bot' | 'user'; text: string }>
  >([
    {
      sender: 'bot',
      text: 'Greetings foodie! I am NOVA, your 24/7 Neon Support AI. How can I assist with your delivery, payment, or restaurant inquiries today?',
    },
  ]);
  const [supportInput, setSupportInput] = useState('');

  const handleSupportSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportInput.trim()) return;

    const userText = supportInput;
    setSupportMessages((prev) => [...prev, { sender: 'user', text: userText }]);
    setSupportInput('');

    setTimeout(() => {
      let botReply = "I've logged your request with our priority dispatch team. Your meal or refund query is being resolved right away!";
      if (userText.toLowerCase().includes('refund') || userText.toLowerCase().includes('cancel')) {
        botReply = "Refunds are processed directly back to your Neon Cyber Wallet within 30 seconds of cancellation!";
      } else if (userText.toLowerCase().includes('driver') || userText.toLowerCase().includes('rider')) {
        botReply = "You can track your driver Marcus on the interactive live map with real-time GPS coordinate updates!";
      }
      setSupportMessages((prev) => [...prev, { sender: 'bot', text: botReply }]);
    }, 1000);
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStreet.trim()) return;

    const newAddr: Address = {
      id: `addr-${Date.now()}`,
      label: newLabel,
      street: newStreet,
      apartment: newApt || undefined,
      city: newCity,
      zip: '94016',
      coordinates: { lat: 37.7749, lng: -122.4194 },
      isDefault: false,
    };
    addAddress(newAddr);
    setShowAddAddressModal(false);
    setNewStreet('');
    setNewApt('');
  };

  const handleTopUpWallet = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(topUpAmount);
    if (!isNaN(amt) && amt > 0) {
      updateWalletBalance(amt);
      setShowTopUpModal(false);
    }
  };

  if (!user) {
    return (
      <div className="flex-1 p-6 text-center text-slate-400 space-y-4">
        <div className="w-16 h-16 mx-auto rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-600">
          <User className="w-8 h-8" />
        </div>
        <h3 className="text-base font-bold text-white">Sign in to NeonBite</h3>
        <p className="text-xs max-w-xs mx-auto">
          Save favorite restaurants, earn neon loyalty cash, and track live GPS deliveries.
        </p>
        <button
          onClick={() => setShowAuthModal(true)}
          className="px-6 py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-lg shadow-orange-500/25"
        >
          Sign In or Register
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 pb-24 overflow-y-auto no-scrollbar">
      {/* Header */}
      <div className="sticky top-0 z-30 w-full px-4 py-3 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 flex items-center justify-between">
        <h2 className="text-sm font-black text-white flex items-center gap-2">
          <User className="w-4 h-4 text-purple-400" />
          <span>Profile & Account</span>
        </h2>
        <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
          ● VERIFIED
        </span>
      </div>

      <div className="p-4 space-y-4">
        {/* User Card */}
        <div className="p-4 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 shadow-xl flex items-center gap-3.5">
          <img
            src={user.avatar}
            alt={user.name}
            className="w-14 h-14 rounded-2xl object-cover border-2 border-purple-500/50 shadow-md"
          />

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-black text-white truncate">{user.name}</h3>
              <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-white text-[9px] font-extrabold flex items-center gap-0.5 shadow-sm">
                <Sparkles className="w-2.5 h-2.5" />
                <span>VIP Gold</span>
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
            <p className="text-[10px] text-slate-500 font-mono mt-0.5">{user.phone}</p>
          </div>
        </div>

        {/* Digital Neon Wallet Balance Card */}
        <div className="p-4 rounded-3xl bg-gradient-to-br from-purple-900/60 via-slate-900 to-indigo-950/80 border border-purple-500/40 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center">
                <Wallet className="w-4 h-4" />
              </div>
              <span className="text-xs font-black text-white">Neon Cyber Wallet</span>
            </div>
            <span className="text-[10px] font-mono text-purple-300 font-bold bg-purple-500/15 px-2 py-0.5 rounded-full border border-purple-500/30">
              2% CASHBACK ACTIVE
            </span>
          </div>

          <div className="flex items-end justify-between pt-1">
            <div>
              <span className="text-[10px] text-slate-400 block font-mono">AVAILABLE BALANCE</span>
              <span className="text-2xl font-black text-emerald-400 font-mono">
                ${user.walletBalance.toFixed(2)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block">Reward Points</span>
                <span className="text-xs font-mono font-bold text-orange-400">
                  {user.loyaltyPoints} pts
                </span>
              </div>
              <button
                onClick={() => setShowTopUpModal(true)}
                className="px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 active:scale-95 text-white font-bold text-xs flex items-center gap-1 shadow-md shadow-purple-600/30 transition-all"
              >
                <Plus className="w-3 h-3" />
                <span>Top Up</span>
              </button>
            </div>
          </div>
        </div>

        {/* Saved Addresses Section */}
        <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-orange-400" />
              <span>Saved Addresses</span>
            </h4>
            <button
              onClick={() => setShowAddAddressModal(true)}
              className="text-[11px] text-orange-400 font-bold hover:underline flex items-center gap-0.5"
            >
              <Plus className="w-3 h-3" />
              <span>Add New</span>
            </button>
          </div>

          <div className="space-y-2">
            {addresses.map((addr) => {
              const isSelected = selectedAddress.id === addr.id;

              return (
                <div
                  key={addr.id}
                  onClick={() => setSelectedAddress(addr)}
                  className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-orange-500/10 border-orange-500/60 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{addr.label}</span>
                      {isSelected && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-orange-500 text-white font-bold">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 truncate max-w-[220px]">
                      {addr.street}
                    </p>
                  </div>

                  <span className="text-[10px] text-slate-500 font-mono">{addr.city}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Settings & Tools List */}
        <div className="p-2 rounded-3xl bg-slate-900 border border-slate-800 divide-y divide-slate-800/80">
          <div
            onClick={() => setShowSupabaseModal(true)}
            className="p-3 flex items-center justify-between hover:bg-slate-850 rounded-2xl cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                <Database className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-white">Supabase Database Backend</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      supabaseStatus === 'connected' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                    }`}
                  />
                </div>
                <span className="text-[10px] text-slate-400 block">
                  {supabaseStatus === 'connected' ? 'Cloud PostgreSQL connected' : 'Local sync & API setup'}
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-500" />
          </div>

          <div
            onClick={() => setShowSupportModal(true)}
            className="p-3 flex items-center justify-between hover:bg-slate-850 rounded-2xl cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center">
                <Headphones className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-white">24/7 AI Customer Support</span>
                <span className="text-[10px] text-slate-400 block">Instant order & refund assistance</span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-500" />
          </div>

          <div className="p-3 flex items-center justify-between hover:bg-slate-850 rounded-2xl cursor-pointer transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center">
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-white">Language & Region</span>
                <span className="text-[10px] text-slate-400 block">English (US) • USD ($)</span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-500" />
          </div>

          <div className="p-3 flex items-center justify-between hover:bg-slate-850 rounded-2xl cursor-pointer transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-white">Security & Biometrics</span>
                <span className="text-[10px] text-slate-400 block">Face ID / Touch ID enabled</span>
              </div>
            </div>
            <span className="text-[10px] font-mono text-emerald-400 font-bold">ACTIVE</span>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={logout}
          className="w-full py-3.5 rounded-2xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out of Account</span>
        </button>
      </div>

      {/* MODAL: ADD NEW ADDRESS */}
      {showAddAddressModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveAddress}
            className="relative w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h4 className="text-xs font-black text-white">Add Delivery Location</h4>
              <button
                type="button"
                onClick={() => setShowAddAddressModal(false)}
                className="w-7 h-7 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] text-slate-400 block">Location Tag</label>
              <div className="grid grid-cols-3 gap-2">
                {['Home', 'Office', 'Other'].map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setNewLabel(lbl)}
                    className={`py-1.5 rounded-xl text-xs font-bold border ${
                      newLabel === lbl
                        ? 'bg-orange-500 text-white border-orange-500'
                        : 'bg-slate-950 text-slate-400 border-slate-800'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <label className="text-[10px] text-slate-400 block pt-1">Street Address</label>
              <input
                type="text"
                required
                value={newStreet}
                onChange={(e) => setNewStreet(e.target.value)}
                placeholder="e.g. 742 Evergreen Terrace"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
              />

              <label className="text-[10px] text-slate-400 block pt-1">Apartment / Suite</label>
              <input
                type="text"
                value={newApt}
                onChange={(e) => setNewApt(e.target.value)}
                placeholder="e.g. Apt 4B, 12th Floor"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md"
            >
              Save Address
            </button>
          </form>
        </div>
      )}

      {/* MODAL: TOP UP WALLET */}
      {showTopUpModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleTopUpWallet}
            className="relative w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h4 className="text-xs font-black text-white">Top Up Neon Wallet</h4>
              <button
                type="button"
                onClick={() => setShowTopUpModal(false)}
                className="w-7 h-7 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              <span className="text-[11px] text-slate-400 block">Select Quick Amount</span>
              <div className="grid grid-cols-3 gap-2">
                {['25', '50', '100'].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setTopUpAmount(amt)}
                    className={`py-2 rounded-xl text-xs font-mono font-bold border ${
                      topUpAmount === amt
                        ? 'bg-purple-600 text-white border-purple-500'
                        : 'bg-slate-950 text-slate-400 border-slate-800'
                    }`}
                  >
                    +${amt}
                  </button>
                ))}
              </div>

              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-orange-400 font-mono font-bold">
                  $
                </span>
                <input
                  type="number"
                  value={topUpAmount}
                  onChange={(e) => setTopUpAmount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-2.5 text-sm font-mono font-bold text-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-110 text-white font-bold text-xs shadow-lg shadow-purple-600/30"
            >
              Add Funds Instantly
            </button>
          </form>
        </div>
      )}

      {/* MODAL: 24/7 AI CUSTOMER SUPPORT BOT */}
      {showSupportModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-t-[32px] sm:rounded-[32px] h-[540px] max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-purple-600/30 text-purple-300 flex items-center justify-center">
                  <Headphones className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">NOVA • 24/7 Neon Support</h4>
                  <span className="text-[10px] text-emerald-400 font-mono">Live AI Agent</span>
                </div>
              </div>
              <button
                onClick={() => setShowSupportModal(false)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Chat list */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {supportMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] p-3 rounded-2xl text-xs ${
                      msg.sender === 'user'
                        ? 'bg-orange-500 text-white rounded-br-none'
                        : 'bg-slate-850 text-slate-200 border border-slate-700/60 rounded-bl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSupportSend}
              className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2"
            >
              <input
                type="text"
                value={supportInput}
                onChange={(e) => setSupportInput(e.target.value)}
                placeholder="Ask about your order, refunds or menu..."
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
    </div>
  );
};
