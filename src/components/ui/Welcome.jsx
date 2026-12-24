import Image from "next/image";
import Link from "next/link";
import Reveal, { SplitReveal } from "../elements/Reveal";
import Tilt from "../elements/Tilt";
import { welcomeCards } from "@/utils/site";

export default function Welcome() {
  return (
    <section className="bg-paper py-24 md:py-32">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Reveal>
              <span className="pill border-ink/15 text-ink/70">Welcome to TAC</span>
            </Reveal>
            <SplitReveal as="h2" delay={80} className="display mt-6 text-display-xl">
              Welcome <span className="accent accent-mark">home.</span>
            </SplitReveal>
          </div>
          <Reveal as="p" delay={160} className="max-w-md text-lg leading-relaxed text-stone lg:col-span-4 lg:col-start-9 lg:pb-3">
            Whether it&rsquo;s your first Sunday or your fiftieth, you belong here. Find your way in — learn who we are,
            plan your visit, or grow in the School of Ministry.
          </Reveal>
        </div>

        <ul className="mt-14 grid gap-4 md:grid-cols-3 md:gap-5">
          {welcomeCards.map((c, i) => (
            <Reveal as="li" key={c.title} delay={i * 100}>
              <Tilt>
              <Link href={c.href} className="group relative block aspect-[4/5] overflow-hidden bg-ink text-paper md:aspect-[3/4]">
                <Image
                  src={c.image}
                  alt={c.alt}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition-transform duration-[1.4s] ease-out-expo group-hover:scale-[1.06]"
                />
                <span className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/0 to-ink/85" />
                <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-lemon-grad transition-transform duration-500 ease-out-expo group-hover:scale-x-100" />

                <span className="absolute left-6 right-6 top-6 flex items-start justify-between">
                  <span>
                    <span className="eyebrow block text-paper/70">{c.kicker}</span>
                    <span className="display mt-2 block text-[2.4rem] leading-[0.9]">{c.title}</span>
                  </span>
                  <span className="display text-xl text-paper/50 tabular">{String(i + 1).padStart(2, "0")}</span>
                </span>
                <span className="absolute bottom-6 left-6 flex items-center gap-3 text-[0.72rem] font-semibold uppercase tracking-[0.16em]">
                  <span className="grid h-10 w-10 place-items-center rounded-full border border-paper/40 transition-colors duration-300 group-hover:border-lemon group-hover:bg-lemon-grad group-hover:text-ink">
                    →
                  </span>
                  Learn more
                </span>
              </Link>
              </Tilt>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
