"use client";

import Image from "next/image";
import { useState } from "react";
import { deleteTestimony, saveTestimony, setTestimonyHidden } from "@/app/admin/actions";
import Modal from "@/components/elements/Modal";
import { isCloudinaryUrl } from "@/utils/helpers";
import { Badge, ConfirmDelete, Field, PageHead, PhotoField, RowButton, useChange } from "./parts";

const day = (iso) => new Date(iso).toLocaleDateString("en-GB", { timeZone: "Africa/Lagos", day: "numeric", month: "long", year: "numeric" });
const https = (url) => url.replace(/^http:/, "https:");

function TestimonyForm({ item, onClose }) {
  const [form, setForm] = useState({
    by: item?.by ?? "",
    message: item?.message ?? "",
    photo: isCloudinaryUrl(item?.fileLink) ? { url: https(item.fileLink), publicId: item.filePublicId } : null,
  });
  const [uploading, setUploading] = useState(false);
  const [pending, run] = useChange();

  const submit = (e) => {
    e.preventDefault();
    run(() => saveTestimony(item?._id, form), item ? "Saved." : "Added. It's on the website.", onClose);
  };

  return (
    <form onSubmit={submit} className="space-y-7 p-7 md:p-10">
      <h2 className="display pr-8 text-display-sm">{item ? "Edit testimony" : "New testimony"}</h2>
      <Field label="Name">
        <input className="field" required maxLength={120} value={form.by} onChange={(e) => setForm((f) => ({ ...f, by: e.target.value }))} />
      </Field>
      <Field label="Testimony">
        <textarea
          className="field min-h-[12rem] resize-y"
          required
          maxLength={5000}
          value={form.message}
          onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
        />
      </Field>
      <PhotoField label="Photo (optional)" value={form.photo} onChange={(photo) => setForm((f) => ({ ...f, photo }))} onBusy={setUploading} />
      <button type="submit" disabled={pending || uploading} className="btn-ink w-full disabled:opacity-60">
        {pending ? "Saving…" : "Save testimony"}
      </button>
    </form>
  );
}

export default function TestimoniesManager({ testimonies }) {
  const [editing, setEditing] = useState(null); // null | "new" | testimony
  const [deleting, setDeleting] = useState(null);
  const [pending, run] = useChange();
  const live = testimonies.filter((t) => !t.hidden).length;

  return (
    <>
      <PageHead
        title="Testimonies"
        note={`${live} on the website. Testimonies people send from the website appear there straight away; hide any that shouldn't.`}
        action="Add testimony"
        onAction={() => setEditing("new")}
      />

      {testimonies.length ? (
        <ul className="mt-12 divide-y divide-ink/10 border-y border-ink/15">
          {testimonies.map((t) => (
            <li key={t._id} className="flex flex-col gap-4 py-6 md:flex-row md:items-start md:gap-8">
              <div className="flex min-w-0 flex-1 gap-4">
                {isCloudinaryUrl(t.fileLink) && (
                  <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-ink/10">
                    <Image src={https(t.fileLink)} alt="" fill sizes="48px" className="object-cover" />
                  </span>
                )}
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold">
                    {t.by} <Badge on={!t.hidden}>{t.hidden ? "Hidden" : "On website"}</Badge>
                  </p>
                  {t.createdAt && <p className="mt-0.5 text-sm text-stone">{day(t.createdAt)}</p>}
                  <p className="mt-2 line-clamp-3 whitespace-pre-line break-words text-ink/80">{t.message}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <RowButton onClick={() => setEditing(t)}>{t.message.length > 220 ? "Read or edit" : "Edit"}</RowButton>
                <RowButton
                  disabled={pending}
                  onClick={() => run(() => setTestimonyHidden(t._id, !t.hidden), t.hidden ? "It's back on the website." : "Taken off the website.")}
                >
                  {t.hidden ? "Show" : "Hide"}
                </RowButton>
                <RowButton danger onClick={() => setDeleting(t)}>
                  Delete
                </RowButton>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-12 border-t border-ink/15 pt-8 text-stone">No testimonies yet.</p>
      )}

      <Modal isOpen={Boolean(editing)} onCloseModal={() => setEditing(null)} label="Testimony details" panelClassName="bg-paper text-ink">
        <TestimonyForm item={editing === "new" ? null : editing} onClose={() => setEditing(null)} />
      </Modal>
      <ConfirmDelete
        name={deleting && `${deleting.by}'s testimony`}
        pending={pending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => run(() => deleteTestimony(deleting._id), "Deleted.", () => setDeleting(null))}
      />
    </>
  );
}
