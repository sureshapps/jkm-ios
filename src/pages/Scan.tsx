import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { faArrowUpRightFromSquare, faBolt, faCamera, faImage, faQrcode } from '@fortawesome/free-solid-svg-icons';
import { useI18n } from '../i18n';
import { decode, readCode, storeExists, type Scan } from '../lib/qr';
import { loadMerchants } from '../lib/merchants';
import { Icon, Sheet, StateView, useToast } from '../components/ui';
import { Utility } from '../components/shell';
import { useSession } from '../components/session';

type Cam = 'starting' | 'on' | 'denied' | 'missing';
type Torch = MediaTrackConstraintSet & { torch?: boolean };

export default function ScanPage() {
  const { t } = useI18n();
  const { member, setQr } = useSession();
  const nav = useNavigate();
  const toast = useToast();
  const video = useRef<HTMLVideoElement>(null);
  const track = useRef<MediaStreamTrack | null>(null);
  const [cam, setCam] = useState<Cam>('starting');
  const [attempt, setAttempt] = useState(0);
  const [torch, setTorch] = useState<boolean | null>(null);
  const [found, setFound] = useState<Scan | null>(null);
  const [reading, setReading] = useState(false);

  const handle = useCallback(async (raw: string) => {
    const scan = readCode(raw);
    navigator.vibrate?.(60);
    if (scan.kind === 'path') return void nav(scan.to);
    if (scan.kind === 'store') {
      // If the list cannot load, the store page explains it and offers a retry.
      const ok = await loadMerchants().then((l) => storeExists(l, scan.id), () => true);
      if (ok) return void nav(`/details/${scan.id}`);
    }
    setFound(scan);
  }, [nav]);

  // The page turns orange edge to edge, including the phone's status bar.
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name=theme-color]');
    const old = meta?.content;
    document.documentElement.classList.add('scan-on');
    if (meta) meta.content = '#FF5034';
    return () => {
      document.documentElement.classList.remove('scan-on');
      if (meta && old) meta.content = old;
    };
  }, []);

  // The camera runs only while this page is visible and no result is open.
  const [visible, setVisible] = useState(!document.hidden);
  useEffect(() => {
    const f = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, []);
  const active = visible && !found;
  useEffect(() => {
    if (!active) return;
    let live = true;
    let timer = 0;
    let stream: MediaStream | null = null;
    const canvas = document.createElement('canvas');
    const look = async () => {
      const v = video.current;
      if (!live || !v) return;
      const text = v.readyState >= 2 ? await decode(v, v.videoWidth, v.videoHeight, canvas).catch(() => null) : null;
      if (!live) return;
      if (text) void handle(text);
      else timer = window.setTimeout(look, 160);
    };
    void (async () => {
      setCam('starting');
      if (!navigator.mediaDevices?.getUserMedia) return setCam('missing');
      try {
        const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
        if (!live) return s.getTracks().forEach((x) => x.stop());
        stream = s;
        const tr = s.getVideoTracks()[0]!;
        track.current = tr;
        setTorch((tr.getCapabilities?.() as { torch?: boolean } | undefined)?.torch ? false : null);
        tr.addEventListener('ended', () => live && setCam('missing'));
        const v = video.current!;
        v.srcObject = s;
        await v.play();
        if (!live) return;
        setCam('on');
        void look();
      } catch (e) {
        if (live) setCam((e as Error).name === 'NotAllowedError' ? 'denied' : 'missing');
      }
    })();
    return () => {
      live = false;
      clearTimeout(timer);
      stream?.getTracks().forEach((x) => x.stop());
      track.current = null;
    };
  }, [active, attempt, handle]);

  const pickPhoto = async (file: File | undefined) => {
    if (!file) return;
    setReading(true);
    try {
      const bmp = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      const text = (await decode(bmp, bmp.width, bmp.height, canvas, 1400)) ?? (await decode(bmp, bmp.width, bmp.height, canvas, 600));
      bmp.close();
      if (text) await handle(text);
      else toast(t('scanNone'), 'bad');
    } catch {
      toast(t('photoBad'), 'bad');
    } finally {
      setReading(false);
    }
  };
  const flash = () => {
    const next = !torch;
    track.current?.applyConstraints({ advanced: [{ torch: next } as Torch] }).then(() => setTorch(next), () => setTorch(null));
  };
  const off = cam === 'denied' || cam === 'missing';
  const done = () => setFound(null);

  return (
    <div className="page scan-page">
      <Utility white />
      <h1 className="title">{t('scanTitle')}</h1>
      <p className="scan-lead">{t('scanBody')}</p>
      <div className="finder" data-state={cam}>
        <video ref={video} muted playsInline aria-label={t('scanCamera')} hidden={off} />
        {off ? (
          <div className="finder-off" role="alert">
            <Icon icon={faCamera} />
            <strong>{t(cam === 'denied' ? 'camDenied' : 'camMissing')}</strong>
            <p>{t(cam === 'denied' ? 'camDeniedBody' : 'camMissingBody')}</p>
            <button type="button" className="btn small primary" onClick={() => setAttempt((n) => n + 1)}>{t('retry')}</button>
          </div>
        ) : <i className="finder-frame" aria-hidden="true" />}
        {torch !== null && cam === 'on' && <button type="button" className="round torch" aria-pressed={torch} aria-label={t('torch')} onClick={flash}><Icon icon={faBolt} /></button>}
      </div>
      <p className="scan-status" role="status">{off ? '' : t(cam === 'on' ? 'scanLooking' : 'camStarting')}</p>
      <div className="scan-actions">
        <label className="inset" aria-disabled={reading}>
          <Icon icon={faImage} /><strong>{t(reading ? 'loading' : 'scanPhoto')}</strong>
          <input type="file" accept="image/*" className="sr" disabled={reading} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; void pickPhoto(f); }} />
        </label>
        {member ? <button type="button" className="inset" onClick={() => setQr(true)}><Icon icon={faQrcode} /><strong>{t('showQr')}</strong></button>
          : <Link className="inset" to="/customer_login" state={{ from: '/scan' }}><Icon icon={faQrcode} /><strong>{t('scanLogin')}</strong></Link>}
      </div>
      <Sheet open={!!found} onClose={done} title={t('scanResult')}>
        {found && <Result scan={found} onDone={done} />}
      </Sheet>
    </div>
  );
}

