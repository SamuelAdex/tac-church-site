import "server-only";
import { createHash, createHmac, scryptSync, timingSafeEqual } from "crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import LoginAttempt from "@/models/LoginAttempt.model";
import { connectToDB } from "./database";

/*
 * One admin, one password (ADMIN_PASSWORD). Signing in sets a signed, expiring cookie.
 * The signing key comes from the password, so changing it signs every device out.
 */
const COOKIE = "tac_admin";
const SESSION_S = 7 * 24 * 60 * 60;
const MAX_TRIES = 8;
const WINDOW_MS = 15 * 60 * 1000;
const MIN_LENGTH = 12;

let cached = {};
function signingKey() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < MIN_LENGTH) return null;
  if (cached.password !== password) cached = { password, key: scryptSync(password, "tac-admin-session", 32) };
  return cached.key;
}

const sign = (key, value) => createHmac("sha256", key).update(value).digest("base64url");
const same = (a, b) => {
  const h = (v) => createHash("sha256").update(v).digest();
  return timingSafeEqual(h(a), h(b));
};

export function isAdmin() {
  const key = signingKey();
  const [expires, signature] = (cookies().get(COOKIE)?.value ?? "").split(".");
  if (!key || !expires || !signature) return false;
  return same(signature, sign(key, expires)) && Number(expires) > Date.now();
}

/** For pages: sends visitors who aren't signed in to the sign-in page. */
export function requireAdminPage() {
  if (!isAdmin()) redirect("/admin/login");
}

/** Returns an error message, or null once signed in. */
export async function signIn(password) {
  const key = signingKey();
  if (!key) return `The dashboard isn't set up yet: add an ADMIN_PASSWORD of at least ${MIN_LENGTH} characters.`;

  await connectToDB();
  const ip = headers().get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const now = Date.now();
  // Count the try before checking it, so parallel guesses can't slip past the limit.
  await LoginAttempt.deleteOne({ ip, expiresAt: { $lte: new Date(now) } });
  const record = () =>
    LoginAttempt.findOneAndUpdate({ ip }, { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(now + WINDOW_MS) } }, { upsert: true, new: true });
  const attempt = await record().catch((e) => {
    if (e.code === 11000) return record(); // two first tries at once
    throw e;
  });
  if (attempt.count > MAX_TRIES) return "Too many tries. Please wait 15 minutes and try again.";
  if (!same(password, process.env.ADMIN_PASSWORD)) return "That password isn't right.";

  await LoginAttempt.deleteOne({ ip });
  const expires = String(now + SESSION_S * 1000);
  cookies().set(COOKIE, `${expires}.${sign(key, expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_S,
  });
  return null;
}

export function signOut() {
  cookies().delete(COOKIE);
}
