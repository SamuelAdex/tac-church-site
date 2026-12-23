import Image from "next/image";
import Link from "next/link";
import Reveal from "../elements/Reveal";
import SectionHead from "../elements/SectionHead";
import { church, featuredEvents } from "@/utils/site";

function pickEvent(now = Date.now()) {
  const sorted = [...featuredEvents].sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
  const upcoming = sorted.find((e) => new Date(e.startsAt).getTime() > now);
  if (upcoming) return { event: upcoming, past: false };
  return { event: sorted[sorted.length - 1], past: true };
}

export default function FeaturedEvent() {
  if (!featuredEvents.length) return null;
  const { event, past } = pickEvent();

  const details = [
    { label: "Date", value: event.dateLabel },
    { label: "Time", value: event.timeLabel },
    event.venue && { label: "Venue", value: event.venue },
  ].filter(Boolean);

  return (
    <section className="grain overflow-hidden bg-ink py-24 text-paper md:py-36">
      <div className="shell relative z-10 grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-12">
        <div className="lg:col-span-5">
          <SectionHead index="02" label={past ? "Recently held" : "Coming up"} tone="light" />

          <Reveal as="h2" delay={80} className="mt-6 font-serif text-display-lg font-light">
            {event.title}
            {event.edition && <em className="block font-normal text-peach">{event.edition}</em>}
          </Reveal>

          <Reveal as="p" delay={160} className="mt-6 max-w-md text-lg leading-relaxed text-paper/70">
            {event.summary}
          </Reveal>

          <Reveal as="dl" delay={220} className="mt-10 border-t border-paper/15">
            {details.map((d) => (
              <div key={d.label} className="grid grid-cols-[6rem_1fr] gap-4 border-b border-paper/15 py-4 text-[0.95rem]">
                <dt className="eyebrow pt-0.5 text-paper/50">{d.label}</dt>
                <dd>{d.value}</dd>
              </div>
            ))}
          </Reveal>

          {past && (
            <Reveal as="p" delay={260} className="mt-8 max-w-md text-[0.95rem] leading-relaxed text-paper/60">
              Our next programme will be announced here.{" "}
              <Link href={church.social.facebook} target="_blank" rel="noopener noreferrer" className="link-rule text-peach">
                Follow us on Facebook
              </Link>{" "}
              for updates.
            </Reveal>
          )}
        </div>

        <Reveal delay={120} className="lg:col-span-7">
          <figure>
            <div className="relative aspect-[1.97/1] overflow-hidden bg-ink-soft shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]">
              <Image src={event.image} alt={event.imageAlt} fill sizes="(min-width: 1024px) 55vw, 100vw" className="scale-[1.015] object-cover" />
            </div>
            <figcaption className="mt-4 flex justify-between text-xs text-paper/50">
              <span className="eyebrow">Official flyer</span>
              <span className="tabular">{event.dateLabel}</span>
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
