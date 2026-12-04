/** Hosted under /public/assets/pixel-avatars (from Pixel Avatars webp pack). */
export const PIXEL_AVATAR_FILES = [
  "avatar-01.webp",
  "avatar-02.webp",
  "avatar-03.webp",
  "avatar-04.webp",
  "avatar-05.webp",
  "avatar-06.webp",
  "avatar-07.webp",
  "avatar-08.webp",
  "avatar-09.webp",
  "avatar-10.webp",
] as const;

const BASE_PATH = "/assets/pixel-avatars";
const FILE_COUNT = PIXEL_AVATAR_FILES.length;

export function pixelAvatarPublicPath(file: (typeof PIXEL_AVATAR_FILES)[number]) {
  return `${BASE_PATH}/${file}`;
}

function seedToIndex(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % FILE_COUNT;
}

function randomIndex(): number {
  if (typeof crypto !== "undefined" && "getRandomValues" in crypto) {
    const value = new Uint32Array(1);
    crypto.getRandomValues(value);
    return value[0]! % FILE_COUNT;
  }
  return Math.floor(Math.random() * FILE_COUNT);
}

/** Stable pick from a seed (e.g. account id or email). */
export function pickPixelAvatarUrlForSeed(seed: string): string {
  return pixelAvatarPublicPath(PIXEL_AVATAR_FILES[seedToIndex(seed)]!);
}

/** Random avatar for new sign-ups. */
export function pickRandomPixelAvatarUrl(): string {
  return pixelAvatarPublicPath(PIXEL_AVATAR_FILES[randomIndex()]!);
}

export function isPixelAvatarUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  return url.startsWith(`${BASE_PATH}/`);
}