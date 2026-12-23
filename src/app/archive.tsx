import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAppColors } from '@/lib/branding';
import { useHabit } from '@/lib/habitContext';
import { t } from '@/lib/i18n';
import { doneCount } from '@/lib/records';
import { radius, spacing, type } from '@/lib/tokens';

import { Card } from '@/components/Card';
import { TabIcon } from '@/components/TabIcon';

/**
 * 지난 목표의 성공 목록. v1 은 카드 요약까지만 보여준다.
 * 기록(records)까지 저장돼 있으므로 지난 목표 달력은 v2 에서 MonthCalendar 에 넘기면 붙는다.
 */
export default function Archive() {
  const colors = useAppColors();
  const { archive } = useHabit();

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>
        {t('archiveTitle')}
      </Text>

      {archive.length === 0 && (
        <View style={styles.empty}>
          <View style={[styles.emptyIcon, { backgroundColor: colors.buttonBg }]}>
            <TabIcon name="archive" size={36} color={colors.subtext} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>{t('archiveEmpty')}</Text>
          <Text style={[styles.emptyHint, { color: colors.subtext }]}>{t('archiveEmptyHint')}</Text>
        </View>
      )}

      {archive.map((entry) => {
        const achieved = entry.outcome === 'achieved';
        return (
          <Card key={entry.goal.id} accessible colors={colors} style={styles.card}>
            <View style={styles.cardHeader}>
              {/* 달성/마감은 색이 아니라 채움과 외곽선으로 가른다. */}
              <View
                style={[
                  styles.badge,
                  achieved
                    ? { backgroundColor: colors.accent, borderColor: colors.accent }
                    : { borderColor: colors.outline },
                ]}
              >
                <Text style={[styles.label, { color: achieved ? colors.onAccent : colors.text }]}>
                  {achieved ? t('archiveAchieved') : t('archiveClosed')}
                </Text>
              </View>
              {entry.goal.area && (
                <Text style={[styles.label, styles.area, { color: colors.subtext }]}>
                  {t(`area_${entry.goal.area}`)}
                </Text>
              )}
            </View>
            <Text style={[styles.goalTitle, { color: colors.text }]}>{entry.goal.title}</Text>
            <Text style={[styles.oneThing, { color: colors.subtext }]}>{entry.goal.oneThing}</Text>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.cardFooter}>
              <Text style={[styles.days, { color: colors.text }]}>
                {t('archiveDays', { days: doneCount(entry.records) })}
              </Text>
              <Text style={[styles.period, { color: colors.subtext }]}>
                {t('archivePeriod', { from: entry.goal.createdAt, to: entry.closedAt })}
              </Text>
            </View>
          </Card>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.xl,
    gap: spacing.xxl,
  },
  title: {
    ...type.title,
  },
  empty: {
    // content 의 gap 과 합쳐 제목 아래 48 을 띄운다.
    paddingTop: spacing.huge - spacing.xxl,
    paddingHorizontal: spacing.xxl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyIcon: {
    width: 88,
    height: 88,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyTitle: {
    ...type.subtitle,
    textAlign: 'center',
  },
  emptyHint: {
    ...type.small,
    textAlign: 'center',
  },
  card: {
    gap: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  badge: {
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: spacing.xs,
  },
  label: {
    ...type.label,
  },
  area: {
    flexShrink: 1,
    textAlign: 'right',
  },
  goalTitle: {
    ...type.subtitle,
  },
  oneThing: {
    ...type.small,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  cardFooter: {
    flexDirection: 'row',
    // 큰 글꼴에서 한 줄에 안 들어가면 기간이 아랫줄로 내려간다.
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    columnGap: spacing.md,
    rowGap: spacing.xs,
  },
  days: {
    ...type.headline,
    fontVariant: ['tabular-nums'],
  },
  period: {
    ...type.caption,
    fontVariant: ['tabular-nums'],
  },
});
