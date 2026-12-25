import { AppState } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import type { Area, Goal } from '../model';
import { goalStore, recordsStore, settingsStore } from '../store';
import { useHabitState } from '../useHabit';

jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// 알림은 네이티브 모듈이라 테스트 환경에 없다. 호출 여부만 관찰한다.
jest.mock('../notifications', () => ({ syncDailyReminder: jest.fn(async () => undefined) }));

const goal: Goal = {
  id: 'g1',
  title: '토익 900점',
  area: 'job',
  oneThing: '최소 1시간 문제 풀기',
  createdAt: '2026-06-01',
};

const records = [
  { date: '2026-06-01', done: true },
  { date: '2026-06-02', done: true },
];

type State = ReturnType<typeof useHabitState>;

function Probe({ onState }: { onState: (state: State) => void }) {
  onState(useHabitState());
  return null;
}

/** 훅을 한 번 마운트하고 저장된 값을 다 읽어 들인 상태의 반환값을 준다. */
async function mountHabit(): Promise<{ current: () => State; renderer: ReactTestRenderer }> {
  let latest: State | null = null;
  let renderer: ReactTestRenderer | null = null;
  await act(async () => {
    renderer = create(<Probe onState={(state) => (latest = state)} />);
  });
  return {
    current: () => {
      if (!latest) throw new Error('훅이 아직 마운트되지 않았습니다.');
      return latest;
    },
    renderer: renderer as unknown as ReactTestRenderer,
  };
}

beforeEach(async () => {
  jest.clearAllMocks();
  await goalStore.save(goal);
  await recordsStore.save(records);
});

describe('useHabitState() 자동 동기화', () => {
  it('앱을 켜면 저장된 설정대로 다시 예약한다 (다이얼로그는 띄우지 않는다)', async () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { syncDailyReminder } = require('../notifications') as { syncDailyReminder: jest.Mock };
    const habit = await mountHabit();

    // 절전/강제 중지로 예약이 날아가거나 나중에 권한을 켠 경우를 여기서 되살린다.
    expect(syncDailyReminder).toHaveBeenCalledWith(null, goal.oneThing, { canPrompt: false });
    await act(async () => habit.renderer.unmount());
  });

  // Android 는 앱을 새로 켤 때도 저장된 상태를 다 읽기 전에 'active' 를 한 번 보낸다.
  it('알림이 막힌 채 앱을 켜면 불러오는 중에 온 active 와 상관없이 차단 상태가 된다', async () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { syncDailyReminder } = require('../notifications') as { syncDailyReminder: jest.Mock };
    await settingsStore.save({ notificationTime: '08:00', celebrated66: false });
    // 예약 취소(시각이 null)는 권한 확인보다 늦게 끝난다.
    syncDailyReminder.mockImplementation(async (time: string | null) => {
      if (time !== null) return 'permission-blocked';
      await new Promise((resolve) => setTimeout(resolve, 20));
      return 'off';
    });
    // RN 의 jest 설정이 이미 mock 으로 바꿔 둔 함수라 기록만 읽는다.
    const becomeActive = () =>
      jest.mocked(AppState.addEventListener).mock.calls.forEach(([, listener]) => listener('active'));

    let state!: State;
    let renderer!: ReactTestRenderer;
    act(() => {
      renderer = create(<Probe onState={(next) => (state = next)} />);
    });
    expect(state.status).toBe('loading');
    await act(async () => {
      becomeActive();
      await new Promise((resolve) => setTimeout(resolve, 60));
    });

    expect(state.reminderStatus).toBe('permission-blocked');
    expect(syncDailyReminder.mock.calls).toEqual([['08:00', goal.oneThing, { canPrompt: false }]]);

    // 불러온 뒤의 복귀는 그대로 다시 확인한다.
    syncDailyReminder.mockImplementation(async () => 'scheduled');
    await act(async () => becomeActive());
    expect(state.reminderStatus).toBe('scheduled');

    act(() => renderer.unmount());
    syncDailyReminder.mockImplementation(async () => undefined);
    await settingsStore.remove();
  });

  it('목표가 없으면 켤 때도 돌아올 때도 예약하지 않고, 저장된 시각은 남긴다', async () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { syncDailyReminder } = require('../notifications') as { syncDailyReminder: jest.Mock };
    const saved = { notificationTime: '08:00', celebrated66: false };
    await goalStore.remove();
    await settingsStore.save(saved);
    const habit = await mountHabit();
    expect(habit.current().status).toBe('onboarding');

    await act(async () =>
      jest.mocked(AppState.addEventListener).mock.calls.forEach(([, listener]) => listener('active'))
    );

    // 시각이 null 이면 남아 있던 예약을 취소하기만 한다.
    expect(syncDailyReminder.mock.calls).toEqual(Array(2).fill([null, '', { canPrompt: false }]));
    expect(habit.current().settings).toEqual(saved);
    expect(await settingsStore.load()).toEqual(saved);

    await act(async () =>
      habit.current().startGoal({ title: '새 목표', oneThing: '1시간', notificationTime: '08:00' }, '2026-08-20')
    );
    expect(syncDailyReminder).toHaveBeenLastCalledWith('08:00', '1시간', { canPrompt: false });
    await act(async () => habit.renderer.unmount());
    await settingsStore.remove();
  });

  it('목표를 시작할 때는 권한을 다시 묻지 않는다 (온보딩 알림 단계에서 이미 물었다)', async () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { syncDailyReminder } = require('../notifications') as { syncDailyReminder: jest.Mock };
    const habit = await mountHabit();
    syncDailyReminder.mockClear();

    await act(async () =>
      habit.current().startGoal({ title: '새 목표', oneThing: '1시간', notificationTime: null }, '2026-08-20')
    );

    expect(syncDailyReminder).toHaveBeenCalledWith(null, '1시간', { canPrompt: false });
    await act(async () => habit.renderer.unmount());
  });
});

