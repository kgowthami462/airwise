/**
 * Sanitizes user input string against HTML injection and script tags (XSS defense).
 */
export function sanitizeString(input: unknown, maxLength: number = 1000): string {
  if (typeof input !== 'string') return '';
  const trimmed = input.trim().slice(0, maxLength);
  return trimmed
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

/**
 * Validates GPS coordinates.
 */
export function validateCoordinates(lat: number, lng: number): boolean {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    !isNaN(lat) &&
    !isNaN(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Validates Base64 image payload (MIME type and size limit).
 */
export function validateImagePayload(base64Str: unknown, maxSizeBytes: number = 5 * 1024 * 1024): { valid: boolean; error?: string } {
  if (!base64Str || typeof base64Str !== 'string') {
    return { valid: true }; // optional field
  }

  // Must match data:image/(jpeg|png|webp|gif);base64,...
  const match = base64Str.match(/^data:image\/(jpeg|png|webp|gif|jpg);base64,(.+)$/);
  if (!match) {
    return { valid: false, error: 'Invalid image format. Allowed formats: JPEG, PNG, WEBP, GIF.' };
  }

  // Approximate size from base64 string length
  const base64Data = match[2];
  const approximateBytes = Math.ceil((base64Data.length * 3) / 4);
  if (approximateBytes > maxSizeBytes) {
    return { valid: false, error: `Image size exceeds the 5MB statutory limit (${Math.round(approximateBytes / 1024 / 1024)}MB).` };
  }

  return { valid: true };
}
