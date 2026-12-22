import { useId, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import type { ThemeColors } from '@/kit/theme';

import { t } from '@/lib/i18n';
import { isTimeString } from '@/lib/model';
import { formatTimeInput } from '@/lib/timeInput';

type Props = {
  /** 'HH:mm' 로 가는 중인 입력값. */
  value: string;
  /** formatTimeInput 을 거친 값이 올라온다. */
  onChangeText: (value: string) => void;
  colors: ThemeColors;
  placeholder?: string;
};

/** 시각 직접 입력 칸. 온보딩과 설정 화면이 같은 것을 쓴다. */
export function TimeInput({ value, onChangeText, colors, placeholder }: Props) {
  const hintId = useId();
  const [blurred, setBlurred] = useState(false);
  const impossibleHour = value.length >= 2 && Number(value.slice(0, 2)) > 23;
  // 입력 도중에는 오류를 띄우지 않는다 - 다 채웠거나, 칸을 떠났거나, 이미 불가능한 시일 때만 판정한다.
  const invalid = value !== '' && (value.length === 5 || blurred || impossibleHour) && !isTimeString(value);

  return (
    <View style={styles.block}>
      <TextInput
        value={value}
        onChangeText={(v) => onChangeText(formatTimeInput(v))}
        onFocus={() => setBlurred(false)}
        onBlur={() => setBlurred(true)}
        placeholder={placeholder}
        placeholderTextColor={colors.subtext}
        keyboardType="number-pad"
        maxLength={5}
        // label 은 Android 에서 입력값 대신 읽힐 수 있어, 아래 안내문을 labelledBy 로 잇는다.
        accessibilityLabelledBy={hintId}
        style={[
          styles.input,
          { color: colors.text, borderColor: colors.border, backgroundColor: colors.card },
          invalid ? { borderColor: colors.text, borderWidth: 1 } : null,
        ]}
      />
      {invalid ? (
        <Text
          nativeID={hintId}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={[styles.hint, styles.error, { color: colors.text }]}
        >
          {t('timeInvalid')}
        </Text>
      ) : (
        <Text nativeID={hintId} style={[styles.hint, { color: colors.subtext }]}>
          {t('timeFormatHint')}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: 6,
  },
  input: {
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
    fontSize: 16,
    minHeight: 52,
  },
  hint: {
    fontSize: 13,
    lineHeight: 19,
  },
  error: {
    fontWeight: '600',
  },
});
