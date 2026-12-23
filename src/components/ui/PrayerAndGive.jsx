"use client";

import emailjs from "@emailjs/browser";
import { useRef, useState } from "react";
import { toast } from "react-toastify";
import Modal from "../elements/Modal";
import Reveal from "../elements/Reveal";
import SectionHead from "../elements/SectionHead";
import SupportUsButton from "../elements/SupportBtn";

export default function PrayerAndGive() {
  const form = useRef(null);
  const [sending, setSending] = useState(false);
  const [giveOpen, setGiveOpen] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData(form.current);
    if (["name", "phone", "message"].some((k) => !String(data.get(k) || "").trim())) {
      toast("Please fill in your name, phone number and request.");
      return;
    }
    setSending(true);
    try {
      await emailjs.sendForm("service_q99lrp6", "template_zetrjmo", form.current, { publicKey: "PxXnA1_NoXG0BYyKy" });
      toast("Your prayer request has been sent. We are standing with you.");
      form.current?.reset();
    } catch {
      toast("We couldn't send your request. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="bg-paper py-24 md:py-32">
      <div className="shell grid gap-20 lg:grid-cols-12 lg:gap-12">
        <div id="prayer" className="lg:col-span-7">
          <SectionHead
            label="Prayer request"
            title={
              <>
                Let us <span className="accent accent-mark">pray with you.</span>
              </>
            }
            intro="Whatever you are carrying, you don't carry it alone. Send us your request and our prayer team will stand with you."
          />

          <Reveal delay={120} className="mt-12">
            <form ref={form} onSubmit={onSubmit} className="space-y-8">
              <div className="grid gap-8 sm:grid-cols-2">
                <label className="block">
                  <span className="eyebrow text-stone">Name</span>
                  <input name="name" className="field" placeholder="Your name" autoComplete="name" />
                </label>
                <label className="block">
                  <span className="eyebrow text-stone">Phone number</span>
                  <input name="phone" type="tel" className="field" placeholder="+234…" autoComplete="tel" />
                </label>
              </div>
              <label className="block">
                <span className="eyebrow text-stone">Prayer request</span>
                <textarea name="message" className="field min-h-[8rem] resize-y" placeholder="How can we pray for you?" />
              </label>
              <button type="submit" disabled={sending} className="btn-ink disabled:opacity-60">
                {sending ? "Sending…" : "Send prayer request"}
              </button>
            </form>
          </Reveal>
        </div>

        <Reveal id="give" delay={160} className="lg:col-span-4 lg:col-start-9">
          <div className="grain flex h-full flex-col bg-lemon-gradient p-8 text-paper md:p-10">
            <div className="relative z-10 flex h-full flex-col">
              <p className="eyebrow text-lemon">Give</p>
              <h3 className="display mt-5 text-display-md">
                Partner with what God is doing <span className="accent text-lemon-grad">here.</span>
              </h3>
              <p className="mt-5 leading-relaxed text-paper/70">
                Your giving supports the work of the ministry, outreach, and our church building project. Give securely
                online in Naira, or by transfer in dollars, pounds or euros.
              </p>
              <div className="mt-auto pt-10">
                <button type="button" onClick={() => setGiveOpen(true)} className="btn-lemon w-full">
                  Give now
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      <Modal isOpen={giveOpen} onCloseModal={() => setGiveOpen(false)} label="Give" panelClassName="bg-paper text-ink">
        <SupportUsButton setIsPaymentModal={setGiveOpen} />
      </Modal>
    </section>
  );
}
