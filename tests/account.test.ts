import { expect, it } from 'vitest';
import { DEMO, currentMember, signIn, signOut } from '../src/services/account';

it('opens the sample user only with the demo login', async () => {
  await expect(signIn('other@user.com', DEMO.password)).rejects.toThrow('login');
  await expect(signIn(DEMO.email, '654321')).rejects.toThrow('login');
  expect(currentMember()).toBeNull();
  expect(await signIn('User@User.com', DEMO.password)).toMatchObject({ name: 'User', email: 'user@user.com' });
  expect(JSON.stringify(currentMember())).not.toContain(DEMO.password);
  await signOut();
});
