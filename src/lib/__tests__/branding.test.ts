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
