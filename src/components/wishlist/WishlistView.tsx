import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { RestaurantCard } from '../home/RestaurantCard';
import { FoodCard } from '../home/FoodCard';
import { Heart, Sparkles, ArrowLeft } from 'lucide-react';

export const WishlistView: React.FC = () => {
  const {
    restaurants,
    foods,
    favoriteRestaurantIds,
    favoriteFoodIds,
    setActiveTab,
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'dishes' | 'restaurants'>('dishes');

  const favFoods = foods.filter((f) => favoriteFoodIds.includes(f.id));
  const favRestaurants = restaurants.filter((r) => favoriteRestaurantIds.includes(r.id));

  return (
    <div className="flex-1 pb-24 overflow-y-auto no-scrollbar">
      {/* Header */}
      <div className="sticky top-0 z-30 w-full px-4 py-3 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 flex items-center justify-between">
        <h2 className="text-sm font-black text-white flex items-center gap-2">
          <Heart className="w-4 h-4 text-red-500 fill-red-500" />
          <span>My Neon Wishlist</span>
        </h2>
        <span className="text-[10px] text-slate-400 font-mono">
          {favFoods.length + favRestaurants.length} saved
        </span>
      </div>

      {/* Tabs */}
      <div className="px-4 mt-3">
        <div className="grid grid-cols-2 bg-slate-950 p-1 rounded-2xl border border-slate-800">
          <button
            onClick={() => setActiveSubTab('dishes')}
            className={`py-2 rounded-xl text-xs font-bold transition-all ${
              activeSubTab === 'dishes'
                ? 'bg-orange-500 text-white shadow-md shadow-orange-500/25'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Favorite Dishes ({favFoods.length})
          </button>
          <button
            onClick={() => setActiveSubTab('restaurants')}
            className={`py-2 rounded-xl text-xs font-bold transition-all ${
              activeSubTab === 'restaurants'
                ? 'bg-orange-500 text-white shadow-md shadow-orange-500/25'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Restaurants ({favRestaurants.length})
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {activeSubTab === 'dishes' && (
          favFoods.length > 0 ? (
            <div className="space-y-3">
              {favFoods.map((food) => (
                <FoodCard key={food.id} food={food} variant="horizontal" />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-600">
                <Heart className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-white">No favorite dishes yet</h4>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Tap the heart icon on any dish to save it for quick reordering!
              </p>
              <button
                onClick={() => setActiveTab('home')}
                className="px-4 py-2 rounded-xl bg-orange-500 text-white font-bold text-xs"
              >
                Browse Menu
              </button>
            </div>
          )
        )}

        {activeSubTab === 'restaurants' && (
          favRestaurants.length > 0 ? (
            <div className="space-y-3">
              {favRestaurants.map((rest) => (
                <RestaurantCard key={rest.id} restaurant={rest} variant="featured" />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-600">
                <Heart className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-white">No favorite restaurants saved</h4>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Bookmark top-rated spots like CyberBite Burgers or Lumina Wood-Fired Pizza.
              </p>
            </div>
          )
        )}
      </div>
    </div>
  );
};
