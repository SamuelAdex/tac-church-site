import Image from "next/image";
import Reveal, { SplitReveal } from "../elements/Reveal";
import { bishop, photos } from "@/utils/site";

export default function Bishop() {
  return (
    <section id="bishop" className="grain relative overflow-hidden bg-ink-lemon py-24 text-paper md:py-32">
      {/* Oversized outline name behind the portrait */}
      <p
        aria-hidden="true"
        className="display text-outline pointer-events-none absolute -left-4 top-10 select-none whitespace-nowrap text-[22vw] leading-none text-paper/[0.07] md:top-6"
      >
        Our Father
      </p>

      <div className="shell relative z-10 grid items-end gap-14 lg:grid-cols-12 lg:gap-12">
        <Reveal className="relative lg:col-span-6">
          <div className="relative mx-auto max-w-lg">
            <div
              className="absolute inset-x-[8%] bottom-0 top-[22%] rounded-t-full bg-[radial-gradient(circle_at_50%_40%,rgba(200,240,49,0.55),rgba(200,240,49,0.08)_60%,transparent_75%)]"
              aria-hidden="true"
            />
            <div className="relative aspect-[373/385]">
              <Image
                src={photos.bishopPortrait}
                alt={`${bishop.name}, ${bishop.role} of The Arena of Champions`}
                fill
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="object-contain object-bottom grayscale-[0.25] contrast-[1.05]"
              />
            </div>
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink to-transparent" aria-hidden="true" />
          </div>
        </Reveal>

        <div className="lg:col-span-6 lg:pb-10">
          <Reveal>
            <span className="pill border-paper/20 text-paper/80">Our lead pastor</span>
          </Reveal>
          <SplitReveal as="h2" delay={80} className="display mt-6 text-display-lg">
            Bishop
            <br />
            Moses Anozie
          </SplitReveal>
          <Reveal as="p" delay={140} className="accent mt-4 text-2xl text-lemon-grad md:text-3xl">
            Our father. Our covering. Our mentor.
          </Reveal>
          <div className="mt-8 space-y-5 leading-relaxed text-paper/70">
            {bishop.bio.map((p, i) => (
              <Reveal as="p" key={i} delay={200 + i * 80}>
                {p}
              </Reveal>
            ))}
          </div>
          <Reveal delay={360} className="mt-8 flex items-center gap-4 border-t border-paper/15 pt-6">
            <span className="eyebrow text-paper/50">{bishop.role}</span>
            <span className="h-px flex-1 bg-paper/15" />
            <span className="eyebrow text-paper/50">The Arena of Champions</span>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
