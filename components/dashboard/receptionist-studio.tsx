"use client";

import { useEffect, useRef, useState } from "react";
import { openingLine, receptionistReply } from "@/lib/replies";
import { STORAGE } from "@/lib/storage";
import { usePersistentState } from "@/lib/use-persistent";
import {
  bumpActivity,
  DEFAULT_RECEPTIONIST,
  normalizeReceptionist,
  type ReceptionistConfig,
  type VoiceStyle,
} from "@/lib/workspace";
import { fieldClass, Field, ModuleHeader, ModuleSkeleton, Panel, primaryClass, secondaryClass } from "../ui";

const voices: { id: VoiceStyle; label: string; detail: string }[] = [
  { id: "warm", label: "Warm", detail: "Friendly prefix, softer close" },
  { id: "professional", label: "Professional", detail: "Crisp lines, no extra warmth" },
  { id: "energetic", label: "Energetic", detail: "Upbeat open and a brighter finish" },
  { id: "calm", label: "Calm", detail: "Steady pace, tells the caller to take their time" },
];

const prompts = ["Are you open Saturday?", "I need to book a visit", "What does a consult cost?", "Can I talk to a person?"];

type TranscriptLine = { id: number; role: "system" | "assistant" | "caller"; text: string; at: number };

function clock(total: number) {
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function ReceptionistStudio() {
  const [config, setConfig, ready] = usePersistentState(STORAGE.receptionist, DEFAULT_RECEPTIONIST, normalizeReceptionist);
  const [status, setStatus] = useState<"idle" | "ringing" | "live" | "ended">("idle");
  const [ring, setRing] = useState(1);
  const [seconds, setSeconds] = useState(0);
  const [lines, setLines] = useState<TranscriptLine[]>([]);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const timers = useRef<number[]>([]);
  const secondsRef = useRef(0);
  const lineId = useRef(1);
  const callId = useRef(0);

  useEffect(() => {
    if (status !== "live") return;
    const id = window.setInterval(() => {
      secondsRef.current += 1;
      setSeconds(secondsRef.current);
    }, 1000);
    return () => window.clearInterval(id);
  }, [status]);

  useEffect(() => {
    return () => {
      timers.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  function clearTimers() {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  }

  function later(fn: () => void, ms: number) {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
  }

  function pushLine(role: TranscriptLine["role"], text: string) {
    const id = lineId.current++;
    setLines((current) => [...current, { id, role, text, at: secondsRef.current }]);
  }

  function startCall() {
    clearTimers();
    callId.current += 1;
    const active = callId.current;
    secondsRef.current = 0;
    setSeconds(0);
    setLines([]);
    setThinking(false);
    setDraft("");
    setStatus("ringing");
    setRing(1);
    for (let step = 1; step < config.ringCount; step += 1) {
      later(() => {
        if (callId.current !== active) return;
        setRing(step + 1);
      }, step * 800);
    }
    later(() => {
      if (callId.current !== active) return;
      setStatus("live");
      pushLine("system", `Connected on ${config.phone || "the forwarded line"}`);
      pushLine("assistant", openingLine(config));
      bumpActivity("calls");
    }, config.ringCount * 800);
  }

  function endCall() {
    clearTimers();
    callId.current += 1;
    setThinking(false);
    setStatus((current) => (current === "idle" ? "idle" : "ended"));
  }

  function ask(text: string) {
    const utterance = text.trim();
    if (!utterance || status !== "live" || thinking) return;
    const active = callId.current;
    pushLine("caller", utterance);
    setDraft("");
    setThinking(true);
    later(() => {
      if (callId.current !== active) return;
      pushLine("assistant", receptionistReply(utterance, config));
      setThinking(false);
    }, 700);
  }

  if (!ready) return <ModuleSkeleton />;

  const live = status === "live" || status === "ringing";

  return (
    <div>
      <ModuleHeader
        eyebrow="24/7 AI voice receptionist"
        title="Rehearse the line before it goes live"
        description="Set the greeting, voice, and the number you would forward. The test call stays in the browser: it rings, speaks, and writes a transcript without dialing anyone."
      />
      <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
        <Panel className="space-y-5 p-5">
          <Field label="Business name">
            <input className={fieldClass} value={config.businessName} maxLength={80} onChange={(event) => update(setConfig, config, { businessName: event.target.value })} />
          </Field>
          <Field label="Greeting" hint="This is the first line Ava speaks when the call connects.">
            <textarea className={`${fieldClass} min-h-28 resize-y`} value={config.greeting} maxLength={400} onChange={(event) => update(setConfig, config, { greeting: event.target.value })} />
            <span className="mt-1 block text-right text-[11px] text-slate-500">{config.greeting.length}/400</span>
          </Field>
          <div>
            <p className="text-sm font-medium">Voice style</p>
            <div role="radiogroup" aria-label="Voice style" className="mt-2 grid gap-2 sm:grid-cols-2">
              {voices.map((voice) => {
                const selected = config.voiceStyle === voice.id;
                return (
                  <button
                    key={voice.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => update(setConfig, config, { voiceStyle: voice.id })}
                    className={`rounded-xl border px-3 py-3 text-left ${selected ? "border-cyan-200/50 bg-cyan-200/10" : "border-white/10 bg-black/20 hover:bg-white/[0.04]"}`}
                  >
                    <span className="block text-sm font-medium">{voice.label}</span>
                    <span className="mt-1 block text-xs text-slate-400">{voice.detail}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Forwarded number" hint="Shown on the line. Nothing is dialed.">
              <input className={fieldClass} value={config.phone} maxLength={32} onChange={(event) => update(setConfig, config, { phone: event.target.value })} />
            </Field>
            <Field label="Rings before pickup">
              <select
                className={fieldClass}
                value={config.ringCount}
                onChange={(event) => update(setConfig, config, { ringCount: Number(event.target.value) })}
              >
                <option value={1}>1 ring</option>
                <option value={2}>2 rings</option>
                <option value={3}>3 rings</option>
              </select>
            </Field>
          </div>
          <Field label="Hours">
            <input className={fieldClass} value={config.hours} maxLength={120} onChange={(event) => update(setConfig, config, { hours: event.target.value })} />
          </Field>
          <Field label="Services the receptionist can mention">
            <input className={fieldClass} value={config.services} maxLength={240} onChange={(event) => update(setConfig, config, { services: event.target.value })} />
          </Field>
          <label className="flex items-start gap-3 text-sm text-slate-300">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 accent-cyan-300"
              checked={config.afterHours}
              onChange={(event) => update(setConfig, config, { afterHours: event.target.checked })}
            />
            <span>Simulate an after-hours call. Ava adds a message offer after the greeting.</span>
          </label>
          <p className="text-xs text-slate-500">Changes save in this browser as you edit them.</p>
        </Panel>

        <Panel className="flex min-h-[640px] flex-col p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium">{config.businessName || "Receptionist"}</p>
              <p className="mt-1 font-mono text-xs text-slate-400">{config.phone || "Add a number"}</p>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${status === "live" ? "bg-emerald-400/15 text-emerald-200" : "bg-white/10 text-slate-300"}`}>
              {status === "ringing" ? `Ringing · ${ring} of ${config.ringCount}` : status === "live" ? `On call · ${clock(seconds)}` : status === "ended" ? "Call ended" : "Line idle"}
            </span>
          </div>
          <div className={`mt-5 flex h-16 items-end justify-center gap-1 ${status === "live" ? "vox-eq-live" : ""}`} aria-hidden="true">
            {Array.from({ length: 24 }, (_, index) => (
              <span
                key={index}
                className="vox-eq-bar w-1.5 rounded-full bg-gradient-to-t from-[#8b7cff] to-[#2ee6d6]"
                style={{
                  height: `${16 + ((index * 13) % 36)}px`,
                  animationDelay: `${index * 0.05}s`,
                  animationDuration: `${0.72 + (index % 5) * 0.08}s`,
                }}
              />
            ))}
          </div>
          <p className="mt-2 text-center text-[11px] uppercase tracking-[0.14em] text-slate-500">
            {voices.find((voice) => voice.id === config.voiceStyle)?.label} voice
          </p>
          <ol className="mt-4 flex-1 space-y-3 overflow-auto pr-1" aria-live="polite" aria-label="Call transcript">
            {lines.length === 0 ? (
              <li className="rounded-2xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-slate-500">
                Start a test call to hear the greeting and try the caller prompts.
              </li>
            ) : (
              lines.map((line) => (
                <li
                  key={line.id}
                  className={`max-w-[95%] rounded-2xl px-3 py-2 text-sm leading-6 ${
                    line.role === "caller"
                      ? "ml-auto bg-cyan-200/10 text-cyan-50"
                      : line.role === "system"
                        ? "bg-transparent px-0 text-xs text-slate-500"
                        : "bg-white/[0.05] text-slate-100"
                  }`}
                >
                  {line.role === "system" ? null : (
                    <span className="mb-1 block text-[11px] uppercase tracking-wide text-slate-500">
                      {line.role === "caller" ? "Caller" : "Ava"} · {clock(line.at)}
                    </span>
                  )}
                  {line.text}
                </li>
              ))
            )}
            {thinking ? <li className="text-xs text-slate-500">Ava is answering…</li> : null}
          </ol>
          <div className="mt-4 flex flex-wrap gap-2">
            {prompts.map((prompt) => (
              <button key={prompt} type="button" className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/5 disabled:opacity-40" disabled={status !== "live" || thinking} onClick={() => ask(prompt)}>
                {prompt}
              </button>
            ))}
          </div>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              ask(draft);
            }}
          >
            <label className="sr-only" htmlFor="caller-line">
              Caller line
            </label>
            <input
              id="caller-line"
              className={fieldClass}
              value={draft}
              placeholder={status === "live" ? "Speak as the caller" : "Start the call to talk"}
              disabled={status !== "live" || thinking}
              onChange={(event) => setDraft(event.target.value)}
            />
            <button type="submit" className={secondaryClass} disabled={status !== "live" || thinking}>
              Send
            </button>
          </form>
          <div className="mt-3 flex gap-2">
            {live ? (
              <button type="button" className={secondaryClass} onClick={endCall}>
                End test call
              </button>
            ) : (
              <button type="button" className={primaryClass} onClick={startCall}>
                Start test call
              </button>
            )}
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-500">
            Local rehearsal only. Vapi is not called, and the number above is not dialed.
          </p>
        </Panel>
      </div>
    </div>
  );
}

function update(
  setConfig: (value: ReceptionistConfig) => void,
  config: ReceptionistConfig,
  patch: Partial<ReceptionistConfig>,
) {
  setConfig({ ...config, ...patch });
}
