import React from 'react';
import { FoodItem } from '../../types';
import { useApp } from '../../context/AppContext';
import { Plus, Star, Heart, Flame, Sparkles } from 'lucide-react';

interface FoodCardProps {
  food: FoodItem;
  variant?: 'grid' | 'horizontal';
}

export const FoodCard: React.FC<FoodCardProps> = ({ food, variant = 'grid' }) => {
  const {
    setSelectedFoodForModal,
    addToCart,
    favoriteFoodIds,
    toggleFavoriteFood,
  } = useApp();

  const isFavorite = favoriteFoodIds.includes(food.id);

  const handleCardClick = () => {
    setSelectedFoodForModal(food);
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (food.availableAddons.length > 0) {
      // If customizable, open modal
      setSelectedFoodForModal(food);
    } else {
      addToCart(food, 1, [], food.spiceLevel);
    }
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavoriteFood(food.id);
  };

  if (variant === 'horizontal') {
    return (
      <div
        id={`food-card-${food.id}`}
        onClick={handleCardClick}
        className="group flex items-center gap-3 p-3 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-orange-500/40 transition-all cursor-pointer shadow-lg"
      >
        <div className="relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
          <img
            src={food.image}
            alt={food.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
          />
          {food.isChefSpecial && (
            <div className="absolute top-1 left-1 bg-purple-600 text-white text-[8px] font-bold px-1 rounded">
              CHEF
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-white truncate group-hover:text-orange-400">
              {food.name}
            </h4>
            <span className="text-xs font-extrabold text-orange-400">${food.price.toFixed(2)}</span>
          </div>
          <p className="text-[10px] text-slate-400 line-clamp-1">{food.description}</p>
          <div className="flex items-center gap-2 mt-1 text-[9px] text-slate-400">
            <span className="flex items-center gap-0.5 text-emerald-400 font-bold">
              <Star className="w-2.5 h-2.5 fill-emerald-400" />
              {food.rating}
            </span>
            <span>•</span>
            <span>{food.prepTime}</span>
          </div>
        </div>

        <button
          onClick={handleQuickAdd}
          className="w-8 h-8 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-95 text-white flex items-center justify-center flex-shrink-0 shadow-md shadow-orange-500/20"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      id={`food-card-${food.id}`}
      onClick={handleCardClick}
      className="group flex-shrink-0 w-44 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-orange-500/50 hover:shadow-[0_0_18px_rgba(255,107,0,0.15)] overflow-hidden transition-all cursor-pointer flex flex-col justify-between"
    >
      <div className="relative h-28 w-full overflow-hidden">
        <img
          src={food.image}
          alt={food.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />

        {/* Badges */}
        {food.isChefSpecial ? (
          <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-purple-600/90 backdrop-blur-md text-[9px] font-bold text-white flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5" />
            <span>SPECIAL</span>
          </div>
        ) : food.isTrending ? (
          <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-orange-500/90 backdrop-blur-md text-[9px] font-bold text-white flex items-center gap-1">
            <Flame className="w-2.5 h-2.5" />
            <span>TRENDING</span>
          </div>
        ) : null}

        {/* Favorite */}
        <button
          id={`fav-food-btn-${food.id}`}
          onClick={handleFavoriteClick}
          className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-white hover:text-red-400 transition-colors"
        >
          <Heart
            className={`w-3.5 h-3.5 ${
              isFavorite ? 'fill-red-500 text-red-500' : 'text-white'
            }`}
          />
        </button>

        {/* Spice Level Indicator */}
        {food.spiceLevel > 0 && (
          <div className="absolute bottom-2 left-2 flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-black/60 backdrop-blur-md text-[9px] text-red-400 font-bold">
            {'🌶️'.repeat(food.spiceLevel)}
          </div>
        )}
      </div>

      <div className="p-3 flex-1 flex flex-col justify-between">
        <div>
          <h4 className="text-xs font-black text-white group-hover:text-orange-400 transition-colors line-clamp-1">
            {food.name}
          </h4>
          <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">{food.restaurantName}</p>
        </div>

        <div className="mt-2.5 pt-2 border-t border-slate-800 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black text-white">${food.price.toFixed(2)}</span>
              {food.originalPrice && (
                <span className="text-[10px] text-slate-500 line-through">
                  ${food.originalPrice.toFixed(2)}
                </span>
              )}
            </div>
          </div>

          <button
            id={`quick-add-food-${food.id}`}
            onClick={handleQuickAdd}
            className="w-7 h-7 rounded-lg bg-orange-500 hover:bg-orange-600 active:scale-95 text-white flex items-center justify-center shadow-md shadow-orange-500/25 transition-all"
            title="Add to Cart"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
