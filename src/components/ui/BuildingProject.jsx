"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useState } from "react";
import cathedral from "@/public/assets/img/cathedral.jpg";
import Modal from "@/components/elements/Modal";
import Reveal, { SplitReveal } from "@/components/elements/Reveal";
import SupportUsButton from "@/components/elements/SupportBtn";

/** The call to support the cathedral. The picture is a still from the 3D model it leads to. */
export default function BuildingProject() {
  const [giveOpen, setGiveOpen] = useState(false);
  const close = useCallback(() => setGiveOpen(false), []);

  return (
    <section id="building" className="relative isolate overflow-hidden bg-ink text-paper">
      <Image src={cathedral} alt="The planned cathedral: a round blue-glass tower with a wide circular roof, seen from the air at sunset" placeholder="blur" fill sizes="100vw" className="-z-10 object-cover object-[62%_50%]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/45 to-ink/20 lg:bg-gradient-to-r lg:from-ink/95 lg:via-ink/40 lg:to-transparent" />
      <div className="shell flex min-h-[92svh] flex-col justify-end py-16 lg:justify-center lg:py-28">
        <div className="max-w-2xl">
          <SplitReveal className="display text-display-lg text-balance">
            Be Part of this Building <span className="accent text-lemon-grad">Legacy.</span>
          </SplitReveal>
          <Reveal as="p" delay={160} className="mt-6 max-w-lg text-lg leading-relaxed text-paper/80 text-pretty">
            A home for worship, children, teens and the whole community. Walk around it, step inside every floor, and
            be part of raising it.
          </Reveal>
          <Reveal delay={240} className="mt-9 flex flex-wrap gap-3">
            <Link href="/cathedral" className="btn-lemon">
              See it in 3D and give
            </Link>
            <button type="button" onClick={() => setGiveOpen(true)} className="btn-line-light">
              Give now
            </button>
          </Reveal>
        </div>
      </div>

      <Modal isOpen={giveOpen} onCloseModal={close} label="Give to the church building project" panelClassName="bg-paper text-ink">
        <SupportUsButton setIsPaymentModal={setGiveOpen} building />
      </Modal>
    </section>
  );
}
