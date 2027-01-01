import { useDeferredValue, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { faChevronDown, faLayerGroup, faMagnifyingGlass, faXmark } from '@fortawesome/free-solid-svg-icons';
import { useI18n } from '../i18n';
import { itemIcon } from '../i18n/taxonomy';
import { selectMerchants } from '../lib/merchants';
import { useMerchants, useNearby } from '../lib/hooks';
import { Icon, NavBar, PoweredBy, StateView } from '../components/ui';
import { CategorySheet, HalalFilter, LocationRow, MerchantCard, MerchantSkeleton } from '../components/merchant';
import { TopActions } from '../components/shell';

export default function Stores() {
  const { t, label } = useI18n();
  const [params, setParams] = useSearchParams();
  const { state, retry } = useMerchants();
  const { coords } = useNearby();
  const [sheet, setSheet] = useState(false);
  const q = params.get('q') ?? '';
  const category = params.get('category') ?? '';
  const halal = params.get('halal') ?? '';
  const dq = useDeferredValue(q);
  const set = (k: string, v: string) => setParams((p) => { if (v) p.set(k, v); else p.delete(k); return p; }, { replace: true });
  const list = useMemo(() => (state.status === 'ready' ? selectMerchants(state.data, { q: dq, category, halal }, coords) : []), [state, dq, category, halal, coords]);
  const title = category ? label(category) : t('allStores');
  return (
    <div className="page">
      <NavBar title={title} trailing={<TopActions />} />
      <h1 className="title long">{title}</h1>
      <div className="search">
        <Icon icon={faMagnifyingGlass} />
        <input type="search" enterKeyHint="search" aria-label={t('searchStores')} placeholder={t('searchStores')} value={q} onChange={(e) => set('q', e.target.value)} />
        {q && <button type="button" aria-label={t('clearSearch')} onClick={() => set('q', '')}><Icon icon={faXmark} /></button>}
      </div>
      <div className="filters">
        <button type="button" className="pill cat" aria-haspopup="dialog" data-on={!!category} onClick={() => setSheet(true)}><Icon icon={category ? itemIcon(category) : faLayerGroup} /> {category ? label(category) : t('allCategories')} <Icon icon={faChevronDown} /></button>
        <HalalFilter value={halal} onChange={(v) => set('halal', v)} />
      </div>
      <LocationRow />
      {state.status === 'loading' ? <MerchantSkeleton n={8} /> : state.status === 'error' ? (
        <StateView alert mascot="cry" title={t('storesError')} body={t('storesErrorBody')}><button type="button" className="btn primary" onClick={retry}>{t('retry')}</button></StateView>
      ) : (
        <>
          <p className="count" role="status">{list.length === 1 ? t('result1') : t('results', { n: list.length })}</p>
          {list.length ? <ul className="merchants">{list.map((m) => <MerchantCard key={m.id} m={m} from={coords} />)}</ul> : (
            <StateView mascot="confused" title={t('noStores')} body={t('noStoresBody')}><button type="button" className="btn primary" onClick={() => setParams({}, { replace: true })}>{t('clearFilters')}</button></StateView>
          )}
        </>
      )}
      <PoweredBy />
      <CategorySheet open={sheet} onClose={() => setSheet(false)} onPick={(c) => { set('category', c); setSheet(false); }} />
    </div>
  );
}
