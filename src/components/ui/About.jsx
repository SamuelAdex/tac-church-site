import Image from "next/image";
import Link from "next/link";
import Reveal, { SplitReveal } from "../elements/Reveal";
import { mission, photos, vision } from "@/utils/site";

export default function About() {
  return (
    <section id="about" className="grain relative flex min-h-[100svh] flex-col overflow-hidden bg-ink text-paper">
      <div className="absolute inset-0" aria-hidden="true">
        <Image src={photos.worshipWide} alt="" fill sizes="100vw" className="object-cover object-[50%_40%]" />
        <div className="absolute inset-0 bg-ink/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-transparent to-transparent" />
      </div>

      <div className="shell relative z-10 mt-auto pb-16 pt-40 md:pb-24">
        <Reveal>
          <span className="pill border-paper/20 text-paper/85">Who we are</span>
        </Reveal>
        <SplitReveal as="h2" delay={80} className="display mt-6 max-w-[12ch] text-display-xl">
          The church with a <span className="accent text-lemon-grad">difference.</span>
        </SplitReveal>

        <div className="mt-14 grid gap-10 border-t border-paper/15 pt-10 lg:grid-cols-12">
          <Reveal delay={140} className="lg:col-span-6">
            <p className="eyebrow text-lemon">Our vision</p>
            <p className="mt-4 text-2xl leading-snug text-paper/90 md:text-[1.75rem]">
              {vision.before} <span className="accent text-lemon-grad">{vision.emphasis}</span> {vision.after}
            </p>
          </Reveal>
          <Reveal delay={220} className="lg:col-span-5 lg:col-start-8">
            <p className="eyebrow text-lemon">Our mission</p>
            <p className="mt-4 leading-relaxed text-paper/70">{mission}</p>
            <Link href="#bishop" className="btn-lemon mt-8">
              Meet our Bishop <span aria-hidden="true">→</span>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
