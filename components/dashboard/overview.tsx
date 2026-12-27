"use client";

import Link from "next/link";
import { startTransition, useEffect, useState } from "react";
import { readWorkspace, type Activity, type License } from "@/lib/workspace";
import { ModuleHeader, Panel } from "../ui";

const modules = [
  { href: "/dashboard/receptionist", title: "Voice receptionist", text: "Greeting, voice, and a test call." },
  { href: "/dashboard/chatbot", title: "Website & WhatsApp", text: "Live chat preview and lead capture." },
  { href: "/dashboard/content", title: "Content & ads", text: "Posts, cold email, and ad copy." },
  { href: "/dashboard/settings", title: "BYOK settings", text: "OpenAI and Vapi keys." },
];

export function Overview() {
  const [ready, setReady] = useState(false);
  const [snapshot, setSnapshot] = useState<{
    business: string;
    calls: number;
    leads: number;
    copies: number;
    keys: number;
    license: License | null;
    greetingReady: boolean;
    chatReady: boolean;
  } | null>(null);

  useEffect(() => {
    const data = readWorkspace();
    startTransition(() => {
      setSnapshot({
        business: data.receptionist.businessName,
        calls: data.activity.calls,
        leads: data.leads.length,
        copies: data.activity.copies,
        keys: Number(Boolean(data.keys.openai)) + Number(Boolean(data.keys.vapi)),
        license: data.license,
        greetingReady: data.receptionist.greeting.trim().length > 20,
        chatReady: data.chatbot.services.trim().length > 0,
      });
      setReady(true);
    });
  }, []);

  if (!ready || !snapshot) {
    return (
      <div aria-busy="true" className="grid gap-4 sm:grid-cols-3">
        <span className="sr-only">Loading overview</span>
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="h-28 rounded-2xl bg-white/[0.04]" />
        ))}
      </div>
    );
  }

  const stats: { label: string; value: number; hint: string }[] = [
    { label: "Test calls", value: snapshot.calls, hint: "Rehearsed in the studio" },
    { label: "Leads captured", value: snapshot.leads, hint: "From the chat preview" },
    { label: "Copy packs", value: snapshot.copies, hint: "Posts, email, and ads" },
  ];

  return (
    <div>
      <ModuleHeader
        eyebrow={snapshot.business}
        title="Your growth studio"
        description="Run the receptionist, the chat widget, and the campaign drafts from one desk. Keys and leads stay in this browser."
      />
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Panel key={stat.label} className="p-5">
            <p className="text-sm text-slate-400">{stat.label}</p>
            <p className="mt-2 text-3xl font-semibold">{stat.value}</p>
            <p className="mt-1 text-xs text-slate-500">{stat.hint}</p>
          </Panel>
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="grid gap-3 sm:grid-cols-2">
          {modules.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-cyan-200/30">
              <h2 className="text-base font-semibold">{item.title}</h2>
              <p className="mt-2 text-sm text-slate-400">{item.text}</p>
            </Link>
          ))}
        </div>
        <Panel className="p-5">
          <h2 className="text-base font-semibold">Setup</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <Check done={snapshot.greetingReady} label="Receptionist greeting is ready" />
            <Check done={snapshot.chatReady} label="Chatbot knows the services" />
            <Check done={snapshot.keys > 0} label={`${snapshot.keys} of 2 provider keys saved`} />
            <Check done={Boolean(snapshot.license)} label={snapshot.license ? `License · ${snapshot.license.email}` : "Lifetime license not stored"} />
          </ul>
          <ActivityNote activity={{ calls: snapshot.calls, leads: snapshot.leads, copies: snapshot.copies }} />
        </Panel>
      </div>
    </div>
  );
}

function Check({ done, label }: { done: boolean; label: string }) {
  return (
    <li className="flex items-start gap-2 text-slate-300">
      <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${done ? "bg-emerald-300" : "bg-white/20"}`} />
      <span>{label}</span>
    </li>
  );
}

function ActivityNote({ activity }: { activity: Activity }) {
  const total = activity.calls + activity.leads + activity.copies;
  return (
    <p className="mt-5 text-xs leading-5 text-slate-500">
      {total === 0
        ? "Nothing has been rehearsed yet. Start with a test call."
        : "Counts update when you place a test call, capture a lead, or generate a pack."}
    </p>
  );
}
