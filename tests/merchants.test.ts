import { describe, expect, it } from 'vitest';
import data from '../public/data/merchants.json';
import { distanceKm, formatKm, openState, selectMerchants, telHref, type Hours, type Merchant } from '../src/lib/merchants';
import { CATEGORIES } from '../src/i18n/taxonomy';

const list = data.merchants as unknown as Merchant[];
const week = (h: Hours): Hours[] => Array.from({ length: 7 }, () => h);
// 2027-01-01 is a Friday. Malaysia is UTC+8.
const at = (hhmm: string, day = '2027-01-01') => new Date(`${day}T${hhmm}:00+08:00`);

describe('merchant data', () => {
  it('is complete', () => {
    expect(list.length).toBeGreaterThan(0);
    const known = new Set(CATEGORIES.map((c) => c.id));
    for (const m of list) {
      expect(m.name && m.address && m.phone, `merchant ${m.id}`).toBeTruthy();
      expect(m.hours).toHaveLength(7);
      expect(known.has(m.category), m.category).toBe(true);
      expect(JSON.stringify(m.about)).not.toMatch(/<\w/);
    }
  });
});
describe('openState', () => {
  it('uses Malaysian time and the right weekday', () => {
    expect(openState(week(['09:00', '18:00']), at('08:59')).open).toBe(false);
    expect(openState(week(['09:00', '18:00']), at('09:00')).open).toBe(true);
    expect(openState(week(['09:00', '18:00']), at('18:00')).open).toBe(false);
    expect(openState(week(null), at('12:00'))).toMatchObject({ open: false, day: 4 });
  });
  it('handles hours past midnight', () => {
    const h = week(['18:00', '02:00']);
    expect(openState(h, at('23:30')).open).toBe(true);
    expect(openState(h, at('01:30')).open).toBe(true);
    expect(openState(h, at('03:00')).open).toBe(false);
  });
});
describe('selectMerchants', () => {
  it('filters by words, category and halal status', () => {
    expect(selectMerchants(list, { q: 'annachi' }, null).map((m) => m.id)).toContain(108);
    expect(selectMerchants(list, { category: 'Car Wash' }, null).every((m) => m.category === 'Car Wash')).toBe(true);
    expect(selectMerchants(list, { halal: 'Non-Halal' }, null)).toHaveLength(list.filter((m) => m.halal === 'Non-Halal').length);
    expect(selectMerchants(list, { q: 'zzzz' }, null)).toEqual([]);
  });
  it('sorts by distance when a position is known', () => {
    const here = { lat: 3.0325, lng: 101.6173 };
    const km = selectMerchants(list, {}, here).map((m) => distanceKm(here, { lat: m.lat!, lng: m.lng! }));
    expect(km).toEqual([...km].sort((a, b) => a - b));
  });
});
it('formats distance and phone links', () => {
  expect(formatKm(0.56)).toBe('560 m');
  expect(formatKm(3.14)).toBe('3.1 km');
  expect(telHref('012-708 8621')).toBe('tel:+60127088621');
});
