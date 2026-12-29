// In-memory sliding window. Counts are per server instance and reset on restart,
// so on serverless hosting this slows attackers down but is not a hard limit.
// Use a shared store such as Redis if you need one.

const hits = new Map<string, number[]>();
const MAX_KEYS = 10_000;

/** Records an attempt and returns false once `limit` is exceeded within `windowMs`. */
export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()) {
  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);
  const allowed = recent.length < limit;
  if (allowed) recent.push(now);

  hits.delete(key);
  hits.set(key, recent);
  // Drop the least recently used key so memory stays bounded
  if (hits.size > MAX_KEYS) hits.delete(hits.keys().next().value!);

  return allowed;
}

export function clientIp(headers: Headers) {
  return (
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown"
  );
}
