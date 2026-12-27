"use client";

import { useEffect, useRef, useState } from "react";
import { chatGreeting, chatReply } from "@/lib/replies";
import { STORAGE } from "@/lib/storage";
import { usePersistentState } from "@/lib/use-persistent";
import { bumpActivity, DEFAULT_CHAT, normalizeChat, normalizeLeads, type ChatConfig, type Lead } from "@/lib/workspace";
import { fieldClass, Field, ghostClass, ModuleHeader, ModuleSkeleton, Panel, primaryClass, secondaryClass } from "../ui";

type ChatMessage = { id: string; role: "assistant" | "user"; text: string };

const suggestions = ["What are your hours?", "How much is a consult?", "I want to book a visit"];
const EMPTY_LEADS: Lead[] = [];

export function ChatbotStudio() {
  const [config, setConfig, ready] = usePersistentState(STORAGE.chatbot, DEFAULT_CHAT, normalizeChat);
  const [leads, setLeads, leadsReady] = usePersistentState(STORAGE.leads, EMPTY_LEADS, normalizeLeads);
  const [channel, setChannel] = useState<"website" | "whatsapp">("website");
  const [open, setOpen] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const [capture, setCapture] = useState(false);
  const [leadDraft, setLeadDraft] = useState({ name: "", email: "", phone: "", note: "" });
  const [leadError, setLeadError] = useState("");
  const greeted = useRef(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (!ready || greeted.current) return;
    greeted.current = true;
    setMessages([{ id: "greet", role: "assistant", text: chatGreeting(config) }]);
  }, [config, ready]);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  function send(text: string) {
    const utterance = text.trim();
    if (!utterance || thinking) return;
    const userId = `user-${messages.length + 1}`;
    setMessages((current) => [...current, { id: userId, role: "user", text: utterance }]);
    setDraft("");
    setThinking(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const reply = chatReply(utterance, config);
      setMessages((current) => [...current, { id: `bot-${current.length + 1}`, role: "assistant", text: reply.text }]);
      if (reply.capture) setCapture(true);
      setThinking(false);
    }, 500);
  }

  function resetChat() {
    setMessages([{ id: "greet", role: "assistant", text: chatGreeting(config) }]);
    setCapture(false);
    setThinking(false);
    setDraft("");
  }

  function saveLead(event: React.FormEvent) {
    event.preventDefault();
    if (!leadDraft.name.trim() || (!leadDraft.email.trim() && !leadDraft.phone.trim())) {
      setLeadError("Add a name and at least an email or phone.");
      return;
    }
    const lead: Lead = {
      id: `lead-${crypto.randomUUID()}`,
      name: leadDraft.name.trim(),
      email: leadDraft.email.trim(),
      phone: leadDraft.phone.trim(),
      note: leadDraft.note.trim(),
      source: channel,
    };
    setLeads([lead, ...leads].slice(0, 50));
    bumpActivity("leads");
    setLeadDraft({ name: "", email: "", phone: "", note: "" });
    setLeadError("");
    setCapture(false);
    setMessages((current) => [
      ...current,
      { id: `saved-${current.length + 1}`, role: "assistant", text: `Thanks ${lead.name}. ${config.businessName} has the follow-up and will use ${lead.email || lead.phone}.` },
    ]);
  }

  if (!ready || !leadsReady) return <ModuleSkeleton />;

  return (
    <div>
      <ModuleHeader
        eyebrow="AI website and WhatsApp chatbot"
        title="Test the answers. Keep the lead."
        description="The preview uses your hours, services, and pricing. Switch between the site widget and WhatsApp without losing the thread."
      />
      <div className="grid gap-6 xl:grid-cols-[0.86fr_1.14fr]">
        <Panel className="space-y-4 p-5">
          <Field label="Business name">
            <input className={fieldClass} maxLength={80} value={config.businessName} onChange={(event) => patch(setConfig, config, { businessName: event.target.value })} />
          </Field>
          <Field label="What the assistant should say you do">
            <textarea className={`${fieldClass} min-h-24`} maxLength={280} value={config.description} onChange={(event) => patch(setConfig, config, { description: event.target.value })} />
          </Field>
          <Field label="Hours">
            <input className={fieldClass} maxLength={120} value={config.hours} onChange={(event) => patch(setConfig, config, { hours: event.target.value })} />
          </Field>
          <Field label="Services">
            <input className={fieldClass} maxLength={240} value={config.services} onChange={(event) => patch(setConfig, config, { services: event.target.value })} />
          </Field>
          <Field label="Pricing answer">
            <textarea className={`${fieldClass} min-h-20`} maxLength={240} value={config.pricing} onChange={(event) => patch(setConfig, config, { pricing: event.target.value })} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Website">
              <input className={fieldClass} maxLength={120} value={config.website} onChange={(event) => patch(setConfig, config, { website: event.target.value })} />
            </Field>
            <Field label="WhatsApp number">
              <input className={fieldClass} maxLength={32} value={config.whatsapp} onChange={(event) => patch(setConfig, config, { whatsapp: event.target.value })} />
            </Field>
          </div>
          <p className="text-xs text-slate-500">Knowledge saves in this browser. Reset the chat after big edits so the greeting matches.</p>
        </Panel>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-xl border border-white/10 p-1" role="tablist" aria-label="Channel preview">
              {(["website", "whatsapp"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={channel === item}
                  className={`rounded-lg px-3 py-2 text-sm ${channel === item ? "bg-white/10 text-white" : "text-slate-400"}`}
                  onClick={() => setChannel(item)}
                >
                  {item === "website" ? "Website widget" : "WhatsApp"}
                </button>
              ))}
            </div>
            <button type="button" className={secondaryClass} onClick={resetChat}>
              Reset chat
            </button>
            <button type="button" className={secondaryClass} onClick={() => setCapture(true)}>
              Capture a lead
            </button>
          </div>
          {channel === "website" ? (
            <WebsiteFrame config={config} open={open} onToggle={() => setOpen((value) => !value)}>
              <Thread
                messages={messages}
                thinking={thinking}
                draft={draft}
                setDraft={setDraft}
                suggestions={suggestions}
                onSend={send}
                capture={capture}
                leadDraft={leadDraft}
                setLeadDraft={setLeadDraft}
                leadError={leadError}
                onLead={saveLead}
                channel="website"
              />
            </WebsiteFrame>
          ) : (
            <WhatsAppFrame config={config}>
              <Thread
                messages={messages}
                thinking={thinking}
                draft={draft}
                setDraft={setDraft}
                suggestions={suggestions}
                onSend={send}
                capture={capture}
                leadDraft={leadDraft}
                setLeadDraft={setLeadDraft}
                leadError={leadError}
                onLead={saveLead}
                channel="whatsapp"
              />
            </WhatsAppFrame>
          )}
          <Panel className="p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold">Captured leads</h2>
              <button
                type="button"
                className={ghostClass}
                onClick={async () => {
                  const text = leads.map((lead) => `${lead.name} · ${lead.email || "no email"} · ${lead.phone || "no phone"} · ${lead.source}`).join("\n");
                  if (!text) return;
                  await navigator.clipboard.writeText(text);
                }}
              >
                Copy list
              </button>
            </div>
            {leads.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No leads yet. Ask to book a visit in the preview, then submit the form.</p>
            ) : (
              <ul className="mt-3 divide-y divide-white/10">
                {leads.map((lead) => (
                  <li key={lead.id} className="flex items-start justify-between gap-3 py-3 text-sm">
                    <div>
                      <p className="font-medium text-white">{lead.name}</p>
                      <p className="text-slate-400">
                        {lead.email || "No email"} · {lead.phone || "No phone"} · {lead.source}
                      </p>
                      {lead.note ? <p className="mt-1 text-slate-500">{lead.note}</p> : null}
                    </div>
                    <button type="button" className={ghostClass} onClick={() => setLeads(leads.filter((item) => item.id !== lead.id))}>
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}

function patch(setConfig: (value: ChatConfig) => void, config: ChatConfig, next: Partial<ChatConfig>) {
  setConfig({ ...config, ...next });
}

function Thread({
  messages,
  thinking,
  draft,
  setDraft,
  suggestions,
  onSend,
  capture,
  leadDraft,
  setLeadDraft,
  leadError,
  onLead,
  channel,
}: {
  messages: ChatMessage[];
  thinking: boolean;
  draft: string;
  setDraft: (value: string) => void;
  suggestions: string[];
  onSend: (text: string) => void;
  capture: boolean;
  leadDraft: { name: string; email: string; phone: string; note: string };
  setLeadDraft: (value: { name: string; email: string; phone: string; note: string }) => void;
  leadError: string;
  onLead: (event: React.FormEvent) => void;
  channel: "website" | "whatsapp";
}) {
  const userBubble = channel === "whatsapp" ? "bg-[#005c4b] text-white" : "bg-cyan-200/15 text-cyan-50";
  const botBubble = channel === "whatsapp" ? "bg-[#1f2c34] text-slate-100" : "bg-white/[0.06] text-slate-100";
  return (
    <div className="flex h-full min-h-[420px] flex-col">
      <div className="flex-1 space-y-2 overflow-auto px-3 py-3" aria-live="polite">
        {messages.map((message) => (
          <p key={message.id} className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-6 ${message.role === "user" ? `ml-auto ${userBubble}` : botBubble}`}>
            {message.text}
          </p>
        ))}
        {thinking ? <p className="text-xs text-slate-400">Typing…</p> : null}
        {capture ? (
          <form onSubmit={onLead} className="space-y-2 rounded-2xl border border-white/10 bg-black/30 p-3">
            <p className="text-xs font-medium text-white">Lead details</p>
            <label className="block text-[11px] text-slate-400">
              Name
              <input className={`${fieldClass} mt-1`} value={leadDraft.name} onChange={(event) => setLeadDraft({ ...leadDraft, name: event.target.value })} />
            </label>
            <label className="block text-[11px] text-slate-400">
              Email
              <input className={`${fieldClass} mt-1`} value={leadDraft.email} onChange={(event) => setLeadDraft({ ...leadDraft, email: event.target.value })} />
            </label>
            <label className="block text-[11px] text-slate-400">
              Phone
              <input className={`${fieldClass} mt-1`} value={leadDraft.phone} onChange={(event) => setLeadDraft({ ...leadDraft, phone: event.target.value })} />
            </label>
            <label className="block text-[11px] text-slate-400">
              Note
              <input className={`${fieldClass} mt-1`} value={leadDraft.note} onChange={(event) => setLeadDraft({ ...leadDraft, note: event.target.value })} />
            </label>
            {leadError ? <p className="text-xs text-rose-200" role="alert">{leadError}</p> : null}
            <button type="submit" className={primaryClass}>
              Save lead
            </button>
          </form>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2 px-3">
        {suggestions.map((item) => (
          <button key={item} type="button" className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-slate-300" onClick={() => onSend(item)}>
            {item}
          </button>
        ))}
      </div>
      <form
        className="mt-2 flex gap-2 p-3"
        onSubmit={(event) => {
          event.preventDefault();
          onSend(draft);
        }}
      >
        <label className="sr-only" htmlFor={`chat-${channel}`}>
          Message
        </label>
        <input id={`chat-${channel}`} className={fieldClass} value={draft} placeholder="Ask a customer question" onChange={(event) => setDraft(event.target.value)} />
        <button type="submit" className={primaryClass} disabled={thinking}>
          Send
        </button>
      </form>
    </div>
  );
}

function WebsiteFrame({
  config,
  open,
  onToggle,
  children,
}: {
  config: ChatConfig;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[#0c111b]">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-300/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-200/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-300/70" />
        <p className="ml-2 truncate text-xs text-slate-400">{config.website}</p>
      </div>
      <div className="relative min-h-[560px] bg-[radial-gradient(circle_at_top,rgba(139,124,255,0.12),transparent_40%)] p-5">
        <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Preview site</p>
        <h3 className="mt-2 max-w-sm text-2xl font-semibold">{config.businessName}</h3>
        <p className="mt-2 max-w-sm text-sm text-slate-400">{config.services}</p>
        <div className="absolute bottom-4 right-4 w-[min(100%,340px)] max-w-[calc(100%-2rem)]">
          {open ? (
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#0b0f17] shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
                <p className="text-sm font-medium">Chat with {config.businessName}</p>
                <button type="button" className={ghostClass} onClick={onToggle}>
                  Hide
                </button>
              </div>
              {children}
            </div>
          ) : (
            <button type="button" className={`${primaryClass} ml-auto`} onClick={onToggle}>
              Chat
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function WhatsAppFrame({ config, children }: { config: ChatConfig; children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-md overflow-hidden rounded-[32px] border border-white/10 bg-[#0b141a] shadow-2xl">
      <div className="bg-[#0d3b34] px-4 py-4">
        <p className="text-sm font-semibold text-white">{config.businessName}</p>
        <p className="text-xs text-emerald-100/80">{config.whatsapp} · WhatsApp preview</p>
      </div>
      <div className="bg-[linear-gradient(180deg,rgba(7,94,84,0.18),transparent_30%)]">{children}</div>
    </div>
  );
}
