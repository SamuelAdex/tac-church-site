import Image from "next/image";
import Link from "next/link";
import { IoLogoApple, IoLogoGooglePlaystore } from "react-icons/io5";
import { TbBrandFacebook, TbBrandInstagram, TbBrandTiktok, TbBrandYoutube } from "react-icons/tb";
import { church } from "@/utils/site";
import logoHorizontal from "@/public/assets/logo/horizontal-white.png";

const COLUMNS = [
  {
    title: "Visit",
    links: [
      { href: "/#visit", label: "Service times" },
      { href: church.address.mapsUrl, label: "Directions", external: true },
      { href: "/#events", label: "Programmes" },
      { href: "/#about", label: "About us" },
    ],
  },
  {
    title: "Connect",
    links: [
      { href: "/#prayer", label: "Prayer request" },
      { href: "/#testimonies", label: "Share a testimony" },
      { href: "/#give", label: "Give" },
      { href: "/cathedral", label: "Cathedral project" },
      { href: "/school-of-ministry", label: "School of Ministry" },
    ],
  },
];

const SOCIAL = [
  { href: church.social.facebook, label: "Facebook", Icon: TbBrandFacebook },
  { href: church.social.youtube, label: "YouTube", Icon: TbBrandYoutube },
  { href: church.social.instagram, label: "Instagram", Icon: TbBrandInstagram },
  { href: church.social.tiktok, label: "TikTok", Icon: TbBrandTiktok },
];

export default function Footer() {
  return (
    <footer className="grain overflow-hidden bg-lemon-gradient text-paper">
      <div className="shell relative z-10 pt-20 md:pt-28">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Image src={logoHorizontal} alt="The Arena of Champions" className="h-12 w-auto md:h-14" sizes="240px" />
            <p className="display mt-8 max-w-sm text-display-md">
              Pointing people to the life of a <span className="accent text-lemon-grad">champion.</span>
            </p>
            <address className="mt-8 not-italic leading-relaxed text-paper/60">
              {church.address.line1}
              <br />
              {church.address.line2}
              <br />
              <Link href={church.whatsapp} target="_blank" rel="noopener noreferrer" className="hover:text-lemon">
                {church.phone}
              </Link>
              <br />
              <Link href={`mailto:${church.email}`} className="hover:text-lemon">
                {church.email}
              </Link>
            </address>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} className="lg:col-span-2" aria-label={col.title}>
              <p className="eyebrow text-paper/60">{col.title}</p>
              <ul className="mt-5 space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="text-paper/80 transition-colors hover:text-lemon"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="lg:col-span-3">
            <p className="eyebrow text-paper/60">The Champs Digital Library</p>
            <p className="mt-5 leading-relaxed text-paper/70">Sermons, books and audio from the house — in your pocket.</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <Link
                href={church.app.playStore}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-xl border border-paper/20 px-4 py-3 transition-colors hover:border-lemon hover:text-lemon"
              >
                <IoLogoGooglePlaystore className="text-2xl" aria-hidden="true" />
                <span className="leading-tight">
                  <span className="block whitespace-nowrap text-[0.65rem] uppercase tracking-wider opacity-60">Get it on</span>
                  <span className="block whitespace-nowrap text-sm font-semibold">Google Play</span>
                </span>
              </Link>
              <div className="flex items-center gap-3 rounded-xl border border-paper/10 px-4 py-3 text-paper/60" aria-label="App Store version coming soon">
                <IoLogoApple className="text-2xl" aria-hidden="true" />
                <span className="leading-tight">
                  <span className="block whitespace-nowrap text-[0.65rem] uppercase tracking-wider">Coming soon</span>
                  <span className="block whitespace-nowrap text-sm font-semibold">App Store</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Oversized wordmark, stretched to the exact width of the grid */}
        <svg viewBox="0 0 1000 118" className="mt-20 block w-full select-none md:mt-28" aria-hidden="true">
          <text
            x="0"
            y="96"
            textLength="1000"
            lengthAdjust="spacingAndGlyphs"
            className="display fill-paper/[0.1]"
            style={{ fontSize: "130px" }}
          >
            The Arena of Champions
          </text>
        </svg>

        <div className="flex flex-col gap-6 border-t border-paper/20 py-8 text-sm text-paper/70 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} The Arena of Champions. Home of Champions.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/privacy" className="hover:text-paper">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-paper">
              Terms
            </Link>
            <span className="flex gap-4">
              {SOCIAL.map(({ href, label, Icon }) => (
                <Link key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="text-lg text-paper/70 hover:text-lemon">
                  <Icon aria-hidden="true" />
                </Link>
              ))}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
