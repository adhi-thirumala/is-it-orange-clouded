import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

// Toolbar icons are the 🍊☁️ emoji pair, pre-rendered with Noto Color Emoji
// (see assets/icons/) so the build needs no image tooling or font.

const SIZES = [16, 32, 48, 128];

export function generateIcons(outDir) {
  mkdirSync(outDir, { recursive: true });
  for (const size of SIZES) {
    copyFileSync(
      new URL(`../assets/icons/icon${size}.png`, import.meta.url),
      join(outDir, `icon${size}.png`),
    );
  }
}
