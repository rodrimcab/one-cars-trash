import { useSyncExternalStore } from "react";

// Keeps what was written in a form while the person signs in with Google. It
// lives only in this browser tab.

type Values = Record<string, string | string[]>;

const isText = (value: unknown) => typeof value === "string";

export function saveDraft(key: string, values: Values) {
  try {
    sessionStorage.setItem(key, JSON.stringify(values));
  } catch {
    // Storage can be blocked. The person would have to write it again.
  }
}

export function clearDraft(key: string) {
  try {
    sessionStorage.removeItem(key);
  } catch {
    // Nothing was stored.
  }
}

/** Fills `empty` with what was stored, ignoring anything with another shape. */
export function readDraft<T extends Values>(key: string, empty: T): T | null {
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(key) ?? "null");

    if (typeof stored !== "object" || stored === null) return null;

    const draft = { ...empty };
    for (const field of Object.keys(empty)) {
      const value = (stored as Record<string, unknown>)[field];
      const valid = Array.isArray(empty[field])
        ? Array.isArray(value) && value.every(isText)
        : isText(value);
      if (valid) Object.assign(draft, { [field]: value });
    }
    return draft;
  } catch {
    return null;
  }
}

const subscribe = () => () => {};

/**
 * False on the server and while hydrating. Drafts only exist in the browser, so
 * a form has to start over with its draft once this turns true.
 */
export function useInBrowser() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
