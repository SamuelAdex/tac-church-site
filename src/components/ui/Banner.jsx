import { bannerPhrases } from "@/utils/site";

function Star() {
  return (
    <svg viewBox="0 0 24 24" className="mx-8 h-6 w-6 shrink-0 md:mx-12 md:h-8 md:w-8" fill="currentColor" aria-hidden="true">
      <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" />
    </svg>
  );
}

export default function Banner() {
  const items = [...bannerPhrases, ...bannerPhrases];
  return (
    <div className="overflow-hidden bg-lemon py-5 text-ink md:py-7" role="presentation">
      <ul className="marquee items-center" style={{ "--marquee-duration": "55s" }} aria-hidden="true">
        {items.map((p, i) => (
          <li key={i} className="flex items-center">
            <span className="display whitespace-nowrap text-[2.2rem] leading-none md:text-[3.6rem]">{p}</span>
            <Star />
          </li>
        ))}
      </ul>
    </div>
  );
}
