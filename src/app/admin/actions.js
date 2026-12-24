"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import Event from "@/models/Event.model";
import Testimony from "@/models/Testimony.model";
import { isAdmin, signIn, signOut } from "@/utils/auth";
import { connectToDB } from "@/utils/database";
import { endOfDay, fromInputs } from "@/utils/eventDates";
import { isCloudinaryUrl } from "@/utils/helpers";

export async function login(_, form) {
  let error;
  try {
    error = await signIn(String(form.get("password") ?? ""));
  } catch (e) {
    console.error("Sign-in failed:", e.message);
    error = "We couldn't reach the database. Please try again shortly.";
  }
  if (error) return { error };
  redirect("/admin/events");
}

export async function logout() {
  signOut();
  redirect("/admin/login");
}

class Invalid extends Error {}

// Server actions are public endpoints, so every one checks the session itself.
async function asAdmin(work) {
  if (!isAdmin()) return { error: "You've been signed out. Refresh the page and sign in again." };
  try {
    await connectToDB();
    await work();
  } catch (e) {
    if (e instanceof Invalid) return { error: e.message };
    console.error("Dashboard change failed:", e);
    return { error: "That didn't save. Please try again." };
  }
  revalidatePath("/");
  revalidatePath("/admin", "layout");
  return { ok: true };
}

const text = (value, name, max, required = false) => {
  const v = typeof value === "string" ? value.trim() : "";
  if (required && !v) throw new Invalid(`Please add the ${name}.`);
  if (v.length > max) throw new Invalid(`The ${name} is too long (${max} characters at most).`);
  return v;
};
const objectId = (id) => {
  if (typeof id !== "string" || !mongoose.isValidObjectId(id)) throw new Invalid("That item couldn't be found.");
  return id;
};
const photo = (p) => {
  if (!p?.url) return null;
  if (!isCloudinaryUrl(p.url)) throw new Invalid("That image can't be used. Please upload it again.");
  return { url: p.url, publicId: String(p.publicId ?? ""), width: Number(p.width) || undefined, height: Number(p.height) || undefined };
};
const found = (doc) => {
  if (!doc) throw new Invalid("That item no longer exists. Refresh the page.");
};

export async function saveEvent(id, input = {}) {
  return asAdmin(async () => {
    const title = text(input.title, "event name", 90, true);
    const summary = text(input.summary, "description", 600, true);
    const date = String(input.date ?? "");
    const endDate = String(input.endDate || date);
    const day = /^\d{4}-\d{2}-\d{2}$/;
    if (!day.test(date)) throw new Invalid("Please choose the date.");
    if (!/^\d{2}:\d{2}$/.test(input.time ?? "")) throw new Invalid("Please choose the start time.");
    const startsAt = fromInputs(date, input.time);
    const endsAt = endOfDay(endDate);
    if (!day.test(endDate) || isNaN(startsAt) || isNaN(endsAt)) throw new Invalid("Please check the dates.");
    if (endDate < date) throw new Invalid("The last day can't be before the first day.");
    const image = photo(input.photo);

    const values = {
      title,
      summary,
      startsAt,
      endsAt,
      multiDay: endDate !== date,
      edition: text(input.edition, "year or edition", 20),
      timeText: text(input.timeText, "time wording", 60),
      venue: text(input.venue, "venue", 200),
      image: image?.url ?? "",
      imagePublicId: image?.publicId ?? "",
      imageWidth: image?.width ?? null,
      imageHeight: image?.height ?? null,
      published: input.published !== false,
    };
    if (id) found(await Event.findByIdAndUpdate(objectId(id), values, { runValidators: true }));
    else await Event.create(values);
  });
}

export async function setEventPublished(id, published) {
  return asAdmin(async () => found(await Event.findByIdAndUpdate(objectId(id), { published: Boolean(published) })));
}

export async function deleteEvent(id) {
  return asAdmin(async () => found(await Event.findByIdAndDelete(objectId(id))));
}

export async function saveTestimony(id, input = {}) {
  return asAdmin(async () => {
    const image = photo(input.photo);
    const values = {
      by: text(input.by, "name", 120, true),
      message: text(input.message, "testimony", 5000, true),
      fileLink: image?.url ?? "",
      filePublicId: image?.publicId ?? "",
    };
    if (id) found(await Testimony.findByIdAndUpdate(objectId(id), values, { runValidators: true }));
    else await Testimony.create(values);
  });
}

export async function setTestimonyHidden(id, hidden) {
  return asAdmin(async () => found(await Testimony.findByIdAndUpdate(objectId(id), { hidden: Boolean(hidden) })));
}

export async function deleteTestimony(id) {
  return asAdmin(async () => found(await Testimony.findByIdAndDelete(objectId(id))));
}
