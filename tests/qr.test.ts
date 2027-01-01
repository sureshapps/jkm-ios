import { expect, it } from 'vitest';
import { readCode } from '../src/lib/qr';

it.each([
  ['https://db.jomkumpul.com/details/108', { kind: 'store', id: 108 }],
  ['https://db.jomkumpul.com/customer_register?ref=ABC', { kind: 'path', to: '/customer_register?ref=ABC' }],
  ['https://jomkumpul.com/', { kind: 'path', to: '/' }],
  ['https://db.jomkumpul.com/customer_logout', { kind: 'link', url: 'https://db.jomkumpul.com/customer_logout', host: 'db.jomkumpul.com' }],
  ['https://db.jomkumpul.com.evil.test/details/1', { kind: 'link', url: 'https://db.jomkumpul.com.evil.test/details/1', host: 'db.jomkumpul.com.evil.test' }],
  ['00020101021126580014A000000615', { kind: 'payment' }],
  ['0100000000', { kind: 'member' }],
  ['javascript:alert(1)', { kind: 'text', text: 'javascript:alert(1)' }],
  ['hello', { kind: 'text', text: 'hello' }],
])('reads %s', (raw, want) => expect(readCode(raw)).toEqual(want));
