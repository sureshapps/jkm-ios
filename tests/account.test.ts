import { expect, it } from 'vitest';
import { DEMO, currentMember, signIn, signOut, voucherStatus } from '../src/services/account';
import { vouchers } from '../src/services/sample';

it('opens the sample user only with the demo login', async () => {
  await expect(signIn('other@user.com', DEMO.password)).rejects.toThrow('login');
  await expect(signIn(DEMO.email, '654321')).rejects.toThrow('login');
  expect(currentMember()).toBeNull();
  expect(await signIn('User@User.com', DEMO.password)).toMatchObject({ name: 'User', email: 'user@user.com' });
  expect(JSON.stringify(currentMember())).not.toContain(DEMO.password);
  await signOut();
});

it('expires an active voucher after its last day in Malaysia', () => {
  const v = { ...vouchers[0]!, status: 'active' as const, expires: '2027-01-31' };
  expect(voucherStatus(v, Date.parse('2027-01-31T23:00:00+08:00'))).toBe('active');
  expect(voucherStatus(v, Date.parse('2027-02-01T00:00:01+08:00'))).toBe('expired');
  expect(voucherStatus({ ...v, status: 'used' }, Date.parse('2028-01-01'))).toBe('used');
});
