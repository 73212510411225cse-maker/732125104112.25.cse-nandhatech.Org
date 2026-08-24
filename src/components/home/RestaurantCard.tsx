import React from 'react';
import { Restaurant } from '../../types';
import { useApp } from '../../context/AppContext';
import { Star, Clock, MapPin, Heart, ShieldCheck } from 'lucide-react';

interface RestaurantCardProps {
  restaurant: Restaurant;
  variant?: 'featured' | 'compact' | 'standard';
}

export const RestaurantCard: React.FC<RestaurantCardProps> = ({
  restaurant,
  variant = 'standard',
}) => {
  const { setSelectedRestaurantId, favoriteRestaurantIds, toggleFavoriteRestaurant } = useApp();
  const isFavorite = favoriteRestaurantIds.includes(restaurant.id);

  const handleClick = () => {
    setSelectedRestaurantId(restaurant.id);
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavoriteRestaurant(restaurant.id);
  };

  if (variant === 'featured') {
    return (
      <div
        id={`rest-card-${restaurant.id}`}
        onClick={handleClick}
        className="group relative w-full rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-orange-500/50 overflow-hidden shadow-xl hover:shadow-[0_0_25px_rgba(255,107,0,0.2)] transition-all cursor-pointer"
      >
        {/* Banner with overlay */}
        <div className="relative h-44 w-full overflow-hidden">
          <img
            src={restaurant.bannerImage}
            alt={restaurant.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

          {/* Discount Badge */}
          {restaurant.discountBadge && (
            <div className="absolute top-3 left-3 bg-gradient-to-r from-orange-600 to-amber-500 text-white font-extrabold text-[10px] px-2.5 py-1 rounded-full shadow-lg shadow-orange-500/30 uppercase tracking-wider flex items-center gap-1">
              <span>⚡ {restaurant.discountBadge}</span>
            </div>
          )}

          {/* Favorite Button */}
          <button
            id={`fav-btn-${restaurant.id}`}
            onClick={handleFavoriteClick}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:text-red-400 transition-colors"
          >
            <Heart
              className={`w-4 h-4 transition-transform active:scale-125 ${
                isFavorite ? 'fill-red-500 text-red-500' : 'text-white'
              }`}
            />
          </button>

          {/* Delivery Time & Distance floating pill */}
          <div className="absolute bottom-3 left-3 flex items-center gap-2">
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-900/90 backdrop-blur-md border border-white/10 text-white text-xs font-semibold">
              <Clock className="w-3.5 h-3.5 text-orange-400" />
              <span>{restaurant.deliveryTime}</span>
            </div>
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-900/90 backdrop-blur-md border border-white/10 text-slate-300 text-xs font-semibold">
              <MapPin className="w-3.5 h-3.5 text-purple-400" />
              <span>{restaurant.distance}</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-base font-black text-white group-hover:text-orange-400 transition-colors">
                {restaurant.name}
              </h4>
              <p className="text-xs text-slate-400 line-clamp-1">{restaurant.tagline}</p>
            </div>

            {/* Rating pill */}
            <div className="flex items-center gap-1 px-2 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold text-xs">
              <Star className="w-3.5 h-3.5 fill-emerald-400 text-emerald-400" />
              <span>{restaurant.rating}</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[11px] text-slate-400">
            <div className="flex items-center gap-1.5 flex-wrap">
              {restaurant.cuisine.slice(0, 3).map((c, i) => (
                <span key={i} className="px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[10px]">
                  {c}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-1 text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[10px] truncate max-w-[120px]">{restaurant.hygieneScore}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Standard/Compact card
  return (
    <div
      id={`rest-card-${restaurant.id}`}
      onClick={handleClick}
      className="group flex gap-3 p-3 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-orange-500/40 hover:bg-slate-850 transition-all cursor-pointer"
    >
      <div className="relative w-24 h-24 rounded-xl overflow-hidden flex-shrink-0">
        <img
          src={restaurant.bannerImage}
          alt={restaurant.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
        />
        {restaurant.discountBadge && (
          <div className="absolute top-1 left-1 bg-orange-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded shadow">
            OFFER
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col justify-between overflow-hidden">
        <div>
          <div className="flex items-start justify-between gap-1">
            <h4 className="text-sm font-black text-white truncate group-hover:text-orange-400 transition-colors">
              {restaurant.name}
            </h4>
            <div className="flex items-center gap-0.5 text-emerald-400 text-xs font-bold">
              <Star className="w-3 h-3 fill-emerald-400" />
              <span>{restaurant.rating}</span>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 line-clamp-1">{restaurant.cuisine.join(' • ')}</p>
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
          <span className="flex items-center gap-1 text-slate-300">
            <Clock className="w-3 h-3 text-orange-400" />
            {restaurant.deliveryTime}
          </span>
          <span>{restaurant.distance}</span>
          <span className="text-emerald-400 font-semibold">
            {restaurant.deliveryFee === 0 ? 'FREE DEL' : `$${restaurant.deliveryFee} Del`}
          </span>
        </div>
      </div>
    </div>
  );
};
