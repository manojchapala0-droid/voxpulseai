export function loadJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or a full disk should not take down the studio.
  }
}

export const STORAGE = {
  receptionist: "voxpulse.receptionist",
  chatbot: "voxpulse.chatbot",
  leads: "voxpulse.leads",
  contentDraft: "voxpulse.content-draft",
  contentHistory: "voxpulse.content-history",
  apiKeys: "voxpulse.api-keys",
  license: "voxpulse.license",
  activity: "voxpulse.activity",
} as const;
