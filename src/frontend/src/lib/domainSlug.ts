/**
 * Domain slug utility for sanitizing and validating domain/slug inputs.
 * Ensures slugs meet the 5-50 character constraint and contain only [a-z0-9-].
 */

/**
 * Sanitizes a string into a valid domain slug.
 * - Converts to lowercase
 * - Replaces spaces and invalid characters with hyphens
 * - Removes consecutive hyphens
 * - Trims leading/trailing hyphens
 * - Truncates to 50 characters
 */
export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    // Replace spaces and invalid characters with hyphens
    .replace(/[^a-z0-9-]+/g, '-')
    // Remove consecutive hyphens
    .replace(/-+/g, '-')
    // Remove leading/trailing hyphens
    .replace(/^-+|-+$/g, '')
    // Truncate to 50 characters
    .slice(0, 50)
    // Remove trailing hyphen if truncation created one
    .replace(/-+$/, '');
}

/**
 * Validates if a slug meets the domain requirements:
 * - Between 5 and 50 characters
 * - Contains only lowercase letters, numbers, and hyphens
 */
export function isValidSlug(slug: string): boolean {
  if (slug.length < 5 || slug.length > 50) {
    return false;
  }
  return /^[a-z0-9-]+$/.test(slug);
}

/**
 * Generates a safe default slug when sanitization fails to produce a valid slug.
 * Uses a deterministic fallback based on timestamp.
 */
export function getSafeDefaultSlug(): string {
  const timestamp = Date.now().toString(36);
  return `valentine-${timestamp}`;
}

/**
 * Sanitizes and validates a slug, returning a valid slug or a safe default.
 * This is the main function to use when processing user input or generating slugs.
 */
export function ensureValidSlug(input: string): string {
  const sanitized = sanitizeSlug(input);
  
  if (isValidSlug(sanitized)) {
    return sanitized;
  }
  
  // If sanitized slug is too short, try padding with a suffix
  if (sanitized.length > 0 && sanitized.length < 5) {
    const padded = `${sanitized}-love`;
    if (isValidSlug(padded)) {
      return padded;
    }
  }
  
  // Fall back to safe default
  return getSafeDefaultSlug();
}
