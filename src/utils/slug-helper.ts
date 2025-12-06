// slug-helper.ts

/**
 * Convert a string to a URL-friendly slug.
 * Example: "The Quick Brown Fox!" => "the-quick-brown-fox"
 */
export function toSlug(text: string): string {
  return text
    .toString()
    .normalize("NFKD") // Normalize accented characters
    .replace(/[\u0300-\u036f]/g, "") // Remove accents
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "") // Remove special chars
    .replace(/\s+/g, "-") // Replace spaces with dashes
    .replace(/-+/g, "-"); // Remove consecutive dashes
}

/**
 * Recover a string from a URL-friendly slug.
 * Example: "the-quick-brown-fox" => "The Quick Brown Fox"
 */
export function fromSlug(slug: string): string {
  return slug
    .replace(/-/g, " ")               // Replace dashes with spaces
    .replace(/\b\w/g, c => c.toUpperCase()); // Capitalize each word
}