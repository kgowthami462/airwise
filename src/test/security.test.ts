import { describe, it, expect } from 'vitest';
import { sanitizeString, validateCoordinates, validateImagePayload } from '../lib/validation';
import { checkRateLimit } from '../lib/rateLimiter';

describe('Security: Sanitization, Validation & Rate Limiting', () => {
  it('sanitizes malicious script and HTML tags to prevent XSS', () => {
    const raw = '<script>alert("xss")</script>Hello "world" & \'test\'';
    const clean = sanitizeString(raw);
    expect(clean).not.toContain('<script>');
    expect(clean).toContain('&lt;script&gt;');
    expect(clean).toContain('&quot;world&quot;');
    expect(clean).toContain('&#x27;test&#x27;');
  });

  it('validates GPS latitude and longitude geographic boundaries', () => {
    expect(validateCoordinates(28.6139, 77.2090)).toBe(true); // Delhi
    expect(validateCoordinates(95.0, 77.0)).toBe(false); // Invalid lat > 90
    expect(validateCoordinates(-92.0, 0)).toBe(false); // Invalid lat < -90
    expect(validateCoordinates(28.0, 195.0)).toBe(false); // Invalid lng > 180
    expect(validateCoordinates(NaN, 77.0)).toBe(false);
  });

  it('validates base64 photo payloads and enforces size limits', () => {
    const validPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    expect(validateImagePayload(validPng).valid).toBe(true);

    const invalidMime = 'data:application/pdf;base64,JVBERi0xLjQKJcOkw7zDtsOfCjIg...';
    expect(validateImagePayload(invalidMime).valid).toBe(false);

    // Oversized check (simulate large string)
    const largePayload = 'data:image/jpeg;base64,' + 'A'.repeat(8 * 1024 * 1024);
    const result = validateImagePayload(largePayload, 5 * 1024 * 1024);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('exceeds the 5MB');
  });

  it('enforces sliding window rate limits on client identifiers', () => {
    const client = 'test-client-ip-1';
    // Allow 5 requests in window
    for (let i = 0; i < 5; i++) {
      const check = checkRateLimit(client, 5, 1000);
      expect(check.allowed).toBe(true);
    }
    // 6th request must be blocked
    const blocked = checkRateLimit(client, 5, 1000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });
});
