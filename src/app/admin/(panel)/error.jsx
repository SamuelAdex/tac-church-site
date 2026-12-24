"use client";

export default function PanelError({ reset }) {
  return (
    <div className="py-16">
      <h1 className="display text-display-md">We couldn&rsquo;t load this page.</h1>
      <p className="mt-3 text-stone">The database may be unreachable. Your content is safe; try again in a moment.</p>
      <button type="button" onClick={reset} className="btn-ink mt-8">
        Try again
      </button>
    </div>
  );
}
