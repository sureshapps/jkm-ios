import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { faCamera, faCircleInfo, faClockRotateLeft, faGlobe, faQrcode, faRightFromBracket, faUser, faUserPlus } from '@fortawesome/free-solid-svg-icons';
import { useI18n } from '../i18n';
import type { Key } from '../i18n';
import { PREVIEW, signOut, updateProfile, type Member } from '../services/account';
import * as v from '../lib/validate';
import { Field, Icon, PoweredBy, Row, Sheet, useToast } from '../components/ui';
import { Gate, Utility, LanguageSheet } from '../components/shell';
import { useSession } from '../components/session';

/** Crops to a 320 px square, so the picture stays small enough to keep on the device. */
async function squarePhoto(file: File) {
  const bmp = await createImageBitmap(file);
  const s = Math.min(bmp.width, bmp.height);
  const c = document.createElement('canvas');
  c.width = c.height = 320;
  c.getContext('2d')!.drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, 320, 320);
  bmp.close();
  return c.toDataURL('image/jpeg', 0.85);
}

function Mine({ member }: { member: Member }) {
  const { t } = useI18n();
  const { setMember, setQr } = useSession();
  const nav = useNavigate();
  const toast = useToast();
  const [f, setF] = useState({ name: member.name, email: member.email, mobile: member.mobile, password: '', retype: '' });
  const [err, setErr] = useState<Partial<Record<keyof typeof f, Key | null>>>({});
  const [busy, setBusy] = useState(false);
  const [lang, setLang] = useState(false);
  const [ask, setAsk] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const bind = (k: keyof typeof f) => ({ value: f[k], error: err[k] ? t(err[k]!) : null, onValue: (x: string) => { setF((s) => ({ ...s, [k]: x })); setErr((s) => ({ ...s, [k]: null })); } });
  const store = async (patch: Partial<Member>) => {
    try {
      setMember(await updateProfile(member, { name: member.name, email: member.email, mobile: member.mobile, avatar: member.avatar, ...patch }));
      toast(t('saved'));
    } catch {
      toast(t('eStorage'), 'bad');
    }
  };
  return (
    <div className="page">
      <Utility />
      <h1 className="title">{t('profile')}</h1>
      <div className="split even">
        <div className="stack">
          <section className="paper pad me">
            <label className="photo">
              {member.avatar ? <img src={member.avatar} alt="" width={96} height={96} /> : <span className="avatar"><Icon icon={faUser} /></span>}
              <i><Icon icon={faCamera} /></i>
              <input type="file" accept="image/*" className="sr" aria-label={t('photoHint')} onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                const avatar = await squarePhoto(file).catch(() => null);
                if (avatar) await store({ avatar });
                else toast(t('photoBad'), 'bad');
              }} />
            </label>
            <div><strong>{member.name}</strong><span className="muted">{t('photoHint')}</span></div>
          </section>
          <div className="paper rows">
            <Row icon={faQrcode} label={t('showQr')} onClick={() => setQr(true)} />
            <Row icon={faClockRotateLeft} label={t('historyTitle')} to="/reward-history" />
            <Row icon={faUserPlus} label={t('referTitle')} to="/referral" />
            <Row icon={faGlobe} label={t('language')} onClick={() => setLang(true)} />
            <Row icon={faRightFromBracket} label={t('logout')} danger onClick={() => setAsk(true)} />
          </div>
        </div>
        <form ref={form} className="paper pad form" noValidate onSubmit={async (e) => {
          e.preventDefault();
          const next = { name: v.required(f.name), email: v.email(f.email), mobile: v.mobile(f.mobile), password: f.password ? v.password(f.password) : null, retype: f.password !== f.retype ? ('eMatch' as const) : null };
          setErr(next);
          if (Object.values(next).some(Boolean)) return void setTimeout(() => form.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus());
          setBusy(true);
          await store({ name: f.name.trim(), email: f.email.trim(), mobile: f.mobile.replace(/[\s-]/g, '') });
          setF((s) => ({ ...s, password: '', retype: '' }));
          setBusy(false);
        }}>
          <h2 className="group-title">{t('details')}</h2>
          {PREVIEW && <p className="note"><Icon icon={faCircleInfo} /> <span>{t('previewProfile')}</span></p>}
          <Field label={t('name')} autoComplete="name" required {...bind('name')} />
          <Field label={t('email')} type="email" autoComplete="email" required {...bind('email')} />
          <Field label={t('mobile')} type="tel" autoComplete="tel" required {...bind('mobile')} />
          <Field label={t('newPassword')} note={t('optional')} type="password" autoComplete="new-password" {...bind('password')} />
          <Field label={t('retype')} type="password" autoComplete="new-password" {...bind('retype')} />
          <button className="btn primary wide" disabled={busy}>{t('save')}</button>
        </form>
      </div>
      <PoweredBy />
      <LanguageSheet open={lang} onClose={() => setLang(false)} />
      <Sheet open={ask} onClose={() => setAsk(false)} title={t('logoutAsk')}>
        <div className="actions col"><button type="button" className="btn danger wide" onClick={async () => { await signOut(); setAsk(false); nav('/'); setMember(null); toast(t('signedOut')); }}>{t('logout')}</button><button type="button" className="btn outline wide" onClick={() => setAsk(false)}>{t('cancel')}</button></div>
      </Sheet>
    </div>
  );
}
export default function Profile() {
  const { member } = useSession();
  return member ? <Mine member={member} /> : <Gate title="profile" head="gProfile" mascot="celebrate" />;
}
