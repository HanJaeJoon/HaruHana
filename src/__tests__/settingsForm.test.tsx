import { AccessibilityInfo } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import Settings from '@/app/settings';
import { AreaPicker } from '@/components/AreaPicker';
import { GoalTitleInput } from '@/components/GoalTitleInput';
import { PressButton } from '@/components/PressButton';
import { TextField } from '@/components/TextField';
import { t } from '@/lib/i18n';
import type { Goal } from '@/lib/model';

const GOAL: Goal = { id: 'g1', title: '목표', area: 'job', oneThing: '하나', createdAt: '2026-06-01' };

let mockHabit: Record<string, unknown>;

jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }) }));
jest.mock('expo-router', () => ({ Redirect: () => null, useRouter: () => ({ replace: jest.fn() }) }));
jest.mock('@/kit/ads/consent', () => ({ usePrivacyOptionsRequired: () => false, showPrivacyOptions: jest.fn() }));
jest.mock('@/lib/habitContext', () => ({ useHabit: () => mockHabit }));

let renderer: ReactTestRenderer;
let announce: jest.SpyInstance;

const setGoal = (patch: Partial<Goal>) => {
  mockHabit = { ...mockHabit, goal: { ...(mockHabit.goal as Goal), ...patch } };
};
const rerender = () => act(() => renderer.update(<Settings />));
const titleInput = () => renderer.root.findByType(GoalTitleInput);
const oneThingInput = () =>
  renderer.root.findAllByType(TextField).find((node) => node.props.accessibilityLabelledBy === 'settings-one-thing-label')!;
const button = (label: string) => renderer.root.findAllByType(PressButton).find((node) => node.props.label === label);

beforeEach(() => {
  announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
  mockHabit = {
    status: 'loading',
    goal: null,
    settings: { notificationTime: null, celebrated66: false },
    reminderStatus: 'off',
    updateGoal: setGoal,
    updateOneThing: (oneThing: string) => setGoal({ oneThing }),
  };
  act(() => {
    renderer = create(<Settings />);
  });
  mockHabit = { ...mockHabit, status: 'ready', goal: GOAL };
  rerender();
});

afterEach(() => {
  act(() => renderer.unmount());
  announce.mockRestore();
});

test('로딩 중에 직접 들어와도 준비된 뒤 입력 칸이 저장값으로 채워진다', () => {
  expect(titleInput().props.value).toBe('목표');
  expect(renderer.root.findByType(AreaPicker).props.value).toBe('job');
  expect(oneThingInput().props.value).toBe('하나');
});

test('목표를 저장하면 버튼이 저장했음을 알리고, 제목이나 영역을 고치면 돌아온다', () => {
  act(() => titleInput().props.onChangeText('새 목표'));
  act(() => button(t('settingsGoalSave'))!.props.onPress());
  rerender();
  expect(button(t('settingsSaved'))?.props.disabled).toBe(true);
  expect(button(t('settingsOneThingSave'))).toBeDefined();
  expect(announce.mock.calls).toEqual([[t('settingsSaved')]]);

  act(() => renderer.root.findByType(AreaPicker).props.onChange(undefined));
  expect(button(t('settingsSaved'))).toBeUndefined();
  act(() => button(t('settingsGoalSave'))!.props.onPress());
  rerender();
  act(() => titleInput().props.onChangeText('또 다른 목표'));
  expect(button(t('settingsGoalSave'))?.props.disabled).toBe(false);
});

test('문구를 저장하면 버튼이 저장했음을 알리고, 다시 고치면 돌아온다', () => {
  act(() => oneThingInput().props.onChangeText('새 하나'));
  act(() => button(t('settingsOneThingSave'))!.props.onPress());
  rerender();
  expect(button(t('settingsSaved'))?.props.disabled).toBe(true);
  expect(button(t('settingsGoalSave'))).toBeDefined();
  expect(announce.mock.calls).toEqual([[t('settingsSaved')]]);

  act(() => oneThingInput().props.onChangeText('또 다른 하나'));
  expect(button(t('settingsOneThingSave'))?.props.disabled).toBe(false);
});
