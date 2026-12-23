import Image from "next/image";
import Reveal from "../elements/Reveal";
import SectionHead from "../elements/SectionHead";
import { mission, photos, vision } from "@/utils/site";

export default function About() {
  return (
    <section id="about" className="bg-paper py-24 md:py-36">
      <div className="shell">
        <SectionHead index="03" label="Who we are" />

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <Reveal as="p" className="eyebrow pt-4 text-ember lg:col-span-2">
            Our vision
          </Reveal>
          <Reveal
            as="p"
            delay={80}
            className="font-serif text-display-md font-light text-balance lg:col-span-10"
          >
            {vision.before} <em className="font-normal text-ember">{vision.emphasis}</em> {vision.after}
          </Reveal>
        </div>

        <div className="mt-20 grid gap-8 md:mt-28 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-7">
            <figure>
              <div className="relative aspect-[5/3] overflow-hidden">
                <Image
                  src={photos.congregation}
                  alt="The congregation in worship during His Glory Conference"
                  fill
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="photo-grade object-cover transition-transform duration-[1.6s] ease-out-expo hover:scale-[1.03]"
                />
              </div>
              <figcaption className="mt-3 text-xs text-stone">His Glory Conference, 2024</figcaption>
            </figure>
            <div className="mt-14 grid gap-4 md:grid-cols-7">
              <p className="eyebrow pt-1.5 text-ember md:col-span-2">Our mission</p>
              <p className="text-lg leading-relaxed text-ink/80 md:col-span-5">{mission}</p>
            </div>
          </Reveal>

          <div className="lg:col-span-4 lg:col-start-9 lg:pt-40">
            <Reveal delay={120}>
              <figure>
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image
                    src={photos.choir}
                    alt="The choir ministering in matching shirts"
                    fill
                    sizes="(min-width: 1024px) 30vw, 100vw"
                    className="photo-grade object-cover transition-transform duration-[1.6s] ease-out-expo hover:scale-[1.03]"
                  />
                </div>
                <figcaption className="mt-3 text-xs text-stone">The choir</figcaption>
              </figure>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
