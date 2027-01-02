import type { SideValue } from "./side-picker";

export type PartRequestValues = {
  part: string;
  makeId: string;
  model: string;
  year: string;
  side: SideValue;
  municipalityId: string;
  note: string;
};

export const EMPTY_VALUES: PartRequestValues = {
  part: "",
  makeId: "",
  model: "",
  year: "",
  side: "",
  municipalityId: "",
  note: "",
};

// Keeps what was written while the person signs in with Google. It lives only
// in this browser tab.
const STORAGE_KEY = "part-request-draft";

export function saveDraft(values: PartRequestValues) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(values));
  } catch {
    // Storage can be blocked. The person would have to write it again.
  }
}

export function clearDraft() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing was stored.
  }
}

export function readDraft(): PartRequestValues | null {
  try {
    const stored: unknown = JSON.parse(
      sessionStorage.getItem(STORAGE_KEY) ?? "null",
    );

    if (typeof stored !== "object" || stored === null) return null;

    const draft = { ...EMPTY_VALUES };
    for (const key of Object.keys(draft) as (keyof PartRequestValues)[]) {
      const value = (stored as Record<string, unknown>)[key];
      if (typeof value === "string") Object.assign(draft, { [key]: value });
    }
    return draft;
  } catch {
    return null;
  }
}
