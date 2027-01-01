import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';

/** Draws a QR code on the device, so it also works offline. */
export function QrImage({ value, label }: { value: string; label: string }) {
  const { t } = useI18n();
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    setSvg(null);
    setFailed(false);
    import('qrcode').then((q) => q.toDataURL(value, { errorCorrectionLevel: 'H', margin: 1, width: 560 })).then((s) => live && setSvg(s), () => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [value]);
  if (failed) return <p role="alert">{t('qrFail')}</p>;
  return svg ? <img className="qr-code" src={svg} alt={label} width={260} height={260} /> : <i className="bone qr-code" />;
}
