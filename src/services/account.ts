/**
 * Member account service.
 *
 * PREVIEW: the live server does not yet offer a documented account API for this app, so this file keeps a sample
 * member on the device. Every screen talks to the functions below only. To go live, replace their bodies with calls to
 * the JomKumpul API and set PREVIEW to false. Passwords are checked for shape and then dropped. They are never stored.
 */
import { read, write } from '../lib/storage';
import * as preview from './sample';

export const PREVIEW = true;
/** The one login of the preview. It opens sample data on the device and is not a real account. */
export const DEMO = { email: 'user@user.com', password: '123456' };

export type PointsEntry = { id: string; merchantId: number; merchant: string; at: string; points: number; type: 'open' | 'closed' | 'redeemed'; paid: number | null; bill: string; /** Points earned per RM 1.00. */ rule?: number; /** RM value of redeemed points. */ value?: number; /** Earned points that were spent since. */ used?: boolean };
export type Voucher = {
  id: string; title: string; body: string; merchant: string; merchantId: number | null; /** Such as "RM 10.00" or "50%". */ discount: string;
  status: 'active' | 'used' | 'expired'; /** Last valid day in Malaysia, as YYYY-MM-DD. */ expires: string; image: string | null; terms: string[]; /** What the store scans. */ code: string;
};
/** An active voucher turns into an expired one by itself at the end of its last day. */
export const voucherStatus = (v: Voucher, now = Date.now()): Voucher['status'] => (v.status === 'active' && Date.parse(`${v.expires.slice(0, 10)}T23:59:59+08:00`) < now ? 'expired' : v.status);
export type Notice = { id: string; title: string; body: string; at: string };
export type Giveaway = { id: string; title: string; body: string; image: string | null };
export type Member = {
  name: string; email: string; mobile: string; avatar: string | null; referralCode: string; openPoints: number; closedPoints: number;
  history: PointsEntry[]; vouchers: Voucher[]; notices: Notice[]; giveaways: Giveaway[];
  referral: { clicks: number; registered: number; activated: number; payers: number; earned: number; pending: number; users: { name: string; mobile: string; joined: string; paying: boolean; reward: number }[] };
};
export type ProfileInput = Pick<Member, 'name' | 'email' | 'mobile' | 'avatar'>;

const blank = (): Omit<Member, 'name' | 'email' | 'mobile'> => ({
  avatar: null, referralCode: 'JKSAMPLE', openPoints: 0, closedPoints: 0, history: [], vouchers: [], notices: [], giveaways: [],
  referral: { clicks: 0, registered: 0, activated: 0, payers: 0, earned: 0, pending: 0, users: [] },
});
/** Same balances and activity as the reference member in the live app, without that member's personal details. */
const sample = (): Member => ({
  ...blank(),
  name: 'User', email: DEMO.email, mobile: '0100000000', openPoints: 120,
  history: preview.history, vouchers: preview.vouchers, referral: preview.referral,
});

const KEY = 'user.2';
// Sign-ins saved by earlier preview builds are removed, so an old name or email never shows up again.
write('member', null);
write('user', null);
function persist(m: Member) {
  if (!write(KEY, m)) throw new Error('storage');
  return m;
}
export const currentMember = () => read<Member | null>(KEY, null);
export async function signIn(email: string, password: string): Promise<Member> {
  if (email.toLowerCase() !== DEMO.email || password !== DEMO.password) throw new Error('login');
  return persist(sample());
}
export async function signInWithGoogle(): Promise<Member> {
  return persist(sample());
}
export async function register(input: { name: string; email: string; mobile: string; referredBy: string }): Promise<Member> {
  return persist({ ...blank(), name: input.name, email: input.email, mobile: input.mobile });
}
export async function updateProfile(member: Member, input: ProfileInput): Promise<Member> {
  return persist({ ...member, ...input });
}
export async function signOut() {
  write(KEY, null);
  write('reviews', null);
}
export async function requestPasswordReset(_email: string): Promise<void> {}
export const referralLink = (code: string) => `https://db.jomkumpul.com/customer_register?ref=${encodeURIComponent(code)}`;
