import { useEffect } from "react";
import { createPortal } from "react-dom";

let activeModalCount = 0;
let savedBodyState = null;

function lockPageScroll() {
  if (activeModalCount === 0) {
    const scrollY = window.scrollY;
    savedBodyState = {
      position: document.body.style.position,
      top: document.body.style.top,
      width: document.body.style.width,
      scrollY,
    };
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";
  }
  activeModalCount += 1;

  return () => {
    activeModalCount -= 1;
    if (activeModalCount !== 0 || !savedBodyState) return;

    document.body.style.position = savedBodyState.position;
    document.body.style.top = savedBodyState.top;
    document.body.style.width = savedBodyState.width;
    window.scrollTo(0, savedBodyState.scrollY);
    savedBodyState = null;
  };
}

export default function Modal({ open, title, children, onClose, dialogClassName = "" }) {
  useEffect(() => {
    if (!open) return undefined;
    return lockPageScroll();
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md transition-opacity duration-200 animate-fadeIn">
      {/* Click outside backdrop to close */}
      <div className="fixed inset-0 -z-10" onClick={onClose} aria-label="Close dialog" />

      {/* Modal dialog box with futuristic glass */}
      <div className={`skeuo-modal modal-dialog-clean relative max-h-[92vh] w-full max-w-lg p-5 sm:p-7 shadow-2xl ${dialogClassName || "overflow-y-auto"}`}>
        <div className="mb-5 flex items-center justify-between gap-3 border-b border-white/10 pb-3.5">
          <h2 className="text-lg font-bold text-white tracking-tight">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-400 hover:border-white/20 hover:bg-white/[0.1] hover:text-white transition-all duration-150"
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
      <p className="mb-6 text-sm leading-6 text-slate-300">{message}</p>
      <div className="flex justify-end gap-3 pt-2 border-t border-white/10">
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
