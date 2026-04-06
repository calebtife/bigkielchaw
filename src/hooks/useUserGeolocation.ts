import { useEffect, useState } from 'react';

export type GeoStatus = 'idle' | 'loading' | 'ok' | 'denied' | 'unavailable' | 'error';

export interface UserGeolocationState {
  status: GeoStatus;
  lat: number | null;
  lng: number | null;
}

function initialGeoState(): UserGeolocationState {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return { status: 'unavailable', lat: null, lng: null };
  }
  return { status: 'loading', lat: null, lng: null };
}

/**
 * Requests a one-time browser geolocation fix for sorting branches by distance.
 */
export function useUserGeolocation(): UserGeolocationState {
  const [state, setState] = useState<UserGeolocationState>(initialGeoState);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setState({
          status: 'ok',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setState({ status: 'denied', lat: null, lng: null });
        } else {
          setState({ status: 'error', lat: null, lng: null });
        }
      },
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: 15_000 }
    );
  }, []);

  return state;
}
