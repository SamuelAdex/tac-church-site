"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Header from "@/components/ui/Header";
import Footer from "@/components/ui/Footer";
import { photos } from "@/utils/site";

// The form uses Paystack and other browser-only APIs, so it renders on the client only.
const ApplicationForm = dynamic(() => import("./ApplicationForm"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center p-20">
      <span className="h-10 w-10 animate-spin rounded-full border-2 border-ember border-t-transparent" />
    </div>
  ),
});

export default function SchoolOfMinistry() {
  return (
    <div className="flex min-h-screen flex-col bg-bone">
      <Header />

      <section className="grain relative overflow-hidden bg-ink text-paper">
        <div className="absolute inset-0">
          <Image
            src={photos.graduation}
            alt="Graduates of the School of Ministry receiving their certificates"
            fill
            priority
            sizes="100vw"
            className="kenburns object-cover object-[50%_30%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/40" />
        </div>
        <div className="shell relative z-10 pb-16 pt-40 md:pb-24 md:pt-52">
          <p className="fade-up"><span className="pill border-paper/20 text-paper/85">The Arena of Champions</span></p>
          <h1 className="display fade-up mt-6 max-w-[14ch] text-mega" style={{ "--delay": "120ms" }}>
            School of <span className="accent block text-[0.5em] text-lemon-grad">Ministry.</span>
          </h1>
          <p className="fade-up mt-6 max-w-md text-lg leading-relaxed text-paper/75" style={{ "--delay": "240ms" }}>
            Equipping champions for global impact — grounding in the Word, ministry and leadership for those called to
            serve.
          </p>
        </div>
      </section>

      <main className="flex-grow">
        <ApplicationForm />
      </main>

      <Footer />
    </div>
  );
}
