"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Reveal from "../elements/Reveal";
import SectionHead from "../elements/SectionHead";
import { church, sermon } from "@/utils/site";

export default function Watch() {
  const [playing, setPlaying] = useState(false);

  return (
    <section id="watch" className="grain bg-ink py-24 text-paper md:py-36">
      <div className="shell relative z-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <SectionHead
            className="lg:col-span-7"
            index="05"
            label="Watch"
            tone="light"
            title="An extract from the pulpit."
          />
          <Reveal delay={160} className="lg:col-span-4 lg:col-start-9">
            <p className="text-lg leading-relaxed text-paper/70">
              Can&rsquo;t make it in person? Every service is streamed, and past messages live on our channels.
            </p>
            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-peach">
              <Link href={church.watchLive} target="_blank" rel="noopener noreferrer" className="link-rule">
                Facebook Live <span aria-hidden="true">↗</span>
              </Link>
              <Link href={church.social.youtube} target="_blank" rel="noopener noreferrer" className="link-rule">
                YouTube <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </Reveal>
        </div>

        <Reveal delay={120} className="relative mt-14 aspect-video overflow-hidden bg-ink-soft md:mt-20 lg:ml-auto lg:w-10/12">
          {playing ? (
            <video
              src={sermon.video}
              poster={sermon.poster}
              className="h-full w-full bg-black object-contain"
              controls
              autoPlay
              playsInline
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="group absolute inset-0 block w-full text-left"
              aria-label="Play sermon extract"
            >
              <Image src={sermon.poster} alt="" fill sizes="100vw" className="object-cover opacity-80 transition-opacity duration-700 group-hover:opacity-95" />
              <span className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
              <span className="absolute bottom-6 left-6 flex items-center gap-5 md:bottom-10 md:left-10">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-peach text-ink transition-transform duration-500 ease-out-expo group-hover:scale-110 md:h-20 md:w-20">
                  <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6" fill="currentColor" aria-hidden="true">
                    <path d="M7 4.5v15l13-7.5z" />
                  </svg>
                </span>
                <span className="hidden sm:block">
                  <span className="eyebrow block text-paper/60">Sermon extract</span>
                  <span className="mt-1 block font-serif text-xl md:text-2xl">Play the message</span>
                </span>
              </span>
            </button>
          )}
        </Reveal>
      </div>
    </section>
  );
}
