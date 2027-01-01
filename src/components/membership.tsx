import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import { asset } from '../lib/merchants';
import { Sheet } from './ui';
import { useSession } from './session';

/** The code holds the member's mobile number, which is what the in-store scanner reads today. */
export function MembershipSheet() {
  const { t } = useI18n();
  const { member, qr, setQr } = useSession();
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const code = member?.mobile;
  const open = qr && !!code;
  useEffect(() => {
    if (!open || !code) return;
    let live = true;
    setSvg(null);
    setFailed(false);
    import('qrcode').then((q) => q.toDataURL(code, { errorCorrectionLevel: 'H', margin: 1, width: 560 })).then((s) => live && setSvg(s), () => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [open, code]);
  return (
    <Sheet open={open} onClose={() => setQr(false)} title={t('showQr')}>
      <div className="qr">
        <img src={asset('img/logo.webp')} alt="JomKumpul" width={164} height={44} />
        <h3 className="group-title">{t('qrTitle')}</h3>
        <p className="muted">{t('qrBody')}</p>
        {failed ? <p role="alert">{t('qrFail')}</p> : svg ? <img className="qr-code" src={svg} alt={t('qrBody')} width={260} height={260} /> : <i className="bone qr-code" />}
        <p className="qr-number">{code}</p>
      </div>
    </Sheet>
  );
}
