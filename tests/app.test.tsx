import { beforeEach, describe, expect, it } from 'vitest';
import { en } from '../src/i18n/en';
import { ms } from '../src/i18n/ms';
import { zh } from '../src/i18n/zh';
import { ta } from '../src/i18n/ta';
import * as account from '../src/services/account';
import * as v from '../src/lib/validate';

beforeEach(() => localStorage.clear());
describe('translations', () => {
  it.each(Object.entries({ ms, zh, ta }))('%s is complete and keeps placeholders', (_, dict) => {
    for (const [k, text] of Object.entries(en)) {
      const other = dict[k as keyof typeof en];
      expect(other, k).toBeTruthy();
      expect([...other.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort(), k).toEqual([...text.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort());
    }
  });
});
describe('account', () => {
  it('signs in, edits, and signs out', async () => {
    const m = await account.signIn(account.DEMO.email, account.DEMO.password);
    expect(m.openPoints).toBe(m.history.filter((h) => h.type === 'open' && !h.used).reduce((s, h) => s + h.points, 0));
    await account.updateProfile(m, { ...m, name: 'New' });
    expect(account.currentMember()?.name).toBe('New');
    await account.signOut();
    expect(account.currentMember()).toBeNull();
  });
  it('starts a new member with no points', async () => {
    expect(await account.register({ name: 'A', email: 'a@b.co', mobile: '0123', referredBy: '' })).toMatchObject({ openPoints: 0, history: [] });
  });
  it('encodes referral codes', () => expect(account.referralLink('A&B')).toMatch(/ref=A%26B$/));
});
it('validates fields', () => {
  expect(v.email('x')).toBe('eEmail');
  expect(v.email('a@b.co')).toBeNull();
  expect(v.password('12345')).toBe('ePassword');
  expect(v.mobile('012-345 6789')).toBeNull();
  expect(v.mobile('12')).toBe('eMobile');
});
