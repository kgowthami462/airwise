/**
 * Standard security headers applied to all API responses.
 * Mitigates XSS, clickjacking, MIME sniffing, and information disclosure.
 */
export const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(self)',
};

/**
 * Creates a NextResponse-compatible headers object with security defaults.
 */
export function withSecurityHeaders(additionalHeaders?: Record<string, string>): Record<string, string> {
  return {
    ...SECURITY_HEADERS,
    ...additionalHeaders,
  };
}
