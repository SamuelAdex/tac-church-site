"use client";

import axios from "axios";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import Modal from "../elements/Modal";
import Reveal, { SplitReveal } from "../elements/Reveal";
import { IMAGE_ACCEPT, isCloudinaryUrl, storeImage } from "@/utils/helpers";

const EMPTY_FORM = { by: "", message: "" };

const https = (url) => (url ? url.replace(/^http:\/\//, "https://") : url);

function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function Spinner({ className = "" }) {
  return <span className={`inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} />;
}

export default function Testimonial() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [index, setIndex] = useState(0);
  const [fade, setFade] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [photo, setPhoto] = useState({ url: "", publicId: "" });
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const { data } = await axios.get("/api/testimony");
      if (data.msg === "success") {
        setItems(Array.isArray(data.res) ? data.res : []);
        setIndex(0);
        setStatus("ready");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const go = (dir) => {
    if (items.length < 2) return;
    setFade(true);
    setTimeout(() => {
      setIndex((i) => (i + dir + items.length) % items.length);
      setFade(false);
    }, 250);
  };

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setForm(EMPTY_FORM);
    setPhoto({ url: "", publicId: "" });
  }, []);

  const onPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { url, publicId } = await storeImage(file);
      setPhoto({ url: https(url), publicId });
    } catch {
      toast("We couldn't upload that image. Try a JPG or PNG.");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.by.trim() || !form.message.trim()) {
      toast("Please add your name and your testimony.");
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await axios.post("/api/testimony", {
        by: form.by.trim(),
        message: form.message.trim(),
        file: photo.url,
        publicId: photo.publicId,
      });
      if (data.msg === "success") {
        toast("Thank you — your testimony has been shared.");
        closeModal();
        load();
      } else {
        toast("Something went wrong. Please try again.");
      }
    } catch (err) {
      toast(err?.response?.data?.msg || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const current = items[index];
  const long = current?.message?.length > 320;

  return (
    <section id="testimonies" className="bg-lemon-gradient py-24 text-paper md:py-32">
      <div className="shell">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Reveal>
              <span className="pill border-paper/25 text-paper/90">Testimonies</span>
            </Reveal>
            <SplitReveal as="h2" delay={80} className="display mt-6 text-display-xl">
              What God <span className="accent text-lemon-grad">has done.</span>
            </SplitReveal>
          </div>
          <Reveal delay={160}>
            <button type="button" onClick={() => setModalOpen(true)} className="btn-lemon">
              Share your testimony
            </button>
          </Reveal>
        </div>

        <div className="mt-14 border-t border-paper/20 pt-12 md:mt-20 md:pt-16" aria-live="polite">
          {status === "loading" && (
            <div className="space-y-4" aria-label="Loading testimonies">
              <div className="h-8 w-11/12 animate-pulse bg-paper/10" />
              <div className="h-8 w-10/12 animate-pulse bg-paper/10" />
              <div className="h-8 w-7/12 animate-pulse bg-paper/10" />
            </div>
          )}

          {status === "error" && (
            <div className="max-w-lg">
              <p className="display text-display-sm">We couldn&rsquo;t load testimonies just now.</p>
              <button type="button" onClick={load} className="btn-line-light mt-6">
                Try again
              </button>
            </div>
          )}

          {status === "ready" && items.length === 0 && (
            <div className="max-w-lg">
              <p className="display text-display-sm">No testimonies yet — be the first to share what God has done.</p>
            </div>
          )}

          {status === "ready" && current && (
            <div className="grid gap-12 lg:grid-cols-12">
              <figure
                className={`transition-[opacity,transform] duration-300 lg:col-span-9 ${
                  fade ? "translate-y-2 opacity-0" : "opacity-100"
                }`}
              >
                <span aria-hidden="true" className="accent block text-[7rem] leading-[0.5] text-lemon-grad">
                  &ldquo;
                </span>
                <blockquote
                  className={`mt-4 max-h-[26rem] overflow-y-auto whitespace-pre-line pr-2 font-serif text-pretty ${
                    long ? "text-2xl leading-snug md:text-[2rem]" : "text-3xl leading-[1.15] md:text-[2.75rem]"
                  }`}
                >
                  {current.message}
                </blockquote>
                <figcaption className="mt-10 flex items-center gap-4">
                  {isCloudinaryUrl(current.fileLink) && (
                    <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-paper/10">
                      <Image src={https(current.fileLink)} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                  )}
                  <span>
                    <span className="block font-semibold">{current.by}</span>
                    {current.createdAt && (
                      <span className="block text-sm text-paper/65">Shared {formatDate(current.createdAt)}</span>
                    )}
                  </span>
                </figcaption>
              </figure>

              {items.length > 1 && (
                <div className="flex items-end justify-between gap-6 lg:col-span-3 lg:flex-col lg:items-end">
                  <p className="display tabular text-5xl">
                    {String(index + 1).padStart(2, "0")}
                    <span className="text-paper/40"> / {String(items.length).padStart(2, "0")}</span>
                  </p>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => go(-1)}
                      aria-label="Previous testimony"
                      className="grid h-12 w-12 place-items-center rounded-full border border-paper/30 transition-colors hover:border-lemon hover:bg-lemon-grad hover:text-ink"
                    >
                      <span aria-hidden="true">←</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => go(1)}
                      aria-label="Next testimony"
                      className="grid h-12 w-12 place-items-center rounded-full border border-paper/30 transition-colors hover:border-lemon hover:bg-lemon-grad hover:text-ink"
                    >
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={modalOpen} onCloseModal={closeModal} label="Share your testimony" panelClassName="bg-paper text-ink">
        <form onSubmit={submit} className="p-7 md:p-10">
          <p className="eyebrow text-ember">Testimony</p>
          <h3 className="display mt-3 max-w-[16ch] text-display-sm">Tell us what the Lord has done.</h3>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-stone">
            Your testimony will appear on this page to encourage others.
          </p>

          <div className="mt-8 space-y-7">
            <label className="block">
              <span className="eyebrow text-stone">Full name</span>
              <input
                className="field"
                value={form.by}
                onChange={(e) => setForm({ ...form, by: e.target.value })}
                placeholder="Your name"
                autoComplete="name"
              />
            </label>
            <label className="block">
              <span className="eyebrow text-stone">Your testimony</span>
              <textarea
                className="field min-h-[9rem] resize-y"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Share what God has done for you"
              />
            </label>

            <div className="flex items-center gap-4">
              {photo.url ? (
                <>
                  <span className="relative h-14 w-14 overflow-hidden rounded-full">
                    <Image src={photo.url} alt="Your uploaded photo" fill sizes="56px" className="object-cover" />
                  </span>
                  <button
                    type="button"
                    onClick={() => setPhoto({ url: "", publicId: "" })}
                    className="text-sm text-stone underline underline-offset-4 hover:text-ink"
                  >
                    Remove photo
                  </button>
                </>
              ) : (
                <label className="btn-line-dark cursor-pointer !px-5 !py-2.5 !text-[0.7rem]">
                  {uploading ? (
                    <>
                      <Spinner /> Uploading
                    </>
                  ) : (
                    "Add a photo (optional)"
                  )}
                  <input type="file" accept={IMAGE_ACCEPT} className="sr-only" onChange={onPhoto} disabled={uploading} />
                </label>
              )}
            </div>
          </div>

          <button type="submit" disabled={submitting || uploading} className="btn-ink mt-10 w-full disabled:opacity-60">
            {submitting ? <Spinner /> : "Share testimony"}
          </button>
        </form>
      </Modal>
    </section>
  );
}
