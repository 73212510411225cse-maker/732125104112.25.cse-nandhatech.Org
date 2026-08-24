import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { FoodCard } from '../home/FoodCard';
import {
  ArrowLeft,
  Star,
  Clock,
  MapPin,
  Heart,
  Share2,
  ShieldCheck,
  Search,
  MessageSquare,
  Sparkles,
  ThumbsUp,
  Send,
} from 'lucide-react';

export const RestaurantDetailsView: React.FC = () => {
  const {
    restaurants,
    foods,
    selectedRestaurantId,
    setSelectedRestaurantId,
    favoriteRestaurantIds,
    toggleFavoriteRestaurant,
    setShowCartDrawer,
    cartTotals,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'menu' | 'reviews' | 'about'>('menu');
  const [selectedMenuCat, setSelectedMenuCat] = useState<string>('All');
  const [menuSearch, setMenuSearch] = useState('');
  const [newReviewText, setNewReviewText] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const restaurant = restaurants.find((r) => r.id === selectedRestaurantId);

  if (!restaurant) {
    return (
      <div className="flex-1 p-6 text-center text-slate-400">
        <p>Restaurant not found.</p>
        <button
          onClick={() => setSelectedRestaurantId(null)}
          className="mt-4 px-4 py-2 rounded-xl bg-orange-500 text-white text-xs font-bold"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const isFavorite = favoriteRestaurantIds.includes(restaurant.id);
  const restaurantFoods = foods.filter((f) => f.restaurantId === restaurant.id);

  const filteredFoods = restaurantFoods.filter((f) => {
    const matchesCat =
      selectedMenuCat === 'All' ||
      f.category.toLowerCase() === selectedMenuCat.toLowerCase();
    const matchesSearch =
      f.name.toLowerCase().includes(menuSearch.toLowerCase()) ||
      f.description.toLowerCase().includes(menuSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: restaurant.name,
        text: `Check out ${restaurant.name} on NeonBite!`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Restaurant link copied to clipboard!');
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewText.trim()) return;

    restaurant.reviews.unshift({
      id: `rev-new-${Date.now()}`,
      userName: 'You (Neon Member)',
      userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
      rating: newReviewRating,
      date: 'Just now',
      comment: newReviewText,
      likes: 1,
    });

    setNewReviewText('');
    setReviewSubmitted(true);
    setTimeout(() => setReviewSubmitted(false), 3000);
  };

  return (
    <div className="flex-1 pb-24 overflow-y-auto no-scrollbar relative">
      {/* Top Floating Navigation Header */}
      <div className="sticky top-0 z-30 w-full px-4 py-3 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 flex items-center justify-between">
        <button
          id="back-from-rest-btn"
          onClick={() => setSelectedRestaurantId(null)}
          className="w-9 h-9 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <span className="text-xs font-bold text-white max-w-[200px] truncate">
          {restaurant.name}
        </span>

        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="w-9 h-9 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => toggleFavoriteRestaurant(restaurant.id)}
            className="w-9 h-9 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center text-white transition-colors"
          >
            <Heart
              className={`w-4 h-4 ${
                isFavorite ? 'fill-red-500 text-red-500' : 'text-slate-300'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Hero Banner */}
      <div className="relative h-56 w-full overflow-hidden">
        <img
          src={restaurant.bannerImage}
          alt={restaurant.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

        {restaurant.discountBadge && (
          <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-gradient-to-r from-orange-600 to-amber-500 text-white font-extrabold text-[10px] uppercase tracking-wider shadow-lg">
            ⚡ {restaurant.discountBadge}
          </div>
        )}
      </div>

      {/* Restaurant Overview Box */}
      <div className="px-4 -mt-8 relative z-10">
        <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-white">{restaurant.name}</h2>
              <p className="text-xs text-slate-400 mt-0.5">{restaurant.tagline}</p>
            </div>

            <div className="flex flex-col items-end flex-shrink-0">
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-extrabold text-xs">
                <Star className="w-3.5 h-3.5 fill-emerald-400" />
                <span>{restaurant.rating}</span>
              </div>
              <span className="text-[10px] text-slate-500 mt-0.5">
                {restaurant.reviewCount} reviews
              </span>
            </div>
          </div>

          {/* Quick Details Grid */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-center">
            <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800/80">
              <span className="text-[10px] text-slate-400 block">Delivery Time</span>
              <span className="text-xs font-bold text-orange-400 flex items-center justify-center gap-1 mt-0.5">
                <Clock className="w-3 h-3" />
                {restaurant.deliveryTime}
              </span>
            </div>

            <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800/80">
              <span className="text-[10px] text-slate-400 block">Distance</span>
              <span className="text-xs font-bold text-purple-400 flex items-center justify-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3" />
                {restaurant.distance}
              </span>
            </div>

            <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800/80">
              <span className="text-[10px] text-slate-400 block">Delivery Fee</span>
              <span className="text-xs font-bold text-emerald-400 mt-0.5 block">
                {restaurant.deliveryFee === 0 ? 'FREE' : `$${restaurant.deliveryFee}`}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              {restaurant.hygieneScore}
            </span>
            <span>Min. Order ${restaurant.minOrder}</span>
          </div>
        </div>
      </div>

      {/* Main Tabs (Menu vs Reviews vs About) */}
      <div className="px-4 mt-5">
        <div className="grid grid-cols-3 bg-slate-950 p-1 rounded-2xl border border-slate-800">
          <button
            onClick={() => setActiveTab('menu')}
            className={`py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'menu'
                ? 'bg-orange-500 text-white shadow-md shadow-orange-500/25'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Menu Items
          </button>

          <button
            onClick={() => setActiveTab('reviews')}
            className={`py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'reviews'
                ? 'bg-orange-500 text-white shadow-md shadow-orange-500/25'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Reviews ({restaurant.reviews.length})
          </button>

          <button
            onClick={() => setActiveTab('about')}
            className={`py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'about'
                ? 'bg-orange-500 text-white shadow-md shadow-orange-500/25'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            About & Info
          </button>
        </div>
      </div>

      {/* TAB 1: MENU ITEMS */}
      {activeTab === 'menu' && (
        <div className="mt-4 space-y-4">
          {/* Menu Search Bar */}
          <div className="px-4">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
                placeholder="Search dishes in this restaurant..."
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Menu Categories Pills */}
          <div className="flex items-center gap-2 overflow-x-auto px-4 no-scrollbar">
            {['All', ...restaurant.categories].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedMenuCat(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                  selectedMenuCat === cat
                    ? 'bg-orange-500/20 border-orange-500 text-orange-400 shadow-[0_0_10px_rgba(255,107,0,0.2)]'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Dishes List */}
          <div className="px-4 space-y-3">
            {filteredFoods.length > 0 ? (
              filteredFoods.map((food) => (
                <FoodCard key={food.id} food={food} variant="horizontal" />
              ))
            ) : (
              <div className="p-8 text-center text-slate-500 text-xs">
                No menu items found matching your filter.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: REVIEWS */}
      {activeTab === 'reviews' && (
        <div className="px-4 mt-4 space-y-4">
          {/* Rating Summary Card */}
          <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-between">
            <div className="space-y-1">
              <div className="text-3xl font-black text-white flex items-center gap-2">
                <span>{restaurant.rating}</span>
                <span className="text-xs text-slate-400 font-normal">/ 5.0</span>
              </div>
              <p className="text-xs text-slate-400">Based on {restaurant.reviewCount} verified foodie ratings</p>
            </div>
            <div className="flex items-center gap-1 text-amber-400">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
          </div>

          {/* Write a Review Form */}
          <form
            onSubmit={handleReviewSubmit}
            className="p-4 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-3"
          >
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-orange-400" />
              <span>Leave a Foodie Review</span>
            </h4>

            {/* Stars Selector */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400">Your Rating:</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setNewReviewRating(star)}
                    className="p-1 text-amber-400 hover:scale-125 transition-transform"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        star <= newReviewRating ? 'fill-amber-400' : 'text-slate-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <textarea
              value={newReviewText}
              onChange={(e) => setNewReviewText(e.target.value)}
              placeholder="What was your favorite dish? How was the delivery speed and packaging?"
              rows={2}
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3 text-xs text-slate-200 placeholder-slate-500 focus:border-orange-500 focus:outline-none"
            />

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Review</span>
            </button>

            {reviewSubmitted && (
              <p className="text-xs text-center text-emerald-400">
                Review posted! +50 Neon points added to your wallet.
              </p>
            )}
          </form>

          {/* Reviews List */}
          <div className="space-y-3">
            {restaurant.reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={rev.userAvatar}
                      alt={rev.userName}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div>
                      <h5 className="text-xs font-bold text-white">{rev.userName}</h5>
                      <span className="text-[10px] text-slate-500">{rev.date}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-400 text-xs font-bold">
                    <Star className="w-3 h-3 fill-amber-400" />
                    <span>{rev.rating}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{rev.comment}</p>

                {rev.dishRecommended && (
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-300 text-[10px]">
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>Recommended: {rev.dishRecommended}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ABOUT & INFO */}
      {activeTab === 'about' && (
        <div className="px-4 mt-4 space-y-4">
          <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
            <h4 className="text-sm font-bold text-white">Restaurant Information</h4>
            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Address</span>
                <span className="text-right font-medium text-white max-w-[200px]">{restaurant.address}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Operating Hours</span>
                <span className="font-medium text-emerald-400">{restaurant.openingHours}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Total Orders Served</span>
                <span className="font-mono text-orange-400 font-bold">{restaurant.totalOrdersServed.toLocaleString()}+</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Food Safety Rating</span>
                <span className="font-semibold text-emerald-400">{restaurant.hygieneScore}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Bottom Cart Bar if items exist */}
      {cartTotals.itemCount > 0 && (
        <div className="fixed bottom-3 left-4 right-4 z-40 max-w-sm mx-auto">
          <button
            onClick={() => setShowCartDrawer(true)}
            className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:brightness-110 active:scale-[0.98] text-white shadow-[0_0_25px_rgba(255,107,0,0.35)] flex items-center justify-between font-bold text-xs transition-all"
          >
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-black/30 flex items-center justify-center text-[11px] font-black">
                {cartTotals.itemCount}
              </span>
              <span>View Active Cart</span>
            </div>
            <span className="text-sm font-black font-mono">${cartTotals.total.toFixed(2)}</span>
          </button>
        </div>
      )}
    </div>
  );
};
