"use client";

import { startTransition, useEffect, useState } from "react";
import { loadJson, saveJson, STORAGE } from "@/lib/storage";
import { EMPTY_KEYS, normalizeKeys, type ApiKeys } from "@/lib/workspace";
import { fieldClass, Field, ModuleHeader, Notice, Panel, primaryClass, secondaryClass } from "../ui";

type CheckState = { tone: "info" | "error" | "success"; text: string } | null;

export function SettingsPanel() {
  const [keys, setKeys] = useState<ApiKeys>(EMPTY_KEYS);
  const [stored, setStored] = useState<ApiKeys>(EMPTY_KEYS);
  const [ready, setReady] = useState(false);
  const [show, setShow] = useState({ openai: false, vapi: false });
  const [openaiStatus, setOpenaiStatus] = useState<CheckState>(null);
  const [vapiStatus, setVapiStatus] = useState<CheckState>(null);
  const [checking, setChecking] = useState<"openai" | "vapi" | null>(null);

  useEffect(() => {
    const loaded = normalizeKeys(loadJson(STORAGE.apiKeys, EMPTY_KEYS));
    startTransition(() => {
      setKeys(loaded);
      setStored(loaded);
      setReady(true);
    });
  }, []);

  const dirty =
    ready &&
    (keys.openai !== stored.openai || keys.vapi !== stored.vapi || keys.openaiModel !== stored.openaiModel);

  function persist(next: ApiKeys) {
    const clean = normalizeKeys(next);
    saveJson(STORAGE.apiKeys, clean);
    setKeys(clean);
    setStored(clean);
    return clean;
  }

  async function check(provider: "openai" | "vapi") {
    const saved = persist(keys);
    const apiKey = provider === "openai" ? saved.openai : saved.vapi;
    const setStatus = provider === "openai" ? setOpenaiStatus : setVapiStatus;
    if (!apiKey) {
      setStatus({ tone: "error", text: "Add a key before checking it." });
      return;
    }
    setChecking(provider);
    setStatus({ tone: "info", text: "Checking with the provider…" });
    try {
      const response = await fetch("/api/validate-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, apiKey }),
      });
      const data = (await response.json()) as { ok?: boolean; detail?: string };
      setStatus({
        tone: data.ok ? "success" : "error",
        text: data.detail || "The provider did not confirm this key.",
      });
    } catch {
      setStatus({ tone: "error", text: "The check did not complete. Your key is still saved in this browser." });
    } finally {
      setChecking(null);
    }
  }

  return (
    <div>
      <ModuleHeader
        eyebrow="Bring your own key"
        title="Your accounts. Zero platform usage fees."
        description="OpenAI and Vapi keys stay in local storage on this browser. VoxPulse only forwards a key when you generate copy or press Check key, and it does not store the key on a server."
      />
      {!ready ? (
        <div className="h-64 rounded-2xl bg-white/[0.04]" aria-busy="true">
          <span className="sr-only">Loading keys</span>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel className="space-y-4 p-5">
            <h2 className="text-lg font-semibold">OpenAI</h2>
            <p className="text-sm leading-6 text-slate-400">Used by the content studio. You are billed by OpenAI for the model you choose.</p>
            <Field label="API key">
              <input
                className={fieldClass}
                type={show.openai ? "text" : "password"}
                autoComplete="off"
                spellCheck={false}
                value={keys.openai}
                placeholder="sk-..."
                onChange={(event) => setKeys({ ...keys, openai: event.target.value })}
              />
            </Field>
            <Field label="Model" hint="Default is gpt-4o-mini. Use any chat model your key can access.">
              <input className={fieldClass} value={keys.openaiModel} maxLength={64} onChange={(event) => setKeys({ ...keys, openaiModel: event.target.value })} />
            </Field>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={secondaryClass} onClick={() => setShow((value) => ({ ...value, openai: !value.openai }))}>
                {show.openai ? "Hide key" : "Show key"}
              </button>
              <button type="button" className={primaryClass} disabled={checking === "openai"} onClick={() => check("openai")}>
                {checking === "openai" ? "Checking…" : "Check key"}
              </button>
              <button
                type="button"
                className={secondaryClass}
                onClick={() => {
                  persist({ ...keys, openai: "" });
                  setOpenaiStatus({ tone: "info", text: "OpenAI key removed from this browser." });
                }}
              >
                Remove
              </button>
            </div>
            <p className="text-xs text-slate-500">{mask(stored.openai)}</p>
            {openaiStatus ? <Notice tone={openaiStatus.tone}>{openaiStatus.text}</Notice> : null}
          </Panel>
          <Panel className="space-y-4 p-5">
            <h2 className="text-lg font-semibold">Vapi</h2>
            <p className="text-sm leading-6 text-slate-400">
              Saved for when you connect a live assistant. The test call in the receptionist studio does not use this key and does not create Vapi charges.
            </p>
            <Field label="API key">
              <input
                className={fieldClass}
                type={show.vapi ? "text" : "password"}
                autoComplete="off"
                spellCheck={false}
                value={keys.vapi}
                placeholder="Private API key"
                onChange={(event) => setKeys({ ...keys, vapi: event.target.value })}
              />
            </Field>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={secondaryClass} onClick={() => setShow((value) => ({ ...value, vapi: !value.vapi }))}>
                {show.vapi ? "Hide key" : "Show key"}
              </button>
              <button type="button" className={primaryClass} disabled={checking === "vapi"} onClick={() => check("vapi")}>
                {checking === "vapi" ? "Checking…" : "Check key"}
              </button>
              <button
                type="button"
                className={secondaryClass}
                onClick={() => {
                  persist({ ...keys, vapi: "" });
                  setVapiStatus({ tone: "info", text: "Vapi key removed from this browser." });
                }}
              >
                Remove
              </button>
            </div>
            <p className="text-xs text-slate-500">{mask(stored.vapi)}</p>
            {vapiStatus ? <Notice tone={vapiStatus.tone}>{vapiStatus.text}</Notice> : null}
          </Panel>
          <Panel className="p-5 lg:col-span-2">
            <h2 className="text-base font-semibold">How billing stays off the platform</h2>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-400">
              <li>Content drafts work with no key, using the on-device writer.</li>
              <li>If a key is saved, Generate copy sends it with the niche and offer to OpenAI and returns the copy.</li>
              <li>Check key asks OpenAI for the model list, or Vapi for assistants, then discards the response.</li>
              <li>Nothing is written to a VoxPulse database. Clearing this site’s data deletes the keys.</li>
            </ul>
            <div className="mt-4">
              <button type="button" className={primaryClass} onClick={() => persist(keys)}>
                {dirty ? "Save keys" : "Keys saved"}
              </button>
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
}

function mask(key: string) {
  if (!key) return "Nothing saved yet.";
  if (key.length < 8) return "Saved in this browser.";
  return `Saved in this browser · ends in ${key.slice(-4)}`;
}
