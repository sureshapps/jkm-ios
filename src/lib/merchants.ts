export type Hours = [open: string, close: string] | null;
export type Merchant = {
  id: number; name: string; category: string; logo: string | null; earnback: string | null; address: string; phone: string;
  halal: string; payment: string | null; about: string[]; /** Monday first */ hours: Hours[]; lat: number | null; lng: number | null;
};
export type Coords = { lat: number; lng: number };
export type Halal = '' | 'Halal' | 'Non-Halal' | 'Not Specified';
export const asset = (path: string) => import.meta.env.BASE_URL + path;

let cache: Promise<Merchant[]> | null = null;
export function loadMerchants(): Promise<Merchant[]> {
  cache ??= fetch(asset('data/merchants.json'))
    .then((r) => {
      if (!r.ok) throw new Error(`Merchants: ${r.status}`);
      return r.json() as Promise<{ merchants: Merchant[] }>;
    })
    .then((d) => d.merchants)
    .catch((e: unknown) => {
      cache = null;
      throw e;
    });
  return cache;
}

const rad = (d: number) => (d * Math.PI) / 180;
export function distanceKm(a: Coords, b: Coords) {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}
export function formatKm(km: number, tag = 'en-MY') {
  return km < 1 ? `${Math.max(10, Math.round(km * 100) * 10)} m` : `${km.toLocaleString(tag, { maximumFractionDigits: km < 10 ? 1 : 0 })} km`;
}
export const merchantDistance = (m: Merchant, from: Coords | null) => (from && m.lat !== null && m.lng !== null ? distanceKm(from, { lat: m.lat, lng: m.lng }) : null);

export type Filter = { q?: string; category?: string; halal?: string };
export function selectMerchants(list: Merchant[], { q = '', category = '', halal = '' }: Filter, from: Coords | null) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const out = list.filter((m) => {
    if (category && m.category !== category) return false;
    if (halal && m.halal !== halal) return false;
    const hay = `${m.name} ${m.category} ${m.address}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
  return from ? out.sort((a, b) => (merchantDistance(a, from) ?? Infinity) - (merchantDistance(b, from) ?? Infinity)) : out;
}

const mins = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
/** Opening state in Malaysian time, wherever the phone is. Handles hours that run past midnight. */
export function openState(hours: Hours[], now = new Date()) {
  const my = new Date(now.getTime() + 8 * 3600_000);
  const day = (my.getUTCDay() + 6) % 7;
  const t = my.getUTCHours() * 60 + my.getUTCMinutes();
  const today = hours[day] ?? null;
  const before = hours[(day + 6) % 7] ?? null;
  let open = false;
  if (today) {
    const [o, c] = [mins(today[0]), mins(today[1])];
    open = c > o ? t >= o && t < c : t >= o;
  }
  if (before && mins(before[1]) <= mins(before[0]) && t < mins(before[1])) open = true;
  return { open, day, today };
}
/** "+60…" form for tel: links. */
export const telHref = (phone: string) => {
  const d = phone.replace(/\D/g, '');
  return `tel:${d.startsWith('0') ? `+6${d}` : d.startsWith('60') ? `+${d}` : d}`;
};
