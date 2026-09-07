import { useRef, useEffect, type ReactNode } from 'react';
import { X, ExternalLink, Copy } from 'lucide-react';
import { useGarage } from '../lib/store';
import { safeUrl, type Product } from '../lib/model';
export function Modal({
  title,
  children,
  onClose,
  wide = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog
      className={wide ? 'modal wide' : 'modal'}
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}
    >
      <div className="modal-heading">
        <h2>{title}</h2>
        <button aria-label="Close dialogue" onClick={onClose}>
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function CopyButton({
  text,
  label = 'Copy',
}: {
  text: string;
  label?: string;
}) {
  const { notice } = useGarage();
  return (
    <button
      onClick={() =>
        navigator.clipboard
          .writeText(text)
          .then(() => notice('Copied to clipboard'))
          .catch(() =>
            notice(
              'Clipboard unavailable. Select and copy the displayed text.',
            ),
          )
      }
    >
      <Copy size={14} />
      {label}
    </button>
  );
}
export function ProductLink({ p }: { p: Product }) {
  return p.productUrl && safeUrl(p.productUrl) ? (
    <a
      className="external"
      href={p.productUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      Visit supplier <ExternalLink size={14} />
    </a>
  ) : (
    <span className="muted">Link: {p.suppliedLink}</span>
  );
}
export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}
export function SectionTitle({
  kicker,
  title,
  action,
}: {
  kicker?: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="section-title">
      <div>
        {kicker && <p className="eyebrow">{kicker}</p>}
        <h2>{title}</h2>
      </div>
      {action}
    </div>
  );
}
