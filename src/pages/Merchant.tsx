import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { faArrowTrendUp, faChevronDown, faClock, faComments, faCreditCard, faLocationDot, faMapLocationDot, faPen, faPhone, faTag, faUtensils } from '@fortawesome/free-solid-svg-icons';
import { faGoogle, faWaze } from '@fortawesome/free-brands-svg-icons';
import { useI18n } from '../i18n';
import { formatKm, merchantDistance, openState, telHref, type Merchant } from '../lib/merchants';
import { useMerchants, useNearby } from '../lib/hooks';
import { fetchReviews, localReviews, saveLocalReview, type Review } from '../services/reviews';
import { Icon, NavBar, PoweredBy, StateView, useToast } from '../components/ui';
import { Logo, halalKey, percent } from '../components/merchant';
import { useSession } from '../components/session';
import { TopActions } from '../components/shell';

function About({ text }: { text: string[] }) {
  const { t } = useI18n();
  const long = text.join(' ').length > 260;
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <section className="paper pad">
      <h2 className="group-title">{t('about')}</h2>
      <div id={id} className={long && !open ? 'clamp prose' : 'prose'}>{text.map((p, i) => <p key={i}>{p}</p>)}</div>
      {long && <button type="button" className="link" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{t(open ? 'readLess' : 'readMore')}</button>}
    </section>
  );
}

function HoursCard({ m }: { m: Merchant }) {
  const { t, tag } = useI18n();
  const { open, day, today } = openState(m.hours);
  // 4 January 2027 is a Monday.
  const dayName = (i: number) => new Intl.DateTimeFormat(tag, { weekday: 'long', timeZone: 'UTC' }).format(Date.UTC(2027, 0, 4 + i));
  return (
    <details className="paper hours">
      <summary>
        <span className="row-icon"><Icon icon={faClock} /></span>
        <span><strong>{t('hours')}</strong><span><b className={open ? 'is-open' : 'is-closed'}>{t(open ? 'open' : 'closed')}</b>{today && ` · ${today[0]} - ${today[1]}`}</span></span>
        <Icon icon={faChevronDown} className="chev" />
      </summary>
      <table><tbody>
        {m.hours.map((h, i) => <tr key={i} aria-current={i === day ? 'date' : undefined}><th scope="row">{dayName(i)}{i === day && ` (${t('today')})`}</th><td>{h ? `${h[0]} - ${h[1]}` : t('closed')}</td></tr>)}
      </tbody></table>
    </details>
  );
}

function Reviews({ m, compose, setCompose }: { m: Merchant; compose: boolean; setCompose: (v: boolean) => void }) {
  const { t, tag } = useI18n();
  const { member } = useSession();
  const { pathname } = useLocation();
  const toast = useToast();
  const [mine, setMine] = useState(() => localReviews(m.id));
  const [remote, setRemote] = useState<{ status: 'loading' | 'error' | 'ready'; items: Review[]; total: number; more: boolean; page: number; busy: boolean }>({ status: 'loading', items: [], total: 0, more: false, page: 1, busy: false });
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const id = useId();
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const ctl = new AbortController();
    fetchReviews(m.id, 1, ctl.signal).then((r) => setRemote({ status: 'ready', ...r, page: 1, busy: false }), () => !ctl.signal.aborted && setRemote((s) => ({ ...s, status: 'error' })));
    return () => ctl.abort();
  }, [m.id, attempt]);
  useEffect(() => {
    if (compose) box.current?.focus();
  }, [compose]);
  const more = () => {
    setRemote((s) => ({ ...s, busy: true }));
    fetchReviews(m.id, remote.page + 1).then(
      (r) => setRemote((s) => ({ ...s, items: [...s.items, ...r.items], more: r.more, page: s.page + 1, busy: false })),
      () => {
        setRemote((s) => ({ ...s, busy: false }));
        toast(t('reviewsError'), 'bad');
      },
    );
  };
  const total = remote.total + mine.length;
  const all = [...mine, ...remote.items];
  return (
    <section className="paper pad" id="reviews" aria-labelledby={`${id}-h`}>
      <div className="section-head">
        <h2 id={`${id}-h`} className="group-title">{t('reviews')}</h2>
        <span className="badge"><Icon icon={faComments} /> {remote.status === 'loading' ? t('loading') : total === 0 ? t('reviews0') : total === 1 ? t('reviews1') : t('reviewsN', { n: total })}</span>
      </div>
      {!member ? <Link className="btn outline" to="/customer_login" state={{ from: pathname }}><Icon icon={faPen} /> {t('loginToReview')}</Link> : compose ? (
        <form className="compose" noValidate onSubmit={(e) => {
          e.preventDefault();
          const v = text.trim();
          if (v.length < 3) {
            setError(t('reviewShort'));
            return box.current?.focus();
          }
          try {
            setMine(saveLocalReview(m.id, v, member.name));
            setText('');
            setError(null);
            setCompose(false);
            toast(t('reviewSaved'));
          } catch {
            setError(t('eStorage'));
          }
        }}>
          <label htmlFor={id}>{t('feedback')} <small>{text.length} / 1000</small></label>
          <textarea id={id} ref={box} rows={4} maxLength={1000} placeholder={t('feedbackHint')} value={text} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} onChange={(e) => { setText(e.target.value); setError(null); }} />
          {error && <p className="field-error" id={`${id}-e`}>{error}</p>}
          <div className="actions"><button type="button" className="btn outline" onClick={() => setCompose(false)}>{t('cancel')}</button><button className="btn primary">{t('postReview')}</button></div>
        </form>
      ) : <button type="button" className="btn outline" onClick={() => setCompose(true)}><Icon icon={faPen} /> {t('writeReview')}</button>}
      {all.length > 0 && <ul className="reviews">{all.map((r) => (
        <li key={r.id}>
          <span className="avatar" aria-hidden="true">{(r.name || t('customer')).charAt(0).toUpperCase()}</span>
          <div><strong>{r.local ? t('you') : r.name || t('customer')}</strong> <small>{r.local ? `${new Date(r.when).toLocaleDateString(tag, { day: 'numeric', month: 'short', year: 'numeric' })} · ${t('reviewLocal')}` : r.when}</small><p>{r.text}</p></div>
        </li>
      ))}</ul>}
      {remote.status === 'loading' && <div className="bones" aria-hidden="true"><i className="bone w40" /><i className="bone w70" /></div>}
      {remote.status === 'error' && <div className="inline-error" role="alert"><p>{t('reviewsError')}</p><button type="button" className="btn small ink" onClick={() => { setRemote((s) => ({ ...s, status: 'loading' })); setAttempt((n) => n + 1); }}>{t('retry')}</button></div>}
      {remote.status === 'ready' && all.length === 0 && <p className="muted center">{t('reviewsEmpty')}</p>}
      {remote.more && <button type="button" className="btn outline" disabled={remote.busy} onClick={more}>{t(remote.busy ? 'loading' : 'loadMore')}</button>}
    </section>
  );
}

