"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { TbBrandFacebook, TbBrandYoutube } from "react-icons/tb";
import Reveal, { SplitReveal } from "../elements/Reveal";
import { church, sermon } from "@/utils/site";

export default function Watch() {
  const [playing, setPlaying] = useState(false);

  return (
    <section id="watch" className="bg-paper py-24 md:py-32">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Reveal>
              <span className="pill border-ink/15 text-ink/70">Sermons</span>
            </Reveal>
            <SplitReveal as="h2" delay={80} className="display mt-6 text-display-xl">
              Watch. Listen. <span className="accent accent-mark">Grow.</span>
            </SplitReveal>
          </div>
          <Reveal delay={160} className="lg:col-span-4 lg:col-start-9 lg:pb-3">
            <p className="text-lg leading-relaxed text-stone">
              Can&rsquo;t make it in person? Every Sunday is streamed live, and past messages are on our channels.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          <Reveal delay={120} className="relative aspect-video overflow-hidden bg-ink lg:col-span-8">
            {playing ? (
              <video src={sermon.video} poster={sermon.poster} className="h-full w-full object-contain" controls autoPlay playsInline />
            ) : (
              <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 block w-full text-left text-paper" aria-label="Play sermon extract">
                <Image src={sermon.poster} alt="" fill sizes="(min-width: 1024px) 64vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-out-expo group-hover:scale-[1.04]" />
                <span className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
                <span className="absolute inset-0 grid place-items-center">
                  <span className="grid h-20 w-20 place-items-center rounded-full bg-lemon-grad text-ink shadow-[0_0_0_12px_rgba(200,240,49,0.25)] transition-transform duration-500 ease-out-expo group-hover:scale-110 md:h-24 md:w-24">
                    <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor" aria-hidden="true">
                      <path d="M7 4.5v15l13-7.5z" />
                    </svg>
                  </span>
                </span>
                <span className="absolute bottom-6 left-6 md:bottom-8 md:left-8">
                  <span className="eyebrow block text-lemon">Sermon extract</span>
                  <span className="display mt-1 block text-2xl md:text-4xl">From the pulpit</span>
                </span>
              </button>
            )}
          </Reveal>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
            {[
              { href: church.watchLive, Icon: TbBrandFacebook, kicker: "Every Sunday · 7:00 AM", title: "Watch live on Facebook" },
              { href: church.social.youtube, Icon: TbBrandYoutube, kicker: "Messages on demand", title: "Sermons on YouTube" },
            ].map(({ href, Icon, kicker, title }, i) => (
              <Reveal key={title} delay={200 + i * 80}>
                <Link
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full flex-col justify-between bg-ink p-7 text-paper transition-colors duration-300 hover:bg-lemon-grad hover:text-ink"
                >
                  <span className="flex items-center justify-between">
                    <Icon className="text-3xl" aria-hidden="true" />
                    <span className="text-xl transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true">
                      ↗
                    </span>
                  </span>
                  <span className="mt-10 block">
                    <span className="eyebrow block opacity-60">{kicker}</span>
                    <span className="display mt-2 block text-[2rem] leading-[0.95]">{title}</span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
