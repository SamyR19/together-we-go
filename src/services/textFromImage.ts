/**
 * Reads the text in an image on the phone itself (Apple Vision on
 * iPhone, ML Kit on Android). Returns null where that isn't available,
 * like in Expo Go, so the screen can just hide the button.
 */
type Extractor = { isSupported: boolean; extractTextFromImage: (uri: string) => Promise<string[]> };

let cached: Extractor | null | undefined;
function load(): Extractor | null {
  if (cached !== undefined) return cached;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('expo-text-extractor') as Extractor;
    cached = mod.isSupported ? mod : null;
  } catch {
    cached = null; // Expo Go doesn't include this native module.
  }
  return cached;
}

export function canReadScreenshots(): boolean {
  return load() !== null;
}

export async function textFromImage(uri: string): Promise<string[] | null> {
  const mod = load();
  if (!mod) return null;
  return mod.extractTextFromImage(uri);
}
