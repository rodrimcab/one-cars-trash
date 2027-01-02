/**
 * Where to send someone after signing in. Only paths inside this site are
 * allowed, so a crafted link cannot redirect people elsewhere.
 */
export function safeReturnPath(value: unknown) {
  return typeof value === "string" && /^\/(?:[\w-]+(?:\/[\w-]+)*)?$/.test(value)
    ? value
    : "/";
}
