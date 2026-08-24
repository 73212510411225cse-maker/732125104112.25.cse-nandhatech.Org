import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Sparkles, Copy, Check, ArrowRight } from 'lucide-react';

export const PromoBannerCarousel: React.FC = () => {
  const { applyCoupon, setShowCartDrawer } = useApp();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const banners = [
    {
      id: 'banner-1',
      tag: 'WEEKEND SPECIAL',
      title: '50% OFF CyberBite Meals',
      desc: 'Use coupon NEON50 on your favorite double wagyu burgers & tonkotsu ramen.',
      code: 'NEON50',
      gradient: 'from-orange-600 via-amber-600 to-purple-800',
      textColor: 'text-orange-400',
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=80',
    },
    {
      id: 'banner-2',
      tag: 'FREE INSTANT DELIVERY',
      title: 'Zero Delivery Fees Today',
      desc: 'Order from any top-rated restaurant with zero delivery cost using FREEDEL.',
      code: 'FREEDEL',
      gradient: 'from-purple-700 via-indigo-600 to-blue-800',
      textColor: 'text-purple-300',
      image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=80',
    },
    {
      id: 'banner-3',
      tag: 'NEON VIP DROP',
      title: 'Flat $10 OFF On Lumina Feast',
      desc: 'Authentic wood-fired sourdough pizzas & pastas with promo code LUMINA10.',
      code: 'LUMINA10',
      gradient: 'from-emerald-600 via-teal-700 to-slate-900',
      textColor: 'text-emerald-300',
      image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500&auto=format&fit=crop&q=80',
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [banners.length]);

  const handleApplyCoupon = (code: string) => {
    const res = applyCoupon(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2500);
    if (res.success) {
      setShowCartDrawer(true);
    }
  };

  const banner = banners[currentSlide];

  return (
    <div className="relative w-full px-4 my-3">
      <div className={`relative w-full rounded-3xl p-5 bg-gradient-to-r ${banner.gradient} overflow-hidden shadow-2xl border border-white/15 transition-all duration-700`}>
        {/* Background photo blend */}
        <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-30 mix-blend-overlay pointer-events-none">
          <img
            src={banner.image}
            alt={banner.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Ambient lighting orb */}
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-white/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-[280px] space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-[10px] font-mono font-bold text-white uppercase tracking-wider">
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>{banner.tag}</span>
          </div>

          <h3 className="text-lg font-black text-white leading-tight tracking-tight drop-shadow-md">
            {banner.title}
          </h3>

          <p className="text-[11px] text-slate-100/90 leading-tight">
            {banner.desc}
          </p>

          <div className="pt-2 flex items-center gap-2">
            <button
              id={`claim-coupon-${banner.code}`}
              onClick={() => handleApplyCoupon(banner.code)}
              className="px-3.5 py-1.5 rounded-xl bg-white text-slate-950 hover:bg-slate-100 active:scale-95 text-xs font-black flex items-center gap-1.5 shadow-lg shadow-black/30 transition-all"
            >
              <span>{copiedCode === banner.code ? 'Applied!' : `Use ${banner.code}`}</span>
              {copiedCode === banner.code ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <ArrowRight className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              onClick={() => {
                navigator.clipboard.writeText(banner.code);
                setCopiedCode(banner.code);
                setTimeout(() => setCopiedCode(null), 2000);
              }}
              className="p-1.5 rounded-xl bg-black/40 hover:bg-black/60 border border-white/20 text-white text-xs transition-colors"
              title="Copy Code"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Carousel indicators */}
        <div className="absolute bottom-3 right-4 flex items-center gap-1.5 z-10">
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                currentSlide === i ? 'w-5 bg-white shadow-sm' : 'w-1.5 bg-white/40'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
