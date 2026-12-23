import Image from "next/image";
import Reveal from "../elements/Reveal";
import SectionHead from "../elements/SectionHead";
import { bishop, photos } from "@/utils/site";

export default function Bishop() {
  return (
    <section id="bishop" className="overflow-hidden bg-bone py-24 md:py-36">
      <div className="shell grid gap-16 lg:grid-cols-12 lg:items-end lg:gap-12">
        <Reveal className="relative lg:col-span-5">
          <div className="relative mx-auto max-w-md lg:max-w-none">
            {/* Peach panel sits behind the cut-out portrait; the head breaks out of the top */}
            <div className="absolute inset-x-0 bottom-0 top-[18%] bg-peach" aria-hidden="true" />
            <div className="relative aspect-[373/385]">
              <Image
                src={photos.bishopPortrait}
                alt={`${bishop.name}, ${bishop.role} of The Arena of Champions`}
                fill
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="object-contain object-bottom"
              />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between border-t border-ink/15 pt-4">
            <p className="font-serif text-xl">{bishop.name}</p>
            <p className="eyebrow text-stone">{bishop.role}</p>
          </div>
        </Reveal>

        <div className="lg:col-span-6 lg:col-start-7 lg:pb-14">
          <SectionHead
            index="04"
            label="Our Bishop"
            title={
              <>
                Our father. Our covering. <em className="font-normal text-ember">Our mentor.</em>
              </>
            }
          />
          <div className="mt-10 space-y-6 text-lg leading-relaxed text-ink/80">
            {bishop.bio.map((p, i) => (
              <Reveal
                as="p"
                key={i}
                delay={120 + i * 80}
                className={
                  i === 0
                    ? "first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-[4.2rem] first-letter:font-light first-letter:leading-[0.8] first-letter:text-ember"
                    : ""
                }
              >
                {p}
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
