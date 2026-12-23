"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import Reveal from "../elements/Reveal";
import SectionHead from "../elements/SectionHead";
import { church, trainings } from "@/utils/site";

function Arrow({ dir, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir === "prev" ? "Previous" : "Next"}
      className="grid h-12 w-12 place-items-center rounded-full border border-ink/25 transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-paper"
    >
      <span aria-hidden="true">{dir === "prev" ? "←" : "→"}</span>
    </button>
  );
}

export default function Training() {
  const rail = useRef(null);

  const scrollBy = (dir) => {
    const el = rail.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <section id="school" className="overflow-hidden bg-paper py-24 md:py-32">
      <div className="shell flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <SectionHead
          label="Be equipped"
          size="xl"
          title={
            <>
              Grow in <span className="accent accent-mark">the house.</span>
            </>
          }
          intro="Classes for every stage — from your first steps in faith to serving on the altar, behind the camera or with the choir."
        />
        <div className="flex gap-3">
          <Arrow dir="prev" onClick={() => scrollBy(-1)} />
          <Arrow dir="next" onClick={() => scrollBy(1)} />
        </div>
      </div>

      <ul
        ref={rail}
        className="rail mt-14 flex gap-6 overflow-x-auto pb-2"
        style={{ paddingInline: "var(--rail-pad)", scrollPaddingInline: "var(--rail-pad)" }}
      >
        {trainings.map((t, i) => (
          <Reveal as="li" key={t.title} delay={i * 80} className="w-[80vw] shrink-0 sm:w-[22rem] lg:w-[26rem]">
            <article className="group flex h-full flex-col">
              <div className="relative aspect-[4/5] overflow-hidden bg-ink">
                <Image
                  src={t.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 26rem, 80vw"
                  className="object-cover transition-transform duration-[1.4s] ease-out-expo group-hover:scale-[1.05]"
                />
                <span className="display absolute left-5 top-4 text-2xl text-paper tabular drop-shadow">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="display mt-6 text-[2.2rem] leading-[0.92]">{t.title}</h3>
              <p className="mt-2 leading-relaxed text-stone">{t.text}</p>
              <div className="mt-auto pt-5">
                {t.href ? (
                  <Link href={t.href} className="btn-ink !px-5 !py-3">
                    {t.cta} <span aria-hidden="true">→</span>
                  </Link>
                ) : (
                  <Link href={church.whatsapp} target="_blank" rel="noopener noreferrer" className="link-rule">
                    Ask about the next class <span aria-hidden="true">↗</span>
                  </Link>
                )}
              </div>
            </article>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
