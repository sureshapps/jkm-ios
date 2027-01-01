/** Store reviews are read live from the public JomKumpul API. */
import { read, write } from '../lib/storage';

const API = import.meta.env.VITE_API_URL ?? 'https://db.jomkumpul.com/api';
export type Review = { id: string; name: string; text: string; when: string; local?: boolean };
type ApiReview = { id?: number | string; user_name?: string; review?: string; created_at_human?: string; created_at?: string };
type ApiPage = { status: boolean; summary?: { total_reviews?: number }; data?: ApiReview[]; pagination?: { current_page?: number; has_more?: boolean } };

export async function fetchReviews(merchantId: number, page: number, signal?: AbortSignal) {
  const timeout = AbortSignal.timeout(10_000);
  const res = await fetch(`${API}/store-reviews/${merchantId}?page=${page}&per_page=5`, { headers: { Accept: 'application/json' }, signal: signal ? AbortSignal.any([signal, timeout]) : timeout });
  if (!res.ok) throw new Error(`Reviews: ${res.status}`);
  const body = (await res.json()) as ApiPage;
  if (!body.status) throw new Error('Reviews: refused');
  return {
    total: body.summary?.total_reviews ?? 0,
    more: body.pagination?.has_more ?? false,
    items: (body.data ?? []).map<Review>((r, i) => ({ id: `${r.id ?? `${page}-${i}`}`, name: r.user_name ?? '', text: r.review ?? '', when: r.created_at_human ?? r.created_at ?? '' })),
  };
}

type Store = Record<string, Review[]>;
export const localReviews = (merchantId: number) => read<Store>('reviews', {})[merchantId] ?? [];
/** Posting needs a signed-in server session, so a preview review stays on this device. */
export function saveLocalReview(merchantId: number, text: string, name: string): Review[] {
  const all = read<Store>('reviews', {});
  const next = [{ id: `local-${Date.now()}`, name, text, when: new Date().toISOString(), local: true }, ...(all[merchantId] ?? [])];
  if (!write('reviews', { ...all, [merchantId]: next })) throw new Error('storage');
  return next;
}
