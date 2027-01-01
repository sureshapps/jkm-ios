import { useRef, useState, type ReactNode } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';
import { faCircleInfo } from '@fortawesome/free-solid-svg-icons';
import { faGoogle } from '@fortawesome/free-brands-svg-icons';
import { useI18n } from '../i18n';
import type { Key } from '../i18n';
import { PREVIEW, register, requestPasswordReset, signIn, signInWithGoogle, type Member } from '../services/account';
import { asset } from '../lib/merchants';
import * as v from '../lib/validate';
import { Field, Icon, NavBar, StateView, useToast } from '../components/ui';
import { TopActions } from '../components/shell';
import { useSession } from '../components/session';

function useForm<K extends string>(init: Record<K, string>, rules: (f: Record<K, string>) => Partial<Record<K, Key | null>>) {
  const { t } = useI18n();
  const [f, setF] = useState(init);
  const [err, setErr] = useState<Partial<Record<K, Key | null>>>({});
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLFormElement>(null);
  const bind = (k: K) => ({ value: f[k], error: err[k] ? t(err[k] as Key) : null, onValue: (x: string) => { setF((s) => ({ ...s, [k]: x })); setErr((s) => ({ ...s, [k]: null })); } });
  const submit = (run: (f: Record<K, string>) => Promise<void>) => async (e: React.FormEvent) => {
    e.preventDefault();
    const next = rules(f);
    setErr(next);
    if (Object.values(next).some(Boolean)) return void setTimeout(() => ref.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus());
    setBusy(true);
    await run(f).finally(() => setBusy(false));
  };
  return { f, bind, submit, busy, ref };
}
function Frame({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <div className="page auth">
      <NavBar title={title} trailing={<TopActions />} />
      <div className="auth-hero"><div><h1 className="title">{title}</h1><p>{sub}</p></div><img src={asset('img/wallet.webp')} alt="" width={132} height={146} /></div>
      <div className="paper pad auth-card">{children}</div>
    </div>
  );
}
const Note = ({ k }: { k: Key }) => {
  const { t } = useI18n();
  return PREVIEW ? <p className="note"><Icon icon={faCircleInfo} /> <span>{t(k)}</span></p> : null;
};
/** Only ever returns to a path inside this app. */
const useFrom = () => {
  const from = (useLocation().state as { from?: unknown } | null)?.from;
  return typeof from === 'string' && /^\/(?!\/)/.test(from) ? from : '/';
};
function useEnter() {
  const { t } = useI18n();
  const { setMember } = useSession();
  const nav = useNavigate();
  const toast = useToast();
  return async (job: Promise<Member>, to: string) => {
    try {
      const m = await job;
      nav(to, { replace: true });
      setMember(m);
      toast(t('signedIn'));
    } catch (e) {
      toast(t((e as Error).message === 'login' ? 'eLogin' : 'eStorage'), 'bad');
    }
  };
}

export function Login() {
  const { t } = useI18n();
  const { member } = useSession();
  const from = useFrom();
  const enter = useEnter();
  const form = useForm({ email: '', password: '' }, (f) => ({ email: v.email(f.email), password: v.password(f.password) }));
  if (member) return <Navigate to={from} replace />;
  return (
    <Frame title={t('login')} sub={t('loginBody')}>
      <form ref={form.ref} className="form" noValidate onSubmit={form.submit((f) => enter(signIn(f.email.trim(), f.password), from))}>
        <Note k="previewLogin" />
        <Field label={t('email')} type="email" autoComplete="username" placeholder={t('emailHint')} required {...form.bind('email')} />
        <Field label={t('password')} type="password" autoComplete="current-password" placeholder={t('passwordHint')} required {...form.bind('password')} />
        <Link className="link end" to="/password-reset">{t('forgot')}</Link>
        <button className="btn primary wide" disabled={form.busy}>{t('login')}</button>
      </form>
      <p className="or"><span>{t('or')}</span></p>
      <button type="button" className="btn outline wide" onClick={() => enter(signInWithGoogle(), from)}><Icon icon={faGoogle} /> {t('google')}</button>
      <p className="center">{t('noAccount')} <Link className="link" to="/customer_register" state={{ from }}>{t('signup')}</Link></p>
    </Frame>
  );
}

