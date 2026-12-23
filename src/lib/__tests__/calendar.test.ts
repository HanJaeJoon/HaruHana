import { createI18n } from '@/kit/i18n';

import {
  buildMonthGrid,
  formatDayLabel,
  formatMonthLabel,
  monthDoneCount,
  monthLength,
  shiftMonth,
} from '../calendar';
import { dayOfMonth, monthOf } from '../dates';
import { translations } from '../i18n/translations';

describe('monthLength', () => {
  it('달의 길이를 센다', () => {
    expect(monthLength('2026-08')).toBe(31);
    expect(monthLength('2026-04')).toBe(30);
    expect(monthLength('2026-02')).toBe(28);
    expect(monthLength('2028-02')).toBe(29);
  });
});

describe('shiftMonth', () => {
  it('앞뒤 달로 이동하며 연 경계를 넘는다', () => {
    expect(shiftMonth('2026-08', 1)).toBe('2026-09');
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
  });
});

describe('formatMonthLabel', () => {
  it('로캘에 맞는 연월 표기를 만든다', () => {
    expect(formatMonthLabel('2026-12', 'ko')).toBe('2026년 12월');
    expect(formatMonthLabel('2026-12', 'en')).toBe('December 2026');
  });

  it('1월도 앞 해로 밀리지 않는다', () => {
    expect(formatMonthLabel('2027-01', 'ko')).toBe('2027년 1월');
    expect(formatMonthLabel('2027-01', 'en')).toBe('January 2027');
  });
});

describe('formatDayLabel', () => {
  it('로캘에 맞는 월일과 요일을 만든다', () => {
    expect(formatDayLabel('2026-12-23', 'ko')).toBe('12월 23일 수요일');
    expect(formatDayLabel('2026-12-23', 'en')).toBe('Wednesday, December 23');
  });

  it('1월 1일도 앞날로 밀리지 않는다', () => {
    expect(formatDayLabel('2027-01-01', 'ko')).toBe('1월 1일 금요일');
  });
});

describe('monthDoneCount', () => {
  const records = [
    { date: '2026-07-31', done: true },
    { date: '2026-08-01', done: true },
    { date: '2026-08-02', done: false },
    { date: '2026-08-31', done: true },
    { date: '2027-08-01', done: true },
  ];

  it('그 달에 해낸 날만 센다', () => {
    expect(monthDoneCount(records, '2026-08')).toBe(2);
    expect(monthDoneCount(records, '2026-09')).toBe(0);
  });
});

describe('buildMonthGrid', () => {
  const grid = buildMonthGrid('2026-08');
  const cells = grid.flat();

  it('주 단위로 7칸씩 채운다', () => {
    grid.forEach((week) => expect(week).toHaveLength(7));
  });

  it('그 달의 모든 날을 순서대로 한 번씩 담는다', () => {
    const dates = cells.filter((cell): cell is string => cell !== null);
    expect(dates).toHaveLength(31);
    expect(dates[0]).toBe('2026-08-01');
    expect(dates[30]).toBe('2026-08-31');
    expect(dates.every((d) => monthOf(d) === '2026-08')).toBe(true);
    expect(dates.map(dayOfMonth)).toEqual(Array.from({ length: 31 }, (_, i) => i + 1));
  });

  it('첫날은 그 요일 자리에 놓이고 앞은 빈 칸이다', () => {
    const weekday = new Date(2026, 7, 1).getDay();
    expect(grid[0][weekday]).toBe('2026-08-01');
    expect(grid[0].slice(0, weekday).every((cell) => cell === null)).toBe(true);
  });

  it('마지막 주의 남는 칸은 빈 칸이다', () => {
    const last = grid[grid.length - 1];
    const lastDateIndex = last.findLastIndex((cell) => cell !== null);
    expect(last.slice(lastDateIndex + 1).every((cell) => cell === null)).toBe(true);
  });

  it('2월처럼 짧은 달도 같은 규칙을 따른다', () => {
    const february = buildMonthGrid('2026-02');
    const dates = february.flat().filter((cell): cell is string => cell !== null);
    expect(dates).toHaveLength(28);
    expect(dates[0]).toBe('2026-02-01');
  });
});

it('해낸 일수 문구는 영어에서 1일만 단수로 쓰고 한국어는 그대로다', () => {
  const en = createI18n({ translations, supportedLocales: ['en'], fallbackLocale: 'en' });
  const ko = createI18n({ translations, supportedLocales: ['ko'], fallbackLocale: 'ko' });
  expect(en.t('archiveDays', { days: 1, count: 1 })).toBe('1 day done');
  expect(en.t('archiveDays', { days: 2, count: 2 })).toBe('2 days done');
  expect(ko.t('archiveDays', { days: 1, count: 1 })).toBe('1일 해냄');
});
