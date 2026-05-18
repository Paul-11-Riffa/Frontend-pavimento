// ============================================================
// Toast Component — Renders toast notifications
// ============================================================

import { useToast } from '../../context/ToastContext';
import './Toast.css';

const ICONS = {
  success: '✅',
  error: '❌',
  warning: '⚠️',
  info: 'ℹ️',
};

export default function Toast() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" id="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast--${t.type}`} role="alert">
          <span className="toast__icon">{ICONS[t.type]}</span>
          <div className="toast__content">
            <p className="toast__message">{t.message}</p>
          </div>
          <button
            className="toast__close"
            onClick={() => removeToast(t.id)}
            aria-label="Cerrar notificación"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
