"use client";

import { useFormState, useFormStatus } from "react-dom";
import { login } from "@/app/admin/actions";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-lemon mt-8 w-full disabled:opacity-60">
      {pending ? "Signing in…" : "Sign in"}
    </button>
  );
}

export default function LoginForm() {
  const [state, action] = useFormState(login, {});
  return (
    <form action={action} className="mt-10">
      <label className="block">
        <span className="eyebrow text-paper/70">Password</span>
        <input name="password" type="password" required autoComplete="current-password" className="field" aria-describedby="login-error" />
      </label>
      <p id="login-error" role="alert" className="mt-3 min-h-[1.5rem] text-sm text-peach">
        {state?.error}
      </p>
      <Submit />
    </form>
  );
}
