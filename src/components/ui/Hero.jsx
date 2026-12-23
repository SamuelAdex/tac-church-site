import Image from "next/image";
import Link from "next/link";
import { church, photos } from "@/utils/site";

const FACTS = [
  { label: "Sundays", value: "Five services from 7:00 AM", href: "#visit" },
  { label: "Online", value: "Watch live on Facebook", href: church.watchLive, external: true },
  { label: "Find us", value: "Nekede, Owerri", href: church.address.mapsUrl, external: true },
];

export default function Hero() {
  return (
    <section className="grain relative flex min-h-[100svh] flex-col overflow-hidden bg-ink text-paper">
      <div className="absolute inset-0">
        <Image
          src={photos.hero}
          alt="The congregation worshipping with hands raised at The Arena of Champions"
          fill
          priority
          sizes="100vw"
          className="hero-media photo-grade object-cover object-[50%_35%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/60 via-transparent to-transparent" />
      </div>

      <div className="shell relative z-10 mt-auto pb-10 pt-36 md:pb-14">
        <p className="fade-up eyebrow text-peach">Welcome to The Arena of Champions</p>

        <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:items-end">
          <h1
            className="fade-up font-serif text-display-xl font-light lg:col-span-8"
            style={{ "--delay": "120ms" }}
          >
            The church with a difference, raising champions <em className="font-normal text-peach">for global impact.</em>
          </h1>

          <div className="fade-up lg:col-span-4 lg:pb-3" style={{ "--delay": "260ms" }}>
            <p className="max-w-sm text-lg leading-relaxed text-paper/75">
              {church.motto}. Come as you are — there is a seat for you this Sunday.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#visit" className="btn-peach">
                Plan your visit
              </Link>
              <Link href={church.watchLive} target="_blank" rel="noopener noreferrer" className="btn-line-light">
                Watch online
              </Link>
            </div>
          </div>
        </div>

        <dl className="fade-up mt-16 grid border-t border-paper/15 sm:grid-cols-3" style={{ "--delay": "400ms" }}>
          {FACTS.map((f) => (
            <div key={f.label} className="border-b border-paper/15 py-5 sm:border-b-0 sm:pr-6">
              <dt className="eyebrow text-paper/50">{f.label}</dt>
              <dd className="mt-2">
                <Link
                  href={f.href}
                  {...(f.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group inline-flex items-center gap-2 text-[0.95rem]"
                >
                  {f.value}
                  <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
