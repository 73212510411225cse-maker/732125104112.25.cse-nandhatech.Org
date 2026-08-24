import React, { useState } from 'react';
import { FoodAddon, FoodItem } from '../../types';
import { useApp } from '../../context/AppContext';
import { X, Flame, Sparkles, Plus, Minus, Check, Heart, Shield } from 'lucide-react';

interface FoodDetailsModalProps {
  food: FoodItem | null;
  onClose: () => void;
}

export const FoodDetailsModal: React.FC<FoodDetailsModalProps> = ({ food, onClose }) => {
  const { addToCart, favoriteFoodIds, toggleFavoriteFood } = useApp();

  const [quantity, setQuantity] = useState(1);
  const [selectedSpice, setSelectedSpice] = useState<0 | 1 | 2 | 3>(food?.spiceLevel || 1);
  const [selectedAddons, setSelectedAddons] = useState<FoodAddon[]>([]);
  const [specialNotes, setSpecialNotes] = useState('');

  if (!food) return null;

  const isFavorite = favoriteFoodIds.includes(food.id);

  const handleAddonToggle = (addon: FoodAddon) => {
    setSelectedAddons((prev) => {
      const exists = prev.some((a) => a.id === addon.id);
      if (exists) {
        return prev.filter((a) => a.id !== addon.id);
      } else {
        return [...prev, addon];
      }
    });
  };

  const addonsTotal = selectedAddons.reduce((sum, a) => sum + a.price, 0);
  const singleItemPrice = food.price + addonsTotal;
  const totalPrice = singleItemPrice * quantity;

  const handleAddToCart = () => {
    addToCart(food, quantity, selectedAddons, selectedSpice, specialNotes);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-t-[32px] sm:rounded-[32px] max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Floating Close & Favorite Buttons */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
          <button
            id="fav-food-modal-btn"
            onClick={() => toggleFavoriteFood(food.id)}
            className="w-9 h-9 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:text-red-400 transition-colors"
          >
            <Heart
              className={`w-4 h-4 ${
                isFavorite ? 'fill-red-500 text-red-500' : 'text-white'
              }`}
            />
          </button>

          <button
            id="close-food-modal-btn"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-black/80 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Food Details */}
        <div className="flex-1 overflow-y-auto no-scrollbar">
          {/* Large Hero Image */}
          <div className="relative h-64 w-full">
            <img src={food.image} alt={food.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />

            {/* Badges */}
            <div className="absolute bottom-3 left-4 flex items-center gap-2">
              {food.isChefSpecial && (
                <span className="px-2.5 py-1 rounded-full bg-purple-600/90 backdrop-blur-md text-[10px] font-bold text-white flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Chef Signature</span>
                </span>
              )}
              {food.isVeg ? (
                <span className="px-2.5 py-1 rounded-full bg-emerald-600/90 backdrop-blur-md text-[10px] font-bold text-white">
                  🌱 100% Pure Veg
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-full bg-red-600/90 backdrop-blur-md text-[10px] font-bold text-white">
                  🍗 Non-Veg
                </span>
              )}
            </div>
          </div>

          {/* Title & Info */}
          <div className="p-5 space-y-5">
            <div>
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-xl font-black text-white">{food.name}</h3>
                <div className="text-right flex-shrink-0">
                  <span className="text-lg font-black text-orange-400">
                    ${food.price.toFixed(2)}
                  </span>
                  {food.originalPrice && (
                    <span className="text-xs text-slate-500 line-through block">
                      ${food.originalPrice.toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">{food.description}</p>
            </div>

            {/* Nutrition Facts Table */}
            <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800 space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                Nutritional Breakdown (Per Serving)
              </span>
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-xs font-black text-orange-400">
                    {food.nutrition.calories}
                  </span>
                  <span className="text-[9px] text-slate-400 block">kCal</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-xs font-black text-purple-400">
                    {food.nutrition.protein}
                  </span>
                  <span className="text-[9px] text-slate-400 block">Protein</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-xs font-black text-blue-400">
                    {food.nutrition.carbs}
                  </span>
                  <span className="text-[9px] text-slate-400 block">Carbs</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-xs font-black text-emerald-400">
                    {food.nutrition.fat}
                  </span>
                  <span className="text-[9px] text-slate-400 block">Fats</span>
                </div>
              </div>
            </div>

            {/* Ingredients */}
            <div>
              <span className="text-xs font-bold text-slate-300 block mb-2">
                Curated Ingredients
              </span>
              <div className="flex flex-wrap gap-1.5">
                {food.ingredients.map((ing, i) => (
                  <span
                    key={i}
                    className="text-[11px] px-2.5 py-1 rounded-xl bg-slate-800/80 text-slate-300 border border-slate-700/60"
                  >
                    {ing}
                  </span>
                ))}
              </div>
            </div>

            {/* Spice Level Selector */}
            <div>
              <span className="text-xs font-bold text-slate-300 block mb-2 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-red-400" />
                <span>Select Spice Level</span>
              </span>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { level: 0 as const, label: 'Zero Mild' },
                  { level: 1 as const, label: '🌶️ Mild' },
                  { level: 2 as const, label: '🌶️🌶️ Med' },
                  { level: 3 as const, label: '🔥 Extra Hot' },
                ].map((item) => (
                  <button
                    key={item.level}
                    type="button"
                    onClick={() => setSelectedSpice(item.level)}
                    className={`py-2 px-1 rounded-xl text-[11px] font-bold border transition-all ${
                      selectedSpice === item.level
                        ? 'bg-orange-500/20 border-orange-500 text-orange-400 shadow-[0_0_10px_rgba(255,107,0,0.2)]'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Addons Selection */}
            {food.availableAddons.length > 0 && (
              <div>
                <span className="text-xs font-bold text-slate-300 block mb-2">
                  Add Extras & Gourmet Sauces
                </span>
                <div className="space-y-2">
                  {food.availableAddons.map((addon) => {
                    const isChecked = selectedAddons.some((a) => a.id === addon.id);

                    return (
                      <div
                        key={addon.id}
                        onClick={() => handleAddonToggle(addon)}
                        className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition-all ${
                          isChecked
                            ? 'bg-orange-500/10 border-orange-500/60 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-colors ${
                              isChecked
                                ? 'bg-orange-500 border-orange-500 text-white'
                                : 'border-slate-700 bg-slate-900'
                            }`}
                          >
                            {isChecked && <Check className="w-3.5 h-3.5" />}
                          </div>
                          <span className="text-xs font-semibold">{addon.name}</span>
                        </div>
                        <span className="text-xs font-bold text-orange-400">
                          +${addon.price.toFixed(2)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Special Instructions */}
            <div>
              <span className="text-xs font-bold text-slate-300 block mb-1.5">
                Special Kitchen Notes (Optional)
              </span>
              <textarea
                value={specialNotes}
                onChange={(e) => setSpecialNotes(e.target.value)}
                placeholder="e.g. Extra napkins, sauce on the side, no onions..."
                rows={2}
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3 text-xs text-slate-200 placeholder-slate-500 focus:border-orange-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Bottom Sticky Action Bar */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center gap-3">
          {/* Quantity Stepper */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-2xl p-1">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-white flex items-center justify-center"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-9 text-center text-xs font-bold text-white">{quantity}</span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="w-8 h-8 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-95 text-white flex items-center justify-center"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Add to Cart Button */}
          <button
            id="add-to-cart-modal-btn"
            onClick={handleAddToCart}
            className="flex-1 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 active:scale-[0.98] text-white font-extrabold text-xs flex items-center justify-between shadow-lg shadow-orange-500/25 transition-all"
          >
            <span>Add To Order</span>
            <span className="text-sm font-black font-mono">${totalPrice.toFixed(2)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
