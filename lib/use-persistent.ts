"use client";

import { startTransition, useEffect, useState } from "react";
import { loadJson, saveJson } from "./storage";

function identity<T>(value: unknown): T {
  return value as T;
}

export function usePersistentState<T>(
  key: string,
  fallback: T,
  normalize: (value: unknown) => T = identity,
) {
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const next = normalize(loadJson(key, fallback));
    startTransition(() => {
      setValue(next);
      setReady(true);
    });
  }, [fallback, key, normalize]);

  useEffect(() => {
    if (!ready) return;
    saveJson(key, value);
  }, [key, ready, value]);

  return [value, setValue, ready] as const;
}
