import "server-only";
import Event from "@/models/Event.model";
import Testimony from "@/models/Testimony.model";
import { connectToDB } from "./database";
import { dateLabel, endOfDay, dateInput, timeLabel } from "./eventDates";
import { featuredEvents } from "./site";

// Plain objects, safe to hand to client components
const plain = (docs) => JSON.parse(JSON.stringify(docs));

export async function adminEvents() {
  await connectToDB();
  return plain(await Event.find().sort({ startsAt: -1 }).lean());
}

export async function adminTestimonies() {
  await connectToDB();
  return plain(await Testimony.find().sort({ createdAt: -1 }).lean());
}

/** What the homepage shows: everything still to come, or the most recent event if nothing is. */
export async function homepageEvents() {
  let saved = [];
  try {
    await connectToDB();
    saved = plain(await Event.find({ published: true }).lean());
  } catch (error) {
    console.error("Couldn't load events:", error.message);
    // On the live site, failing here keeps the last good page up. A build must still finish.
    if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") throw error;
  }

  const events = [
    ...featuredEvents.map((e) => ({ ...e, id: e.startsAt, endsAt: endOfDay(dateInput(e.startsAt)).toISOString() })),
    ...saved.map((e) => ({ ...e, id: e._id, dateLabel: dateLabel(e), timeLabel: timeLabel(e), imageAlt: `${e.title} flyer` })),
  ].sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));

  const upcoming = events.filter((e) => new Date(e.endsAt).getTime() > Date.now());
  if (upcoming.length) return { event: upcoming[0], more: upcoming.slice(1), past: false };
  return { event: events[events.length - 1], more: [], past: true };
}
