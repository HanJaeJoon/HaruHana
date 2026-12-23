import { useId, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { AppColors } from '@/lib/branding';
import { t } from '@/lib/i18n';
import { isTimeString } from '@/lib/model';
import { formatTimeInput } from '@/lib/timeInput';
import { spacing, type } from '@/lib/tokens';

import { TextField } from './TextField';

type Props = {
  /** 'HH:mm' 로 가는 중인 입력값. */
  value: string;
  /** formatTimeInput 을 거친 값이 올라온다. */
  onChangeText: (value: string) => void;
  colors: AppColors;
  placeholder?: string;
  onFocus?: () => void;
};

/** 시각 직접 입력 칸. 온보딩과 설정 화면이 같은 것을 쓴다. */
export function TimeInput({ value, onChangeText, colors, placeholder, onFocus }: Props) {
  const hintId = useId();
  const [blurred, setBlurred] = useState(false);
  const impossibleHour = value.length >= 2 && Number(value.slice(0, 2)) > 23;
  // 입력 도중에는 오류를 띄우지 않는다 - 다 채웠거나, 칸을 떠났거나, 이미 불가능한 시일 때만 판정한다.
  const invalid = value !== '' && (value.length === 5 || blurred || impossibleHour) && !isTimeString(value);

  return (
    <View style={styles.block}>
      <TextField
        value={value}
        onChangeText={(v) => onChangeText(formatTimeInput(v))}
        onFocus={() => {
          setBlurred(false);
          onFocus?.();
        }}
        onBlur={() => setBlurred(true)}
        placeholder={placeholder}
        keyboardType="number-pad"
        maxLength={5}
        // label 은 Android 에서 입력값 대신 읽힐 수 있어, 아래 안내문을 labelledBy 로 잇는다.
        accessibilityLabelledBy={hintId}
        colors={colors}
        invalid={invalid}
      />
      {invalid ? (
        <Text
          nativeID={hintId}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={[type.caption, styles.error, { color: colors.text }]}
        >
          {t('timeInvalid')}
        </Text>
      ) : (
        <Text nativeID={hintId} style={[type.caption, { color: colors.subtext }]}>
          {t('timeFormatHint')}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: spacing.sm,
  },
  error: {
    fontWeight: '600',
  },
});
