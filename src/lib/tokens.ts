// 크기, 간격, 모션 토큰. 색은 여기에 두지 않는다 (branding.ts 의 AppColors 에서 고른다).

import type { TextStyle } from 'react-native';
import { cubicBezier } from 'react-native-reanimated';

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32, huge: 48 } as const;

export const radius = { sm: 10, md: 14, lg: 20, full: 999 } as const;

export const type = {
  display: { fontSize: 56, lineHeight: 60, fontWeight: '800', letterSpacing: -1.5, fontVariant: ['tabular-nums'] },
  title: { fontSize: 28, lineHeight: 36, fontWeight: '700', letterSpacing: -0.4 },
  headline: { fontSize: 24, lineHeight: 32, fontWeight: '700', letterSpacing: -0.3 },
  subtitle: { fontSize: 18, lineHeight: 26, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  bodyStrong: { fontSize: 16, lineHeight: 24, fontWeight: '600' },
  small: { fontSize: 14, lineHeight: 20, fontWeight: '400' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  label: { fontSize: 12, lineHeight: 16, fontWeight: '600', letterSpacing: 0.6, textTransform: 'uppercase' },
} satisfies Record<string, TextStyle>;

export const motion = { fast: 120, base: 200, slow: 400 } as const;

/** Reanimated CSS transition 의 transitionTimingFunction 에 넣는다. */
export const easeOut = cubicBezier(0.23, 1, 0.32, 1);

/** 라이트 카드에만 쓴다. 다크는 그림자 없이 면 차이로 구분한다. */
export const shadow = { card: '0 1px 2px rgba(0, 0, 0, 0.06)' } as const;
