// Mirrors the limits of the private "avatars" storage bucket.
export const AVATAR_MAX_BYTES = 5 * 1024 * 1024;

export const AVATAR_EXTENSIONS: Readonly<Record<string, string>> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export const AVATAR_ACCEPT = Object.keys(AVATAR_EXTENSIONS).join(',');
