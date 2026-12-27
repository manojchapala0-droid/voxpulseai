import Link from "next/link";
import { Icon } from "../icons";
import { SiteHeader } from "./site-header";
import { LifetimeButton, secondaryClass } from "../ui";

const modules = [
  {
    href: "/dashboard/receptionist",
    title: "24/7 AI Voice Receptionist",
    text: "Set the greeting, voice, and forwarded number. Rehearse a live call with a visualizer and a full transcript before a single minute is billed.",
  },
  {
    href: "/dashboard/chatbot",
    title: "Website & WhatsApp Chatbot",
    text: "Preview the same answers on your site widget and in WhatsApp. Capture the name, email, and phone when a visitor asks to book.",
  },
  {
    href: "/dashboard/content",
    title: "Content & Ad Copy",
    text: "Turn a niche, a topic, and an offer into social posts, a cold email, and two ads. Use on-device drafts, or your own model key.",
  },
  {
    href: "/dashboard/settings",
    title: "Bring your own keys",
    text: "Save an OpenAI key and a Vapi key in this browser. Model and voice usage bill those accounts. VoxPulse adds no platform meter.",
  },
];

const included = [
  "Voice receptionist studio with call rehearsal",
  "Website chat widget and WhatsApp preview",
  "Social posts, cold email, and ad copy",
  "Lead capture stored in your browser",
  "OpenAI key, your model, your invoice",
  "Vapi key check for live voice later",
  "One login for the whole growth suite",
  "No per-seat platform subscription",
];

const faqs = [
  {
    q: "What does the $1,000 license cover?",
    a: "The lifetime license is one payment for the VoxPulse studio: receptionist, website and WhatsApp chatbot, and the content studio. It is not a monthly platform plan.",
  },
  {
    q: "Who pays OpenAI and Vapi?",
    a: "You do. Keys are saved in this browser and sent only when you generate copy or check a key. Those providers bill the accounts you connect. VoxPulse does not keep a platform key in the middle.",
  },
  {
    q: "Does the test call dial a real phone?",
    a: "No. The receptionist is a rehearsal: rings, a voice-styled reply, an audio visualizer, and a transcript. The number you enter is the line you would forward when you connect Vapi.",
  },
  {
    q: "Where do leads and settings live?",
    a: "In this release they stay in local storage on your browser. Clearing site data removes the license, keys, scripts, and leads from that browser.",
  },
  {
    q: "Can I try the studio before checkout?",
    a: "Yes. Open the studio from the navigation and run a call, a chat, and a content draft. Checkout writes the lifetime license onto this browser.",
  },
];

