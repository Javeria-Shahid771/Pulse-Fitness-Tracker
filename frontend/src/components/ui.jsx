import { useEffect } from 'react';
import { X } from 'lucide-react';
import { initials } from '../utils/helpers';

export function Logo({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="18" fill="url(#lg)" />
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b7bff" />
          <stop offset="1" stopColor="#ff6b81" />
        </linearGradient>
      </defs>
      <path d="M8 34h13l6-16 10 30 7-20 3 6h9" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Avatar({ user, size = '', className = '' }) {
  if (user?.avatar) return <img src={user.avatar} alt={user.name} className={`avatar ${size} ${className}`} />;
  return <div className={`avatar ${size} ${className}`}>{initials(user?.name) || '?'}</div>;
}

export function Modal({ title, onClose, children, footer, wide }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} style={wide ? { maxWidth: 780 } : undefined}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

export function Empty({ icon: Icon, title, text, action }) {
  return (
    <div className="empty">
      <div className="ico">{Icon && <Icon size={26} />}</div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action && <div style={{ marginTop: 16 }}>{action}</div>}
    </div>
  );
}

export function PageHead({ title, text, children }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
      {children && <div className="row wrap">{children}</div>}
    </div>
  );
}

export const Spinner = () => <div className="spinner" aria-label="Loading" />;

export function Switch({ checked, onChange, label }) {
  return (
    <label className="switch" aria-label={label}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span />
    </label>
  );
}

// Concentric activity rings - the signature visual of the app
export function Rings({ rings, size = 190 }) {
  const stroke = 15;
  const gap = 7;
  const c = size / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Activity rings">
      {rings.map((r, i) => {
        const radius = c - stroke / 2 - i * (stroke + gap) - 2;
        const circ = 2 * Math.PI * radius;
        const pct = Math.max(0, Math.min(1, r.value));
        return (
          <g key={r.label} transform={`rotate(-90 ${c} ${c})`}>
            <circle cx={c} cy={c} r={radius} fill="none" stroke={r.color} strokeOpacity="0.16" strokeWidth={stroke} />
            <circle
              className="ring-arc"
              cx={c}
              cy={c}
              r={radius}
              fill="none"
              stroke={r.color}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - pct)}
            />
          </g>
        );
      })}
    </svg>
  );
}

export const chartStyle = {
  grid: 'rgba(140,135,180,0.18)',
  tooltip: {
    contentStyle: {
      background: 'var(--surface-2)',
      border: '1px solid var(--line)',
      borderRadius: 12,
      color: 'var(--text)',
      fontSize: 13
    },
    labelStyle: { color: 'var(--muted)', marginBottom: 4 },
    cursor: { stroke: 'rgba(140,135,180,0.3)' }
  },
  axis: { tick: { fill: 'currentColor', fontSize: 12 }, stroke: 'transparent' }
};
