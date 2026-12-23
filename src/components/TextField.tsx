import { useState, type ComponentPropsWithRef } from 'react';
import { StyleSheet, TextInput } from 'react-native';

import type { AppColors } from '@/lib/branding';
import { radius, spacing, type } from '@/lib/tokens';

export type TextFieldProps = ComponentPropsWithRef<typeof TextInput> & {
  colors: AppColors;
  /** 값이 틀렸음을 테두리 굵기로 보인다. 이유는 호출부가 문구로 알린다. */
  invalid?: boolean;
  size?: 'lg' | 'md';
};

/** 입력 칸의 공통 모양. 포커스와 오류는 색이 아니라 테두리 굵기로 구분한다. */
export function TextField({ colors, invalid, size = 'md', style, onFocus, onBlur, ...input }: TextFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <TextInput
      {...input}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      placeholderTextColor={colors.subtext}
      style={[
        styles.input,
        size === 'lg' ? styles.lg : null,
        // 빈 칸의 placeholder 까지 굵으면 이미 입력한 값처럼 보인다.
        size === 'lg' && input.value ? styles.lgFilled : null,
        { color: colors.text, borderColor: colors.outline, backgroundColor: colors.card },
        focused || invalid ? [styles.strong, { borderColor: colors.text }] : null,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    ...type.body,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    borderWidth: 1,
    padding: spacing.lg,
    minHeight: 56,
  },
  lg: {
    fontSize: 20,
    lineHeight: 28,
  },
  lgFilled: {
    fontWeight: '600',
  },
  strong: {
    borderWidth: 2,
    // 굵어진 테두리만큼 줄여 글자가 움직이지 않게 한다.
    padding: spacing.lg - 1,
  },
});
