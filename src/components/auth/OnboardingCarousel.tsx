import React, { useState } from 'react';
import { Sparkles, MapPin, Zap, ArrowRight } from 'lucide-react';

interface OnboardingCarouselProps {
  onComplete: () => void;
}

export const OnboardingCarousel: React.FC<OnboardingCarouselProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const slides = [
    {
      title: 'Futuristic Flavors Delivered In Hyper-Speed',
      desc: 'Order from elite culinary masterchefs, artisan smash joints, and Michelin-rated kitchens at your fingertips.',
      icon: Sparkles,
      color: 'from-orange-500 to-amber-500',
      badge: 'SPEED & TASTE',
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
    },
    {
      title: 'Live Real-Time Cyber GPS Order Tracking',
      desc: 'Watch your delivery driver ride across town with live millimeter-precision location, ETA countdowns & direct chat.',
      icon: MapPin,
      color: 'from-purple-600 to-indigo-500',
      badge: 'MIL-SPEC GPS',
      image: 'https://images.unsplash.com/photo-1526367790999-0150786686a2?w=600&auto=format&fit=crop&q=80',
    },
    {
      title: 'Neon VIP Rewards, Flash Deals & Zero Fees',
      desc: 'Unlock 50% discount drops, stackable coupons, loyalty cashback points, and zero delivery fee subscriptions.',
      icon: Zap,
      color: 'from-emerald-500 to-teal-500',
      badge: 'EXCLUSIVE PERKS',
      image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&auto=format&fit=crop&q=80',
    },
  ];

  const handleNext = () => {
    if (currentStep < slides.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const slide = slides[currentStep];
  const Icon = slide.icon;

  return (
    <div className="fixed inset-0 z-50 bg-[#0F172A] flex flex-col justify-between p-6 select-none overflow-hidden">
      {/* Top Header with Skip button */}
      <div className="flex items-center justify-between z-10">
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-6 rounded-lg bg-orange-500 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-extrabold text-sm text-slate-200 tracking-wider">NEONBITE</span>
        </div>

        <button
          id="onboard-skip-btn"
          onClick={onComplete}
          className="text-xs font-semibold text-slate-400 hover:text-orange-400 transition-colors px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700/60"
        >
          Skip
        </button>
      </div>

      {/* Center Visual Art & Image with Holographic Glow */}
      <div className="relative my-auto flex flex-col items-center">
        {/* Hologram Glow */}
        <div className="absolute -top-10 w-64 h-64 rounded-full bg-gradient-to-tr from-orange-500/20 to-purple-600/20 blur-[60px]" />

        <div className="relative w-full max-w-xs h-64 rounded-3xl overflow-hidden border-2 border-slate-700/60 shadow-2xl">
          <img
            src={slide.image}
            alt={slide.title}
            className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/30 to-transparent" />

          <div className="absolute top-3 left-3">
            <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-md text-orange-400 border border-orange-500/30">
              {slide.badge}
            </span>
          </div>

          <div className="absolute bottom-3 left-3">
            <div className={`w-10 h-10 rounded-2xl bg-gradient-to-tr ${slide.color} flex items-center justify-center shadow-lg`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        {/* Text Content */}
        <div className="text-center mt-6 px-2 space-y-3">
          <h2 className="text-2xl font-black text-white leading-tight tracking-tight">
            {slide.title}
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">
            {slide.desc}
          </p>
        </div>
      </div>

      {/* Bottom Step Indicator & Action Button */}
      <div className="space-y-4">
        {/* Dots */}
        <div className="flex justify-center items-center gap-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentStep(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                currentStep === idx
                  ? 'w-8 bg-orange-500 shadow-[0_0_8px_#FF6B00]'
                  : 'w-2 bg-slate-700 hover:bg-slate-600'
              }`}
            />
          ))}
        </div>

        {/* Continue Button */}
        <button
          id="onboard-next-btn"
          onClick={handleNext}
          className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:brightness-110 active:scale-[0.98] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/30 transition-all"
        >
          <span>{currentStep === slides.length - 1 ? 'Start Ordering Now' : 'Continue'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
