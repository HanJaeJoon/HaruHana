// 매일 반복되는 로컬 알림. 서버 없이 기기에서만 예약한다.
//
// kit 에 넣지 않는다 - 사용처가 이 앱 하나뿐이다. 두 번째 알림 사용 앱이 나오면 승격한다.
// 이미 오늘 기록이 있어도 알림은 항상 발송한다: 반복 트리거는 조건부 발송을 지원하지
// 않고, "다음 1회만 재예약" 방식은 앱을 며칠 열지 않으면 알림이 끊긴다.

import { isRunningInExpoGo } from 'expo';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { BRANDING } from './branding';
import { t } from './i18n';

const CHANNEL_ID = 'daily-one-thing';

/**
 * 동기화 결과. 화면이 "설정에는 07:00 인데 실제로는 예약되지 않은" 상태를 알 수 있게
 * 한다. 실패를 조용히 삼키면 사용자는 알림이 켜져 있다고 믿는다.
 *
 * - scheduled: 예약됐다
 * - off: 알림을 쓰지 않기로 한 상태 (time 이 null)
 * - permission-undetermined: 아직 한 번도 묻지 않았다 (canPrompt: false 일 때만 나온다)
 * - permission-denied: 사용자가 거부했다. 다시 물어볼 수는 있다
 * - permission-blocked: 기기 설정에서 막혀 있어 앱이 다시 물을 수 없다 (Android 에서 채널만 끈 경우도 같다)
 * - unsupported: Expo Go / 웹이라 알림 네이티브 기능을 쓸 수 없다
 * - unavailable: 설치한 앱인데 예약 호출이 실패했거나 예약이 등록되지 않았다
 */
export type ReminderSyncResult =
  | 'scheduled'
  | 'off'
  | 'permission-undetermined'
  | 'permission-denied'
  | 'permission-blocked'
  | 'unsupported'
  | 'unavailable';

export type SyncDailyReminderOptions = {
  /**
   * 권한이 없을 때 시스템 다이얼로그를 띄워도 되는지. 앱 시작이나 포그라운드 복귀의
   * 자동 동기화에서는 false 로 불러 사용자가 건드리지 않은 순간에 창이 뜨지 않게 한다.
   */
  canPrompt?: boolean;
};

// 앱이 열려 있을 때도 배너로 보이게 한다.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

// 앞선 동기화. syncNow 는 실패도 반환값으로 주므로 거부되지 않는다.
let previous: Promise<unknown> = Promise.resolve();

/**
 * 예약 상태를 알림 시각과 문구에 맞춘다.
 *
 * 부른 순서대로 하나씩 실행한다. 겹치면 취소, 취소, 예약, 예약 순서가 되어 알림이 두 번 온다.
 *
 * 항상 전부 취소하고 다시 예약한다 (예약이 하나뿐이라 이게 가장 단순하다).
 * time 이 null 이면 취소만 한다.
 *
 * 취소는 권한 확인 뒤에 한다. 권한이 없는데 먼저 지워 버리면 예전에 예약해 둔
 * 살아 있는 알림까지 잃는다. 채널 생성은 반대로 권한 확인 앞에 둔다 - 채널이 있어야
 * 사용자가 기기 설정에서 이 앱의 알림 항목을 찾아 켤 수 있다.
 *
 * Expo Go 와 웹에는 네이티브 모듈이 없어 호출이 실패할 수 있다. 알림은 부가 기능이므로
 * 앱은 그대로 동작하게 두고, 실패는 반환값으로만 알린다.
 */
export function syncDailyReminder(
  time: string | null,
  oneThing: string,
  opts?: SyncDailyReminderOptions
): Promise<ReminderSyncResult> {
  const current = previous.then(() => syncNow(time, oneThing, opts));
  previous = current;
  return current;
}

async function syncNow(
  time: string | null,
  oneThing: string,
  opts?: SyncDailyReminderOptions
): Promise<ReminderSyncResult> {
  const canPrompt = opts?.canPrompt ?? true;
  try {
    const channelOn = await ensureChannel();

    if (!time) {
      await Notifications.cancelAllScheduledNotificationsAsync();
      return 'off';
    }

    const permission = await checkPermission(canPrompt, channelOn);
    if (permission !== 'granted') return permission;

    await Notifications.cancelAllScheduledNotificationsAsync();

    const [hour, minute] = time.split(':').map(Number);
    await Notifications.scheduleNotificationAsync({
      content: {
        title: BRANDING.appName,
        body: t('notificationBody', { oneThing }),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        channelId: CHANNEL_ID,
        hour,
        minute,
      },
    });

    // 예약 호출이 조용히 실패하는 기기가 있다. 실제로 남았는지 확인한다.
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    if (scheduled.length === 0) return 'unavailable';
    return 'scheduled';
  } catch (error) {
    if (__DEV__) console.warn('[notifications] syncDailyReminder 실패', error);
    return failureResult();
  }
}

/**
 * 예약 없이 권한만 묻는다. 온보딩의 알림 시각 선택 단계에서 시각을 고르는 순간 부른다.
 * 이미 정해진 권한이면 다이얼로그 없이 현재 상태만 돌려준다.
 */
export async function requestReminderPermission(): Promise<PermissionResult | 'unsupported' | 'unavailable'> {
  try {
    // Android 13 이상은 채널이 하나도 없으면 권한 다이얼로그가 뜨지 않는다.
    const channelOn = await ensureChannel();
    return await checkPermission(true, channelOn);
  } catch (error) {
    if (__DEV__) console.warn('[notifications] requestReminderPermission 실패', error);
    return failureResult();
  }
}

/**
 * 설정의 배터리 안내 문구. Android 14 이상은 SCHEDULE_EXACT_ALARM 이 기본 거부라
 * 허용하지 않으면 1시간 창의 비정확 알람이 되므로 그 토글 안내를 덧붙인다.
 */
export function batteryHint(): string {
  const hint = t('settingsNotificationBatteryHint');
  if (Platform.OS === 'android' && Number(Platform.Version) >= 34) {
    return `${hint} ${t('settingsNotificationExactAlarmHint')}`;
  }
  return hint;
}

function failureResult(): 'unsupported' | 'unavailable' {
  return Platform.OS === 'web' || isRunningInExpoGo() ? 'unsupported' : 'unavailable';
}

type PermissionResult = 'granted' | 'permission-undetermined' | 'permission-denied' | 'permission-blocked';

async function checkPermission(canPrompt: boolean, channelOn: boolean): Promise<PermissionResult> {
  // 권한이 있어도 채널이 꺼져 있으면 알림이 오지 않고, 앱이 다시 켤 수도 없다.
  const granted = channelOn ? 'granted' : 'permission-blocked';
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return granted;
  if (!current.canAskAgain) return 'permission-blocked';
  if (!canPrompt) return current.status === 'undetermined' ? 'permission-undetermined' : 'permission-denied';
  const asked = await Notifications.requestPermissionsAsync();
  if (asked.granted) return granted;
  return asked.canAskAgain ? 'permission-denied' : 'permission-blocked';
}

/** Android 8 이상은 채널 없이는 알림이 표시되지 않는다. 사용자가 채널을 꺼 두었으면 false 를 준다. */
async function ensureChannel(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  // 이미 있는 채널이면 사용자가 바꾼 중요도가 그대로 돌아온다.
  const channel = await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: t('notificationChannel'),
    importance: Notifications.AndroidImportance.DEFAULT,
    // 소리를 끄면 안드로이드에서 배너가 뜨지 않으므로 기본 소리를 그대로 둔다.
  });
  return channel?.importance !== Notifications.AndroidImportance.NONE;
}
