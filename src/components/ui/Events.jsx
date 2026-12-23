import Image from "next/image";
import Reveal from "../elements/Reveal";
import SectionHead from "../elements/SectionHead";
import { cld, programmeArchive, programmes } from "@/utils/site";

function Ribbon({ items, reverse = false, duration }) {
  // Items are rendered twice so the -50% translate loops seamlessly.
  const loop = [...items, ...items];
  return (
    <div className="marquee-wrap overflow-hidden">
      <ul
        className="marquee gap-3 md:gap-4"
        data-direction={reverse ? "reverse" : undefined}
        style={{ "--marquee-duration": duration }}
      >
        {loop.map((item, i) => (
          <li key={i} className="w-[17rem] shrink-0 md:w-[24rem]" aria-hidden={i >= items.length ? "true" : undefined}>
            <div className="relative aspect-[5/3] overflow-hidden bg-bone-deep">
              <Image
                src={cld(item.src, { trim: 0.2, w: 900 })}
                alt={i >= items.length ? "" : `${item.label} at The Arena of Champions`}
                fill
                sizes="(min-width: 768px) 24rem, 17rem"
                className="photo-grade object-cover"
              />
            </div>
            <p className="eyebrow mt-3 text-stone">{item.label}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Events() {
  return (
    <section id="events" className="overflow-hidden bg-paper py-24 md:py-36">
      <div className="shell grid gap-10 lg:grid-cols-12 lg:items-end">
        <SectionHead className="lg:col-span-7" index="06" label="Programmes" title="Our yearly programmes." />
        <Reveal as="p" delay={160} className="text-lg leading-relaxed text-stone lg:col-span-4 lg:col-start-9">
          Programmes orchestrated to bring God&rsquo;s timely move within the year, as the Lord may direct.
        </Reveal>
      </div>

      <ol className="shell mt-14 grid border-t border-ink/15 sm:grid-cols-2 lg:grid-cols-4">
        {programmes.map((p, i) => (
          <Reveal
            as="li"
            key={p.name}
            delay={i * 80}
            className="border-b border-ink/15 py-7 sm:pr-8 lg:border-b-0 lg:border-r lg:px-6 lg:first:pl-0 lg:last:border-r-0"
          >
            <span className="eyebrow tabular text-ember">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="mt-3 font-serif text-2xl">{p.name}</h3>
            <p className="mt-2 text-[0.95rem] leading-relaxed text-stone">{p.text}</p>
          </Reveal>
        ))}
      </ol>

      <div className="mt-16 space-y-6 md:mt-24 md:space-y-8">
        <Ribbon items={programmeArchive[0]} duration="80s" />
        <Ribbon items={programmeArchive[1]} duration="95s" reverse />
      </div>
    </section>
  );
}
