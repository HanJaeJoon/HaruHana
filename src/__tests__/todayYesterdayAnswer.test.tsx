import { Text } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import Today from '@/app/index';
import { PressButton } from '@/components/PressButton';
import { t } from '@/lib/i18n';
import type { DailyRecord } from '@/lib/model';

let mockInitialRecords: DailyRecord[] = [];
let mockToday = '2026-08-20';

jest.mock('expo-router', () => ({ Redirect: () => null }));
jest.mock('@/lib/useToday', () => ({ useToday: () => mockToday }));
jest.mock('@/lib/habitContext', () => {
  const { useState } = jest.requireActual<typeof import('react')>('react');
  return {
    useHabit: () => {
      const [records, setRecords] = useState(mockInitialRecords);
      return {
        status: 'ready',
        goal: { id: 'g1', title: '목표', area: 'job', oneThing: '하나', createdAt: '2026-06-01' },
        records,
        settings: { notificationTime: null, celebrated66: false },
        reminderStatus: null,
        mark: (date: string, done: boolean) => setRecords((prev) => [...prev, { date, done }]),
        unmark: (date: string) => setRecords((prev) => prev.filter((record) => record.date !== date)),
        markCelebrated: jest.fn(),
      };
    },
  };
});

let renderer: ReactTestRenderer;

beforeEach(() => {
  mockInitialRecords = [];
  mockToday = '2026-08-20';
});

afterEach(() => act(() => renderer.unmount()));

function render() {
  act(() => {
    renderer = create(<Today />);
  });
}

const hasText = (text: string) => renderer.root.findAllByType(Text).some((node) => node.props.children === text);

/** 어제 카드가 오늘 카드보다 위에 있어 같은 라벨 중 첫 번째가 어제 것이다. */
function press(label: string) {
  const button = renderer.root.findAllByType(PressButton).find((node) => node.props.label === label);
  act(() => button!.props.onPress());
}

test.each([
  ['done', 'yesterdayMarkedDone'],
  ['notDone', 'yesterdayMarkedNotDone'],
] as const)('어제 질문에 %s 로 답하면 기록 확인이 남고 되돌리면 다시 묻는다', (answer, marked) => {
  render();
  press(t(answer));
  expect(hasText(t(marked))).toBe(true);
  expect(hasText(t('yesterdayQuestion'))).toBe(false);

  press(t('undo'));
  expect(hasText(t(marked))).toBe(false);
  expect(hasText(t('yesterdayQuestion'))).toBe(true);
});

test('다른 곳에서 어제를 기록했으면 카드가 없다', () => {
  mockInitialRecords = [{ date: '2026-08-19', done: true }];
  render();
  expect(hasText(t('yesterdayMarkedDone'))).toBe(false);
  expect(hasText(t('yesterdayQuestion'))).toBe(false);
});

test('날짜가 바뀌면 답한 기억을 버리고 새 어제를 본다', () => {
  mockInitialRecords = [{ date: '2026-08-20', done: true }];
  render();
  press(t('done'));
  mockToday = '2026-08-21';
  act(() => renderer.update(<Today />));
  expect(hasText(t('yesterdayMarkedDone'))).toBe(false);
  expect(hasText(t('yesterdayQuestion'))).toBe(false);
});
