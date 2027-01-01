import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { loadMerchants, type Coords, type Merchant } from './merchants';

export type Async<T> = { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: T };
export function useMerchants() {
  const [state, setState] = useState<Async<Merchant[]>>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    loadMerchants().then((data) => live && setState({ status: 'ready', data }), () => live && setState({ status: 'error' }));
    return () => {
      live = false;
    };
  }, [attempt]);
  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);
  return { state, retry };
}

const onNet = (cb: () => void) => {
  addEventListener('online', cb);
  addEventListener('offline', cb);
  return () => {
    removeEventListener('online', cb);
    removeEventListener('offline', cb);
  };
};
export const useOnline = () => useSyncExternalStore(onNet, () => navigator.onLine, () => true);

export function useScrolled(offset = 56) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const f = () => setOn(scrollY > offset);
    f();
    addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, [offset]);
  return on;
}

// One shared position for every screen. It is never stored or sent anywhere.
type Loc = { status: 'idle' | 'waiting' | 'on' | 'denied' | 'unsupported'; coords: Coords | null };
let loc: Loc = { status: 'idle', coords: null };
const subs = new Set<() => void>();
const setLoc = (l: Loc) => {
  loc = l;
  subs.forEach((f) => f());
};
function request() {
  if (!('geolocation' in navigator)) return setLoc({ status: 'unsupported', coords: null });
  setLoc({ status: 'waiting', coords: loc.coords });
  navigator.geolocation.getCurrentPosition(
    (p) => setLoc({ status: 'on', coords: { lat: p.coords.latitude, lng: p.coords.longitude } }),
    () => setLoc({ status: 'denied', coords: null }),
    { maximumAge: 300_000, timeout: 12_000 },
  );
}
export function useNearby() {
  const state = useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => loc, () => loc);
  useEffect(() => {
    // Only reuse a permission that was already given. Never prompt on load.
    if (loc.status === 'idle') navigator.permissions?.query({ name: 'geolocation' }).then((p) => p.state === 'granted' && loc.status === 'idle' && request(), () => {});
  }, []);
  return { ...state, request };
}