function Result({ scan, onDone }: { scan: Scan; onDone: () => void }) {
  const { t } = useI18n();
  const again = (cls: string) => <button type="button" className={`btn ${cls}`} onClick={onDone}>{t('scanAgain')}</button>;
  switch (scan.kind) {
    case 'payment':
      return <StateView mascot="sideeye" title={t('scanPay')} body={t('scanPayBody')}>{again('primary')}</StateView>;
    case 'member':
      return <StateView mascot="crown" title={t('scanMember')} body={t('scanMemberBody')}>{again('primary')}</StateView>;
    case 'store':
      return <StateView mascot="confused" title={t('storeMissing')} body={t('storeMissingBody')}>{again('primary')}<Link className="btn outline" to="/all_stores">{t('allStores')}</Link></StateView>;
    case 'link':
      return (
        <StateView mascot="shocked" title={t('scanLink')} body={t('scanLinkBody', { host: scan.host })}>
          {again('primary')}<a className="btn outline" href={scan.url} target="_blank" rel="noopener noreferrer"><Icon icon={faArrowUpRightFromSquare} /> {t('scanOpen')}</a>
          <code className="scan-text">{scan.url}</code>
        </StateView>
      );
    default:
      return <StateView mascot="confused" title={t('scanText')} body={t('scanTextBody')}>{again('primary')}<code className="scan-text">{'text' in scan ? scan.text : ''}</code></StateView>;
  }
}
