import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import type { ThemeColors } from '@/kit/theme';

import { buildMonthGrid, type Month } from '@/lib/calendar';
import { dayOfMonth } from '@/lib/dates';
import { t } from '@/lib/i18n';
import type { DailyRecord } from '@/lib/model';
import { findRecord, isEditable } from '@/lib/records';

const WEEKDAYS = ['wd0', 'wd1', 'wd2', 'wd3', 'wd4', 'wd5', 'wd6'] as const;

type Props = {
  month: Month;
  /** 활성 목표를 내부에서 읽지 않는다 - 아카이브 상세에 그대로 재사용하기 위한 제약. */
  records: DailyRecord[];
  today: string;
  colors: ThemeColors;
  accentColor: string;
  onSelectDay?: (date: string) => void;
};

/**
 * 월 달력. 해낸 날만 채운 점으로 표시한다.
 * 못 한 날과 미기록은 빈 칸과 같은 시각 무게로 둔다 - 끊김을 강조하지 않는다.
 */
export function MonthCalendar({ month, records, today, colors, accentColor, onSelectDay }: Props) {
  const weeks = buildMonthGrid(month);

  return (
    <View>
      <View style={[styles.week, styles.header]}>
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
            const editable = onSelectDay !== undefined && isEditable(date, today);

            // 못 한 날은 고칠 수 있는 칸에서만 읽는다 - 지난 날은 화면처럼 미기록과 같은 무게로 둔다.
            const status = record?.done ? t('done') : record && editable ? t('notDone') : null;
            const label = status ? `${date}, ${status}` : date;

            const content = (
              <>
                <Text
                  style={[
                    styles.day,
                    date === today ? styles.today : null,
                    { color: date === today ? colors.text : colors.subtext },
                  ]}
                >
                  {dayOfMonth(date)}
                </Text>
                <View
                  style={[
                    styles.dot,
                    record?.done
                      ? { backgroundColor: accentColor }
                      : editable
                        ? { borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth }
                        : null,
                  ]}
                />
              </>
            );

            // TouchableOpacity 는 disabled 를 접근성 상태로 내보내 "비활성 버튼"으로 읽히므로 View 를 쓴다.
            if (!editable) {
              return (
                <View key={date} style={styles.cell} accessible accessibilityRole="text" accessibilityLabel={label}>
                  {content}
                </View>
              );
            }

            return (
              <TouchableOpacity
                key={date}
                style={styles.cell}
                accessibilityRole="button"
                accessibilityLabel={label}
                onPress={() => onSelectDay(date)}
              >
                {content}
              </TouchableOpacity>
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
    marginBottom: 6,
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontSize: 11,
  },
  cell: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    gap: 4,
  },
  day: {
    fontSize: 13,
  },
  today: {
    fontWeight: '700',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
