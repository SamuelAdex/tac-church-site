import Image from "next/image";
import Reveal from "../elements/Reveal";
import SectionHead from "../elements/SectionHead";
import { cld, programmeArchive, programmes } from "@/utils/site";

function Ribbon({ items, reverse = false, duration }) {
  // Rendered twice so the -50% translate loops seamlessly.
  const loop = [...items, ...items];
  return (
    <div className="marquee-wrap overflow-hidden">
      <ul className="marquee gap-3 md:gap-4" data-direction={reverse ? "reverse" : undefined} style={{ "--marquee-duration": duration }}>
        {loop.map((item, i) => {
          const copy = i >= items.length;
          return (
            <li key={i} className="group relative w-[17rem] shrink-0 overflow-hidden md:w-[26rem]" aria-hidden={copy ? "true" : undefined}>
              <div className="relative aspect-[5/3] bg-ink-soft">
                <Image
                  src={cld(item.src, { trim: 0.2, w: 900 })}
                  alt={copy ? "" : `${item.label} at The Arena of Champions`}
                  fill
                  sizes="(min-width: 768px) 26rem, 17rem"
                  className="object-cover grayscale-[0.35] transition-[filter,transform] duration-700 group-hover:scale-[1.04] group-hover:grayscale-0"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
                <span className="eyebrow absolute bottom-4 left-4 text-paper/90">{item.label}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function Events() {
  return (
    <section id="events" className="grain overflow-hidden bg-ink-lemon py-24 text-paper md:py-32">
      <div className="shell relative z-10">
        <SectionHead
          tone="light"
          align="center"
          size="xl"
          label="Yearly programmes"
          title={
            <>
              Seasons of <span className="accent text-lemon-grad">His move.</span>
            </>
          }
          intro="Programmes orchestrated to bring God's timely move within the year, as the Lord may direct."
        />

        <ol className="mt-16 grid border-y border-paper/15 sm:grid-cols-2 lg:grid-cols-4">
          {programmes.map((p, i) => (
            <Reveal
              as="li"
              key={p.name}
              delay={i * 80}
              className="group border-b border-paper/15 px-1 py-8 transition-colors duration-300 hover:bg-paper/[0.03] sm:px-6 lg:border-b-0 lg:border-r lg:last:border-r-0"
            >
              <span className="eyebrow tabular text-lemon">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="display mt-4 text-[2.1rem] leading-[0.92] transition-colors duration-300 group-hover:text-lemon">{p.name}</h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-paper/60">{p.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>

      <div className="relative z-10 mt-16 space-y-3 md:mt-20 md:space-y-4">
        <Ribbon items={programmeArchive[0]} duration="85s" />
        <Ribbon items={programmeArchive[1]} duration="100s" reverse />
      </div>
    </section>
  );
}
