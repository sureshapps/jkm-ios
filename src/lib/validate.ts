import type { Key } from '../i18n/en';
export const required = (v: string): Key | null => (v.trim() ? null : 'eRequired');
export const email = (v: string): Key | null => required(v) ?? (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? null : 'eEmail');
export const password = (v: string): Key | null => (!v ? 'eRequired' : v.length >= 6 ? null : 'ePassword');
export const mobile = (v: string): Key | null => required(v) ?? (/^\+?\d{9,12}$/.test(v.replace(/[\s-]/g, '')) ? null : 'eMobile');