describe('useHabitState().updateGoal', () => {
  it('제목과 영역을 바꿔 저장한다', async () => {
    const habit = await mountHabit();
    await act(async () => habit.current().updateGoal({ title: ' 토익 950점 ', area: 'personal' }));

    expect(habit.current().goal?.title).toBe('토익 950점');
    expect(habit.current().goal?.area).toBe('personal');
    expect(await goalStore.load()).toEqual({ ...goal, title: '토익 950점', area: 'personal' });
    await act(async () => habit.renderer.unmount());
  });

  it('기록과 createdAt/id 는 그대로 둔다 (66일 카운트가 유지된다)', async () => {
    const habit = await mountHabit();
    await act(async () => habit.current().updateGoal({ title: '새 제목' }));

    expect(habit.current().records).toEqual(records);
    expect(habit.current().goal?.id).toBe(goal.id);
    expect(habit.current().goal?.createdAt).toBe(goal.createdAt);
    expect(await recordsStore.load()).toEqual(records);
    await act(async () => habit.renderer.unmount());
  });

  it('영역을 주지 않으면 태그를 뗀다', async () => {
    const habit = await mountHabit();
    await act(async () => habit.current().updateGoal({ title: '새 제목' }));

    expect(habit.current().goal?.area).toBeUndefined();
    await act(async () => habit.renderer.unmount());
  });

  it('빈 제목은 저장하지 않는다', async () => {
    const habit = await mountHabit();
    await act(async () => habit.current().updateGoal({ title: '   ', area: 'body' as Area }));

    expect(habit.current().goal).toEqual(goal);
    expect(await goalStore.load()).toEqual(goal);
    await act(async () => habit.renderer.unmount());
  });

  it('알림 문구는 오늘의 하나만 쓰므로 재예약하지 않는다', async () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { syncDailyReminder } = require('../notifications') as { syncDailyReminder: jest.Mock };
    const habit = await mountHabit();
    syncDailyReminder.mockClear();

    await act(async () => habit.current().updateGoal({ title: '새 제목' }));
    expect(syncDailyReminder).not.toHaveBeenCalled();

    // 대칭 확인: 오늘의 하나를 고치면 문구가 바뀌므로 다시 예약한다.
    await act(async () => habit.current().updateOneThing('30분 듣기'));
    expect(syncDailyReminder).toHaveBeenCalledWith(null, '30분 듣기');
    await act(async () => habit.renderer.unmount());
  });
});
