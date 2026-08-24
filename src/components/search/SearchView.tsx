import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { FoodCard } from '../home/FoodCard';
import { RestaurantCard } from '../home/RestaurantCard';
import { Search, X, SlidersHorizontal, ArrowUpDown, Star, Flame, Sparkles } from 'lucide-react';

export const SearchView: React.FC = () => {
  const { foods, restaurants, searchQuery, setSearchQuery } = useApp();

  const [activeTypeTab, setActiveTypeTab] = useState<'all' | 'dishes' | 'restaurants'>('all');
  const [selectedCuisine, setSelectedCuisine] = useState<string>('All');
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>('All');
  const [minRating, setMinRating] = useState<number>(0);
  const [isVegOnly, setIsVegOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'recommended' | 'fastest' | 'rating' | 'price_asc' | 'price_desc'>('recommended');
  const [showFilterDrawer, setShowFilterDrawer] = useState<boolean>(false);

  const trendingSearches = [
    'Truffle Wagyu',
    'Tonkotsu Ramen',
    'Birria Tacos',
    'Hot Honey Pizza',
    'Salmon Poke',
    'Pistachio Gelato',
  ];

  const cuisinesList = ['All', 'American', 'Japanese', 'Italian', 'Mexican', 'Healthy', 'Desserts'];
  const priceRanges = ['All', '$', '$$', '$$$'];

  // Filter and Sort Dishes
  const filteredFoods = useMemo(() => {
    return foods
      .filter((food) => {
        const matchesQuery =
          food.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          food.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          food.restaurantName.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesVeg = !isVegOnly || food.isVeg;
        const matchesRating = food.rating >= minRating;

        return matchesQuery && matchesVeg && matchesRating;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'price_asc') return a.price - b.price;
        if (sortBy === 'price_desc') return b.price - a.price;
        return (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0);
      });
  }, [foods, searchQuery, isVegOnly, minRating, sortBy]);

  // Filter and Sort Restaurants
  const filteredRestaurants = useMemo(() => {
    return restaurants
      .filter((rest) => {
        const matchesQuery =
          rest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          rest.tagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
          rest.cuisine.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()));

        const matchesCuisine =
          selectedCuisine === 'All' ||
          rest.cuisine.some((c) => c.toLowerCase().includes(selectedCuisine.toLowerCase()));

        const matchesPrice =
          selectedPriceRange === 'All' || rest.priceRange === selectedPriceRange;

        const matchesRating = rest.rating >= minRating;
        const matchesVeg = !isVegOnly || rest.isPureVeg;

        return matchesQuery && matchesCuisine && matchesPrice && matchesRating && matchesVeg;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'fastest') {
          return parseInt(a.deliveryTime) - parseInt(b.deliveryTime);
        }
        return b.reviewCount - a.reviewCount;
      });
  }, [restaurants, searchQuery, selectedCuisine, selectedPriceRange, minRating, isVegOnly, sortBy]);

  return (
    <div className="flex-1 pb-20 overflow-y-auto no-scrollbar">
      {/* Sticky Search Header */}
      <div className="sticky top-0 z-30 w-full px-4 py-3 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 space-y-3">
        {/* Search Bar Input */}
        <div className="relative flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes, restaurants or cuisines..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-2xl pl-10 pr-10 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            onClick={() => setShowFilterDrawer(!showFilterDrawer)}
            className={`p-2.5 rounded-2xl border transition-all ${
              showFilterDrawer || minRating > 0 || isVegOnly || selectedCuisine !== 'All'
                ? 'bg-orange-500 text-white border-orange-500 shadow-md shadow-orange-500/25'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>

        {/* Search Result Category Tabs */}
        <div className="flex items-center gap-2">
          {[
            { id: 'all', label: `All (${filteredFoods.length + filteredRestaurants.length})` },
            { id: 'dishes', label: `Dishes (${filteredFoods.length})` },
            { id: 'restaurants', label: `Restaurants (${filteredRestaurants.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTypeTab(tab.id as any)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all border ${
                activeTypeTab === tab.id
                  ? 'bg-orange-500/20 border-orange-500 text-orange-400 shadow-[0_0_8px_rgba(255,107,0,0.2)]'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Expandable Advanced Filters Drawer */}
      {showFilterDrawer && (
        <div className="mx-4 my-3 p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black text-white uppercase tracking-wider">
              Filter Preferences
            </h4>
            <button
              onClick={() => {
                setSelectedCuisine('All');
                setSelectedPriceRange('All');
                setMinRating(0);
                setIsVegOnly(false);
                setSortBy('recommended');
              }}
              className="text-[10px] text-orange-400 hover:underline"
            >
              Reset Filters
            </button>
          </div>

          {/* Cuisine Pills */}
          <div>
            <span className="text-[11px] font-bold text-slate-400 block mb-1.5">Cuisine</span>
            <div className="flex flex-wrap gap-1.5">
              {cuisinesList.map((c) => (
                <button
                  key={c}
                  onClick={() => setSelectedCuisine(c)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold border ${
                    selectedCuisine === c
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'bg-slate-950 text-slate-400 border-slate-800'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range & Rating */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="text-[11px] font-bold text-slate-400 block mb-1.5">
                Price Budget
              </span>
              <div className="flex gap-1">
                {priceRanges.map((p) => (
                  <button
                    key={p}
                    onClick={() => setSelectedPriceRange(p)}
                    className={`flex-1 py-1 rounded-xl text-[11px] font-semibold border ${
                      selectedPriceRange === p
                        ? 'bg-purple-600 text-white border-purple-600'
                        : 'bg-slate-950 text-slate-400 border-slate-800'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="text-[11px] font-bold text-slate-400 block mb-1.5">
                Minimum Rating
              </span>
              <div className="flex gap-1">
                {[0, 4.5, 4.8].map((r) => (
                  <button
                    key={r}
                    onClick={() => setMinRating(r)}
                    className={`flex-1 py-1 rounded-xl text-[11px] font-semibold border flex items-center justify-center gap-0.5 ${
                      minRating === r
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-950 text-slate-400 border-slate-800'
                    }`}
                  >
                    <Star className="w-2.5 h-2.5 fill-current" />
                    <span>{r === 0 ? 'Any' : `${r}+`}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Dietary & Sort Selection */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-800">
            <button
              onClick={() => setIsVegOnly(!isVegOnly)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all ${
                isVegOnly
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              🌱 Pure Veg Only
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-[11px] text-slate-300 focus:outline-none"
            >
              <option value="recommended">Sort: Popular</option>
              <option value="rating">Sort: Top Rated</option>
              <option value="fastest">Sort: Fastest ETA</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      )}

      {/* Trending Search Tags (when query is empty) */}
      {!searchQuery && (
        <div className="px-4 my-3">
          <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 mb-2">
            <Flame className="w-3 h-3 text-orange-400" />
            <span>Trending Searches</span>
          </span>
          <div className="flex flex-wrap gap-1.5">
            {trendingSearches.map((term, i) => (
              <button
                key={i}
                onClick={() => setSearchQuery(term)}
                className="px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 hover:border-orange-500/40 text-slate-300 text-xs transition-colors flex items-center gap-1"
              >
                <Sparkles className="w-2.5 h-2.5 text-orange-400" />
                <span>{term}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search Results Display */}
      <div className="px-4 mt-4 space-y-5">
        {/* Restaurants section */}
        {(activeTypeTab === 'all' || activeTypeTab === 'restaurants') &&
          filteredRestaurants.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Restaurants ({filteredRestaurants.length})
              </h3>
              <div className="space-y-2.5">
                {filteredRestaurants.map((rest) => (
                  <RestaurantCard key={rest.id} restaurant={rest} variant="compact" />
                ))}
              </div>
            </div>
          )}

        {/* Foods / Dishes section */}
        {(activeTypeTab === 'all' || activeTypeTab === 'dishes') &&
          filteredFoods.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Dishes & Meals ({filteredFoods.length})
              </h3>
              <div className="space-y-2.5">
                {filteredFoods.map((food) => (
                  <FoodCard key={food.id} food={food} variant="horizontal" />
                ))}
              </div>
            </div>
          )}

        {/* Empty State */}
        {filteredFoods.length === 0 && filteredRestaurants.length === 0 && (
          <div className="py-16 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500">
              <Search className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-white">No delicious matches found</h4>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">
              Try searching for something else like "Burgers", "Pizza", or "Ramen".
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
