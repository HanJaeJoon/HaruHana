import { StyleSheet, Text, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import type { AppColors } from '@/lib/branding';
import { t } from '@/lib/i18n';
import { easeOut, motion, radius, spacing, type } from '@/lib/tokens';

type Props = {
  doneDays: number;
  target: number;
  reached: boolean;
  colors: AppColors;
};

/**
 * 누적 진행 표시. 채운 길이가 진행이고 색은 쓰지 않는다.
 * 66일에 도달하면 바를 걷고 누적 일수만 남긴다 (끝없는 사슬로 만들지 않는다).
 */
export function JourneyBar({ doneDays, target, reached, colors }: Props) {
  const reduced = useReducedMotion();
  const ratio = Math.min(doneDays / target, 1);

  return (
    <View
      style={styles.block}
      accessible
      accessibilityLabel={
        reached
          ? t('cumulative', { days: doneDays })
          : `${t('journeyLabel')} ${t('journeyValue', { done: doneDays, target })}`
      }
    >
      <Text style={[type.label, { color: colors.subtext }]}>{t(reached ? 'cumulativeLabel' : 'journeyLabel')}</Text>
      <View style={styles.row}>
        <Text style={[type.display, { color: colors.text }]}>{doneDays}</Text>
        <Text style={[type.subtitle, { color: colors.subtext }]}>
          {reached ? t('daysUnit') : t('journeyTarget', { target })}
        </Text>
      </View>
      {!reached && (
        <View style={[styles.track, { backgroundColor: colors.buttonBg }]}>
          <Animated.View
            style={[
              styles.fill,
              {
                width: `${ratio * 100}%`,
                backgroundColor: colors.accent,
                transitionProperty: 'width',
                transitionDuration: reduced ? 0 : motion.slow,
                transitionTimingFunction: easeOut,
              },
            ]}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    // 글꼴을 크게 키우면 단위가 다음 줄로 내려간다.
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: spacing.sm,
  },
  track: {
    height: 8,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: radius.full,
  },
});
