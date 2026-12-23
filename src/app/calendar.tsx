import { Redirect } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAppColors } from '@/lib/branding';
import { formatDayLabel, formatMonthLabel, monthDoneCount, shiftMonth } from '@/lib/calendar';
import { monthOf, shiftDays } from '@/lib/dates';
import { useHabit } from '@/lib/habitContext';
import { appLocale, t } from '@/lib/i18n';
import { findRecord, isEditable } from '@/lib/records';
import { radius, spacing, type } from '@/lib/tokens';
import { useToday } from '@/lib/useToday';

import { Card } from '@/components/Card';
import { ChevronGlyph, IconButton } from '@/components/Glyph';
import { MonthCalendar } from '@/components/MonthCalendar';

export default function Calendar() {
  const colors = useAppColors();
  const today = useToday();
  const { status, goal, records, mark, unmark } = useHabit();
  const [month, setMonth] = useState(() => monthOf(today));

  if (status === 'loading') {
    return <View style={[styles.screen, { backgroundColor: colors.background }]} />;
  }
  if (status === 'onboarding' || !goal) {
    return <Redirect href="/onboarding" />;
  }

  // 목표를 시작한 달보다 앞으로는 볼 것이 없다.
  const firstMonth = monthOf(goal.createdAt);
  const canGoBack = month > firstMonth;
  const canGoForward = month < monthOf(today);

  // 탭은 오늘/어제만 열려 있다. 세 상태를 순환한다: 미기록 -> 해냈다 -> 못 했다 -> 미기록.
  const cycle = (date: string) => {
    if (!isEditable(date, today, goal.createdAt)) return;
    const record = findRecord(records, date);
    if (!record) return mark(date, true);
    if (record.done) return mark(date, false);
    return unmark(date);
  };

  const monthDone = monthDoneCount(records, month);
  const yesterday = shiftDays(today, -1);
  const editableDays = [
    // 목표를 시작하기 전의 어제는 기록할 날이 아니다.
    ...(goal.createdAt <= yesterday ? [{ date: yesterday, name: t('calendarYesterday') }] : []),
    { date: today, name: t('navToday') },
  ];

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[styles.month, { color: colors.text }]}>
            {formatMonthLabel(month, appLocale)}
          </Text>
          {/* "0일 해냄"은 못 한 것을 강조하는 말로 읽혀 그리지 않는다. */}
          {monthDone > 0 && (
            <Text style={[styles.monthDone, { color: colors.subtext }]}>
              {t('archiveDays', { days: monthDone, count: monthDone })}
            </Text>
          )}
        </View>
        <View style={styles.headerButtons}>
          <IconButton
            accessibilityLabel={t('calendarPrevMonth')}
            onPress={() => setMonth(shiftMonth(month, -1))}
            colors={colors}
            disabled={!canGoBack}
          >
            <ChevronGlyph direction="left" color={colors.text} />
          </IconButton>
          <IconButton
            accessibilityLabel={t('calendarNextMonth')}
            onPress={() => setMonth(shiftMonth(month, 1))}
            colors={colors}
            disabled={!canGoForward}
          >
            <ChevronGlyph direction="right" color={colors.text} />
          </IconButton>
        </View>
      </View>

      <Card colors={colors} style={styles.calendarCard}>
        <MonthCalendar
          month={month}
          records={records}
          today={today}
          colors={colors}
          locale={appLocale}
          editableFrom={goal.createdAt}
          onSelectDay={cycle}
        />
      </Card>

      <Card colors={colors} variant="muted" style={styles.info}>
        <Text style={[styles.hint, { color: colors.subtext }]}>{t('calendarEditHint')}</Text>
        {editableDays.map(({ date, name }) => {
          const record = findRecord(records, date);
          const done = record?.done === true;
          const day = `${name}, ${formatDayLabel(date, appLocale)}`;
          const state = done ? t('done') : record ? t('notDone') : t('calendarNoRecord');
          return (
            <View
              key={date}
              style={styles.dayRow}
              accessible
              accessibilityRole="text"
              accessibilityLabel={`${day}, ${state}`}
            >
              <Text style={[styles.day, { color: colors.text }]}>{day}</Text>
              <Text style={[styles.state, done ? styles.stateDone : null, { color: done ? colors.text : colors.subtext }]}>
                {state}
              </Text>
            </View>
          );
        })}
      </Card>

      <View style={styles.oneThing}>
        <Text style={[styles.label, { color: colors.subtext }]}>{t('oneThingLabel')}</Text>
        <Text style={[styles.oneThingText, { color: colors.text }]}>{goal.oneThing}</Text>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerText: {
    // 긴 영문 월 이름과 큰 글꼴이 이동 버튼을 화면 밖으로 밀지 않게 한다.
    flexShrink: 1,
    gap: spacing.xs,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  month: {
    ...type.title,
  },
  monthDone: {
    ...type.small,
    fontVariant: ['tabular-nums'],
  },
  calendarCard: {
    padding: spacing.md,
  },
  info: {
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  hint: {
    ...type.caption,
  },
  dayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  day: {
    ...type.small,
    flexShrink: 1,
  },
  state: {
    ...type.small,
  },
  stateDone: {
    fontWeight: '600',
  },
  oneThing: {
    gap: spacing.xs,
  },
  label: {
    ...type.label,
  },
  oneThingText: {
    ...type.body,
  },
});
