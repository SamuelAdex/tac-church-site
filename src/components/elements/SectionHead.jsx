import Reveal, { SplitReveal } from "./Reveal";

/**
 * Pill badge + condensed display heading (+ optional intro).
 * `tone`: "dark" = ink text on light backgrounds, "light" = the reverse.
 * `align`: "left" | "center".
 */
export default function SectionHead({ label, title, intro, tone = "dark", align = "left", size = "lg", className = "" }) {
  const muted = tone === "light" ? "text-paper/65" : "text-stone";
  const pillTone = tone === "light" ? "border-paper/20 text-paper/80" : "border-ink/15 text-ink/70";
  const centered = align === "center";
  const sizes = { xl: "text-display-xl", lg: "text-display-lg", md: "text-display-md" };

  return (
    <div className={`${centered ? "mx-auto text-center" : ""} ${className}`}>
      {label && (
        <Reveal>
          <span className={`pill ${pillTone}`}>{label}</span>
        </Reveal>
      )}
      {title && (
        <SplitReveal
          delay={80}
          className={`display mt-6 ${sizes[size]} text-balance ${centered ? "mx-auto max-w-[16ch]" : "max-w-[15ch]"}`}
        >
          {title}
        </SplitReveal>
      )}
      {intro && (
        <Reveal as="p" delay={160} className={`mt-6 max-w-xl text-lg leading-relaxed text-pretty ${muted} ${centered ? "mx-auto" : ""}`}>
          {intro}
        </Reveal>
      )}
    </div>
  );
}
