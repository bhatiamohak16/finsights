"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export const Modal = ({ isOpen, onClose, title, children }: ModalProps) => {
  try {
    useEffect(() => {
      const onKey = (event: KeyboardEvent) => {
        if (event.key === "Escape") onClose();
        if (event.key === "Tab") {
          const focusable = document.querySelectorAll<HTMLElement>(
            "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"
          );
          if (focusable.length === 0) return;
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      };
      if (isOpen) {
        document.addEventListener("keydown", onKey);
        setTimeout(() => {
          const focusable = document.querySelector<HTMLElement>(
            "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"
          );
          focusable?.focus();
        }, 0);
      }
      return () => document.removeEventListener("keydown", onKey);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return createPortal(
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
        <div
          className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg dark:bg-slate-900"
          onClick={(event) => event.stopPropagation()}
        >
          {title && <h2 className="mb-4 text-lg font-semibold">{title}</h2>}
          {children}
        </div>
      </div>,
      document.body
    );
  } catch (error) {
    return null;
  }
};
