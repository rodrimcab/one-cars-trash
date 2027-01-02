export type SearchOption = {
  value: string;
  label: string;
  /** Secondary text, also searchable. For example, the department. */
  hint?: string;
};

const MIN_SIMILARITY = 0.4;

/** Lowercase, without accents or punctuation: "Metapán" and "metapan" match. */
export function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const compact = (text: string) => normalize(text).replaceAll(" ", "");

function pairs(text: string) {
  return Array.from({ length: Math.max(text.length - 1, 0) }, (_, i) =>
    text.slice(i, i + 2),
  );
}

/** Dice coefficient over letter pairs, from 0 to 1. */
function similarity(a: string, b: string) {
  const left = pairs(a);
  const right = pairs(b);
  const total = left.length + right.length;
  let shared = 0;

  for (const pair of left) {
    const index = right.indexOf(pair);
    if (index !== -1) {
      shared += 1;
      right.splice(index, 1);
    }
  }

  return total === 0 ? 0 : (2 * shared) / total;
}

/**
 * Options that contain the query, names that start with it first. When there are
 * none, the most similar names, so a typo such as "toyta" still finds Toyota.
 */
export function searchOptions(options: SearchOption[], query: string) {
  const needle = compact(query);

  if (!needle) {
    return options;
  }

  const starts: SearchOption[] = [];
  const contains: SearchOption[] = [];

  for (const option of options) {
    if (compact(option.label).startsWith(needle)) {
      starts.push(option);
    } else if (compact(`${option.label} ${option.hint ?? ""}`).includes(needle)) {
      contains.push(option);
    }
  }

  if (starts.length + contains.length > 0) {
    return [...starts, ...contains];
  }

  return options
    .map((option) => ({
      option,
      score: similarity(compact(option.label), needle),
    }))
    .filter(({ score }) => score >= MIN_SIMILARITY)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(({ option }) => option);
}
