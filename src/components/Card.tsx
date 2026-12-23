import type { ReactNode } from 'react';
import { StyleSheet, useColorScheme, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import type { AppColors } from '@/lib/branding';
import { easeOut, motion, radius, shadow, spacing } from '@/lib/tokens';

type Props = Pick<ViewProps, 'accessible' | 'accessibilityRole' | 'accessibilityLabel'> & {
  colors: AppColors;
  /** surface = 흰 카드(기본), muted = 보조 면, accent = 반전 면, notice = 굵은 테두리 안내. */
  variant?: 'surface' | 'muted' | 'accent' | 'notice';
  /** 호출부의 padding/gap 등. 마지막에 병합한다. */
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/** 카드 면의 공통 모양. variant 가 바뀌면 배경색이 이어지며 바뀐다 (오늘 카드의 기록/되돌리기). */
export function Card({ colors, variant = 'surface', style, children, ...accessibility }: Props) {
  const reduced = useReducedMotion();
  const dark = useColorScheme() === 'dark';

  const face = {
    surface: { backgroundColor: colors.card, borderColor: colors.border },
    // 투명 테두리를 남겨 surface 와 오갈 때 크기가 흔들리지 않게 한다.
    muted: { backgroundColor: colors.buttonBg, borderColor: 'transparent' },
    accent: { backgroundColor: colors.accent, borderColor: 'transparent' },
    notice: { backgroundColor: colors.card, borderColor: colors.text },
  }[variant];

  return (
    <Animated.View
      {...accessibility}
      style={[
        styles.card,
        variant === 'notice' ? styles.notice : null,
        variant === 'surface' && !dark ? styles.shadow : null,
        face,
        {
          transitionProperty: 'backgroundColor',
          transitionDuration: reduced ? 0 : motion.base,
          transitionTimingFunction: easeOut,
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  notice: {
    borderRadius: radius.md,
    borderWidth: 2,
  },
  shadow: {
    boxShadow: shadow.card,
  },
});
