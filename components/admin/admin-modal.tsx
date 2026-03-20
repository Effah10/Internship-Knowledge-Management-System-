"use client";

import { ReactNode } from "react";

type AdminModalProps = {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
};

export function AdminModal({
  title,
  description,
  onClose,
  children,
}: AdminModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b2516]/55 px-4 py-6 backdrop-blur-sm">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-[1.9rem] border border-brand-green/10 bg-white shadow-[0_30px_80px_rgba(9,32,20,0.30)]">
        <div className="border-b border-brand-green/10 bg-brand-surface px-6 py-5 sm:px-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-gold">
                Admin Form
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-brand-ink">
                {title}
              </h2>
              {description ? (
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                  {description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-brand-green/10 bg-white px-3 py-2 text-sm font-semibold text-slate-500 transition hover:border-brand-gold/40 hover:text-brand-green"
            >
              Close
            </button>
          </div>
        </div>

        <div className="max-h-[80vh] overflow-y-auto px-6 py-6 sm:px-7">
          {children}
        </div>
      </div>
    </div>
  );
}
