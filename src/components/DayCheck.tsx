import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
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
  /** 한 화면에 여러 날이 놓일 때 버튼 이름 앞에 붙여 읽는 날 이름 ("어제" 등). */
  dayName?: string;
};

/**
 * 하루의 이진 체크. 앱은 측정하지 않고 판정은 사용자가 한다.
 * 채운 버튼은 오늘(lg)의 [해냈다] 하나뿐이고, 어제(md)의 [해냈다]와 [못 했다]는 외곽선이다 - 색으로 구분하지 않는다.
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
  dayName,
}: Props) {
  const nameOf = (label: string) => (dayName ? `${dayName}, ${label}` : undefined);

  const mark = (done: boolean) => {
    onMark(done);
    // 누른 버튼이 사라지고 결과 줄로 바뀌므로 스크린 리더에는 결과를 직접 알린다.
    AccessibilityInfo.announceForAccessibility(done ? doneText : notDoneText);
  };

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
        <PressButton
          label={t('undo')}
          accessibilityLabel={nameOf(t('undo'))}
          onPress={onUndo}
          colors={colors}
          variant="text"
          tone={tone}
        />
      </Animated.View>
    );
  }

  return (
    <View style={styles.row}>
      <PressButton
        label={t('done')}
        accessibilityLabel={nameOf(t('done'))}
        onPress={() => mark(true)}
        colors={colors}
        variant={size === 'lg' ? 'filled' : 'outline'}
        size={size}
        tone={tone}
        grow={1.6}
      />
      <PressButton
        label={t('notDone')}
        accessibilityLabel={nameOf(t('notDone'))}
        onPress={() => mark(false)}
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
    // 큰 글꼴에서는 되돌리기가 다음 줄로 내려가 문구 칸을 넓게 남긴다.
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.md,
  },
  marked: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 140,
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
