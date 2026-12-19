"use client";

import { X } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";

interface StudioDialogProps {
  children: ReactNode;
  closeLabel: string;
  label: string;
  onClose: () => void;
  variant: "bag" | "detail";
}

export function StudioDialog({ children, closeLabel, label, onClose, variant }: StudioDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  function close() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }
    setClosing(true);
  }

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`st-dialog ${variant} ${closing ? "closing" : ""}`}
      onAnimationEnd={(event) => {
        if (closing && event.target === event.currentTarget) {
          onClose();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          close();
        }
      }}
    >
      <div className="st-dialog-inner">
        <button type="button" className="st-round st-close" aria-label={closeLabel} onClick={close}>
          <X size={18} />
        </button>
        {children}
      </div>
    </dialog>
  );
}
