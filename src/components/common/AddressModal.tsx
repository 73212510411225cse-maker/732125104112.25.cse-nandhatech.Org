import React from 'react';
import { useApp } from '../../context/AppContext';
import { X, MapPin, Check, Plus } from 'lucide-react';

export const AddressModal: React.FC = () => {
  const {
    addresses,
    selectedAddress,
    setSelectedAddress,
    showAddressModal,
    setShowAddressModal,
  } = useApp();

  if (!showAddressModal) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="relative w-full max-w-sm bg-slate-900 border border-slate-800 rounded-t-[32px] sm:rounded-[32px] p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-orange-400" />
            <h4 className="text-xs font-black text-white">Choose Delivery Address</h4>
          </div>
          <button
            onClick={() => setShowAddressModal(false)}
            className="w-7 h-7 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2">
          {addresses.map((addr) => {
            const isSelected = selectedAddress.id === addr.id;

            return (
              <div
                key={addr.id}
                onClick={() => {
                  setSelectedAddress(addr);
                  setShowAddressModal(false);
                }}
                className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                  isSelected
                    ? 'bg-orange-500/10 border-orange-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold">{addr.label}</span>
                    {addr.isDefault && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 truncate max-w-[200px]">
                    {addr.street}
                  </p>
                </div>

                {isSelected && (
                  <div className="w-5 h-5 rounded-full bg-orange-500 flex items-center justify-center text-white">
                    <Check className="w-3 h-3" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
