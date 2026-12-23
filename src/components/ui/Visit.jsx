import Link from "next/link";
import Reveal from "../elements/Reveal";
import SectionHead from "../elements/SectionHead";
import { church, sundayServices, unifiedServices } from "@/utils/site";

export default function Visit() {
  return (
    <section id="visit" className="grain bg-ink-lemon py-24 text-paper md:py-36">
      <div className="shell relative z-10 grid gap-16 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <SectionHead
              tone="light"
              label="This Sunday"
              title={
                <>
                  Five services. <span className="accent text-lemon-grad">One family.</span>
                </>
              }
              intro="Five impartation services every Sunday, so church fits your morning — not the other way round. Each one is about an hour and ten minutes."
            />

            <Reveal delay={200} className="mt-12 grid grid-cols-2 gap-6 border-t border-paper/15 pt-6 text-[0.95rem]">
              <div>
                <p className="eyebrow text-paper/45">Where</p>
                <address className="mt-2 not-italic leading-relaxed text-paper/85">
                  {church.address.line1}
                  <br />
                  {church.address.line2}
                </address>
              </div>
              <div>
                <p className="eyebrow text-paper/45">Questions</p>
                <Link href={church.whatsapp} target="_blank" rel="noopener noreferrer" className="mt-2 block leading-relaxed text-paper/85 hover:text-lemon">
                  WhatsApp
                  <br />
                  {church.phone}
                </Link>
              </div>
            </Reveal>
            <Reveal delay={260} className="mt-8">
              <Link href={church.address.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-lemon">
                Get directions <span aria-hidden="true">↗</span>
              </Link>
            </Reveal>
          </div>
        </div>

        <div className="lg:col-span-7 lg:col-start-6 xl:col-span-6 xl:col-start-7">
          <ol className="border-t border-paper/15">
            {sundayServices.map((s, i) => (
              <Reveal
                as="li"
                key={s.name}
                delay={i * 70}
                className="group grid grid-cols-[auto_1fr] items-center gap-x-6 border-b border-paper/15 py-5 transition-colors duration-300 hover:bg-paper/[0.03] md:grid-cols-[13rem_1fr] md:py-7"
              >
                <p className="display text-[3.4rem] leading-none tabular transition-colors duration-300 group-hover:text-lemon md:text-[5rem]">
                  {s.time}
                  <span className="ml-2 align-top font-sans text-xs font-semibold tracking-[0.18em] text-paper/50">{s.period}</span>
                </p>
                <div>
                  <p className="flex items-center gap-3 font-semibold">
                    <span className="eyebrow tabular text-lemon">{String(i + 1).padStart(2, "0")}</span>
                    {s.name}
                  </p>
                  {s.note && <p className="mt-1.5 max-w-xs text-[0.92rem] leading-relaxed text-paper/60">{s.note}</p>}
                </div>
              </Reveal>
            ))}
          </ol>

          <Reveal className="mt-10 flex flex-col gap-4 border border-paper/15 p-7 md:flex-row md:items-center md:gap-10 md:p-9">
            <div className="shrink-0">
              <p className="eyebrow text-lemon">Unified services</p>
              <p className="display mt-2 text-[2.4rem] leading-none tabular">{unifiedServices.times.join(" & ")}</p>
            </div>
            <p className="text-[0.95rem] leading-relaxed text-paper/65">{unifiedServices.note}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
