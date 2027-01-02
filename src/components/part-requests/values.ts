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

export const DRAFT_KEY = "part-request-draft";
