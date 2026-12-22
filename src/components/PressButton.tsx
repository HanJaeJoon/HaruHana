import { StyleSheet, Text } from 'react-native';

import type { AppColors } from '@/lib/branding';
import { radius, spacing, type } from '@/lib/tokens';

import { PressScale } from './PressScale';

type Props = {
  label: string;
  onPress: () => void;
  colors: AppColors;
  /** filled = 채운 버튼, outline = 외곽선 버튼, text = 밑줄 글자. 상태 구분은 색이 아니라 채움으로 한다. */
  variant?: 'filled' | 'outline' | 'text';
  size?: 'lg' | 'md';
  /** inverse = accent 면 위에 놓일 때. */
  tone?: 'default' | 'inverse';
  disabled?: boolean;
  /** 가로로 나란히 놓일 때 남는 폭을 나눠 갖는다. 숫자는 비율이다. */
  grow?: boolean | number;
  /** 토글 그룹에서 지금 선택된 항목인지. 채움만으로는 스크린 리더에 전달되지 않는다. */
  selected?: boolean;
  /** label 이 글리프("<" 등)라 읽을 이름이 따로 필요할 때만 넘긴다. */
  accessibilityLabel?: string;
};

export function PressButton({
  label,
  onPress,
  colors,
  variant = 'filled',
  size = 'md',
  tone = 'default',
  disabled,
  grow,
  selected,
  accessibilityLabel,
}: Props) {
  const { face, ink } = disabled
    ? { face: { backgroundColor: colors.buttonBg, borderColor: colors.buttonBg }, ink: colors.subtext }
    : buttonColors(colors, variant, tone === 'inverse');

  return (
    <PressScale
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled, selected }}
      style={grow ? { flex: Number(grow) } : null}
      contentStyle={[
        styles.button,
        size === 'lg' ? styles.lg : styles.md,
        variant === 'text' ? styles.textButton : null,
        face,
      ]}
    >
      <Text
        style={[
          styles.label,
          size === 'lg' ? styles.labelLg : null,
          variant === 'text' ? styles.underline : null,
          { color: ink },
        ]}
      >
        {label}
      </Text>
    </PressScale>
  );
}

function buttonColors(colors: AppColors, variant: 'filled' | 'outline' | 'text', inverse: boolean) {
  if (variant === 'filled') {
    const bg = inverse ? colors.onAccent : colors.accent;
    return { face: { backgroundColor: bg, borderColor: bg }, ink: inverse ? colors.accent : colors.onAccent };
  }
  const line = inverse ? colors.onAccentMuted : colors.outline;
  return {
    face: { backgroundColor: 'transparent', borderColor: variant === 'outline' ? line : 'transparent' },
    ink: inverse ? colors.onAccent : colors.text,
  };
}

const styles = StyleSheet.create({
  button: {
    borderRadius: radius.full,
    borderWidth: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  md: {
    minHeight: 48,
  },
  lg: {
    minHeight: 56,
  },
  textButton: {
    paddingHorizontal: spacing.md,
  },
  label: {
    ...type.bodyStrong,
    textAlign: 'center',
  },
  labelLg: {
    fontSize: 17,
  },
  underline: {
    textDecorationLine: 'underline',
  },
});
