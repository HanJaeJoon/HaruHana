import { AccessibilityInfo } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import Onboarding from '@/app/onboarding';
import { AreaPicker } from '@/components/AreaPicker';
import { PressButton } from '@/components/PressButton';
import { t } from '@/lib/i18n';

jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }) }));
jest.mock('expo-router', () => ({ useRouter: () => ({ dismissTo: jest.fn() }) }));
jest.mock('@/lib/habitContext', () => ({ useHabit: () => ({ startGoal: jest.fn() }) }));
jest.mock('@/lib/notifications', () => ({ requestReminderPermission: jest.fn() }));
jest.mock('@/lib/store', () => ({
  onboardingDraftStore: {
    load: async () => ({ step: 'area', title: '', oneThing: '' }),
    save: jest.fn(),
    remove: jest.fn(),
  },
}));

test('영역 단계의 주 버튼은 고르기 전에는 건너뛰기, 고르면 다음이고, 넘어갈 때만 단계를 낭독한다', async () => {
  const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
  let renderer: ReactTestRenderer | null = null;
  await act(async () => {
    renderer = create(<Onboarding />);
  });
  const root = renderer!.root;
  const primary = () => root.findAllByType(PressButton).at(-1)!;

  expect(primary().props.label).toBe(t('obSkip'));
  act(() => root.findByType(AreaPicker).props.onChange('job'));
  expect(primary().props.label).toBe(t('obNext'));

  // 초안 복원으로 영역 단계에 들어온 것은 낭독하지 않는다.
  expect(announce).not.toHaveBeenCalled();
  act(() => primary().props.onPress());
  expect(announce.mock.calls).toEqual([[`${t('obStepA11y', { current: 3, total: 5 })}, ${t('obGoalTitle')}`]]);
  // 대기 중인 임시 저장 타이머를 남기지 않는다.
  act(() => renderer!.unmount());
});
