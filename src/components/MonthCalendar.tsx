import { StyleSheet, Text, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import type { AppColors } from '@/lib/branding';
import { buildMonthGrid, formatDayLabel, type Month } from '@/lib/calendar';
import { dayOfMonth } from '@/lib/dates';
import { t } from '@/lib/i18n';
import type { DailyRecord } from '@/lib/model';
import { findRecord, isEditable } from '@/lib/records';
import { easeOut, motion, spacing, type } from '@/lib/tokens';

import { PressScale } from './PressScale';

const WEEKDAYS = ['wd0', 'wd1', 'wd2', 'wd3', 'wd4', 'wd5', 'wd6'] as const;

type Props = {
  month: Month;
  /** 활성 목표를 내부에서 읽지 않는다 - 아카이브 상세에 그대로 재사용하기 위한 제약. */
  records: DailyRecord[];
  today: string;
  colors: AppColors;
  /** 날짜를 소리 내어 읽을 때의 표기 언어. */
  locale: string;
  onSelectDay?: (date: string) => void;
  /** 이 날짜보다 앞은 고칠 수 없다. 목표 시작일을 넘긴다. */
  editableFrom?: string;
};

/**
 * 월 달력. 해낸 날만 채운 원으로 표시한다.
 * 못 한 날과 미기록은 빈 칸과 같은 시각 무게로 둔다 - 끊김을 강조하지 않는다.
 */
export function MonthCalendar({ month, records, today, colors, locale, onSelectDay, editableFrom }: Props) {
  const reduced = useReducedMotion();
  const weeks = buildMonthGrid(month);

  return (
    <View>
      {/* 칸의 낭독 라벨에 요일이 들어 있어 머리글은 읽지 않는다. */}
      <View
        style={[styles.week, styles.header]}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      >
        {WEEKDAYS.map((key) => (
          <Text key={key} style={[styles.weekday, { color: colors.subtext }]}>
            {t(key)}
          </Text>
        ))}
      </View>

      {weeks.map((week, index) => (
        <View key={`${month}-w${index}`} style={styles.week}>
          {week.map((date, cellIndex) => {
            if (!date) return <View key={`${month}-w${index}-e${cellIndex}`} style={styles.cell} />;

            const record = findRecord(records, date);
            const done = record?.done === true;
            const isToday = date === today;
            const editable = onSelectDay !== undefined && isEditable(date, today, editableFrom);

            // 못 한 날은 고칠 수 있는 칸에서만 읽는다 - 지난 날은 화면처럼 미기록과 같은 무게로 둔다.
            const status = done ? t('done') : record && editable ? t('notDone') : null;
            const label = [formatDayLabel(date, locale), isToday ? t('navToday') : null, status]
              .filter((part) => part !== null)
              .join(', ');

            const content = (
              // Android가 테두리 없는 칸의 뷰를 생략했다가 다시 만들면서 borderRadius를 빠뜨리므로 생략을 막는다.
              <View
                collapsable={false}
                style={[
                  styles.circle,
                  // 못 한 날과 미기록은 여기서 갈리지 않는다. 테두리는 오늘과 고칠 수 있는 어제에만 있다.
                  isToday
                    ? [styles.today, { borderColor: colors.text }]
                    : editable && !done
                      ? [styles.editable, { borderColor: colors.outline }]
                      : null,
                ]}
              >
                <Animated.View
                  style={[
                    styles.fill,
                    // 오늘은 해낸 뒤에도 고리를 남기고, 채움을 고리 안쪽으로 2dp 띄운다.
                    isToday ? styles.todayFill : null,
                    {
                      backgroundColor: done ? colors.accent : 'transparent',
                      transitionProperty: 'backgroundColor',
                      transitionDuration: reduced ? 0 : motion.fast,
                      transitionTimingFunction: easeOut,
                    },
                  ]}
                />
                {/* 원 크기가 고정이라 두 자리 숫자가 꺾이지 않게 확대를 제한한다. 전체 날짜는 낭독 라벨로 읽힌다. */}
                <Text
                  maxFontSizeMultiplier={1.5}
                  style={[
                    styles.day,
                    done ? styles.doneDay : null,
                    isToday ? (done ? styles.todayDoneDay : styles.todayDay) : null,
                    { color: done ? colors.onAccent : date > today ? colors.faint : colors.text },
                  ]}
                >
                  {dayOfMonth(date)}
                </Text>
              </View>
            );

            // Pressable 은 disabled 를 접근성 상태로 내보내 "비활성 버튼"으로 읽히므로 View 를 쓴다.
            if (!editable) {
              return (
                <View key={date} style={styles.cell} accessible accessibilityRole="text" accessibilityLabel={label}>
                  {content}
                </View>
              );
            }

            return (
              <PressScale
                key={date}
                style={styles.pressCell}
                contentStyle={styles.pressContent}
                // 360dp 폭에서는 칸이 42dp 라 좌우를 넓혀 48dp 를 채운다.
                hitSlop={{ left: 3, right: 3 }}
                accessibilityRole="button"
                accessibilityLabel={label}
                onPress={() => onSelectDay(date)}
              >
                {content}
              </PressScale>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  week: {
    flexDirection: 'row',
  },
  header: {
    marginBottom: spacing.sm,
  },
  weekday: {
    ...type.label,
    flex: 1,
    textAlign: 'center',
  },
  cell: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressCell: {
    flex: 1,
  },
  pressContent: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  today: {
    borderWidth: 2,
  },
  fill: {
    position: 'absolute',
    inset: 0,
    borderRadius: 18,
  },
  todayFill: {
    inset: 2,
  },
  editable: {
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  day: {
    ...type.small,
    fontVariant: ['tabular-nums'],
  },
  doneDay: {
    fontWeight: '600',
  },
  todayDay: {
    fontWeight: '700',
  },
  todayDoneDay: {
    fontWeight: '800',
  },
});
