import { useState } from 'react';
import { useSearchParams, Link } from 'react-router';
import { faBell, faCommentSms, faCopy, faShareNodes } from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { useI18n } from '../i18n';
import { referralLink } from '../services/account';
import { Icon, NavBar, PoweredBy, Segmented, StateView, Title, useToast } from '../components/ui';
import { Gate, Utility } from '../components/shell';
import { useSession } from '../components/session';

const useFormat = () => {
  const { tag } = useI18n();
  return {
    points: (n: number) => n.toLocaleString(tag, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    time: (d: string) => new Date(d).toLocaleString(tag, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kuala_Lumpur' }),
  };
};

export function GiveawayPage() {
  const { t } = useI18n();
  const { member } = useSession();
  if (!member) return <Gate title="giveaway" head="gGiveaway" mascot="party" />;
  return (
    <div className="page">
      <Utility />
      <h1 className="title">{t('giveaway')}</h1>
      {member.giveaways.length ? <ul className="cards">{member.giveaways.map((g) => <li key={g.id} className="paper pad">{g.image && <img src={g.image} alt="" />}<h2 className="group-title">{g.title}</h2><p>{g.body}</p></li>)}</ul> : (
        <div className="paper"><StateView mascot="chill" title={t('noGiveaway')} body={t('noGiveawayBody')}><Link className="btn primary" to="/all_stores">{t('findStores')}</Link></StateView></div>
      )}
      <PoweredBy />
    </div>
  );
}

export function ReferralPage() {
  const { t } = useI18n();
  const { member } = useSession();
  const toast = useToast();
  const f = useFormat();
  if (!member) return <Gate title="refer" head="gRefer" mascot="love" />;
  const link = referralLink(member.referralCode);
  const text = `${t('shareText')} ${link}`;
  const r = member.referral;
  const copy = () => (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject(new Error('clipboard'))).then(() => toast(t('copied')), () => toast(t('copyFail'), 'bad'));
  const share = () => {
    if (!navigator.share) return void copy();
    navigator.share({ title: 'JomKumpul', text: t('shareText'), url: link }).catch((e: unknown) => {
      if ((e as Error).name !== 'AbortError') void copy();
    });
  };
  const stats: [string, string | number][] = [[t('clicks'), r.clicks], [t('registered'), r.registered], [t('activated'), r.activated], [t('payers'), r.payers], [t('earned'), `${f.points(r.earned)} ${t('pts')}`], [t('pending'), `${f.points(r.pending)} ${t('pts')}`]];
  return (
    <div className="page">
      <Utility />
      <h1 className="title">{t('referTitle')}</h1>
      <div className="split">
        <section className="joined">
          <div className="joined-top">
            <p className="eyebrow">{t('referralId')}</p>
            <p className="focal code">{member.referralCode}</p>
            <p>{t('referBody')}</p>
          </div>
          <div className="joined-panel">
            <label className="link-box"><span>{t('referralLink')}</span><input readOnly value={link} onFocus={(e) => e.target.select()} /></label>
            <button type="button" className="btn primary wide" onClick={copy}><Icon icon={faCopy} /> {t('copyLink')}</button>
            <div className="share">
              <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer"><Icon icon={faWhatsapp} />WhatsApp</a>
              <a href={`sms:?&body=${encodeURIComponent(text)}`}><Icon icon={faCommentSms} />SMS</a>
              <button type="button" onClick={share}><Icon icon={faShareNodes} />{t('shareMore')}</button>
            </div>
          </div>
        </section>
        <div className="stack">
          <dl className="stats">{stats.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <section className="paper pad">
            <div className="section-head"><h2 className="group-title">{t('referredUsers')}</h2><span className="badge">{t('users', { n: r.users.length })}</span></div>
            <p className="muted">{t('referredBody')}</p>
            {r.users.length ? <ul className="plain">{r.users.map((u) => (
              <li key={u.mobile + u.joined} className="friend">
                <div><strong>{u.name}</strong><span>{u.mobile}</span><span>{f.time(u.joined)}</span></div>
                <dl><div><dt>{t('status')}</dt><dd>{t('registered')}</dd></div><div><dt>{t('payment')}</dt><dd>{t(u.paying ? 'payOn' : 'payOff')}</dd></div><div><dt>{t('reward')}</dt><dd>{f.points(u.reward)} {t('pts')}</dd></div></dl>
              </li>
            ))}</ul> : <StateView mascot="love" title={t('noReferred')} body={t('noReferredBody')}><button type="button" className="btn outline" onClick={share}>{t('shareMore')}</button></StateView>}
          </section>
        </div>
      </div>
      <PoweredBy />
    </div>
  );
}

export function NotificationsPage() {
  const { t } = useI18n();
  const { member } = useSession();
  const f = useFormat();
  if (!member) return <Gate back title="notifTitle" head="gNotif" mascot="shocked" />;
  return (
    <div className="page narrow">
      <NavBar title={t('notifTitle')} />
      <Title sub={t('notifBody')}>{t('notifTitle')}</Title>
      <section className="paper pad">
        <div className="section-head"><h2 className="group-title">{t('allNotif')}</h2><span className="badge"><Icon icon={faBell} /> {t('total')} {member.notices.length}</span></div>
        <p className="muted">{t('latest')}</p>
        {member.notices.length ? <ul className="plain">{member.notices.map((n) => <li key={n.id}><strong>{n.title}</strong><p>{n.body}</p><span>{f.time(n.at)}</span></li>)}</ul> : <StateView mascot="chill" title={t('noNotif')} body={t('noNotifBody')}><Link className="btn primary" to="/">{t('goHome')}</Link></StateView>}
      </section>
      <PoweredBy />
    </div>
  );
}

/** The live app also shows 20 entries at a time. */
const PAGE = 20;
type Kind = 'all' | 'open' | 'close' | 'redeemed';
export function HistoryPage() {
  const { t } = useI18n();
  const { member } = useSession();
  const f = useFormat();
  const [params, setParams] = useSearchParams();
  const [shown, setShown] = useState(PAGE);
  if (!member) return <Gate back title="historyTitle" head="gHistory" mascot="celebrate" />;
  const raw = params.get('type');
  const kind: Kind = raw === 'open' || raw === 'close' || raw === 'redeemed' ? raw : 'all';
  const list = member.history.filter((h) => kind === 'all' || h.type === (kind === 'close' ? 'closed' : kind));
  const name = { open: t('openPoints'), closed: t('closePoints'), redeemed: t('redeemed') };
  return (
    <div className="page narrow">
      <NavBar title={t('historyTitle')} fallback="/customer_profile" />
      <Title sub={t('historyBody')}>{t('historyTitle')}</Title>
      <dl className="stats three">
        <div><dt>{t('openPoints')}</dt><dd>{f.points(member.openPoints)}</dd></div><div><dt>{t('closePoints')}</dt><dd>{f.points(member.closedPoints)}</dd></div><div><dt>{t('totalPoints')}</dt><dd>{f.points(member.openPoints + member.closedPoints)}</dd></div>
      </dl>
      <Segmented<Kind> label={t('historyTitle')} value={kind} onChange={(k) => { setShown(PAGE); setParams(k === 'all' ? {} : { type: k }, { replace: true }); }} options={[{ id: 'all', label: t('all') }, { id: 'open', label: t('openPoints') }, { id: 'close', label: t('closePoints') }, { id: 'redeemed', label: t('redeemed') }]} />
      {list.length ? <ul className="history">{list.slice(0, shown).map((h) => (
        <li key={h.id} className="paper">
          <div><Link to={`/details/${h.merchantId}`}><strong>{h.merchant}</strong></Link><span className="muted">{f.time(h.at)}{h.type === 'redeemed' && ` · ${t('redemption')}`}</span></div>
          <div className={`amount${h.type === 'redeemed' ? ' spent' : ''}`}><strong>{h.type === 'redeemed' ? '-' : '+'}{f.points(h.points)} {t('pts')}</strong><span className="badge">{name[h.type]}{h.type !== 'redeemed' && ` · ${t(h.used ? 'redeemed' : 'available')}`}</span></div>
          <dl>{h.paid !== null && <div><dt>{t('paid')}</dt><dd>RM {h.paid.toFixed(2)}</dd></div>}{h.rule && <div><dt>{t('rule')}</dt><dd>RM 1.00 = {f.points(h.rule)} {t('pts')}</dd></div>}{h.value !== undefined && <div><dt>{t('value')}</dt><dd>RM {h.value.toFixed(2)}</dd></div>}<div><dt>{t('bill')}</dt><dd>{h.bill}</dd></div></dl>
        </li>
      ))}</ul> : <div className="paper"><StateView mascot="deadpan" title={t('noHistory')} body={t('noHistoryBody')}><Link className="btn primary" to="/all_stores">{t('findStores')}</Link></StateView></div>}
      {list.length > shown && <button type="button" className="btn outline wide" onClick={() => setShown(shown + PAGE)}>{t('showMore')}</button>}
      <PoweredBy />
    </div>
  );
}
