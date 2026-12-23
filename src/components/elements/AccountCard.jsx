"use client";

import { useState } from "react";

export function AccountCard({ label, accountName, accountNumber, bankName }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(accountNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable; number is still visible */
    }
  };

  return (
    <div className="flex items-center justify-between gap-4 py-5">
      <div>
        {label && <p className="eyebrow text-stone">{label}</p>}
        <p className="mt-1 font-serif text-2xl tabular tracking-wide">{accountNumber}</p>
        <p className="mt-1 text-sm text-stone">
          {accountName} · {bankName}
        </p>
      </div>
      <button
        type="button"
        onClick={copy}
        className="shrink-0 rounded-full border border-ink/20 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors hover:bg-ink hover:text-paper"
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
