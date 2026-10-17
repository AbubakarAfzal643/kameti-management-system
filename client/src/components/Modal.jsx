import { createPortal } from "react-dom";

export default function Modal({ open, title, children, onClose }) {
  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-sm transition-opacity duration-200 animate-fadeIn">
      {/* Click outside backdrop to close */}
      <div className="fixed inset-0 -z-10" onClick={onClose} aria-label="Close dialog" />

      {/* Modal dialog box */}
      <div className="modal-dialog-clean relative max-h-[92vh] w-full max-w-lg overflow-y-auto p-5 sm:p-7 shadow-2xl">
        <div className="mb-5 flex items-center justify-between gap-3 border-b border-gray-100 pb-3">
          <h2 className="text-lg font-bold text-ink tracking-tight">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-muted hover:border-gray-300 hover:bg-gray-100 hover:text-ink transition-all duration-150"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body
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
