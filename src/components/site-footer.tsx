import Image from "next/image";
import Link from "next/link";

const footerLinks = [
  { href: "/coaches", label: "Browse coaches" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/auth/sign-up", label: "Join CoachConnect" },
  { href: "/auth/sign-in", label: "Sign in" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-[var(--ink)] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.4fr_1fr] md:py-16">
        <div>
          <Link className="inline-flex items-center gap-3 text-2xl font-extrabold tracking-[-0.04em]" href="/">
            <Image alt="" aria-hidden="true" height={44} src="/coachconnect-mark.svg" width={44} />
            CoachConnect
          </Link>
          <p className="mt-5 max-w-md leading-7 text-white/70">Find a coach whose experience, approach, and availability fit what you want to improve.</p>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-[1fr_auto]">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[var(--gold)]">Explore</p>
            <nav aria-label="Footer navigation" className="mt-4 grid gap-3">
              {footerLinks.map((link) => <Link className="w-fit text-sm font-semibold text-white/75 transition-colors hover:text-white" href={link.href} key={link.href}>{link.label}</Link>)}
            </nav>
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[var(--gold)]">Built for</p>
            <p className="mt-4 text-sm font-semibold text-white/75">Athletes</p>
            <p className="mt-3 text-sm font-semibold text-white/75">Coaches</p>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-5 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 text-xs font-semibold text-white/55">
          <p>© 2026 CoachConnect</p>
          <p>Focused coaching. Clearer progress.</p>
        </div>
      </div>
    </footer>
  );
}
