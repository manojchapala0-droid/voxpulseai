"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "../icons";
import { Logo } from "../ui";
import { normalizeLicense } from "@/lib/workspace";
import { loadJson, STORAGE } from "@/lib/storage";

const nav = [
  { href: "/dashboard", label: "Overview", icon: "grid" as const },
  { href: "/dashboard/receptionist", label: "Voice Receptionist", icon: "phone" as const },
  { href: "/dashboard/chatbot", label: "Website & WhatsApp", icon: "chat" as const },
  { href: "/dashboard/content", label: "Content & Ads", icon: "pen" as const },
  { href: "/dashboard/settings", label: "BYOK Settings", icon: "key" as const },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [licenseEmail, setLicenseEmail] = useState<string | null>(null);

  useEffect(() => {
    const license = normalizeLicense(loadJson(STORAGE.license, null));
    setLicenseEmail(license?.email ?? null);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const current = nav.find((item) => (item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href)));

  return (
    <div className="min-h-screen bg-[#07090f] text-white lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-white/10 bg-[#0b0f17] lg:flex">
        <SidebarBody pathname={pathname} licenseEmail={licenseEmail} onNavigate={() => setOpen(false)} />
      </aside>
      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" className="absolute inset-0 bg-black/60" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div className="relative flex h-full w-[min(100%,280px)] flex-col bg-[#0b0f17] shadow-2xl">
            <SidebarBody pathname={pathname} licenseEmail={licenseEmail} onNavigate={() => setOpen(false)} />
          </div>
        </div>
      ) : null}
      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-white/10 bg-[#07090f]/90 px-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 lg:hidden"
              aria-label="Open navigation"
              onClick={() => setOpen(true)}
            >
              <Icon name="menu" />
            </button>
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">Workspace</p>
              <p className="text-sm font-medium text-white">{current?.label ?? "Studio"}</p>
            </div>
          </div>
          <Link href="/" className="text-sm text-slate-400 transition hover:text-white">
            Marketing site
          </Link>
        </header>
        <div className="px-4 py-6 sm:px-8 sm:py-8">{children}</div>
      </div>
    </div>
  );
}

function SidebarBody({
  pathname,
  licenseEmail,
  onNavigate,
}: {
  pathname: string;
  licenseEmail: string | null;
  onNavigate: () => void;
}) {
  return (
    <>
      <div className="px-4 py-5">
        <Logo href="/" />
      </div>
      <nav className="flex flex-1 flex-col gap-1 px-3" aria-label="Studio">
        {nav.map((item) => {
          const active = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                active ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon name={item.icon} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="m-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-200/80">Lifetime</p>
        <p className="mt-1 text-sm text-white">{licenseEmail ? "Active on this browser" : "$1,000 one-time"}</p>
        <p className="mt-1 truncate text-xs text-slate-500">{licenseEmail ?? "No license stored yet"}</p>
        <Link href="/checkout" onClick={onNavigate} className="mt-3 inline-flex text-xs font-medium text-cyan-100">
          {licenseEmail ? "View license" : "Get lifetime access"}
        </Link>
      </div>
    </>
  );
}
