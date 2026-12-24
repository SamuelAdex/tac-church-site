"use client";

import { useEffect, useRef } from "react";

/**
 * Accessible modal: closes on Escape, backdrop click, or the close button.
 * `label` is read by screen readers as the dialog's name.
 */
const Modal = ({ children, isOpen, onCloseModal, label = "Dialog", panelClassName = "" }) => {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === "Escape" && onCloseModal();
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onCloseModal]);

  if (!isOpen) return null;

  return (
    <div
      data-lenis-prevent // the paused smooth scroller would otherwise block scrolling inside long forms
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/70 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onCloseModal()}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={`fade-up relative w-full max-w-xl outline-none ${panelClassName}`}
      >
        <button
          type="button"
          onClick={onCloseModal}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full text-2xl leading-none opacity-70 transition-opacity hover:opacity-100"
        >
          ×
        </button>
        {children}
      </div>
    </div>
  );
};

export default Modal;
