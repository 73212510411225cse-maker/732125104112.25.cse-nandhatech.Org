import React from 'react';
import { useApp } from '../../context/AppContext';
import { MOCK_CATEGORIES } from '../../data/mockData';

export const CategoryScroll: React.FC = () => {
  const { selectedCategoryFilter, setSelectedCategoryFilter, setActiveTab } = useApp();

  const handleCategoryClick = (catId: string) => {
    if (selectedCategoryFilter === catId) {
      setSelectedCategoryFilter(null);
    } else {
      setSelectedCategoryFilter(catId);
    }
  };

  return (
    <div className="w-full py-2">
      <div className="px-4 mb-2 flex items-center justify-between">
        <h3 className="text-sm font-extrabold text-white tracking-wide flex items-center gap-1.5">
          <span>Categories</span>
          <span className="text-[11px] font-normal text-slate-400">({MOCK_CATEGORIES.length})</span>
        </h3>
        {selectedCategoryFilter && (
          <button
            onClick={() => setSelectedCategoryFilter(null)}
            className="text-[11px] text-orange-400 hover:underline"
          >
            Clear Filter
          </button>
        )}
      </div>

      <div className="flex items-center gap-3 overflow-x-auto px-4 no-scrollbar pb-2">
        {/* "All" button */}
        <button
          id="cat-btn-all"
          onClick={() => setSelectedCategoryFilter(null)}
          className={`flex-shrink-0 flex flex-col items-center gap-1.5 p-2 rounded-2xl border transition-all ${
            selectedCategoryFilter === null
              ? 'bg-orange-500/15 border-orange-500/80 shadow-[0_0_12px_rgba(255,107,0,0.3)] text-orange-400'
              : 'bg-slate-900/90 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
          }`}
        >
          <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-lg font-bold">
            🍽️
          </div>
          <span className="text-[11px] font-semibold whitespace-nowrap">All Foods</span>
        </button>

        {MOCK_CATEGORIES.map((cat) => {
          const isSelected = selectedCategoryFilter === cat.id;

          return (
            <button
              key={cat.id}
              id={`cat-btn-${cat.id}`}
              onClick={() => handleCategoryClick(cat.id)}
              className={`flex-shrink-0 flex flex-col items-center gap-1.5 p-2 rounded-2xl border transition-all ${
                isSelected
                  ? 'bg-orange-500/15 border-orange-500/80 shadow-[0_0_12px_rgba(255,107,0,0.3)] text-orange-400'
                  : 'bg-slate-900/90 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              <div className="relative w-12 h-12 rounded-xl overflow-hidden shadow-inner">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-transform"
                />
                <div className="absolute inset-0 bg-black/20" />
              </div>
              <span className="text-[11px] font-semibold whitespace-nowrap">{cat.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
