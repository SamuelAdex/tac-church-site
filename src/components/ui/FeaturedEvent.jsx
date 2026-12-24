import Image from "next/image";
import Link from "next/link";
import Reveal, { SplitReveal } from "../elements/Reveal";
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
    <section id="featured" className="bg-paper py-24 md:py-32">
      <div className="shell">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <Reveal>
              <span className="pill border-ink/15 text-ink/70">{past ? "Recently held" : "Coming up"}</span>
            </Reveal>
            <SplitReveal as="h2" delay={80} className="display mt-6 text-display-xl">
              {event.title}
              {event.edition && <span className="accent ml-3 accent-mark">{event.edition}</span>}
            </SplitReveal>
          </div>
          {past && (
            <Reveal delay={160} className="max-w-xs text-stone md:pb-3 md:text-right">
              Our next programme will be announced here.{" "}
              <Link href={church.social.facebook} target="_blank" rel="noopener noreferrer" className="link-rule text-ember">
                Follow on Facebook
              </Link>
            </Reveal>
          )}
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-12">
          <Reveal delay={120} className="lg:col-span-8">
            <div className="relative aspect-[1.97/1] overflow-hidden bg-ink">
              <Image src={event.image} alt={event.imageAlt} fill sizes="(min-width: 1024px) 64vw, 100vw" className="scale-[1.015] object-cover" />
            </div>
          </Reveal>

          <Reveal delay={200} className="flex flex-col lg:col-span-4">
            <p className="text-lg leading-relaxed text-ink/75">{event.summary}</p>
            <dl className="mt-8 border-t border-ink/15">
              {details.map((d) => (
                <div key={d.label} className="grid grid-cols-[5.5rem_1fr] gap-4 border-b border-ink/15 py-4 text-[0.95rem]">
                  <dt className="eyebrow pt-0.5 text-stone">{d.label}</dt>
                  <dd className="font-semibold">{d.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
