/** Keeps the first message of each field, which is the only one forms show. */
export function firstErrors<Field extends string>(
  errors: Partial<Record<Field, string[]>>,
) {
  return Object.fromEntries(
    Object.entries<string[] | undefined>(errors).map(([field, messages]) => [
      field,
      messages?.[0],
    ]),
  ) as Partial<Record<Field, string>>;
}
