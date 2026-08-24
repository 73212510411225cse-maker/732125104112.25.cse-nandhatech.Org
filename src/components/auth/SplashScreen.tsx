import React, { useEffect, useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onFinish, 300);
          return 100;
        }
        return prev + 20;
      });
    }, 180);

    return () => clearInterval(timer);
  }, [onFinish]);

  return (
    <div className="fixed inset-0 z-50 bg-[#0B0F19] flex flex-col items-center justify-between p-8 text-center select-none">
      {/* Background Neon ambient lighting */}
      <div className="absolute top-1/4 -left-20 w-72 h-72 rounded-full bg-orange-600/20 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-72 h-72 rounded-full bg-purple-600/20 blur-[100px] pointer-events-none" />

      <div className="w-full flex justify-end">
        <button
          id="skip-splash-btn"
          onClick={onFinish}
          className="text-xs text-slate-400 hover:text-orange-400 font-medium flex items-center gap-1 transition-colors px-3 py-1 rounded-full bg-slate-900/60 border border-slate-800"
        >
          <span>Skip</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Center Logo with Neon Glow Animation */}
      <div className="flex flex-col items-center space-y-6">
        <div className="relative">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-orange-500 via-amber-400 to-purple-600 flex items-center justify-center shadow-[0_0_50px_rgba(255,107,0,0.5)] transform animate-bounce duration-1000">
            <Sparkles className="w-12 h-12 text-white" />
          </div>
          {/* Outer ring */}
          <div className="absolute -inset-3 rounded-[32px] border-2 border-orange-500/30 animate-ping opacity-25" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-black tracking-wider bg-gradient-to-r from-orange-400 via-amber-200 to-purple-400 bg-clip-text text-transparent">
            NEONBITE
          </h1>
          <p className="text-xs text-slate-400 tracking-widest font-mono uppercase">
            Next-Gen Cyber Food Delivery
          </p>
        </div>
      </div>

      {/* Progress & Tagline */}
      <div className="w-full max-w-xs space-y-4">
        <div className="w-full bg-slate-800/80 rounded-full h-1.5 overflow-hidden p-[1px] border border-slate-700/50">
          <div
            className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-emerald-400 rounded-full transition-all duration-200 shadow-[0_0_10px_#FF6B00]"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
          <span>INITIALIZING GPS & MENU MESH</span>
          <span>{progress}%</span>
        </div>
      </div>
    </div>
  );
};
