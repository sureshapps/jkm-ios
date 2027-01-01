import { useState } from 'react';
import { faChevronDown, faMagnifyingGlass, faTicket } from '@fortawesome/free-solid-svg-icons';
import { useI18n } from '../i18n';
import type { Member, Voucher } from '../services/account';
import { Icon, PoweredBy, Segmented, Sheet, StateView, Title } from '../components/ui';
import { Gate, Utility } from '../components/shell';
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
function Mine({ member }: { member: Member }) {
  const { t, tag } = useI18n();
  const [status, setStatus] = useState<Voucher['status']>('active');
  const [q, setQ] = useState('');
  const [date, setDate] = useState('');
  const [view, setView] = useState<Voucher | null>(null);
  const list = member.vouchers.filter((v) => v.status === status && (!date || v.expires.slice(0, 10) === date) && `${v.title} ${v.merchant}`.toLowerCase().includes(q.trim().toLowerCase()));
  const day = (d: string) => new Date(d).toLocaleDateString(tag, { dateStyle: 'medium' });
  const filtered = !!q || !!date;
  return (
    <div className="page">
      <Utility />
      <Title sub={t('vouchersBody')}>{t('myVouchers')}</Title>
      <Segmented label={t('myVouchers')} value={status} onChange={setStatus} options={[{ id: 'active', label: t('active') }, { id: 'used', label: t('used') }, { id: 'expired', label: t('expired') }]} />
      <div className="voucher-filter">
        <div className="search"><Icon icon={faMagnifyingGlass} /><input type="search" aria-label={t('searchVoucher')} placeholder={t('searchVoucher')} value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <label className="date"><span>{t('expiryDate')}</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
      </div>
      {list.length ? <ul className="merchants">{list.map((v) => (
        <li key={v.id}><button type="button" className="merchant" onClick={() => setView(v)}><span className="logo blank"><Icon icon={faTicket} /></span><span className="merchant-main"><strong>{v.title}</strong><span className="muted">{v.merchant}</span><span className="meta"><span>{t('validUntil', { d: day(v.expires) })}</span></span></span></button></li>
      ))}</ul> : (
        <div className="paper"><StateView mascot="confused" title={t('noVouchers')} body={t('noVouchersBody')}>{filtered && <button type="button" className="btn primary" onClick={() => { setQ(''); setDate(''); }}>{t('clearFilters')}</button>}</StateView></div>
      )}
      <Terms />
      <PoweredBy />
      <Sheet open={!!view} title={view?.title ?? t('voucherPreview')} onClose={() => setView(null)}>
        {view && <div className="voucher-view">{view.image && <img src={view.image} alt={view.title} />}<p>{view.merchant}</p><p className="muted">{t('validUntil', { d: day(view.expires) })}</p></div>}
      </Sheet>
    </div>
  );
}
export default function Vouchers() {
  const { member } = useSession();
  return member ? <Mine member={member} /> : <Gate title="vouchers" head="gVouchers" mascot="crown"><Terms /></Gate>;
}
