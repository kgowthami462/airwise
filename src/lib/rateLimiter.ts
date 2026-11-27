// In-memory sliding window rate limiter
interface RateLimitRecord {
  timestamps: number[];
}

const rateLimitStore: Record<string, RateLimitRecord> = {};

// Clean up stale entries every 5 minutes to prevent memory leaks
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const key in rateLimitStore) {
      rateLimitStore[key].timestamps = rateLimitStore[key].timestamps.filter(
        (t) => now - t < 5 * 60 * 1000
      );
      if (rateLimitStore[key].timestamps.length === 0) {
        delete rateLimitStore[key];
      }
    }
  }, 5 * 60 * 1000);
}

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
