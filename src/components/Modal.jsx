import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

/**
 * Accessible native <dialog> modal wrapper.
 * Uses showModal() for top-layer rendering, inert background, focus return,
 * Esc dismissal, and progressive pointer-based backdrop click fallback.
 */
export default function Modal({ isOpen, onClose, title, subtitle, size = "md", children }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      if (isOpen) onClose?.();
    };

    const handleCancel = (e) => {
      e.preventDefault();
      onClose?.();
    };

    const isOutside = (e) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const handlePointerDown = (e) => {
      pressedOutsideRef.current = isOutside(e);
    };

    const handlePointerUp = (e) => {
      if (pressedOutsideRef.current && isOutside(e)) {
        onClose?.();
      }
      pressedOutsideRef.current = false;
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("cancel", handleCancel);
    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);

    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("cancel", handleCancel);
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return <dialog ref={dialogRef} className={`admin-dialog admin-dialog-${size}`} aria-labelledby={titleId} />;
  }

  return (
    <dialog
      ref={dialogRef}
      className={`admin-dialog admin-dialog-${size}`}
      aria-labelledby={titleId}
    >
      <div className="admin-dialog-header">
        <div>
          <h1 id={titleId} className="admin-dialog-title">
            {title}
          </h1>
          {subtitle ? <p className="admin-dialog-subtitle">{subtitle}</p> : null}
        </div>
        <button
          type="button"
          className="admin-dialog-close"
          onClick={onClose}
          aria-label="Close modal"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="admin-dialog-body">{children}</div>
    </dialog>
  );
}
