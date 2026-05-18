// ============================================================
// ConfirmDialog — Confirmation modal for destructive actions
// ============================================================

import Modal from './Modal';

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = '¿Estás seguro?',
  message = 'Esta acción no se puede deshacer.',
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'danger', // 'danger' | 'primary'
}) {
  const confirmStyle = {
    padding: '8px 20px',
    borderRadius: 'var(--radius-md)',
    fontWeight: 'var(--font-weight-semibold)',
    fontSize: 'var(--font-size-sm)',
    color: '#fff',
    background:
      variant === 'danger'
        ? 'var(--color-error)'
        : 'var(--color-primary)',
    transition: 'all var(--transition-fast)',
  };

  const cancelStyle = {
    padding: '8px 20px',
    borderRadius: 'var(--radius-md)',
    fontWeight: 'var(--font-weight-medium)',
    fontSize: 'var(--font-size-sm)',
    color: 'var(--color-text-secondary)',
    background: 'var(--color-surface-hover)',
    transition: 'all var(--transition-fast)',
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      footer={
        <>
          <button style={cancelStyle} onClick={onClose}>
            {cancelLabel}
          </button>
          <button
            style={confirmStyle}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <p style={{ color: 'var(--color-text-secondary)', lineHeight: 'var(--line-height-relaxed)' }}>
        {message}
      </p>
    </Modal>
  );
}
