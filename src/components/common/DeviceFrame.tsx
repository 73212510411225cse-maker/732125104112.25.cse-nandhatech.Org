import React from 'react';
import { useApp } from '../../context/AppContext';
import { Smartphone, Monitor, Shield, Store, Bike, User, Sparkles, Navigation } from 'lucide-react';

interface DeviceFrameProps {
  children: React.ReactNode;
}

export const DeviceFrame: React.FC<DeviceFrameProps> = ({ children }) => {
  const {
    deviceMode,
    setDeviceMode,
    activeRole,
    setActiveRole,
    setShowLiveTracking,
    orders,
    activeOrder,
  } = useApp();

  const activeTrackingOrder = activeOrder || orders[0];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-start p-0 md:p-3 selection:bg-orange-500 selection:text-white">
      {/* Top Global Control Switcher Bar */}
      <header className="w-full max-w-6xl mb-2 px-3 py-2 bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-2 shadow-2xl z-50">
        {/* Brand & Role Selection */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-400 flex items-center justify-center shadow-lg shadow-orange-500/30">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-black text-sm tracking-wider bg-gradient-to-r from-orange-400 via-amber-300 to-purple-400 bg-clip-text text-transparent">
                NEONBITE
              </span>
              <span className="text-[10px] text-slate-400 block -mt-1 font-mono">
                CYBER FOOD OS v2.6
              </span>
            </div>
          </div>

          <div className="h-5 w-[1px] bg-slate-800 hidden sm:block" />

          {/* Role Switcher */}
          <div className="flex items-center bg-slate-950 p-0.5 rounded-xl border border-slate-800 text-xs">
            <button
              id="role-btn-customer"
              onClick={() => {
                setActiveRole('customer');
                setShowLiveTracking(false);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium transition-all ${
                activeRole === 'customer'
                  ? 'bg-orange-500 text-white shadow-md shadow-orange-500/25'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Customer</span>
            </button>

            <button
              id="role-btn-restaurant"
              onClick={() => {
                setActiveRole('restaurant');
                setShowLiveTracking(false);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium transition-all ${
                activeRole === 'restaurant'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/25'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>Restaurant</span>
            </button>

            <button
              id="role-btn-driver"
              onClick={() => {
                setActiveRole('driver');
                setShowLiveTracking(false);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium transition-all ${
                activeRole === 'driver'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Bike className="w-3.5 h-3.5" />
              <span>Rider</span>
            </button>

            <button
              id="role-btn-admin"
              onClick={() => {
                setActiveRole('admin');
                setShowLiveTracking(false);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium transition-all ${
                activeRole === 'admin'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          </div>
        </div>

        {/* Action Controls & Viewport Toggle */}
        <div className="flex items-center gap-2">
          {/* Quick Live GPS Demo Action */}
          {activeRole === 'customer' && activeTrackingOrder && (
            <button
              id="quick-track-btn"
              onClick={() => setShowLiveTracking(true)}
              className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-xl bg-orange-500/15 text-orange-400 border border-orange-500/30 hover:bg-orange-500/25 transition-all"
              title="View Real-Time Live Order Tracking Map"
            >
              <span className="w-2 h-2 rounded-full bg-orange-400 animate-ping" />
              <Navigation className="w-3.5 h-3.5" />
              <span className="hidden sm:inline font-medium">Live GPS Map</span>
            </button>
          )}

          {/* Device Frame View Mode Switcher */}
          <div className="flex items-center bg-slate-950 p-0.5 rounded-xl border border-slate-800 text-xs">
            <button
              id="view-mode-mobile"
              onClick={() => setDeviceMode('mobile')}
              className={`p-1.5 rounded-lg transition-all ${
                deviceMode === 'mobile'
                  ? 'bg-slate-800 text-orange-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Mobile Device Mockup View"
            >
              <Smartphone className="w-4 h-4" />
            </button>
            <button
              id="view-mode-fullscreen"
              onClick={() => setDeviceMode('fullscreen')}
              className={`p-1.5 rounded-lg transition-all ${
                deviceMode === 'fullscreen'
                  ? 'bg-slate-800 text-orange-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Fullscreen Desktop View"
            >
              <Monitor className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container: Mobile Frame vs Fluid Desktop */}
      {deviceMode === 'mobile' ? (
        <div className="relative w-full max-w-[430px] h-[890px] max-h-[96vh] rounded-[48px] bg-slate-900 border-[7px] border-slate-800 shadow-[0_0_50px_rgba(255,107,0,0.15)] flex flex-col overflow-hidden ring-1 ring-white/10">
          {/* Dynamic Island / Speaker Pill */}
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-full z-50 flex items-center justify-between px-3 shadow-inner">
            <div className="w-2.5 h-2.5 rounded-full bg-slate-950 ring-1 ring-slate-800" />
            <div className="w-2 h-2 rounded-full bg-orange-500/80 animate-pulse" />
          </div>

          {/* Mobile Status Bar Header */}
          <div className="w-full pt-3 px-7 pb-1 flex items-center justify-between text-[11px] text-slate-400 font-mono select-none z-40 bg-slate-900/80 backdrop-blur-md">
            <span>09:41</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px]">5G</span>
              <div className="w-4 h-2 rounded-sm border border-slate-400 p-[1px] flex items-center">
                <div className="h-full w-full bg-orange-500 rounded-[1px]" />
              </div>
            </div>
          </div>

          {/* Screen Content Scroll Area */}
          <div className="flex-1 w-full overflow-y-auto no-scrollbar flex flex-col relative bg-[#0F172A]">
            {children}
          </div>

          {/* Bottom Virtual Home Bar */}
          <div className="w-full py-1.5 flex justify-center bg-slate-900/90 backdrop-blur-md z-40">
            <div className="w-32 h-1 bg-slate-600 rounded-full" />
          </div>
        </div>
      ) : (
        <div className="w-full max-w-6xl bg-[#0F172A] rounded-3xl border border-slate-800 shadow-2xl min-h-[840px] flex flex-col overflow-hidden relative">
          {children}
        </div>
      )}
    </div>
  );
};
