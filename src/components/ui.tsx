import { createContext, use, useCallback, useEffect, useId, useMemo, useRef, useState, type ComponentProps, type PointerEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { FontAwesomeIcon as Icon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faCircleCheck, faCircleExclamation, faEye, faEyeSlash, faXmark, type IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { useI18n } from '../i18n';
import { asset } from '../lib/merchants';
import { useScrolled } from '../lib/hooks';
export { Icon };

export type Mascot = 'celebrate' | 'cry' | 'confused' | 'shocked' | 'crown' | 'sideeye' | 'deadpan' | 'party' | 'love' | 'chill';
export const Sticker = ({ name, size = 148 }: { name: Mascot; size?: number }) => <img className="sticker" src={asset(`img/m-${name}.webp`)} alt="" width={size} height={size} />;

/** Empty, error and success states share one layout: picture, short text, one next step. */
export function StateView({ mascot, title, body, children, alert, level = 2 }: { mascot: Mascot; title: string; body: string; children?: ReactNode; alert?: boolean; level?: 1 | 2 }) {
  const H = `h${level}` as 'h1' | 'h2';
  return (
    <div className="state" role={alert ? 'alert' : undefined}>
      <Sticker name={mascot} />
      <H className="group-title">{title}</H>
      <p>{body}</p>
      {children && <div className="state-actions">{children}</div>}
    </div>
  );
}

export function NavBar({ title, trailing, fallback = '/' }: { title: string; trailing?: ReactNode; fallback?: string }) {
  const { t } = useI18n();
  const nav = useNavigate();
  const { key } = useLocation();
  const scrolled = useScrolled();
  return (
    <header className="navbar" data-scrolled={scrolled}>
      <button type="button" className="round" aria-label={t('back')} onClick={() => (key === 'default' ? nav(fallback, { replace: true }) : nav(-1))}>
        <Icon icon={faChevronLeft} />
      </button>
      <span className="navbar-title" aria-hidden="true">{title}</span>
      <span className="navbar-end">{trailing}</span>
    </header>
  );
}

export function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  const name = useId();
  return (
    <fieldset className="segmented">
      <legend className="sr">{label}</legend>
      {options.map((o) => (
        <label key={o.id}>
          <input type="radio" className="sr" name={name} checked={o.id === value} onChange={() => onChange(o.id)} />
          <span>{o.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

/** iOS style bottom sheet on a native dialog, which handles focus and Escape. Drag the top edge down to close. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const drag = useRef<number | null>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d || !open) return;
    d.showModal();
    document.documentElement.classList.add('locked');
    return () => {
      d.close();
      document.documentElement.classList.remove('locked');
    };
  }, [open]);
  const shift = (y: number) => ref.current?.style.setProperty('translate', y ? `0 ${y}px` : '');
  const end = (e: PointerEvent) => {
    if (drag.current === null) return;
    const dy = e.clientY - drag.current;
    drag.current = null;
    shift(0);
    if (dy > 90) onClose();
  };
  if (!open) return null;
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="sheet-body">
        <div
          className="sheet-head"
          onPointerDown={(e) => {
            if ((e.target as Element).closest('button')) return;
            drag.current = e.clientY;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => drag.current !== null && shift(Math.max(0, e.clientY - drag.current))}
          onPointerUp={end}
          onPointerCancel={end}
        >
          <i className="grabber" />
          <h2 id={id} className="group-title">{title}</h2>
          <button type="button" className="round small" aria-label={t('close')} onClick={onClose}>
            <Icon icon={faXmark} />
          </button>
        </div>
        <div className="sheet-scroll">{children}</div>
      </div>
    </dialog>
  );
}

type FieldProps = Omit<ComponentProps<'input'>, 'onChange'> & { label: string; error?: string | null; onValue: (v: string) => void; note?: string };
export function Field({ label, error, onValue, note, type = 'text', ...rest }: FieldProps) {
  const { t } = useI18n();
  const id = useId();
  const [show, setShow] = useState(false);
  const pw = type === 'password';
  return (
    <div className="field">
      <label htmlFor={id}>
        {label} {note && <small>({note})</small>}
      </label>
      <div className="field-box">
        <input id={id} type={pw && show ? 'text' : type} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} onChange={(e) => onValue(e.target.value)} {...rest} />
        {pw && (
          <button type="button" aria-label={t(show ? 'hidePw' : 'showPw')} aria-pressed={show} onClick={() => setShow(!show)}>
            <Icon icon={show ? faEyeSlash : faEye} />
          </button>
        )}
      </div>
      {error && <p className="field-error" id={`${id}-e`}><Icon icon={faCircleExclamation} /> {error}</p>}
    </div>
  );
}

const ToastCtx = createContext<(text: string, kind?: 'ok' | 'bad') => void>(() => {});
export const useToast = () => use(ToastCtx);
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; text: string; kind: 'ok' | 'bad' } | null>(null);
  const show = useCallback((text: string, kind: 'ok' | 'bad' = 'ok') => setToast({ id: Date.now(), text, kind }), []);
  useEffect(() => {
    if (!toast) return;
    const h = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(h);
  }, [toast]);
  const view = useMemo(
    () => (
      <div className="toast-zone" role="status">
        {toast && <div className="toast" key={toast.id}><Icon icon={toast.kind === 'ok' ? faCircleCheck : faCircleExclamation} /> {toast.text}</div>}
      </div>
    ),
    [toast],
  );
  return <ToastCtx value={show}>{children}{view}</ToastCtx>;
}

export const Title = ({ children, sub }: { children: ReactNode; sub?: string }) => (
  <div className="title-block">
    <h1 className="title">{children}</h1>
    {sub && <p className="lead">{sub}</p>}
  </div>
);
export const Row = ({ icon, label, to, onClick, danger }: { icon: IconDefinition; label: string; to?: string; onClick?: () => void; danger?: boolean }) => {
  const inner = <><span className="row-icon"><Icon icon={icon} /></span><span>{label}</span><Icon icon={faChevronLeft} flip="horizontal" className="chev" /></>;
  const cls = `row${danger ? ' danger' : ''}`;
  return to ? <Link className={cls} to={to}>{inner}</Link> : <button type="button" className={cls} onClick={onClick}>{inner}</button>;
};
export function PoweredBy() {
  const { t } = useI18n();
  return <footer className="powered">{t('poweredBy')}<img src={asset('img/logo.webp')} alt="JomKumpul, Save & Kumpul" width={164} height={44} /></footer>;
}
