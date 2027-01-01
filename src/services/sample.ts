import type { Member, PointsEntry, Voucher } from './account';

/** Sample activity for the preview. Voucher texts are public offers from the live app. Codes and bills are made up. */
export const vouchers: Voucher[] = [
  {
    id: 'sample-bistro', title: 'JK Bistro: Makan Best, Bayar Less!', merchant: 'JOM KUMPUL (M) SDN BHD', merchantId: 1, discount: 'RM 10.00', status: 'active', expires: '2027-01-31', image: 'img/v-bistro.webp', code: 'SAMPLE-BISTRO',
    body: 'Jom nikmati pelbagai hidangan lazat di JK Bistro dengan potongan RM10 untuk semua menu makanan! Ajak keluarga dan rakan-rakan menikmati hidangan kegemaran dengan harga lebih berbaloi. Tebus baucar anda melalui aplikasi JomKumpul sekarang!',
    terms: ['Baucar ini eksklusif untuk pengguna berdaftar aplikasi JomKumpul.', 'Potongan RM10 terpakai untuk semua menu makanan di JK Bistro.', 'Baucar sah dari 24 Disember 2026 hingga 31 Januari 2027.', 'Hanya satu (1) baucar boleh ditebus bagi setiap transaksi.', 'Baucar tidak boleh ditukar kepada wang tunai atau digabungkan dengan promosi lain.', 'JomKumpul berhak meminda terma dan syarat atau menamatkan promosi ini tertakluk kepada undang-undang yang berkuat kuasa.'],
  },
  {
    id: 'sample-grocery', title: 'Ungal Nanban Grocery Shop Voucher', merchant: 'JOM KUMPUL (M) SDN BHD', merchantId: 1, discount: 'RM 3.00', status: 'active', expires: '2027-01-18', image: 'img/v-grocery.webp', code: 'SAMPLE-GROCERY',
    body: 'Celebrate Deepavali with special shopping rewards at Unggal Nandan Grocery Shop! Enjoy exclusive vouchers when you make a minimum purchase during our Deepavali promotion on 6 & 7 November 2026. Spend more and enjoy extra savings on your next shopping experience!',
    terms: ['This voucher is redeemable at participating merchants only.', "This voucher is subject to the merchant's availability and applicable redemption rules.", 'Each voucher may be redeemed according to the usage limit specified by the merchant.', 'This voucher is not exchangeable for cash.', 'This voucher cannot be combined with other promotions unless permitted by the merchant.', "Additional charges may apply for purchases exceeding the voucher's value.", 'Expired, invalid, or previously redeemed vouchers will not be accepted.', 'The merchant reserves the right to verify voucher validity and resolve redemption issues in accordance with its applicable policies.', "This voucher is issued upon the customer's first purchase and can only be redeemed on the customer's second or subsequent purchase before the voucher's expiry date."],
  },
  {
    id: 'sample-signup', title: 'JomKumpul RM5 Sign-Up Voucher', merchant: 'JomKumpul', merchantId: null, discount: 'RM 5.00', status: 'used', expires: '2027-01-31', image: 'img/v-signup.webp', code: 'SAMPLE-SIGNUP',
    body: "Get RM5 INSTANTLY when you sign up today! New to JomKumpul? We're welcoming you with an exclusive RM5 voucher just for creating your account today!",
    terms: ['This voucher is only for brand-new users registering a JomKumpul account for the very first time. Existing, duplicate, or re-registered accounts are not eligible.', 'Each user is limited to one (1) welcome voucher per unique mobile number or email address. Creating multiple accounts to claim multiple vouchers will result in voucher cancellation and account suspension.', 'The RM5 voucher will be credited automatically once your account sign-up is successful and verified.', 'The voucher must be used before the expiry date shown in your JomKumpul wallet. Unused vouchers cannot be extended, refunded, or exchanged for cash.', 'This voucher can only be used for eligible transactions on the JomKumpul platform, subject to participating merchants. It cannot be combined with certain other promotions and is non-exchangeable for cash.', 'JomKumpul reserves the right to amend, suspend, or end this promotion at any time, and to disqualify users found abusing the promotion.', "By claiming this voucher, you agree to JomKumpul's full platform Terms of Service."],
  },
  {
    id: 'sample-christmas', title: 'Christmas Special: RM20 Voucher', merchant: 'JOM KUMPUL (M) SDN BHD', merchantId: 1, discount: 'RM 20.00', status: 'expired', expires: '2026-12-31', image: null, code: 'SAMPLE-CHRISTMAS',
    body: 'Make your Christmas celebration even more rewarding! Enjoy an exclusive RM20 voucher on your purchase and spread the festive cheer with JomKumpul. Shop, save and celebrate the season of giving with extra rewards!',
    terms: ['This voucher entitles the holder to RM20 off a single purchase.', 'Valid from 27 November to 31 December 2026.', 'Applicable with a minimum purchase of RM50 in a single transaction.', 'Limited to one redemption per registered user.', 'Valid at selected participating merchants only.', 'This voucher cannot be exchanged for cash or transferred.', 'This voucher cannot be combined with other vouchers, discounts or promotional offers.', 'Any unused voucher value will be forfeited upon redemption.', 'Redemption is subject to voucher availability.', 'JomKumpul reserves the right to amend the terms and conditions where necessary, subject to applicable laws.'],
  },
];
const shop = { merchantId: 1, merchant: 'JOM KUMPUL (M) SDN BHD' };
export const history: PointsEntry[] = [
  { ...shop, id: 's4', at: '2026-12-18T10:21:00+08:00', points: 10, type: 'redeemed', paid: null, value: 0.1, bill: 'JK20261218102100SAMPLE04' },
  { ...shop, id: 's1', at: '2026-11-05T17:54:00+08:00', points: 100, type: 'open', paid: 100, rule: 1, bill: 'JK20261105175400SAMPLE01' },
  { ...shop, id: 's2', at: '2026-11-05T17:46:00+08:00', points: 20, type: 'open', paid: 20, rule: 1, bill: 'JK20261105174600SAMPLE02' },
  { ...shop, id: 's3', at: '2026-11-05T17:40:00+08:00', points: 10, type: 'open', used: true, paid: 10, rule: 1, bill: 'JK20261105174000SAMPLE03' },
];
export const referral: Member['referral'] = {
  clicks: 0, registered: 1, activated: 1, payers: 0, earned: 0, pending: 0,
  users: [{ name: 'Sample Friend', mobile: '0100 XXXX', joined: '2026-12-31T12:00:00+08:00', paying: false, reward: 0 }],
};