export function HomePage() {
  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[720px] bg-[radial-gradient(ellipse_at_top,rgba(139,124,255,0.22),transparent_58%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[720px] bg-[linear-gradient(to_right,rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]" />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-slate-950"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="relative pb-24">
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:pt-20">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200/80">
              All-in-One AI Business Growth Suite
            </p>
            <h1 className="mt-4 max-w-xl text-4xl font-semibold tracking-tight text-white sm:text-6xl sm:leading-[1.05]">
              Answer every lead before the front desk opens.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
              VoxPulse AI runs the voice line, the website and WhatsApp chat, and the campaigns that fill the calendar.
              One lifetime license. Your API keys. No monthly platform fee.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <LifetimeButton />
              <Link href="/dashboard" className={secondaryClass}>
                Preview the studio
              </Link>
            </div>
            <dl className="mt-10 grid grid-cols-3 gap-3 max-w-lg">
              {[
                ["$1,000", "Once"],
                ["$0", "Platform markup"],
                ["4", "Studios"],
              ].map(([stat, label]) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-3">
                  <dt className="text-xs text-slate-400">{label}</dt>
                  <dd className="mt-1 text-xl font-semibold text-white">{stat}</dd>
                </div>
              ))}
            </dl>
          </div>
          <CallMock />
        </section>

        <section className="mx-auto max-w-6xl px-4 sm:px-6" aria-label="Built for">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Built for operators who live on the phone</p>
          <ul className="mt-4 flex flex-wrap gap-2 text-sm text-slate-300">
            {["Dental clinics", "Law firms", "Home services", "Med spas", "Agencies", "Local retail"].map((item) => (
              <li key={item} className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section id="modules" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight text-white">Four tools. One desk.</h2>
            <p className="mt-3 text-slate-400">
              Configure the business once, rehearse the conversations, and publish copy without renting another subscription.
            </p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {modules.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-3xl border border-white/10 bg-[#10151f]/80 p-6 transition hover:border-cyan-200/30 hover:bg-[#121a27]"
              >
                <p className="text-xs font-semibold text-cyan-200/80">0{index + 1}</p>
                <h3 className="mt-3 text-lg font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">{item.text}</p>
                <span className="mt-5 inline-flex text-sm font-medium text-cyan-100">Open module</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-3">
          {[
            ["Write the script", "Greeting, hours, services, and the offer the bot is allowed to say."],
            ["Rehearse the lead", "Place a test call and run the chat widget until the handoff feels right."],
            ["Ship the campaign", "Generate posts, a cold email, and ads from the same niche and offer."],
          ].map(([title, text], index) => (
            <article key={title} className="rounded-3xl border border-white/10 p-6">
              <p className="font-mono text-xs text-slate-500">Step {index + 1}</p>
              <h3 className="mt-3 text-lg font-semibold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{text}</p>
            </article>
          ))}
        </section>

        <section id="pricing" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6">
          <div className="grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="relative overflow-hidden rounded-3xl border border-violet-300/30 bg-[#10151f] p-7 shadow-[0_30px_80px_rgba(0,0,0,0.35)] sm:p-8">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-200 to-transparent" />
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-200/80">Lifetime deal</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">Pay once. Keep the suite.</h2>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                If a comparable voice, chat, and copy stack bills $249 a month, this license is covered in about four months.
                After that, the platform fee stays at zero.
              </p>
              <p className="mt-8 text-5xl font-semibold tracking-tight text-white">$1,000</p>
              <p className="mt-1 text-sm text-slate-400">One payment. Lifetime access.</p>
              <LifetimeButton className="mt-8 w-full" />
              <p className="mt-3 text-center text-xs text-slate-500">Checkout activates the license in this browser.</p>
            </div>
            <div className="rounded-3xl border border-white/10 p-7 sm:p-8">
              <h3 className="text-lg font-semibold text-white">Included with the license</h3>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {included.map((item) => (
                  <li key={item} className="flex gap-2 text-sm leading-6 text-slate-300">
                    <Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-cyan-200" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <table className="mt-8 w-full text-left text-sm">
                <caption className="sr-only">Lifetime license compared with paying monthly</caption>
                <thead className="text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="py-2 font-medium">Line</th>
                    <th className="py-2 font-medium">Monthly stack</th>
                    <th className="py-2 font-medium">VoxPulse</th>
                  </tr>
                </thead>
                <tbody className="text-slate-300">
                  {[
                    ["Voice receptionist", "Another contract", "Included"],
                    ["Site and WhatsApp chat", "Another contract", "Included"],
                    ["Ad and email copy", "Another contract", "Included"],
                    ["Usage markup", "Often marked up", "$0"],
                  ].map((row) => (
                    <tr key={row[0]} className="border-t border-white/10">
                      {row.map((cell, cellIndex) => (
                        <td key={`${row[0]}-${cellIndex}`} className="py-3 pr-3">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-3xl font-semibold tracking-tight text-white">Questions before you buy</h2>
          <div className="mt-6 divide-y divide-white/10 border-y border-white/10">
            {faqs.map((item) => (
              <details key={item.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-base font-medium text-white [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span className="text-slate-500 transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mx-auto mt-16 max-w-6xl px-4 sm:px-6">
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_top_left,rgba(46,230,214,0.16),transparent_40%),#10151f] px-6 py-10 sm:px-10">
            <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-white">Put the front desk, the chat, and the ads on one license.</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
              Configure Northline Dental as a sample, or replace it with your own offer in the first minute.
            </p>
            <div className="mt-6">
              <LifetimeButton />
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>VoxPulse AI · All-in-One AI Business Growth Suite</p>
          <div className="flex gap-4">
            <Link href="/dashboard" className="hover:text-white">
              Studio
            </Link>
            <Link href="/checkout" className="hover:text-white">
              Lifetime access
            </Link>
          </div>
        </div>
      </footer>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#07090f]/95 p-3 backdrop-blur lg:hidden">
        <LifetimeButton className="w-full" />
      </div>
    </div>
  );
}

function CallMock() {
  return (
    <div className="rounded-[28px] border border-white/10 bg-[#0c111b]/90 p-4 shadow-[0_30px_80px_rgba(0,0,0,0.35)]">
      <div className="flex items-center justify-between border-b border-white/10 px-2 py-2">
        <p className="text-sm font-medium text-white">Voice receptionist</p>
        <span className="rounded-full bg-emerald-400/15 px-2 py-1 text-[11px] font-medium text-emerald-200">On a test call</span>
      </div>
      <div className="vox-eq-live mt-4 flex h-16 items-end justify-center gap-1" aria-hidden="true">
        {Array.from({ length: 22 }, (_, index) => (
          <span
            key={index}
            className="vox-eq-bar w-1.5 rounded-full bg-gradient-to-t from-[#8b7cff] to-[#2ee6d6]"
            style={{
              height: `${18 + ((index * 17) % 34)}px`,
              animationDelay: `${index * 0.06}s`,
              animationDuration: `${0.8 + (index % 4) * 0.12}s`,
            }}
          />
        ))}
      </div>
      <ol className="mt-4 space-y-3 text-sm">
        <li className="rounded-2xl bg-white/[0.04] px-3 py-2 text-slate-300">
          <span className="block text-[11px] text-slate-500">Ava · 0:02</span>
          Thanks for calling Northline Dental. How can I help you today?
        </li>
        <li className="ml-8 rounded-2xl bg-cyan-200/10 px-3 py-2 text-cyan-50">
          <span className="block text-[11px] text-cyan-100/60">Caller · 0:09</span>
          I need a same-week implant consult.
        </li>
      </ol>
      <p className="mt-4 text-center font-mono text-xs text-slate-500">Forwarded line · (415) 555-0148</p>
    </div>
  );
}
