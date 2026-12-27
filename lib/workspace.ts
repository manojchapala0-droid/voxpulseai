import { loadJson, saveJson, STORAGE } from "./storage";

export type VoiceStyle = "warm" | "professional" | "energetic" | "calm";

export type ReceptionistConfig = {
  businessName: string;
  greeting: string;
  voiceStyle: VoiceStyle;
  phone: string;
  hours: string;
  services: string;
  ringCount: number;
  afterHours: boolean;
};

export type ChatConfig = {
  businessName: string;
  description: string;
  hours: string;
  services: string;
  pricing: string;
  website: string;
  whatsapp: string;
};

export type ApiKeys = {
  openai: string;
  openaiModel: string;
  vapi: string;
};

export type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  note: string;
  source: "website" | "whatsapp";
};

export type License = {
  name: string;
  email: string;
  business: string;
};

export type Activity = {
  calls: number;
  leads: number;
  copies: number;
};

export const DEFAULT_RECEPTIONIST: ReceptionistConfig = {
  businessName: "Northline Dental",
  greeting:
    "Thanks for calling Northline Dental. This is Ava, the virtual receptionist. How can I help you today?",
  voiceStyle: "warm",
  phone: "(415) 555-0148",
  hours: "Monday to Friday, 8am to 6pm",
  services: "cleanings, implants, and same-week emergency visits",
  ringCount: 2,
  afterHours: false,
};

export const DEFAULT_CHAT: ChatConfig = {
  businessName: "Northline Dental",
  description: "We help patients book cleanings, implants, and urgent visits without waiting on hold.",
  hours: "Monday to Friday, 8am to 6pm",
  services: "cleanings, implants, and emergency visits",
  pricing: "New-patient consults start at $89. Implant treatment is quoted after the scan.",
  website: "northlinedental.example",
  whatsapp: "+1 415 555 0148",
};

export const EMPTY_KEYS: ApiKeys = {
  openai: "",
  openaiModel: "gpt-4o-mini",
  vapi: "",
};

export const EMPTY_ACTIVITY: Activity = { calls: 0, leads: 0, copies: 0 };

const VOICE_STYLES = new Set<VoiceStyle>(["warm", "professional", "energetic", "calm"]);

function clip(value: unknown, max: number, fallback: string) {
  return typeof value === "string" ? value.slice(0, max) : fallback;
}

export function normalizeReceptionist(value: unknown): ReceptionistConfig {
  const source = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const style = source.voiceStyle;
  const rings = source.ringCount;
  const ringCount = typeof rings === "number" && Number.isFinite(rings) ? Math.round(rings) : 2;
  return {
    businessName: clip(source.businessName, 80, DEFAULT_RECEPTIONIST.businessName),
    greeting: clip(source.greeting, 400, DEFAULT_RECEPTIONIST.greeting),
    voiceStyle: VOICE_STYLES.has(style as VoiceStyle) ? (style as VoiceStyle) : "warm",
    phone: clip(source.phone, 32, DEFAULT_RECEPTIONIST.phone),
    hours: clip(source.hours, 120, DEFAULT_RECEPTIONIST.hours),
    services: clip(source.services, 240, DEFAULT_RECEPTIONIST.services),
    ringCount: Math.min(3, Math.max(1, ringCount)),
    afterHours: typeof source.afterHours === "boolean" ? source.afterHours : false,
  };
}

export function normalizeChat(value: unknown): ChatConfig {
  const source = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return {
    businessName: clip(source.businessName, 80, DEFAULT_CHAT.businessName),
    description: clip(source.description, 280, DEFAULT_CHAT.description),
    hours: clip(source.hours, 120, DEFAULT_CHAT.hours),
    services: clip(source.services, 240, DEFAULT_CHAT.services),
    pricing: clip(source.pricing, 240, DEFAULT_CHAT.pricing),
    website: clip(source.website, 120, DEFAULT_CHAT.website),
    whatsapp: clip(source.whatsapp, 32, DEFAULT_CHAT.whatsapp),
  };
}

export function normalizeKeys(value: unknown): ApiKeys {
  const source = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const model = clip(source.openaiModel, 64, "gpt-4o-mini").trim();
  return {
    openai: clip(source.openai, 300, "").trim(),
    openaiModel: model || "gpt-4o-mini",
    vapi: clip(source.vapi, 300, "").trim(),
  };
}

function isLead(value: unknown): value is Lead {
  if (!value || typeof value !== "object") return false;
  const lead = value as Partial<Lead>;
  return (
    typeof lead.id === "string" &&
    typeof lead.name === "string" &&
    typeof lead.email === "string" &&
    typeof lead.phone === "string" &&
    typeof lead.note === "string" &&
    (lead.source === "website" || lead.source === "whatsapp")
  );
}

export function normalizeLeads(value: unknown): Lead[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isLead).slice(0, 50);
}

export function normalizeLicense(value: unknown): License | null {
  if (!value || typeof value !== "object") return null;
  const license = value as Partial<License>;
  if (typeof license.email !== "string" || !license.email.includes("@")) return null;
  return {
    name: clip(license.name, 80, ""),
    email: license.email.slice(0, 120),
    business: clip(license.business, 80, ""),
  };
}

export function normalizeActivity(value: unknown): Activity {
  const source = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  function count(field: keyof Activity) {
    const next = source[field];
    return typeof next === "number" && Number.isFinite(next) && next > 0 ? Math.min(Math.round(next), 100000) : 0;
  }
  return { calls: count("calls"), leads: count("leads"), copies: count("copies") };
}

export function bumpActivity(field: keyof Activity) {
  const current = normalizeActivity(loadJson(STORAGE.activity, EMPTY_ACTIVITY));
  const next = { ...current, [field]: current[field] + 1 };
  saveJson(STORAGE.activity, next);
  return next;
}

export function readWorkspace() {
  return {
    receptionist: normalizeReceptionist(loadJson(STORAGE.receptionist, DEFAULT_RECEPTIONIST)),
    chatbot: normalizeChat(loadJson(STORAGE.chatbot, DEFAULT_CHAT)),
    keys: normalizeKeys(loadJson(STORAGE.apiKeys, EMPTY_KEYS)),
    license: normalizeLicense(loadJson(STORAGE.license, null)),
    activity: normalizeActivity(loadJson(STORAGE.activity, EMPTY_ACTIVITY)),
    leads: normalizeLeads(loadJson(STORAGE.leads, [])),
  };
}
