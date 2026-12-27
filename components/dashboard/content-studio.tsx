"use client";

import { useState } from "react";
import {
  DEFAULT_COPY_INPUT,
  generateLocalPack,
  normalizeCopyInput,
  packToText,
  parsePack,
  type ContentRecord,
  type CopyInput,
  type GeneratedPack,
} from "@/lib/content";
import { STORAGE, loadJson } from "@/lib/storage";
import { usePersistentState } from "@/lib/use-persistent";
import { bumpActivity, EMPTY_KEYS, normalizeKeys } from "@/lib/workspace";
import { fieldClass, Field, ghostClass, ModuleHeader, ModuleSkeleton, Notice, Panel, primaryClass, secondaryClass } from "../ui";

const tones = ["Confident", "Friendly", "Direct", "Premium"];
const EMPTY_HISTORY: ContentRecord[] = [];

function normalizeHistory(value: unknown): ContentRecord[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is ContentRecord => {
      if (!item || typeof item !== "object") return false;
      const record = item as Partial<ContentRecord>;
      return typeof record.id === "string" && (record.source === "openai" || record.source === "local") && !!parsePack(record.pack);
    })
    .slice(0, 6)
    .map((record) => ({
      id: record.id,
      source: record.source,
      input: normalizeCopyInput(record.input),
      pack: parsePack(record.pack) as GeneratedPack,
    }));
}

export function ContentStudio() {
  const [input, setInput, ready] = usePersistentState(STORAGE.contentDraft, DEFAULT_COPY_INPUT, normalizeCopyInput);
  const [history, setHistory, historyReady] = usePersistentState(STORAGE.contentHistory, EMPTY_HISTORY, normalizeHistory);
  const [pack, setPack] = useState<GeneratedPack | null>(null);
  const [source, setSource] = useState<"openai" | "local" | null>(null);
  const [variant, setVariant] = useState(0);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState("");

  async function generate() {
    setLoading(true);
    setNotice("");
    const keys = normalizeKeys(loadJson(STORAGE.apiKeys, EMPTY_KEYS));
    if (keys.openai) {
      try {
        const response = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ apiKey: keys.openai, model: keys.openaiModel, ...input }),
        });
        const data = (await response.json()) as { pack?: unknown; error?: string };
        const parsed = parsePack(data.pack);
        if (response.ok && parsed) {
          finish(parsed, "openai");
          setLoading(false);
          return;
        }
        setNotice(data.error || "OpenAI did not return usable copy. Showing an on-device draft.");
      } catch {
        setNotice("The model request did not complete. Showing an on-device draft.");
      }
    }
    finish(generateLocalPack(input, variant), "local");
    setVariant((current) => current + 1);
    setLoading(false);
  }

  function finish(next: GeneratedPack, nextSource: "openai" | "local") {
    const record: ContentRecord = {
      id: `pack-${history.length + 1}-${input.topic.slice(0, 16).replace(/\s+/g, "-")}`,
      input,
      pack: next,
      source: nextSource,
    };
    setPack(next);
    setSource(nextSource);
    setHistory([record, ...history].slice(0, 6));
    bumpActivity("copies");
  }

  async function copy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      window.setTimeout(() => setCopied((current) => (current === id ? "" : current)), 1400);
    } catch {
      setNotice("Clipboard access was blocked. Select the text and copy it manually.");
    }
  }

  if (!ready || !historyReady) return <ModuleSkeleton />;

  return (
    <div>
      <ModuleHeader
        eyebrow="AI content and ad copy"
        title="Write the offer in three formats"
        description="Posts, a cold email, and ads come from the niche and topic you enter. A saved OpenAI key uses your model. Otherwise the studio writes an on-device draft."
      />
      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <Panel className="space-y-4 p-5">
          <Field label="Niche">
            <input className={fieldClass} maxLength={80} value={input.niche} onChange={(event) => setInput(updateInput(input, { niche: event.target.value }))} />
          </Field>
          <Field label="Topic">
            <input className={fieldClass} maxLength={120} value={input.topic} onChange={(event) => setInput(updateInput(input, { topic: event.target.value }))} />
          </Field>
          <Field label="Offer">
            <textarea className={`${fieldClass} min-h-20`} maxLength={160} value={input.offer} onChange={(event) => setInput(updateInput(input, { offer: event.target.value }))} />
          </Field>
          <Field label="Audience">
            <input className={fieldClass} maxLength={160} value={input.audience} onChange={(event) => setInput(updateInput(input, { audience: event.target.value }))} />
          </Field>
          <Field label="Tone">
            <select className={fieldClass} value={input.tone} onChange={(event) => setInput(updateInput(input, { tone: event.target.value }))}>
              {tones.map((tone) => (
                <option key={tone}>{tone}</option>
              ))}
            </select>
          </Field>
          <button type="button" className={primaryClass} disabled={loading} onClick={generate}>
            {loading ? "Writing…" : "Generate copy"}
          </button>
          <p className="text-xs leading-5 text-slate-500">On-device drafts avoid invented reviews and statistics. Your OpenAI key is read from BYOK Settings at the moment you generate.</p>
          {notice ? <Notice tone="info">{notice}</Notice> : null}
          {history.length > 0 ? (
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Recent packs</p>
              <ul className="mt-2 space-y-2">
                {history.map((record) => (
                  <li key={record.id}>
                    <button
                      type="button"
                      className="w-full rounded-xl border border-white/10 px-3 py-2 text-left text-sm hover:bg-white/5"
                      onClick={() => {
                        setPack(record.pack);
                        setSource(record.source);
                        setInput(record.input);
                      }}
                    >
                      <span className="block text-white">{record.input.topic}</span>
                      <span className="text-xs text-slate-500">{record.source === "openai" ? "Your OpenAI key" : "On-device draft"}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </Panel>
        <div className="space-y-4">
          {!pack ? (
            <Panel className="border-dashed p-8 text-sm text-slate-500">Your posts, email, and ads will land here.</Panel>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-300">{source === "openai" ? "Generated with your OpenAI key" : "Generated on this device"}</p>
                <button type="button" className={secondaryClass} onClick={() => copy("all", packToText(pack))}>
                  {copied === "all" ? "Copied" : "Copy all"}
                </button>
              </div>
              {pack.posts.map((post) => (
                <CopyCard key={post.channel} title={post.channel} text={post.text} copied={copied === post.channel} onCopy={() => copy(post.channel, post.text)} />
              ))}
              <CopyCard
                title={`Email · ${pack.email.subject}`}
                text={pack.email.body}
                copied={copied === "email"}
                onCopy={() => copy("email", `${pack.email.subject}\n\n${pack.email.body}`)}
              />
              {pack.ads.map((ad, index) => (
                <CopyCard
                  key={`${ad.headline}-${index}`}
                  title={`Ad · ${ad.headline}`}
                  text={`${ad.primary}\n\nCTA: ${ad.cta}`}
                  copied={copied === `ad-${index}`}
                  onCopy={() => copy(`ad-${index}`, `${ad.headline}\n${ad.primary}\nCTA: ${ad.cta}`)}
                />
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function updateInput(input: CopyInput, patch: Partial<CopyInput>): CopyInput {
  return { ...input, ...patch };
}

function CopyCard({ title, text, onCopy, copied }: { title: string; text: string; onCopy: () => void; copied: boolean }) {
  return (
    <Panel className="p-5">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-sm font-semibold text-white">{title}</h2>
        <button type="button" className={ghostClass} onClick={onCopy}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-300">{text}</p>
    </Panel>
  );
}
