import { useI18n } from '../i18n';
import { asset } from '../lib/merchants';
import { QrImage } from './qr';
import { Sheet } from './ui';
import { useSession } from './session';

/** The code holds the member's mobile number, which is what the in-store scanner reads today. */
export function MembershipSheet() {
  const { t } = useI18n();
  const { member, qr, setQr } = useSession();
  const code = member?.mobile;
  return (
    <Sheet open={qr && !!code} onClose={() => setQr(false)} title={t('showQr')}>
      <div className="qr">
        <img src={asset('img/logo.webp')} alt="JomKumpul" width={164} height={44} />
        <h3 className="group-title">{t('qrTitle')}</h3>
        <p className="muted">{t('qrBody')}</p>
        {code && <QrImage value={code} label={t('qrBody')} />}
        <p className="qr-number">{code}</p>
      </div>
    </Sheet>
  );
}
