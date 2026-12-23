import Reveal from "./Reveal";

/**
 * Numbered section marker + serif heading, used to open every homepage section.
 * `tone` is "dark" for ink text on light backgrounds, "light" for the reverse.
 */
export default function SectionHead({ index, label, title, intro, tone = "dark", className = "" }) {
  const muted = tone === "light" ? "text-paper/60" : "text-stone";
  const rule = tone === "light" ? "bg-paper/25" : "bg-ink/15";

  return (
    <div className={className}>
      <Reveal className={`flex items-center gap-4 ${muted}`}>
        <span className="eyebrow tabular">{index}</span>
        <span className={`h-px w-10 ${rule}`} aria-hidden="true" />
        <span className="eyebrow">{label}</span>
      </Reveal>
      {title && (
        <Reveal as="h2" delay={80} className="mt-6 max-w-[18ch] font-serif text-display-lg font-light text-balance">
          {title}
        </Reveal>
      )}
      {intro && (
        <Reveal as="p" delay={160} className={`mt-6 max-w-xl text-lg leading-relaxed text-pretty ${muted}`}>
          {intro}
        </Reveal>
      )}
    </div>
  );
}
