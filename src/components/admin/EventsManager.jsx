"use client";

import Image from "next/image";
import { useState } from "react";
import { deleteEvent, saveEvent, setEventPublished } from "@/app/admin/actions";
import Modal from "@/components/elements/Modal";
import { dateInput, dateLabel, timeInput, timeLabel } from "@/utils/eventDates";
import { Badge, ConfirmDelete, Field, PageHead, PhotoField, RowButton, useChange } from "./parts";

const BLANK = { title: "", edition: "", date: "", endDate: "", time: "", timeText: "", venue: "", summary: "", photo: null, published: true };

const toForm = (e) => ({
  title: e.title,
  edition: e.edition ?? "",
  date: dateInput(e.startsAt),
  endDate: e.multiDay ? dateInput(e.endsAt) : "",
  time: timeInput(e.startsAt),
  timeText: e.timeText ?? "",
  venue: e.venue ?? "",
  summary: e.summary,
  photo: e.image ? { url: e.image, publicId: e.imagePublicId, width: e.imageWidth, height: e.imageHeight } : null,
  published: e.published,
});

function EventForm({ event, onClose }) {
  const [form, setForm] = useState(event ? toForm(event) : BLANK);
  const [uploading, setUploading] = useState(false);
  const [pending, run] = useChange();
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    run(() => saveEvent(event?._id, form), form.published ? "Saved. It's on the website." : "Saved as a draft.", onClose);
  };

  return (
    <form onSubmit={submit} className="space-y-7 p-7 md:p-10">
      <h2 className="display pr-8 text-display-sm">{event ? "Edit event" : "New event"}</h2>
      <div className="grid gap-7 sm:grid-cols-[1fr_8rem]">
        <Field label="Event name">
          <input className="field" required maxLength={90} value={form.title} onChange={set("title")} placeholder="His Glory Conference" />
        </Field>
        <Field label="Year">
          <input className="field" maxLength={20} value={form.edition} onChange={set("edition")} placeholder="2027" />
        </Field>
      </div>
      <div className="grid gap-7 sm:grid-cols-2">
        <Field label="Date">
          <input type="date" className="field" required value={form.date} onChange={set("date")} />
        </Field>
        <Field label="Last day" hint="if more than one">
          <input type="date" className="field" min={form.date} value={form.endDate} onChange={set("endDate")} />
        </Field>
        <Field label="Start time" hint="Owerri time">
          <input type="time" className="field" required value={form.time} onChange={set("time")} />
        </Field>
        <Field label="Time wording" hint="optional">
          <input className="field" maxLength={60} value={form.timeText} onChange={set("timeText")} placeholder="6:30 PM till dawn" />
        </Field>
      </div>
      <Field label="Venue" hint="optional">
        <input className="field" maxLength={200} value={form.venue} onChange={set("venue")} />
      </Field>
      <Field label="Short description">
        <textarea className="field min-h-[6rem] resize-y" required maxLength={600} value={form.summary} onChange={set("summary")} />
      </Field>
      <PhotoField label="Flyer" value={form.photo} onChange={(photo) => setForm((f) => ({ ...f, photo }))} onBusy={setUploading} />
      <label className="flex items-center gap-3">
        <input
          type="checkbox"
          className="h-5 w-5 accent-[#5E8209]"
          checked={form.published}
          onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))}
        />
        <span className="text-sm font-semibold">Show on the website</span>
      </label>
      <button type="submit" disabled={pending || uploading} className="btn-ink w-full disabled:opacity-60">
        {pending ? "Saving…" : "Save event"}
      </button>
    </form>
  );
}

export default function EventsManager({ events, now }) {
  const [editing, setEditing] = useState(null); // null | "new" | event
  const [deleting, setDeleting] = useState(null);
  const [pending, run] = useChange();

  const isPast = (e) => new Date(e.endsAt).getTime() <= now;
  const groups = [
    { name: "Upcoming", items: events.filter((e) => !isPast(e)).reverse() },
    { name: "Past", items: events.filter(isPast) },
  ].filter((g) => g.items.length);

  return (
    <>
      <PageHead
        title="Events"
        note="The next event is featured on the homepage, with later ones listed below it. Events move to Past on their own."
        action="Add event"
        onAction={() => setEditing("new")}
      />

      {!events.length && (
        <p className="mt-12 border-t border-ink/15 pt-8 text-stone">No events yet. Until you add one, the homepage keeps showing The Lyrics Amplified 2026.</p>
      )}

      {groups.map((g) => (
        <section key={g.name} className="mt-12">
          <h2 className="font-semibold">{g.name}</h2>
          <ul className="mt-3 divide-y divide-ink/10 border-y border-ink/15">
            {g.items.map((e) => (
              <li key={e._id} className="flex flex-col gap-4 py-5 md:flex-row md:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <span className="relative h-16 w-16 shrink-0 overflow-hidden bg-ink/10">
                    {e.image && <Image src={e.image} alt="" fill sizes="64px" className="object-cover" />}
                  </span>
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold">
                      {e.title} {e.edition} <Badge on={e.published}>{e.published ? "On website" : "Draft"}</Badge>
                    </p>
                    <p className="mt-1 text-sm text-stone">
                      {dateLabel(e)}, {timeLabel(e)}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <RowButton onClick={() => setEditing(e)}>Edit</RowButton>
                  <RowButton
                    disabled={pending}
                    onClick={() => run(() => setEventPublished(e._id, !e.published), e.published ? "Taken off the website." : "It's on the website.")}
                  >
                    {e.published ? "Hide" : "Publish"}
                  </RowButton>
                  <RowButton danger onClick={() => setDeleting(e)}>
                    Delete
                  </RowButton>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <Modal isOpen={Boolean(editing)} onCloseModal={() => setEditing(null)} label="Event details" panelClassName="bg-paper text-ink">
        <EventForm event={editing === "new" ? null : editing} onClose={() => setEditing(null)} />
      </Modal>
      <ConfirmDelete
        name={deleting?.title}
        pending={pending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => run(() => deleteEvent(deleting._id), "Deleted.", () => setDeleting(null))}
      />
    </>
  );
}
