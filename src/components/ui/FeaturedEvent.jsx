import Image from "next/image";
import Link from "next/link";
import Reveal, { SplitReveal } from "../elements/Reveal";
import { homepageEvents } from "@/utils/content";
import { church } from "@/utils/site";

/** Wide flyers fill the frame. Square and tall ones are shown whole, over a blurred copy of themselves. */
function Flyer({ event }) {
  const wide = !event.imageWidth || !event.imageHeight || event.imageWidth / event.imageHeight >= 1.6;
  const sizes = "(min-width: 1024px) 64vw, 100vw";
  if (wide) {
    return (
      <div className="relative aspect-[1.97/1] overflow-hidden bg-ink">
        <Image src={event.image} alt={event.imageAlt} fill sizes={sizes} className="scale-[1.015] object-cover" />
      </div>
    );
  }
  return (
    <div className="relative aspect-square overflow-hidden bg-ink md:aspect-[4/3]">
      <Image src={event.image} alt="" fill sizes="20vw" className="scale-125 object-cover opacity-50 blur-2xl" />
      <Image src={event.image} alt={event.imageAlt} fill sizes={sizes} className="object-contain" />
    </div>
  );
}

function MoreEvents({ events }) {
  return (
    <div className="mt-20">
      <h3 className="display text-display-sm">Also coming up</h3>
      <ul className="mt-6 border-t border-ink/15">
        {events.map((e) => (
          <li key={e.id} className="grid gap-x-10 gap-y-3 border-b border-ink/15 py-7 md:grid-cols-[1fr_1.4fr]">
            <div>
              <p className="display text-3xl">
                {e.title} {e.edition && <span className="accent">{e.edition}</span>}
              </p>
              <p className="mt-2 font-semibold">
                {e.dateLabel}, {e.timeLabel}
              </p>
              {e.venue && <p className="mt-1 text-[0.95rem] text-stone">{e.venue}</p>}
            </div>
            <div className="flex items-start justify-between gap-6">
              <p className="leading-relaxed text-ink/75">{e.summary}</p>
              {e.image && (
                <a href={e.image} target="_blank" rel="noopener noreferrer" className="relative h-24 w-24 shrink-0 overflow-hidden bg-ink">
                  <Image src={e.image} alt={`Open the ${e.title} flyer`} fill sizes="96px" className="object-cover" />
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function FeaturedEvent() {
  const { event, more, past } = await homepageEvents();
  if (!event) return null;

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
          {event.image && (
            <Reveal delay={120} className="lg:col-span-8">
              <Flyer event={event} />
            </Reveal>
          )}

          <Reveal delay={200} className={`flex flex-col ${event.image ? "lg:col-span-4" : "lg:col-span-8"}`}>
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

        {more.length > 0 && <MoreEvents events={more} />}
      </div>
    </section>
  );
}
