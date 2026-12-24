"use client";

import Image from "next/image";
import { useCallback, useState, useTransition } from "react";
import { toast } from "react-toastify";
import Modal from "@/components/elements/Modal";
import { IMAGE_ACCEPT, storeImage } from "@/utils/helpers";

/** One message at a time, at the bottom, so it never covers the buttons. */
function say(message) {
  toast.dismiss();
  toast(message, { position: "bottom-center", autoClose: 3500 });
}

/** Runs a dashboard change, then says how it went. */
export function useChange() {
  const [pending, start] = useTransition();
  const run = useCallback((change, message, onDone) => {
    start(async () => {
      let result;
      try {
        result = await change();
      } catch {
        result = { error: "No connection. Check your internet and try again." };
      }
      say(result?.error || message);
      if (!result?.error) onDone?.();
    });
  }, []);
  return [pending, run];
}

export function PageHead({ title, note, action, onAction }) {
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="display text-display-md">{title}</h1>
        <p className="mt-2 max-w-lg text-stone">{note}</p>
      </div>
      <button type="button" onClick={onAction} className="btn-lemon shrink-0 self-start sm:self-auto">
        {action}
      </button>
    </div>
  );
}

export function Badge({ on, children }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${on ? "bg-lemon/35 text-ember" : "bg-ink/10 text-stone"}`}>{children}</span>
  );
}

export function RowButton({ danger, ...props }) {
  return (
    <button
      type="button"
      className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-50 ${
        danger ? "border-red-700/30 text-red-800 hover:bg-red-800 hover:text-paper" : "border-ink/20 hover:bg-ink hover:text-paper"
      }`}
      {...props}
    />
  );
}

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      {hint && <span className="ml-2 text-sm text-stone">{hint}</span>}
      {children}
    </label>
  );
}

export function PhotoField({ label, value, onChange, onBusy }) {
  const [busy, setBusy] = useState(false);
  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    onBusy(true);
    try {
      onChange(await storeImage(file));
    } catch (err) {
      say(err.message);
    } finally {
      setBusy(false);
      onBusy(false);
    }
  };
  return (
    <div>
      <p className="text-sm font-semibold">{label}</p>
      <div className="mt-3 flex items-center gap-4">
        {value?.url && (
          <span className="relative h-24 w-24 shrink-0 overflow-hidden bg-ink/10">
            <Image src={value.url} alt="Uploaded image" fill sizes="96px" className="object-cover" />
          </span>
        )}
        <label className="btn-line-dark cursor-pointer !px-5 !py-2.5 !text-[0.7rem] focus-within:outline focus-within:outline-2">
          {busy ? "Uploading…" : value?.url ? "Change" : "Upload image"}
          <input type="file" accept={IMAGE_ACCEPT} className="sr-only" onChange={pick} disabled={busy} />
        </label>
        {value?.url && !busy && (
          <button type="button" onClick={() => onChange(null)} className="py-2 text-sm text-stone underline underline-offset-4 hover:text-ink">
            Remove
          </button>
        )}
      </div>
    </div>
  );
}

export function ConfirmDelete({ name, pending, onCancel, onConfirm }) {
  return (
    <Modal isOpen={Boolean(name)} onCloseModal={onCancel} label="Confirm delete" panelClassName="bg-paper text-ink">
      <div className="p-7 md:p-10">
        <h2 className="display pr-8 text-display-sm">Delete this for good?</h2>
        <p className="mt-3 text-stone">{name} will be removed from the website and the dashboard. This can&rsquo;t be undone.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={onConfirm} disabled={pending} className="btn bg-red-800 text-paper hover:bg-red-900 disabled:opacity-60">
            {pending ? "Deleting…" : "Delete"}
          </button>
          <button type="button" onClick={onCancel} className="btn-line-dark">
            Keep it
          </button>
        </div>
      </div>
    </Modal>
  );
}
