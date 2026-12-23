import Image from "next/image";
import Link from "next/link";
import Reveal from "../elements/Reveal";
import SectionHead from "../elements/SectionHead";
import { church, photos, sundayServices, unifiedServices } from "@/utils/site";

export default function Visit() {
  return (
    <section id="visit" className="bg-bone py-24 md:py-36">
      <div className="shell grid gap-16 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <SectionHead
            index="01"
            label="This Sunday"
            title="Five services. One family."
            intro="We run five impartation services every Sunday so church fits your morning, not the other way round. Each one is about an hour and ten minutes."
          />

          <Reveal delay={200} className="mt-12 grid grid-cols-2 gap-6 border-t border-ink/15 pt-6 text-[0.95rem]">
            <div>
              <p className="eyebrow text-stone">Where</p>
              <address className="mt-2 not-italic leading-relaxed">
                {church.address.line1}
                <br />
                {church.address.line2}
              </address>
            </div>
            <div>
              <p className="eyebrow text-stone">Questions</p>
              <p className="mt-2 leading-relaxed">
                <Link href={church.whatsapp} target="_blank" rel="noopener noreferrer" className="hover:text-ember">
                  WhatsApp {church.phone}
                </Link>
              </p>
            </div>
            <Link
              href={church.address.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-rule col-span-2 w-fit text-ember"
            >
              Get directions <span aria-hidden="true">↗</span>
            </Link>
          </Reveal>

          <Reveal delay={120} className="relative mt-14 hidden aspect-[4/3] overflow-hidden lg:block">
            <Image
              src={photos.worshipHall}
              alt="A full worship hall during a Sunday service"
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="photo-grade object-cover"
            />
          </Reveal>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <ol className="border-t border-ink">
            {sundayServices.map((s, i) => (
              <Reveal
                as="li"
                key={s.name}
                delay={i * 70}
                className="group grid grid-cols-[auto_1fr] items-baseline gap-x-6 border-b border-ink/15 py-6 md:grid-cols-[11rem_1fr] md:py-8"
              >
                <p className="font-serif text-[2.75rem] font-light leading-none tabular md:text-[3.75rem]">
                  {s.time}
                  <span className="ml-1.5 align-top font-sans text-xs font-semibold tracking-[0.18em] text-stone">{s.period}</span>
                </p>
                <div>
                  <p className="flex items-center gap-3 font-semibold">
                    <span className="eyebrow tabular text-ember">{String(i + 1).padStart(2, "0")}</span>
                    {s.name}
                  </p>
                  {s.note && <p className="mt-1.5 max-w-sm text-[0.95rem] leading-relaxed text-stone">{s.note}</p>}
                </div>
              </Reveal>
            ))}
          </ol>

          <Reveal className="mt-10 bg-bone-deep p-7 md:p-9">
            <p className="eyebrow text-stone">Unified services</p>
            <p className="mt-3 font-serif text-display-sm font-light">
              {unifiedServices.times.join(" & ")}
            </p>
            <p className="mt-3 max-w-lg text-[0.95rem] leading-relaxed text-stone">{unifiedServices.note}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
