import { Redirect } from 'expo-router';
import { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAppColors } from '@/lib/branding';
import { formatDayLabel } from '@/lib/calendar';
import { shiftDays } from '@/lib/dates';
import { appLocale, t } from '@/lib/i18n';
import { findRecord, journeyProgress, monthDensity } from '@/lib/records';
import { useHabit } from '@/lib/habitContext';
import { radius, spacing, type } from '@/lib/tokens';
import { useToday } from '@/lib/useToday';

import { Card } from '@/components/Card';
import { DayCheck } from '@/components/DayCheck';
import { JourneyBar } from '@/components/JourneyBar';
import { PressButton } from '@/components/PressButton';

export default function Today() {
  const colors = useAppColors();
  const today = useToday();
  const { status, goal, records, settings, reminderStatus, mark, unmark, markCelebrated } = useHabit();
  // 이 화면에서 답한 어제의 날짜. 저장하지 않으며, 날짜가 바뀌면 비교가 어긋나 저절로 버려진다.
  const [answeredDate, setAnsweredDate] = useState<string | null>(null);

  if (status === 'loading') {
    return <View style={[styles.screen, { backgroundColor: colors.background }]} />;
  }
  if (status === 'onboarding' || !goal) {
    return <Redirect href="/onboarding" />;
  }

  const yesterday = shiftDays(today, -1);
  const todayRecord = findRecord(records, today);
  const doneToday = todayRecord?.done === true;
  const yesterdayRecord = findRecord(records, yesterday);
  // 목표를 만들기 전날은 물을 것이 없다. 방금 답한 카드는 되돌릴 수 있게 남긴다.
  const showYesterday = goal.createdAt <= yesterday && (!yesterdayRecord || answeredDate === yesterday);
  const progress = journeyProgress(records);
  const density = monthDensity(records, today);
  const celebrate = progress.reached && !settings.celebrated66;
  const reminderDenied =
    settings.notificationTime !== null &&
    (reminderStatus === 'permission-denied' || reminderStatus === 'permission-blocked');

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
    >
      <Text style={[type.small, { color: colors.subtext }]}>{formatDayLabel(today, appLocale)}</Text>

      {celebrate && (
        <Card colors={colors} variant="accent" style={styles.celebration}>
          <Text accessibilityRole="header" style={[type.display, { color: colors.onAccent }]}>
            {t('celebrationTitle')}
          </Text>
          <Text style={[type.body, { color: colors.onAccentMuted }]}>{t('celebrationBody')}</Text>
          <PressButton label={t('celebrationClose')} onPress={markCelebrated} colors={colors} tone="inverse" />
        </Card>
      )}

      {showYesterday && (
        <Card colors={colors} variant="muted" style={styles.yesterday}>
          {!yesterdayRecord && (
            <Text style={[type.bodyStrong, { color: colors.text }]}>{t('yesterdayQuestion')}</Text>
          )}
          <DayCheck
            record={yesterdayRecord}
            onMark={(done) => {
              setAnsweredDate(yesterday);
              mark(yesterday, done);
            }}
            onUndo={() => {
              setAnsweredDate(null);
              unmark(yesterday);
            }}
            colors={colors}
            doneText={t('yesterdayMarkedDone')}
            notDoneText={t('yesterdayMarkedNotDone')}
            dayName={t('calendarYesterday')}
            size="md"
          />
        </Card>
      )}

      <View style={styles.goalBlock}>
        <View style={styles.goalMeta}>
          <Text style={[type.label, { color: colors.subtext }]}>{t('goalLabel')}</Text>
          {goal.area && (
            <Text
              accessibilityLabel={`${t('settingsGoalArea')}: ${t(`area_${goal.area}`)}`}
              style={[type.label, { color: colors.subtext }]}
            >
              {t(`area_${goal.area}`)}
            </Text>
          )}
        </View>
        <Text accessibilityRole="header" style={[type.subtitle, { color: colors.text }]}>
          {goal.title}
        </Text>
      </View>

      {reminderDenied && (
        <Card colors={colors} variant="muted" style={styles.notice}>
          <Text
            onPress={() => void Linking.openSettings()}
            accessibilityRole="button"
            accessibilityHint={t('settingsNotificationOpenAppInfo')}
            style={[type.small, styles.noticeLink, { color: colors.text }]}
          >
            {t('todayReminderDenied')}
          </Text>
        </Card>
      )}

      <Card colors={colors} variant={doneToday ? 'accent' : 'surface'}>
        <Text style={[type.label, { color: doneToday ? colors.onAccentMuted : colors.subtext }]}>
          {t('oneThingLabel')}
        </Text>
        <Text style={[type.headline, { color: doneToday ? colors.onAccent : colors.text }]}>{goal.oneThing}</Text>
        <DayCheck
          record={todayRecord}
          onMark={(done) => mark(today, done)}
          onUndo={() => unmark(today)}
          colors={colors}
          doneText={t('markedDone')}
          notDoneText={t('markedNotDone')}
          size="lg"
          tone={doneToday ? 'inverse' : 'default'}
        />
      </Card>

      <View style={styles.progressBlock}>
        <JourneyBar
          doneDays={progress.doneDays}
          target={progress.target}
          reached={progress.reached}
          colors={colors}
        />
        <Text style={[type.small, styles.density, { color: colors.subtext }]}>
          {t('monthDensity', { done: density.done, total: density.total })}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: spacing.xl,
    gap: spacing.xxl,
  },
  celebration: {
    padding: spacing.xxl,
  },
  yesterday: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  goalBlock: {
    gap: spacing.xs,
  },
  goalMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: spacing.md,
  },
  notice: {
    borderRadius: radius.md,
    padding: 0,
  },
  noticeLink: {
    // 여백을 카드가 아니라 글자에 두어 블록 전체가 눌리고, 한 줄이어도 터치 높이 48dp 이상이다.
    padding: spacing.lg,
    textDecorationLine: 'underline',
  },
  progressBlock: {
    gap: spacing.md,
  },
  density: {
    fontVariant: ['tabular-nums'],
  },
});
