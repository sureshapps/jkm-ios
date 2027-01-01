import { Link, useSearchParams } from 'react-router';
import { useI18n } from '../i18n';
import { SERVICES } from '../i18n/taxonomy';
import { Icon, NavBar, PoweredBy, Sheet, StateView, Title } from '../components/ui';
import { TopActions } from '../components/shell';

/** The live app lists these services, but none of them opens anything yet. */
export default function Services() {
  const { t, label } = useI18n();
  const [params, setParams] = useSearchParams();
  const on = SERVICES.find((s) => s.id === params.get('service'));
  return (
    <div className="page">
      <NavBar title={t('services')} trailing={<TopActions />} />
      <Title sub={t('servicesBody')}>{t('services')}</Title>
      <div className="tiles big">{SERVICES.map((s) => <button key={s.id} type="button" className="tile" onClick={() => setParams({ service: s.id }, { replace: true })}><span><Icon icon={s.icon} /></span>{label(s.id)}</button>)}</div>
      <PoweredBy />
      <Sheet open={!!on} title={on ? label(on.id) : ''} onClose={() => setParams({}, { replace: true })}>
        {on && <StateView mascot="sideeye" title={t('serviceSoon', { name: label(on.id) })} body={t('serviceSoonBody')}><Link className="btn primary" to="/all_stores">{t('findStores')}</Link></StateView>}
      </Sheet>
    </div>
  );
}
