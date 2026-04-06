import { MapPin, Check, X, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Store } from '../types';

interface LocationSelectorProps {
  onClose?: () => void;
}

export const LocationSelector = ({ onClose }: LocationSelectorProps) => {
  const {
    selectedStore,
    setSelectedStore,
    stores,
    geoStatus,
    branchLockedByUser,
    clearManualOverrideAndUseNearest,
  } = useApp();

  const handleSelectStore = (store: Store) => {
    setSelectedStore(store);
    if (onClose) onClose();
  };

  const formatDistance = (km: number | undefined) => {
    if (km == null || Number.isNaN(km)) return '—';
    return `${km.toFixed(1)} km away`;
  };

  return (
    <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
      <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between z-10">
        <h2 className="text-2xl font-bold text-gray-900">Select Location</h2>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="p-6">
        {geoStatus === 'denied' && (
          <p className="mb-4 rounded-lg bg-amber-50 text-amber-900 text-sm px-4 py-3 border border-amber-200">
            Location access is off. Turn it on in your browser settings to sort branches by distance, or pick a
            branch below.
          </p>
        )}
        {geoStatus === 'loading' && (
          <p className="mb-4 text-sm text-gray-600">Finding your location to sort branches…</p>
        )}
        {branchLockedByUser && geoStatus === 'ok' && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <p className="text-sm text-gray-600">You chose a branch manually.</p>
            <button
              type="button"
              onClick={() => clearManualOverrideAndUseNearest()}
              className="text-sm font-semibold text-red-600 hover:underline"
            >
              Use nearest branch
            </button>
          </div>
        )}

        <p className="text-gray-600 mb-6">
          Choose your nearest BKC branch for the best delivery experience
        </p>

        <div className="space-y-4">
          {stores.map((store) => (
            <button
              key={store.id}
              type="button"
              onClick={() => handleSelectStore(store)}
              className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                selectedStore?.id === store.id
                  ? 'border-red-600 bg-red-50'
                  : 'border-gray-200 hover:border-red-300'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="font-semibold text-lg text-gray-900">{store.name}</h3>
                    {selectedStore?.id === store.id && (
                      <Check className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                  <p className="text-gray-600 text-sm mb-2">{store.address}</p>
                  <div className="flex items-center space-x-4 text-sm">
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-700">{formatDistance(store.distance)}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-700">{store.hours}</span>
                    </div>
                  </div>
                </div>
                <div>
                  {store.isOpen ? (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Open
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      Closed
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
