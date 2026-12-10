// The portrait shown in the home page "About us" section. The admin can upload
// a new one from Admin → Profile; its public URL is kept in admin_settings
// under ABOUT_PHOTO_KEY. With no upload, the photo bundled with the site shows.

export const ABOUT_PHOTO_KEY = "aboutPhotoUrl";
export const DEFAULT_ABOUT_PHOTO = "/plamen.jpeg";
export const ABOUT_PHOTO_MAX_MB = 10;
export const ABOUT_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Reads a stored setting value (a JSON string) as a photo URL, or null. */
export function parseAboutPhotoValue(value: unknown): string | null {
  if (typeof value !== "string" || !value) return null;
  let url: unknown = value;
  try {
    url = JSON.parse(value);
  } catch {
    // Stored as plain text; use it as is.
  }
  return typeof url === "string" && /^https:\/\//.test(url) ? url : null;
}
