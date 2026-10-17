export default function Modal({ open, title, children, onClose }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center bg-black/40 backdrop-blur-[2px] transition-opacity duration-200"
    >
      <button className="absolute inset-0" onClick={onClose} aria-label="Close dialog" />
      <div className="modal-dialog-clean relative max-h-[90vh] w-full max-w-lg overflow-y-auto p-6">
        <div className="mb-5 flex items-start justify-between gap-3">
          <h2 className="text-lg font-bold text-ink tracking-tight">{title}</h2>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-muted hover:border-gray-300 hover:bg-gray-50 hover:text-ink transition-all duration-150"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = "Confirm", tone = "danger", onCancel, onConfirm }) {
  if (!open) return null;
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <p className="mb-6 text-sm leading-6 text-muted">{message}</p>
      <div className="flex justify-end gap-3">
        <button onClick={onCancel} className="btn-secondary-clean">
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className={tone === "danger" ? "btn-danger-clean" : "btn-primary-clean"}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
