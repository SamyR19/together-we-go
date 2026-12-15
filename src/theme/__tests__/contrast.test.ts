import { contrastRatio, WCAG_NON_TEXT, WCAG_TEXT } from '../contrast';
import { AVATAR_COLORS } from '@/cloud/rows';

import { darkColors, lightColors, type ColorTokens } from '../tokens';

describe('contrastRatio', () => {
  it('gives 21:1 for black on white', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
  });
  it('gives 1:1 for the same color', () => {
    expect(contrastRatio('#0B6E69', '#0B6E69')).toBeCloseTo(1, 5);
  });
});

// Every pair here is "text color" on "background color" that the app uses.
function textPairs(c: ColorTokens): [string, string, string][] {
  const pairs: [string, string, string][] = [
    ['text on background', c.text, c.background],
    ['text on surface', c.text, c.surface],
    ['text on surfaceMuted', c.text, c.surfaceMuted],
    ['textMuted on background', c.textMuted, c.background],
    ['textMuted on surface', c.textMuted, c.surface],
    ['textMuted on surfaceMuted', c.textMuted, c.surfaceMuted],
    ['onPrimary on primary', c.onPrimary, c.primary],
    ['onPrimary on primaryPressed', c.onPrimary, c.primaryPressed],
    ['onAccent on accent', c.onAccent, c.accent],
    ['onDanger on danger', c.onDanger, c.danger],
    ['danger on surface', c.danger, c.surface],
    ['danger on dangerSoft', c.danger, c.dangerSoft],
    ['primary on surface (link/ghost button)', c.primary, c.surface],
    ['primary on background', c.primary, c.background],
    // Phase 4 additions: chat link tags and linked-message cards sit on surfaceMuted.
    ['primary on surfaceMuted (chat link tag)', c.primary, c.surfaceMuted],
    ['accent on surfaceMuted', c.accent, c.surfaceMuted],
    ['danger on surfaceMuted', c.danger, c.surfaceMuted],
  ];
  for (const [name, s] of Object.entries(c.status)) {
    pairs.push([`status ${name}`, s.fg, s.bg]);
  }
  return pairs;
}

function nonTextPairs(c: ColorTokens): [string, string, string][] {
  return [
    ['borderStrong on surface', c.borderStrong, c.surface],
    ['borderStrong on background', c.borderStrong, c.background],
    ['focusRing on background', c.focusRing, c.background],
    ['focusRing on surface', c.focusRing, c.surface],
  ];
}

describe.each([
  ['light', lightColors],
  ['dark', darkColors],
])('%s theme', (_mode, colors) => {
  it.each(textPairs(colors))('%s passes 4.5:1', (_name, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(WCAG_TEXT);
  });
  it.each(nonTextPairs(colors))('%s passes 3:1', (_name, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(WCAG_NON_TEXT);
  });
});

describe('avatar colors', () => {
  // Initials on small avatars are small text, so each color needs 4.5:1 with white.
  it.each(AVATAR_COLORS)('white on %s passes 4.5:1', (c) => {
    expect(contrastRatio('#FFFFFF', c)).toBeGreaterThanOrEqual(WCAG_TEXT);
  });
});
