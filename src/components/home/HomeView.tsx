import React from 'react';
import { useApp } from '../../context/AppContext';
import { HeaderBar } from '../common/HeaderBar';
import { PromoBannerCarousel } from './PromoBannerCarousel';
import { CategoryScroll } from './CategoryScroll';
import { RestaurantCard } from './RestaurantCard';
import { FoodCard } from './FoodCard';
import { Search, Sparkles, Flame, Clock, Award, ChevronRight, SlidersHorizontal } from 'lucide-react';

export const HomeView: React.FC = () => {
  const {
    restaurants,
    foods,
    orders,
    setActiveTab,
    selectedCategoryFilter,
    setSelectedRestaurantId,
    setSearchQuery,
  } = useApp();

  const featuredRestaurants = restaurants.filter((r) => r.isFeatured || r.isNeonRecommended);
  const topRatedFoods = foods.filter((f) => f.rating >= 4.8);
  const bestOffers = restaurants.filter((r) => r.discountBadge);
  const recentOrders = orders.slice(0, 3);

  // Filter foods by active category if selected
  const displayFoods = selectedCategoryFilter
    ? foods.filter((f) => {
        const catMap: Record<string, string> = {
          burgers: 'Burgers',
          pizza: 'Pizza',
          ramen: 'Ramen',
          sushi: 'Sushi',
          tacos: 'Tacos',
          bowls: 'Bowls',
          desserts: 'Desserts',
          drinks: 'Drinks',
        };
        return f.category.toLowerCase().includes(catMap[selectedCategoryFilter]?.toLowerCase() || '');
      })
    : foods;

  return (
    <div className="flex-1 pb-20 overflow-y-auto no-scrollbar">
      {/* Top App Header with Deliver-to Location */}
      <HeaderBar />

      {/* Quick Search Bar */}
      <div className="px-4 mt-3">
        <div
          onClick={() => setActiveTab('search')}
          className="w-full flex items-center justify-between px-3.5 py-3 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-orange-500/40 cursor-pointer shadow-lg transition-all group"
        >
          <div className="flex items-center gap-2.5 text-slate-400 group-hover:text-slate-200">
            <Search className="w-4 h-4 text-orange-400" />
            <span className="text-xs">Search for burgers, sushi, ramen or tacos...</span>
          </div>
          <div className="p-1 rounded-lg bg-slate-800 text-slate-400 group-hover:text-orange-400 transition-colors">
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      {/* Promotional Banner Carousel */}
      <PromoBannerCarousel />

      {/* Categories Horizontal Scroll */}
      <CategoryScroll />

      {/* Recently Ordered Items (If any) */}
      {recentOrders.length > 0 && !selectedCategoryFilter && (
        <section className="mt-4 px-4">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-purple-400" />
              <span>Order Again</span>
            </h3>
            <button
              onClick={() => setActiveTab('orders')}
              className="text-xs text-orange-400 hover:underline flex items-center gap-0.5"
            >
              <span>History</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
            {recentOrders.map((ord) => (
              <div
                key={ord.id}
                onClick={() => setSelectedRestaurantId(ord.restaurantId)}
                className="flex-shrink-0 flex items-center gap-2.5 p-2.5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-purple-500/40 transition-all cursor-pointer w-64 shadow-md"
              >
                <img
                  src={ord.restaurantImage}
                  alt={ord.restaurantName}
                  className="w-12 h-12 rounded-xl object-cover"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-white truncate">{ord.restaurantName}</h4>
                  <p className="text-[10px] text-slate-400 truncate">
                    {ord.items.map((i) => i.food.name).join(', ')}
                  </p>
                  <span className="text-[9px] text-emerald-400 font-semibold font-mono">
                    Reorder • ${ord.total.toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Top Rated & Trending Foods Carousel */}
      <section className="mt-5">
        <div className="px-4 flex items-center justify-between mb-2.5">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-orange-500" />
            <span>Top Rated & Signature Dishes</span>
          </h3>
          <span className="text-[10px] font-mono font-bold text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-full border border-orange-500/20">
            ★ 4.8+ RATED
          </span>
        </div>

        <div className="flex items-center gap-3 overflow-x-auto px-4 no-scrollbar pb-2">
          {topRatedFoods.map((food) => (
            <FoodCard key={food.id} food={food} variant="grid" />
          ))}
        </div>
      </section>

      {/* Popular Restaurants Showcase (Featured Cards) */}
      <section className="mt-6 px-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-extrabold text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Popular Cyber Spots</span>
            </h3>
            <p className="text-[11px] text-slate-400">Handpicked high-rated dining destinations</p>
          </div>
          <button
            onClick={() => setActiveTab('search')}
            className="text-xs text-orange-400 hover:underline flex items-center"
          >
            <span>See All</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        <div className="space-y-4">
          {featuredRestaurants.map((rest) => (
            <RestaurantCard key={rest.id} restaurant={rest} variant="featured" />
          ))}
        </div>
      </section>

      {/* Best Offers & Deals Section */}
      <section className="mt-6 px-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-1.5">
            <Award className="w-4 h-4 text-emerald-400" />
            <span>Best Offers & Discounts</span>
          </h3>
          <span className="text-[10px] text-emerald-400 font-mono font-bold">UP TO 50% OFF</span>
        </div>

        <div className="space-y-2.5">
          {bestOffers.map((rest) => (
            <RestaurantCard key={rest.id} restaurant={rest} variant="compact" />
          ))}
        </div>
      </section>

      {/* All Nearby Foods Stream */}
      <section className="mt-6 px-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-1.5">
            <span>Explore All Delicacies</span>
            <span className="text-[11px] font-normal text-slate-400">
              ({displayFoods.length})
            </span>
          </h3>
        </div>

        <div className="space-y-2.5">
          {displayFoods.map((food) => (
            <FoodCard key={food.id} food={food} variant="horizontal" />
          ))}
        </div>
      </section>
    </div>
  );
};
