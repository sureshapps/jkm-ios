import type { Merchant } from './merchants';

export type Scan =
  | { kind: 'store'; id: number }
  | { kind: 'path'; to: string }
  | { kind: 'payment' }
  | { kind: 'member' }
  | { kind: 'link'; url: string; host: string }
  | { kind: 'text'; text: string };

const PATHS = /^\/(all_stores|categories|promotions(?:\/[\w-]+)?|giveaway|referral|notifications|reward-history|customer_profile|customer_login|customer_register|password-reset)?\/?$/;

/** Decides what a scanned code means. Nothing outside JomKumpul ever opens by itself. */
export function readCode(raw: string): Scan {
  const text = raw.trim();
  // EMVCo payment codes, which include DuitNow QR, always start with this tag.
  if (text.startsWith('000201')) return { kind: 'payment' };
  if (/^(\+?6)?01\d{8,9}$/.test(text)) return { kind: 'member' };
  let url: URL | null = null;
  try {
    url = new URL(text);
  } catch {
    /* plain text */
  }
  if (url && (url.protocol === 'https:' || url.protocol === 'http:')) {
    if (/^((db|www)\.)?jomkumpul\.com$/.test(url.hostname)) {
      const store = url.pathname.match(/^\/details\/(\d+)\/?$/);
      if (store) return { kind: 'store', id: Number(store[1]) };
      if (PATHS.test(url.pathname)) return { kind: 'path', to: url.pathname + url.search };
    }
    return { kind: 'link', url: url.href, host: url.hostname };
  }
  return { kind: 'text', text };
}
export const storeExists = (list: Merchant[], id: number) => list.some((m) => m.id === id);

/** Reads one frame or picture. The image is scaled down so older phones keep up. */
export async function decode(source: CanvasImageSource, w: number, h: number, canvas: HTMLCanvasElement, max = 640) {
  if (!w || !h) return null;
  const k = Math.min(1, max / Math.max(w, h));
  canvas.width = Math.round(w * k);
  canvas.height = Math.round(h * k);
  const g = canvas.getContext('2d', { willReadFrequently: true });
  if (!g) return null;
  g.drawImage(source, 0, 0, canvas.width, canvas.height);
  const { default: jsQR } = await import('jsqr');
  const px = g.getImageData(0, 0, canvas.width, canvas.height);
  return jsQR(px.data, px.width, px.height)?.data || null;
}
