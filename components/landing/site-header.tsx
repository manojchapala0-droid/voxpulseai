"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "../icons";
import { LifetimeButton, Logo, secondaryClass } from "../ui";

const links = [
  { href: "/#modules", label: "Modules" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/dashboard", label: "Studio" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07090f]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo href="/" />
        <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex" aria-label="Primary">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="transition hover:text-white">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="hidden md:block">
          <LifetimeButton />
        </div>
        <button
          type="button"
          className={`${secondaryClass} min-h-10 px-3 md:hidden`}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          <Icon name={open ? "close" : "menu"} />
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        </button>
      </div>
      {open ? (
        <nav id="mobile-nav" className="space-y-2 border-t border-white/10 px-4 py-4 md:hidden" aria-label="Mobile">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block rounded-xl px-3 py-3 text-sm text-slate-200 hover:bg-white/5"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <LifetimeButton className="w-full" />
        </nav>
      ) : null}
    </header>
  );
}
