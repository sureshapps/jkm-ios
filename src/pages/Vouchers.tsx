import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { faChevronDown, faChevronRight, faCircleInfo, faCopy, faExpand, faMagnifyingGlass, faStore, faTicket } from '@fortawesome/free-solid-svg-icons';
import { useI18n } from '../i18n';
import { asset } from '../lib/merchants';
import { PREVIEW, voucherStatus, type Member, type Voucher } from '../services/account';
import { Icon, NavBar, PoweredBy, Segmented, Sheet, StateView, Title, useToast } from '../components/ui';
import { Gate, Utility } from '../components/shell';
import { QrImage } from '../components/qr';
import { useSession } from '../components/session';

function Terms({ open }: { open?: boolean }) {
  const { t } = useI18n();
  return (
    <details className="paper terms" open={open}>
      <summary><strong>{t('terms')}</strong><Icon icon={faChevronDown} className="chev" /></summary>
      <ol>{(['t1', 't2', 't3', 't4', 't5', 't6', 't7'] as const).map((k) => <li key={k}>{t(k)}</li>)}</ol>
    </details>
  );
}
type Status = Voucher['status'];
const useDay = () => {
  const { tag } = useI18n();
  return (d: string) => new Date(`${d.slice(0, 10)}T00:00:00Z`).toLocaleDateString(tag, { dateStyle: 'medium', timeZone: 'UTC' });
};
function Picture({ v }: { v: Voucher }) {
  const [bad, setBad] = useState(false);
  return v.image && !bad ? <img src={asset(v.image)} alt="" loading="lazy" onError={() => setBad(true)} /> : <span className="voucher-blank"><Icon icon={faTicket} /></span>;
}
function Mine({ member }: { member: Member }) {
  const { t } = useI18n();
  const day = useDay();
  // Same address format as the live app, so its links open the same tab and search.
  const [params, setParams] = useSearchParams();
  const raw = params.get('status');
  const status: Status = raw === 'used' || raw === 'expired' ? raw : 'active';
  // The fields keep their own text, because the address updates too late for fast typing.
  const [q, setQ] = useState(params.get('search') ?? '');
  const [date, setDate] = useState(params.get('expiry_date') ?? '');
  const set = (next: Record<string, string>) => setParams((p) => { for (const [k, v] of Object.entries(next)) if (v) p.set(k, v); else p.delete(k); return p; }, { replace: true });
  const list = member.vouchers.filter((v) => voucherStatus(v) === status && (!date || v.expires.slice(0, 10) === date) && `${v.title} ${v.merchant}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="page">
      <Utility />
      <Title sub={t('vouchersBody')}>{t('myVouchers')}</Title>
      <Segmented<Status> label={t('myVouchers')} value={status} onChange={(s) => set({ status: s })} options={[{ id: 'active', label: t('active') }, { id: 'used', label: t('used') }, { id: 'expired', label: t('expired') }]} />
      <div className="voucher-filter">
        <div className="search"><Icon icon={faMagnifyingGlass} /><input type="search" aria-label={t('searchVoucher')} placeholder={t('searchVoucher')} value={q} onChange={(e) => { setQ(e.target.value); set({ search: e.target.value }); }} /></div>
        <label className="date"><span>{t('expiryDate')}</span><input type="date" value={date} onChange={(e) => { setDate(e.target.value); set({ expiry_date: e.target.value }); }} /></label>
      </div>
      {list.length ? <ul className="vouchers">{list.map((v) => (
        <li key={v.id}>
          <Link className="voucher" data-status={status} to={`/promotions/${v.id}`}>
            <span className="voucher-pic"><Picture v={v} /><span className="badge">{t(status)}</span></span>
            <strong className="display">{t('off', { a: v.discount })}</strong>
            <span className="voucher-name">{v.title}</span>
            <span className="muted clamp">{v.body}</span>
            <span className="voucher-foot"><span>{v.merchant}</span><span>{t('validUntil', { d: day(v.expires) })}</span></span>
          </Link>
        </li>
      ))}</ul> : (
        <div className="paper"><StateView mascot="confused" title={t('noVouchers')} body={t('noVouchersBody')}>{(q || date) && <button type="button" className="btn primary" onClick={() => { setQ(''); setDate(''); set({ search: '', expiry_date: '' }); }}>{t('clearFilters')}</button>}</StateView></div>
      )}
      <Terms />
      <PoweredBy />
    </div>
  );
}

export function VoucherPage() {
  const { t } = useI18n();
  const { member } = useSession();
  const { id } = useParams();
  const day = useDay();
  const toast = useToast();
  const [zoom, setZoom] = useState(false);
  if (!member) return <Gate back title="vouchers" head="gVouchers" mascot="crown"><Terms /></Gate>;
  const v = member.vouchers.find((x) => x.id === id);
  const nav = <NavBar title={t('myVouchers')} fallback="/promotions" />;
  if (!v) return <div className="page narrow">{nav}<div className="paper"><StateView level={1} mascot="confused" title={t('voucherMissing')} body={t('voucherMissingBody')}><Link className="btn primary" to="/promotions">{t('backVouchers')}</Link></StateView></div></div>;
  const status = voucherStatus(v);
  const copy = () => (navigator.clipboard ? navigator.clipboard.writeText(v.code) : Promise.reject(new Error('clipboard'))).then(() => toast(t('codeCopied')), () => toast(t('codeCopyFail'), 'bad'));
  return (
    <div className="page narrow">
      {nav}
      <article className="voucher full" data-status={status}>
        {v.image ? <button type="button" className="voucher-pic" aria-label={t('viewImage')} onClick={() => setZoom(true)}><Picture v={v} /><i className="round"><Icon icon={faExpand} /></i></button> : <span className="voucher-pic"><Picture v={v} /></span>}
        <span className="badge">{t(status)}</span>
        <h1 className="title">{t('off', { a: v.discount })}</h1>
        <h2 className="voucher-name">{v.title}</h2>
        <p>{v.body}</p>
      </article>
      {status === 'active' ? (
        <section className="joined">
          <div className="joined-top"><h2 className="display">{t('voucherQr')}</h2><p>{t('voucherQrBody')}</p></div>
          <div className="joined-panel voucher-qr">
            <QrImage value={v.code} label={t('voucherQrBody')} />
            <button type="button" className="btn primary wide" onClick={copy}><Icon icon={faCopy} /> {t('copyCode')}</button>
          </div>
        </section>
      ) : <div className="paper"><StateView mascot={status === 'used' ? 'celebrate' : 'deadpan'} title={t(status === 'used' ? 'voucherUsed' : 'voucherExp')} body={status === 'used' ? t('voucherUsedBody') : t('voucherExpBody', { d: day(v.expires) })}><Link className="btn primary" to="/promotions">{t('backVouchers')}</Link></StateView></div>}
      {PREVIEW && <p className="note"><Icon icon={faCircleInfo} /> <span>{t('previewVoucher')}</span></p>}
      <dl className="stats">
        <div><dt>{t('merchantLabel')}</dt><dd className="small">{v.merchant}</dd></div>
        <div><dt>{t('expiryDate')}</dt><dd className="small">{day(v.expires)}</dd></div>
      </dl>
      {v.merchantId && <Link className="paper row" to={`/details/${v.merchantId}`}><span className="row-icon"><Icon icon={faStore} /></span><span>{t('viewStore')}</span><Icon icon={faChevronRight} className="chev" /></Link>}
      {!!v.terms.length && <details className="paper terms" open><summary><strong>{t('voucherTerms')}</strong><Icon icon={faChevronDown} className="chev" /></summary><ol>{v.terms.map((x) => <li key={x}>{x}</li>)}</ol></details>}
      <Terms />
      <PoweredBy />
      <Sheet open={zoom} title={v.title} onClose={() => setZoom(false)}>
        {v.image && <div className="voucher-view"><img src={asset(v.image)} alt={v.title} /></div>}
      </Sheet>
    </div>
  );
}
export default function Vouchers() {
  const { member } = useSession();
  return member ? <Mine member={member} /> : <Gate title="vouchers" head="gVouchers" mascot="crown"><Terms /></Gate>;
}
