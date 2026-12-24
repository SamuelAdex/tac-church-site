// All event dates are Owerri time (West Africa Time, UTC+1, no daylight saving).
const ZONE = "Africa/Lagos";

const parts = (date) => {
  const get = (o) => new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, ...o }).format(date);
  return { weekday: get({ weekday: "long" }), day: get({ day: "numeric" }), month: get({ month: "long" }), year: get({ year: "numeric" }) };
};

/** "Friday, 6 March 2026", "6 – 9 March 2026" or "30 March – 2 April 2026" */
export function dateLabel({ startsAt, endsAt, multiDay }) {
  const a = parts(new Date(startsAt));
  if (!multiDay) return `${a.weekday}, ${a.day} ${a.month} ${a.year}`;
  const b = parts(new Date(endsAt));
  const end = `${b.day} ${b.month} ${b.year}`;
  if (a.year !== b.year) return `${a.day} ${a.month} ${a.year} – ${end}`;
  return a.month === b.month ? `${a.day} – ${end}` : `${a.day} ${a.month} – ${end}`;
}

/** "6:30 PM" */
export function timeLabel({ startsAt, timeText }) {
  return timeText || new Intl.DateTimeFormat("en-US", { timeZone: ZONE, hour: "numeric", minute: "2-digit" }).format(new Date(startsAt));
}

/** Values for <input type="date"> and <input type="time"> */
export const dateInput = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(d));
export const timeInput = (d) => new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, hour: "2-digit", minute: "2-digit" }).format(new Date(d));

export const fromInputs = (date, time) => new Date(`${date}T${time}:00+01:00`);
export const endOfDay = (date) => new Date(`${date}T23:59:59+01:00`);
