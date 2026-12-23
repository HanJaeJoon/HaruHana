import { PALETTES } from '@/kit/theme';

import { ACCENT, EXTRA, THEME_OVERRIDES } from '../branding';

describe('색 값', () => {
  const values = [ACCENT, THEME_OVERRIDES, EXTRA].flatMap((group) =>
    Object.values(group).flatMap((theme) => Object.values(theme))
  );

  it.each(values)('%s은 #rrggbb 형식의 무채색이다', (value) => {
    // r, g, b 두 자리가 모두 같아야 회색이다.
    expect(value).toMatch(/^#([0-9a-f]{2})\1\1$/);
  });
});

/** 무채색이라 한 채널만 보면 휘도가 나온다 (WCAG 상대 휘도). */
function luminance(hex: string): number {
  const v = parseInt(hex.slice(1, 3), 16) / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

function contrast(a: string, b: string): number {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

describe.each(['light', 'dark'] as const)('%s 대비 하한', (scheme) => {
  // useAppColors 가 만드는 값과 같은 순서로 합친다.
  const colors = {
    ...PALETTES[scheme],
    ...THEME_OVERRIDES[scheme],
    ...EXTRA[scheme],
    accent: ACCENT[scheme].bg,
    onAccent: ACCENT[scheme].fg,
  };

  it.each([
    ['text', 'background', 4.5],
    ['text', 'card', 4.5],
    ['text', 'buttonBg', 4.5],
    ['subtext', 'background', 4.5],
    ['subtext', 'card', 4.5],
    ['subtext', 'buttonBg', 4.5],
    ['faint', 'card', 4.5],
    ['onAccent', 'accent', 4.5],
    ['onAccentMuted', 'accent', 4.5],
    ['outline', 'background', 3],
    ['outline', 'card', 3],
    ['outline', 'buttonBg', 3],
  ] as const)('%s / %s >= %s', (fg, bg, min) => {
    expect(contrast(colors[fg], colors[bg])).toBeGreaterThanOrEqual(min);
  });
});
