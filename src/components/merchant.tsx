import { Link } from 'react-router';
import { faArrowTrendUp, faLocationArrow, faLocationDot, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import { useI18n } from '../i18n';
import { CATEGORIES, itemIcon } from '../i18n/taxonomy';
import { asset, formatKm, merchantDistance, openState, type Coords, type Halal, type Merchant } from '../lib/merchants';
import { useNearby } from '../lib/hooks';
import { Icon, Sheet } from './ui';

export const Logo = ({ m, size = 64 }: { m: Merchant; size?: number }) =>
  m.logo ? (
    <img className="logo" src={asset(m.logo)} alt="" width={size} height={size} loading="lazy" />
  ) : (
    <span className="logo blank" style={{ width: size, height: size, fontSize: size * 0.4 }}><Icon icon={itemIcon(m.category)} /></span>
  );
export const percent = (m: Merchant) => m.earnback?.match(/[\d.]+%/)?.[0] ?? null;

export function MerchantCard({ m, from }: { m: Merchant; from: Coords | null }) {
  const { t, label, tag } = useI18n();
  const km = merchantDistance(m, from);
  const { open } = openState(m.hours);
  const p = percent(m);
  return (
    <li>
      <Link className="merchant" to={`/details/${m.id}`}>
        <Logo m={m} />
        <span className="merchant-main">
          <strong>{m.name}</strong>
          <span className="muted">{label(m.category)}</span>
          <span className="meta">
            <span className={open ? 'is-open' : 'is-closed'}>{t(open ? 'open' : 'closed')}</span>
            {km !== null && <span><Icon icon={faLocationDot} /> {formatKm(km, tag)}</span>}
            {p && <span className="earn"><Icon icon={faArrowTrendUp} /> {t('upTo', { p })}</span>}
          </span>
        </span>
      </Link>
    </li>
  );
}
export const MerchantSkeleton = ({ n = 5 }: { n?: number }) => {
  const { t } = useI18n();
  return (
    <div role="status" aria-label={t('loading')}>
      <ul className="merchants" aria-hidden="true">
        {Array.from({ length: n }, (_, i) => (
          <li key={i}><span className="merchant"><i className="bone logo" /><span className="merchant-main"><i className="bone w70" /><i className="bone w40" /><i className="bone w55" /></span></span></li>
        ))}
      </ul>
    </div>
  );
};

export function LocationRow() {
  const { t } = useI18n();
  const loc = useNearby();
  if (loc.status === 'on') return <p className="loc-note"><Icon icon={faLocationArrow} /> {t('sorted')}</p>;
  const off = loc.status === 'denied' || loc.status === 'unsupported';
  return (
    <div className="loc" role={off ? 'alert' : undefined}>
      <Icon icon={off ? faTriangleExclamation : faLocationArrow} />
      <p><strong>{t(off ? 'locDenied' : 'locOn')}</strong><span>{t(loc.status === 'denied' ? 'locDeniedBody' : loc.status === 'unsupported' ? 'locUnsupported' : 'locBody')}</span></p>
      {loc.status !== 'unsupported' && <button type="button" className="btn small ink" disabled={loc.status === 'waiting'} onClick={loc.request}>{t(loc.status === 'waiting' ? 'locWait' : off ? 'retry' : 'location')}</button>}
    </div>
  );
}

const HALAL: { id: Halal; key: 'all' | 'halal' | 'nonHalal' | 'notSpecified' }[] = [
  { id: '', key: 'all' }, { id: 'Halal', key: 'halal' }, { id: 'Non-Halal', key: 'nonHalal' }, { id: 'Not Specified', key: 'notSpecified' },
];
export const halalKey = (h: string) => HALAL.find((x) => x.id === h)?.key ?? 'notSpecified';
export function HalalFilter({ value, onChange }: { value: string; onChange: (v: Halal) => void }) {
  const { t } = useI18n();
  return (
    <div className="pills" role="group" aria-label={t('halalFilter')}>
      {HALAL.map((h) => <button key={h.id} type="button" className="pill" aria-pressed={value === h.id} onClick={() => onChange(h.id)}>{t(h.key)}</button>)}
    </div>
  );
}

export function CategorySheet({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (id: string) => void }) {
  const { t, label } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t('allCategories')}>
      <div className="tiles">
        {CATEGORIES.map((c) => <button key={c.id} type="button" className="tile" onClick={() => onPick(c.id)}><span><Icon icon={c.icon} /></span>{label(c.id)}</button>)}
      </div>
    </Sheet>
  );
}