function Detail({ m }: { m: Merchant }) {
  const { t, label, tag } = useI18n();
  const { member } = useSession();
  const { coords } = useNearby();
  const [compose, setCompose] = useState(false);
  const km = merchantDistance(m, coords);
  const p = percent(m);
  const at = `${m.lat},${m.lng}`;
  return (
    <>
      <div className="detail-head">
        <Logo m={m} size={88} />
        <h1 className="title name">{m.name}</h1>
        <p className="tags">
          <span className="badge"><Icon icon={faTag} /> {label(m.category)}</span>
          {km !== null && <span className="badge"><Icon icon={faLocationDot} /> {t('away', { d: formatKm(km, tag) })}</span>}
          {p && <span className="badge hot"><Icon icon={faArrowTrendUp} /> {t('earnback', { p })}</span>}
        </p>
        <div className="actions">
          <a className="btn primary" href={`https://www.google.com/maps/search/?api=1&query=${at}`} target="_blank" rel="noopener noreferrer"><Icon icon={faMapLocationDot} /> {t('directions')}</a>
          <a className="btn outline" href={telHref(m.phone)}><Icon icon={faPhone} /> {t('call')}</a>
          {member && <button type="button" className="btn outline" onClick={() => { setCompose(true); document.getElementById('reviews')?.scrollIntoView({ block: 'start' }); }}><Icon icon={faPen} /> {t('writeReview')}</button>}
        </div>
      </div>
      <div className="split even">
        <div className="stack">
          <dl className="paper info">
            <div><dt><span className="row-icon"><Icon icon={faLocationDot} /></span>{t('address')}</dt><dd>{m.address}</dd></div>
            <div><dt><span className="row-icon"><Icon icon={faPhone} /></span>{t('contact')}</dt><dd><a href={telHref(m.phone)}>{m.phone}</a></dd></div>
            <div><dt><span className="row-icon"><Icon icon={faUtensils} /></span>{t('halalStatus')}</dt><dd>{t(halalKey(m.halal))}</dd></div>
            {m.payment && <div><dt><span className="row-icon"><Icon icon={faCreditCard} /></span>{t('payment')}</dt><dd>{m.payment}</dd></div>}
          </dl>
          <HoursCard m={m} />
        </div>
        <div className="stack">
          {m.about.length > 0 && <About text={m.about} />}
          {m.lat !== null && <section className="paper pad"><h2 className="group-title">{t('location')}</h2><div className="actions">
            <a className="btn outline" href={`https://waze.com/ul?ll=${at}&navigate=yes`} target="_blank" rel="noopener noreferrer"><Icon icon={faWaze} /> Waze</a>
            <a className="btn outline" href={`https://www.google.com/maps/search/?api=1&query=${at}`} target="_blank" rel="noopener noreferrer"><Icon icon={faGoogle} /> Google Maps</a>
          </div></section>}
          <Reviews m={m} compose={compose} setCompose={setCompose} />
        </div>
      </div>
    </>
  );
}

export default function MerchantPage() {
  const { t } = useI18n();
  const { id } = useParams();
  const { state, retry } = useMerchants();
  const m = state.status === 'ready' ? state.data.find((x) => x.id === Number(id)) : undefined;
  return (
    <div className="page">
      <NavBar title={m?.name ?? t('storeDetails')} fallback="/all_stores" trailing={<TopActions />} />
      {state.status === 'loading' ? <div role="status" aria-label={t('loading')} className="bones tall"><i className="bone logo" /><i className="bone w70" /><i className="bone w40" /><i className="bone block" /></div> : state.status === 'error' ? (
        <StateView level={1} alert mascot="cry" title={t('storesError')} body={t('storesErrorBody')}><button type="button" className="btn primary" onClick={retry}>{t('retry')}</button></StateView>
      ) : m ? <Detail key={m.id} m={m} /> : <StateView level={1} mascot="confused" title={t('storeMissing')} body={t('storeMissingBody')}><Link className="btn primary" to="/all_stores">{t('allStores')}</Link></StateView>}
      <PoweredBy />
    </div>
  );
}
