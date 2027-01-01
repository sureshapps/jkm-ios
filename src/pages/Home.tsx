import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { faChevronRight, faEllipsis, faQrcode, faRightToBracket, faUser, faUserPlus } from '@fortawesome/free-solid-svg-icons';
import { useI18n } from '../i18n';
import { HOME_CATEGORIES, SERVICES, itemIcon } from '../i18n/taxonomy';
import { asset, selectMerchants } from '../lib/merchants';
import { useMerchants, useNearby } from '../lib/hooks';
import { Icon, PoweredBy, Row, StateView } from '../components/ui';
import { TopActions } from '../components/shell';
import { useSession } from '../components/session';
import { CategorySheet, HalalFilter, LocationRow, MerchantCard, MerchantSkeleton } from '../components/merchant';

const BANNERS = [
  { id: 'year', to: '/all_stores', alt: 'bannerYear' },
  { id: 'brand', to: '/all_stores', alt: 'bannerBrand' },
  { id: 'points', to: '/all_stores', alt: 'bannerPoints' },
  { id: 'refer', to: '/referral', alt: 'bannerRefer' },
] as const;

function Banners() {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [hold, setHold] = useState(false);
  const go = (i: number) => ref.current?.scrollTo({ left: i * ref.current.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  useEffect(() => {
    if (hold || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const h = setInterval(() => !document.hidden && go((at + 1) % BANNERS.length), 5000);
    return () => clearInterval(h);
  }, [at, hold]);
  return (
    <section className="banners" aria-label={t('promos')} onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <div className="banner-track" ref={ref} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {BANNERS.map((b, i) => (
          <Link key={b.id} to={b.to} tabIndex={i === at ? 0 : -1}>
            <img src={asset(`img/banner-${b.id}-800.webp`)} srcSet={`${asset(`img/banner-${b.id}-800.webp`)} 800w, ${asset(`img/banner-${b.id}-1600.webp`)} 1600w`} sizes="(min-width: 900px) 560px, 100vw" alt={t(b.alt)} width={800} height={328} loading={i ? 'lazy' : 'eager'} />
          </Link>
        ))}
      </div>
      <div className="dots">{BANNERS.map((b, i) => <button key={b.id} type="button" aria-label={t('bannerGo', { n: i + 1 })} aria-current={i === at} onClick={() => go(i)} />)}</div>
    </section>
  );
}

function Summary() {
  const { t, tag } = useI18n();
  const { member, setQr } = useSession();
  const f = (n: number) => n.toLocaleString(tag, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (!member)
    return (
      <section className="joined">
        <div className="joined-top guest">
          <div><h2 className="display">{t('guestTitle')}</h2><p>{t('guestBody')}</p></div>
          <img src={asset('img/wallet.webp')} alt="" width={150} height={166} />
        </div>
        <div className="joined-panel">
          <h3 className="group-title">{t('loginSignup')}</h3>
          <div className="pair">
            <Link className="inset" to="/customer_login"><Icon icon={faRightToBracket} /><small>{t('memberHave')}</small><strong>{t('login')}</strong></Link>
            <Link className="inset" to="/customer_register"><Icon icon={faUserPlus} /><small>{t('memberNew')}</small><strong>{t('signup')}</strong></Link>
          </div>
        </div>
      </section>
    );
  return (
    <section className="joined">
      <div className="joined-top">
        <h2 className="eyebrow">{t('totalPoints')}</h2>
        <p className="focal">{f(member.openPoints + member.closedPoints)}</p>
        <button type="button" className="btn ink" onClick={() => setQr(true)}><Icon icon={faQrcode} /> {t('showQr')}</button>
      </div>
      <div className="joined-panel">
        <h3 className="group-title">{t('viewHistory')}</h3>
        <div className="pair">
          <Link className="inset" to="/reward-history?type=open"><small>{t('openPoints')}</small><strong className="num">{f(member.openPoints)}</strong></Link>
          <Link className="inset" to="/reward-history?type=close"><small>{t('closePoints')}</small><strong className="num">{f(member.closedPoints)}</strong></Link>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { t, label } = useI18n();
  const { member } = useSession();
  const nav = useNavigate();
  const { state, retry } = useMerchants();
  const { coords } = useNearby();
  const [halal, setHalal] = useState('');
  const [cats, setCats] = useState(false);
  const pick = (c: string) => nav(`/all_stores?category=${encodeURIComponent(c)}`);
  const near = state.status === 'ready' ? selectMerchants(state.data, { halal }, coords).slice(0, 6) : [];
  return (
    <div className="page">
      <div className="utility">
        {member ? (
          <Link className="who" to="/customer_profile">
            {member.avatar ? <img src={member.avatar} alt="" width={44} height={44} /> : <span className="avatar"><Icon icon={faUser} /></span>}<strong>{member.name}</strong>
          </Link>
        ) : <img src={asset('img/logo.webp')} alt="JomKumpul" width={142} height={38} />}
        <span className="utility-end"><TopActions /></span>
      </div>
      <h1 className="title">{t('tagline')}</h1>
      <div className="split">
        <div className="stack">
          <Summary />
          <div className="paper rows refer-row"><Row icon={faUserPlus} label={t('referTitle')} to="/referral" /></div>
        </div>
        <div className="stack">
          <Banners />
          <section aria-labelledby="h-cat">
            <h2 id="h-cat" className="group-title">{t('categories')}</h2>
            <div className="tiles four">
              {HOME_CATEGORIES.map((c) => <button key={c} type="button" className="tile" onClick={() => pick(c)}><span><Icon icon={itemIcon(c)} /></span>{label(c)}</button>)}
              <button type="button" className="tile" aria-haspopup="dialog" onClick={() => setCats(true)}><span><Icon icon={faEllipsis} /></span>{t('more')}</button>
            </div>
          </section>
        </div>
      </div>
      <section aria-labelledby="h-srv">
        <div className="section-head"><h2 id="h-srv" className="group-title">{t('services')}</h2><Link to="/categories">{t('seeMore')} <Icon icon={faChevronRight} /></Link></div>
        <div className="chips">{SERVICES.map((s) => <Link key={s.id} to={`/categories?service=${encodeURIComponent(s.id)}`} className="chip"><Icon icon={s.icon} /> {label(s.id)}</Link>)}</div>
      </section>
      <section aria-labelledby="h-near">
        <div className="section-head"><h2 id="h-near" className="group-title">{t(coords ? 'nearby' : 'merchants')}</h2><Link to="/all_stores">{t('seeMore')} <Icon icon={faChevronRight} /></Link></div>
        <LocationRow />
        <HalalFilter value={halal} onChange={setHalal} />
        {state.status === 'loading' ? <MerchantSkeleton /> : state.status === 'error' ? (
          <StateView alert mascot="cry" title={t('storesError')} body={t('storesErrorBody')}><button type="button" className="btn primary" onClick={retry}>{t('retry')}</button></StateView>
        ) : near.length ? <ul className="merchants">{near.map((m) => <MerchantCard key={m.id} m={m} from={coords} />)}</ul> : (
          <StateView mascot="confused" title={t('noStores')} body={t('noStoresBody')}><button type="button" className="btn primary" onClick={() => setHalal('')}>{t('clearFilters')}</button></StateView>
        )}
      </section>
      <PoweredBy />
      <CategorySheet open={cats} onClose={() => setCats(false)} onPick={pick} />
    </div>
  );
}
