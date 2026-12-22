import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';

import type { AppColors } from '@/lib/branding';
import { t } from '@/lib/i18n';
import type { DailyRecord } from '@/lib/model';
import { motion, spacing, type } from '@/lib/tokens';

import { CheckGlyph, DashGlyph } from './Glyph';
import { PressButton } from './PressButton';

type Props = {
  record: DailyRecord | undefined;
  onMark: (done: boolean) => void;
  onUndo: () => void;
  colors: AppColors;
  /** 기록이 남은 뒤 보여줄 문구. 어제 프롬프트와 오늘 카드가 다른 문구를 쓴다. */
  doneText: string;
  notDoneText: string;
  /** 오늘 = lg, 어제 = md. */
  size?: 'lg' | 'md';
  /** inverse = 카드가 accent 면일 때. */
  tone?: 'default' | 'inverse';
};

/**
 * 하루의 이진 체크. 앱은 측정하지 않고 판정은 사용자가 한다.
 * [해냈다]는 채운 버튼, [못 했다]는 외곽선 버튼 - 색으로 구분하지 않는다.
 */
export function DayCheck({
  record,
  onMark,
  onUndo,
  colors,
  doneText,
  notDoneText,
  size = 'md',
  tone = 'default',
}: Props) {
  if (record) {
    const inverse = tone === 'inverse';
    const ink = inverse ? colors.onAccent : colors.text;
    return (
      <Animated.View
        entering={FadeIn.duration(motion.base).reduceMotion(ReduceMotion.System)}
        style={styles.markedRow}
      >
        {record.done ? (
          <View style={[styles.status, { backgroundColor: inverse ? colors.onAccent : colors.accent }]}>
            <CheckGlyph size={18} color={inverse ? colors.accent : colors.onAccent} />
          </View>
        ) : (
          <View
            style={[
              styles.status,
              styles.statusOutline,
              { borderColor: inverse ? colors.onAccentMuted : colors.outline },
            ]}
          >
            <DashGlyph size={18} color={ink} />
          </View>
        )}
        <Text style={[record.done ? type.bodyStrong : type.body, styles.marked, { color: ink }]}>
          {record.done ? doneText : notDoneText}
        </Text>
        <PressButton label={t('undo')} onPress={onUndo} colors={colors} variant="text" tone={tone} />
      </Animated.View>
    );
  }

  return (
    <View style={styles.row}>
      <PressButton label={t('done')} onPress={() => onMark(true)} colors={colors} size={size} tone={tone} grow={1.6} />
      <PressButton
        label={t('notDone')}
        onPress={() => onMark(false)}
        colors={colors}
        variant="outline"
        size={size}
        tone={tone}
        grow
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  markedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  marked: {
    flex: 1,
  },
  status: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusOutline: {
    borderWidth: 1,
  },
});