export function Register() {
  const { t } = useI18n();
  const { member, setMember } = useSession();
  const from = useFrom();
  const toast = useToast();
  const [params] = useSearchParams();
  const [done, setDone] = useState(false);
  const form = useForm({ name: '', email: '', mobile: '', password: '', retype: '', ref: params.get('ref') ?? '' }, (f) => ({
    name: v.required(f.name), email: v.email(f.email), mobile: v.mobile(f.mobile), password: v.password(f.password), retype: v.required(f.retype) ?? (f.password === f.retype ? null : 'eMatch'),
  }));
  if (done) return <Frame title={t('register')} sub={t('registerBody')}><StateView mascot="party" title={t('welcome')} body={t('welcomeBody')}><Link className="btn primary" to="/all_stores" replace>{t('findStores')}</Link><Link className="btn outline" to="/" replace>{t('goHome')}</Link></StateView></Frame>;
  if (member) return <Navigate to={from} replace />;
  return (
    <Frame title={t('register')} sub={t('registerBody')}>
      <form ref={form.ref} className="form" noValidate onSubmit={form.submit(async (f) => {
        try {
          const m = await register({ name: f.name.trim(), email: f.email.trim(), mobile: f.mobile.replace(/[\s-]/g, ''), referredBy: f.ref.trim() });
          setDone(true);
          setMember(m);
        } catch {
          toast(t('eStorage'), 'bad');
        }
      })}>
        <Note k="preview" />
        <Field label={t('name')} autoComplete="name" placeholder={t('nameHint')} required {...form.bind('name')} />
        <Field label={t('email')} type="email" autoComplete="email" placeholder={t('emailHint')} required {...form.bind('email')} />
        <Field label={t('mobile')} type="tel" autoComplete="tel" placeholder={t('mobileHint')} required {...form.bind('mobile')} />
        <Field label={t('password')} type="password" autoComplete="new-password" placeholder={t('passwordHint')} required {...form.bind('password')} />
        <Field label={t('retype')} type="password" autoComplete="new-password" placeholder={t('retypeHint')} required {...form.bind('retype')} />
        <Field label={t('referralCode')} note={t('optional')} autoCapitalize="characters" placeholder={t('referralHint')} {...form.bind('ref')} />
        <button className="btn primary wide" disabled={form.busy}>{t('register')}</button>
      </form>
      <p className="center">{t('haveAccount')} <Link className="link" to="/customer_login" state={{ from }}>{t('login')}</Link></p>
    </Frame>
  );
}

export function Forgot() {
  const { t } = useI18n();
  const [done, setDone] = useState(false);
  const form = useForm({ email: '' }, (f) => ({ email: v.email(f.email) }));
  return (
    <Frame title={t('forgot')} sub={t('forgotBody')}>
      {done ? <StateView mascot="crown" title={t('resetDone')} body={t('resetDoneBody')}><Link className="btn primary" to="/customer_login" replace>{t('login')}</Link></StateView> : (
        <form ref={form.ref} className="form" noValidate onSubmit={form.submit(async (f) => { await requestPasswordReset(f.email.trim()); setDone(true); })}>
          <Note k="previewReset" />
          <Field label={t('email')} type="email" autoComplete="email" placeholder={t('emailHint')} required {...form.bind('email')} />
          <button className="btn primary wide" disabled={form.busy}>{t('submit')}</button>
          <p className="center"><Link className="link" to="/customer_login">{t('login')}</Link></p>
        </form>
      )}
    </Frame>
  );
}
