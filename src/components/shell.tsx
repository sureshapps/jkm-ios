import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router';
import { faBell, faCheck, faCloudArrowDown, faGift, faGlobe, faHouse, faQrcode, faTicket, faUser, faUserPlus } from '@fortawesome/free-solid-svg-icons';
import { LANGUAGES, useI18n } from '../i18n';
import { asset } from '../lib/merchants';
import { useOnline } from '../lib/hooks';
import { Icon, NavBar, PoweredBy, Sheet, StateView, type Mascot } from './ui';
import { useSession } from './session';
import type { Key } from '../i18n';

const TABS = [
  { to: '/', icon: faHouse, key: 'home' },
  { to: '/promotions', icon: faTicket, key: 'vouchers' },
  { to: '/scan', icon: faQrcode, key: 'scan', cls: 'scan' },
  { to: '/giveaway', icon: faGift, key: 'giveaway' },
  // On phones Refer opens from Home and Profile, which keeps Scan in the exact middle.
  { to: '/referral', icon: faUserPlus, key: 'refer', cls: 'wide-only' },
  { to: '/customer_profile', icon: faUser, key: 'profile' },
] as const;

export function Shell() {
  const { t, lang } = useI18n();
  const { pathname } = useLocation();
  const type = useNavigationType();
  const online = useOnline();
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);
  const saved = useRef(new Map<string, number>());
  const { key } = useLocation();
  useEffect(() => {
    // Back returns to the same place in a list. A new page starts at the top with focus on its content.
    const map = saved.current;
    const y = type === 'POP' ? (map.get(key) ?? 0) : 0;
    scrollTo(0, y);
    if (!first.current && type !== 'REPLACE') main.current?.focus({ preventScroll: true });
    first.current = false;
    const keep = () => map.set(key, scrollY);
    addEventListener('scroll', keep, { passive: true });
    return () => removeEventListener('scroll', keep);
  }, [key, type]);
  const auth = ['/customer_login', '/customer_register', '/password-reset'].includes(pathname);
  useEffect(() => {
    const h = document.querySelector('h1')?.textContent;
    document.title = h && pathname !== '/' ? `${h} | JomKumpul` : 'JomKumpul Rewards';
  }, [pathname, lang]);
  return (
    <div className="app" data-auth={auth}>
      <a className="skip" href="#main">{t('skip')}</a>
      {!online && <div className="offline" role="status"><Icon icon={faCloudArrowDown} /> {t('offline')}</div>}
      <main id="main" ref={main} tabIndex={-1} key={pathname} data-nav={type}><Outlet /></main>
      {!auth && (
        <nav className="tabs" aria-label="JomKumpul">
          <img className="tabs-logo" src={asset('img/tag.webp')} alt="" width={56} height={56} />
          {TABS.map((tab) => (
            <NavLink key={tab.to} to={tab.to} end={tab.to === '/'} className={({ isActive }) => `${'cls' in tab ? tab.cls : ''}${isActive ? ' active' : ''}`}>
              <Icon icon={tab.icon} /><span>{t(tab.key)}</span>
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  );
}

export function LanguageSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, lang, setLang } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t('chooseLanguage')}>
      <div className="rows">
        {LANGUAGES.map((l) => (
          <button key={l.id} type="button" className="row" lang={l.tag} aria-pressed={l.id === lang} onClick={() => { setLang(l.id); onClose(); }}>
            <span>{l.label}</span>{l.id === lang && <Icon icon={faCheck} className="chev on" />}
          </button>
        ))}
      </div>
    </Sheet>
  );
}

export function TopActions() {
  const { t } = useI18n();
  const { member } = useSession();
  const [open, setOpen] = useState(false);
  const n = member?.notices.length ?? 0;
  return (
    <>
      <button type="button" className="round" aria-label={t('language')} onClick={() => setOpen(true)}><Icon icon={faGlobe} /></button>
      <Link className="round" to="/notifications" aria-label={n ? `${t('notifications')} (${n})` : t('notifications')}><Icon icon={faBell} />{n > 0 && <i className="dot" />}</Link>
      <LanguageSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export const Utility = ({ white }: { white?: boolean }) => (
  <div className="utility">
    <Link className="brand" to="/"><img src={asset(white ? 'img/logo-white.webp' : 'img/logo.webp')} alt="JomKumpul" width={white ? 154 : 142} height={white ? 35 : 38} /></Link>
    <span className="utility-end"><TopActions /></span>
  </div>
);

/** What a guest sees on a member page: what it is for, and the way in. */
export function Gate({ title, head, mascot, back, children }: { title: Key; head: Key; mascot: Mascot; back?: boolean; children?: React.ReactNode }) {
  const { t } = useI18n();
  const { pathname } = useLocation();
  return (
    <div className="page narrow">
      {back ? <NavBar title={t(title)} trailing={<TopActions />} /> : <Utility />}
      <h1 className="title">{t(title)}</h1>
      <div className="paper">
        <StateView mascot={mascot} title={t(head)} body={t('gateBody')}>
          <Link className="btn primary" to="/customer_login" state={{ from: pathname }}>{t('login')}</Link>
          <Link className="btn outline" to="/customer_register" state={{ from: pathname }}>{t('signup')}</Link>
        </StateView>
      </div>
      {children}
      <PoweredBy />
    </div>
  );
}
