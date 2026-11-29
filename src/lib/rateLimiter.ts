// In-memory sliding window rate limiter
interface RateLimitRecord {
  timestamps: number[];
}

const rateLimitStore: Record<string, RateLimitRecord> = {};

/** Stale entry cleanup interval in milliseconds (5 minutes) */
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;

// Clean up stale entries periodically to prevent memory leaks
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const key in rateLimitStore) {
      rateLimitStore[key].timestamps = rateLimitStore[key].timestamps.filter(
        (t) => now - t < CLEANUP_INTERVAL_MS
      );
      if (rateLimitStore[key].timestamps.length === 0) {
        delete rateLimitStore[key];
      }
    }
  }, CLEANUP_INTERVAL_MS);
}

/**
 * Checks whether a client is within their allowed request quota using a
 * sliding-window rate-limiting algorithm.
 *
 * Maintains an in-memory array of request timestamps per client. Timestamps
 * outside the current window are pruned on each call. If the client has
 * remaining capacity, the current timestamp is recorded and access is allowed.
 *
 * @param clientIdentifier - Unique key identifying the client (e.g. IP address or API key).
 * @param maxRequests - Maximum number of requests allowed within the window (default: 30).
 * @param windowMs - Sliding window duration in milliseconds (default: 60000 = 1 minute).
 * @returns An object with:
 *   - `allowed` — whether the request is permitted.
 *   - `remaining` — how many requests the client has left in this window.
 *   - `resetMs` — milliseconds until the window resets (or the oldest entry expires).
 */
export function checkRateLimit(
  clientIdentifier: string,
  maxRequests: number = 30,
  windowMs: number = 60 * 1000
): { allowed: boolean; remaining: number; resetMs: number } {
  const now = Date.now();
  if (!rateLimitStore[clientIdentifier]) {
    rateLimitStore[clientIdentifier] = { timestamps: [] };
  }

  const record = rateLimitStore[clientIdentifier];
  // Filter out timestamps outside window
  record.timestamps = record.timestamps.filter((t) => now - t < windowMs);

  if (record.timestamps.length >= maxRequests) {
    const oldest = record.timestamps[0];
    const resetMs = windowMs - (now - oldest);
    return { allowed: false, remaining: 0, resetMs: Math.max(resetMs, 0) };
  }

  record.timestamps.push(now);
  return {
    allowed: true,
    remaining: maxRequests - record.timestamps.length,
    resetMs: windowMs,
  };
}

/**
 * Extracts the originating client IP address from an incoming HTTP request,
 * checking proxy headers (`X-Forwarded-For`, `X-Real-IP`) before falling
 * back to a default identifier.
 *
 * @param request - The incoming HTTP {@link Request} object.
 * @returns The client's IP address string, or `'local-client'` if no proxy headers are present.
 */
export function getClientIP(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  const realIP = request.headers.get('x-real-ip');
  if (realIP) {
    return realIP.trim();
  }
  return 'local-client';
}
