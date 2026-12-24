import { router, Stack } from 'expo-router';
import { ExpoRoot } from 'expo-router/build/ExpoRoot';
import { store } from 'expo-router/build/global-state/router-store';
import { inMemoryContext } from 'expo-router/build/testing-library/context-stubs';
import type { ComponentProps } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import Today from '@/app/index';
import Settings from '@/app/settings';
import { PressButton } from '@/components/PressButton';
import { HabitProvider } from '@/lib/habitContext';
import { t } from '@/lib/i18n';
import { goalStore } from '@/lib/store';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
// vendor 대체본이 ESM 이라 jest 가 읽지 못한다.
jest.mock('decode-uri-component', () => decodeURIComponent);
jest.mock('@/lib/notifications', () => ({ syncDailyReminder: async () => 'off' }));
jest.mock('@/kit/ads/consent', () => ({ usePrivacyOptionsRequired: () => false, showPrivacyOptions: jest.fn() }));

const routes = {
  _layout: () => (
    <HabitProvider>
      <Stack />
    </HabitProvider>
  ),
  index: Today,
  settings: Settings,
  onboarding: () => null,
};

const stackNames = () => store.state?.routes[0].state?.routes.map((route) => route.name);
const wait = () => act(async () => void (await new Promise((resolve) => setTimeout(resolve, 20))));
// 고정 시간만 기다리면 느린 기기(CI)에서 저장소 읽기와 화면 이동이 끝나기 전에 검사한다.
const until = async (ready: () => boolean) => {
  for (let tries = 0; tries < 500 && !ready(); tries++) await wait();
};

// 오늘이 아래에 남으면 온보딩에서 첫 뒤로 가기가 오늘을 거쳐 온보딩으로 되돌아와 반응이 없어 보인다.
test('설정에서 목표를 마치면 스택에 온보딩만 남는다', async () => {
  process.env.EXPO_ROUTER_IMPORT_MODE = 'sync';
  await goalStore.save({ id: 'g1', title: '목표', oneThing: '하나', createdAt: '2026-06-01' });
  const context = inMemoryContext(routes) as unknown as ComponentProps<typeof ExpoRoot>['context'];
  let renderer!: ReactTestRenderer;
  await act(async () => {
    renderer = create(<ExpoRoot context={context} location="/" />);
  });
  const button = (label: string) =>
    renderer.root.findAllByType(PressButton).find((node) => node.props.label === label);
  const press = async (label: string) => {
    await until(() => button(label) !== undefined);
    await act(async () => button(label)!.props.onPress());
  };

  await until(() => renderer.root.findAllByType(PressButton).length > 0);
  await act(async () => router.push('/settings'));
  await press(t('settingsAchieved'));
  expect(stackNames()).toEqual(['index', 'settings']);
  await press(t('settingsAchieved'));
  await until(() => stackNames()?.at(-1) === 'onboarding');

  expect(stackNames()).toEqual(['onboarding']);
  act(() => renderer.unmount());
}, 60_000);
