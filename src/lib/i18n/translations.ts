// 번역 문자열. kit/i18n 은 이 객체를 받기만 하고 내용을 모른다.
//
// 지원 언어는 ko/en 두 개다. 언어는 시스템 로케일을 따르고 앱 안에서 바꾸지 않는다.
// 문구에 색이나 게임화 표현(연속, 끊김)을 쓰지 않는다.

export const SUPPORTED_LOCALES = ['ko', 'en'] as const;
export type AppLocale = (typeof SUPPORTED_LOCALES)[number];
export const FALLBACK_LOCALE: AppLocale = 'en';

type Strings = {
  tagline: string;
  goalLabel: string;
  oneThingLabel: string;
  done: string;
  notDone: string;
  markedDone: string;
  markedNotDone: string;
  undo: string;
  yesterdayQuestion: string;
  journeyLabel: string;
  journeyValue: string;
  cumulative: string;
  monthDensity: string;
  celebrationTitle: string;
  celebrationBody: string;
  celebrationClose: string;
  noGoalTitle: string;
  noGoalBody: string;
  obStairsTitle: string;
  obStairsBody: string;
  obAreaTitle: string;
  obAreaBody: string;
  obGoalTitle: string;
  obGoalBody: string;
  obGoalPlaceholder: string;
  obOneThingTitle: string;
  obOneThingBody: string;
  obOneThingHint: string;
  obOneThingPlaceholder: string;
  obNotifyTitle: string;
  obNotifyBody: string;
  obNotifyCustom: string;
  obNotifyOff: string;
  timeFormatHint: string;
  timeInvalid: string;
  obNext: string;
  obBack: string;
  obSkip: string;
  obStart: string;
  area_spirit: string;
  area_body: string;
  area_personal: string;
  area_relationships: string;
  area_job: string;
  area_business: string;
  area_finance: string;
  wd0: string;
  wd1: string;
  wd2: string;
  wd3: string;
  wd4: string;
  wd5: string;
  wd6: string;
  calendarTitle: string;
  calendarPrevMonth: string;
  calendarNextMonth: string;
  calendarEditHint: string;
  archiveTitle: string;
  archiveEmpty: string;
  archiveEmptyHint: string;
  archiveAchieved: string;
  archiveClosed: string;
  archiveDays: string;
  archivePeriod: string;
  settingsTitle: string;
  settingsOneThing: string;
  settingsOneThingSave: string;
  settingsNotification: string;
  settingsNotificationCurrent: string;
  settingsNotificationCurrentOff: string;
  settingsNotificationOff: string;
  settingsGoalSection: string;
  settingsAchieved: string;
  settingsClose: string;
  settingsConfirmAchieved: string;
  settingsConfirmClose: string;
  settingsConfirmCancel: string;
  navToday: string;
  navCalendar: string;
  navArchive: string;
  navSettings: string;
  notificationBody: string;
  notificationChannel: string;
  settingsGoalEdit: string;
  settingsGoalTitle: string;
  settingsGoalArea: string;
  settingsGoalAreaHint: string;
  settingsGoalSave: string;
  settingsNotificationBlocked: string;
  settingsNotificationUnavailable: string;
  settingsNotificationUnsupported: string;
  todayReminderDenied: string;
  settingsNotificationOpenSettings: string;
  settingsNotificationBatteryHint: string;
  settingsNotificationExactAlarmHint: string;
  settingsNotificationOpenAppInfo: string;
  settingsAdsSection: string;
  settingsAdsPrivacy: string;
  settingsPrivacyPolicy: string;
  yesterdayMarkedDone: string;
  yesterdayMarkedNotDone: string;
  journeyTarget: string;
  cumulativeLabel: string;
  daysUnit: string;
  obStep: string;
  obStepA11y: string;
  obStairSomeday: string;
  obStairFiveYears: string;
  obStairYear: string;
  obStairToday: string;
  calendarYesterday: string;
  calendarNoRecord: string;
  settingsSaved: string;
  settingsFinishHint: string;
};

export const translations: Record<AppLocale, Strings> = {
  ko: {
    tagline: '올해 목표 하나, 오늘의 하나.',
    goalLabel: '목표',
    oneThingLabel: '오늘의 하나',
    done: '해냈다',
    notDone: '못 했다',
    markedDone: '오늘 해냈다고 기록했어요',
    markedNotDone: '오늘은 못 했다고 기록했어요',
    undo: '되돌리기',
    yesterdayQuestion: '어제는 어땠나요?',
    journeyLabel: '습관 형성까지',
    journeyValue: '%{done}/%{target}일',
    cumulative: '누적 %{days}일',
    monthDensity: '이번 달 %{done}/%{total}',
    celebrationTitle: '66일',
    celebrationBody: '습관이 만들어졌어요. 이제부터는 누적으로 세어 나갑니다.',
    celebrationClose: '확인',
    noGoalTitle: '올해 목표가 아직 없어요',
    noGoalBody: '목표 하나와 그 목표를 전진시킬 오늘의 하나를 정하면 시작합니다.',
    obStairsTitle: '어디까지 가고 싶나요?',
    obStairsBody: '최종적으로 이루고 싶은 것에서 거꾸로 내려옵니다. 그것을 위해 5년 안에, 올해는 무엇을 해야 할까요? 지금 정하는 것은 올해의 목표 하나입니다.',
    obAreaTitle: '어느 영역인가요?',
    obAreaBody: '고르지 않아도 됩니다. 막막할 때 영감 재료로만 쓰세요. 영역별 목표를 따로 두지는 않습니다.',
    obGoalTitle: '올해 목표',
    obGoalBody: '크고 구체적으로 적어보세요. 하나만 적습니다.',
    obGoalPlaceholder: '예: 상반기 안에 토익 900점',
    obOneThingTitle: '오늘의 하나',
    obOneThingBody: '그 목표를 위해, 다른 모든 일들을 쉽게 혹은 필요 없게 만들 단 하나의 일은 무엇인가요?',
    obOneThingHint: '정량적 최소 기준을 문구에 넣으세요. 앱은 측정하지 않고, 해냈는지는 스스로 판단합니다.',
    obOneThingPlaceholder: '예: 최소 1시간 문제 풀기',
    obNotifyTitle: '알림 시각',
    obNotifyBody: '의지력이 남아 있는 시간이 좋습니다. 하나를 골라야 시작할 수 있고, 나중에 설정에서 바꾸거나 끌 수 있습니다.',
    obNotifyCustom: '직접 입력',
    obNotifyOff: '알림 없이 쓰기',
    timeFormatHint: '24시간 형식으로 숫자 네 자리를 입력하세요. 예: 0730',
    timeInvalid: '시각을 다시 확인해 주세요. 00:00부터 23:59까지 쓸 수 있어요.',
    obNext: '다음',
    obBack: '이전',
    obSkip: '건너뛰기',
    obStart: '시작하기',
    area_spirit: '정신적 행복',
    area_body: '신체적 건강',
    area_personal: '개인적 삶',
    area_relationships: '핵심 인간관계',
    area_job: '일',
    area_business: '회사',
    area_finance: '재정적 문제',
    wd0: '일',
    wd1: '월',
    wd2: '화',
    wd3: '수',
    wd4: '목',
    wd5: '금',
    wd6: '토',
    calendarTitle: '기록',
    calendarPrevMonth: '이전 달',
    calendarNextMonth: '다음 달',
    calendarEditHint: '오늘과 어제는 날짜를 눌러 기록을 바꿀 수 있어요.',
    archiveTitle: '지난 목표',
    archiveEmpty: '아직 마친 목표가 없어요.',
    archiveEmptyHint: '설정에서 목표를 마치면 기록과 함께 여기에 남아요.',
    archiveAchieved: '달성',
    archiveClosed: '마감',
    archiveDays: '%{days}일 해냄',
    archivePeriod: '%{from} - %{to}',
    settingsTitle: '설정',
    settingsOneThing: '오늘의 하나 문구',
    settingsOneThingSave: '문구 저장',
    settingsNotification: '알림 시각',
    settingsNotificationCurrent: '매일 %{value}에 알립니다.',
    settingsNotificationCurrentOff: '지금은 알림을 쓰지 않습니다.',
    settingsNotificationOff: '알림 없음',
    settingsGoalSection: '목표 마치기',
    settingsAchieved: '달성했다',
    settingsClose: '마감',
    settingsConfirmAchieved: '이 목표를 달성으로 마칠까요? 기록과 함께 지난 목표로 넘어가고, 새 목표를 정하게 됩니다.',
    settingsConfirmClose: '이 목표를 마감할까요? 기록과 함께 지난 목표로 넘어가고, 새 목표를 정하게 됩니다.',
    settingsConfirmCancel: '그만두기',
    navToday: '오늘',
    navCalendar: '기록',
    navArchive: '지난 목표',
    navSettings: '설정',
    notificationBody: '오늘의 하나: %{oneThing}',
    notificationChannel: '오늘의 하나 알림',
    settingsGoalEdit: '올해의 목표',
    settingsGoalTitle: '제목',
    settingsGoalArea: '영역',
    settingsGoalAreaHint: '고른 것을 다시 누르면 영역을 뗍니다.',
    settingsGoalSave: '목표 저장',
    settingsNotificationBlocked: '기기에서 알림이 차단돼 있어 예약되지 않았습니다. 기기 설정에서 알림을 켜 주세요.',
    settingsNotificationOpenSettings: '기기 설정 열기',
    settingsNotificationBatteryHint: "알림이 안 오면 앱 정보 > 배터리에서 이 앱을 '제한 없음'으로 두세요. 절전으로 앱이 멈추면 예약이 지워집니다.",
    settingsNotificationExactAlarmHint: '제시간에 받으려면 앱 정보 > 알람 및 리마인더도 허용하세요.',
    settingsNotificationOpenAppInfo: '앱 정보 열기',
    settingsNotificationUnavailable: '알림을 예약하지 못했습니다. 기기 설정에서 이 앱의 알림이 켜져 있는지 확인해 주세요.',
    settingsNotificationUnsupported: '이 실행 환경(Expo Go / 웹)에서는 알림을 예약할 수 없습니다.',
    todayReminderDenied: '알림 권한이 꺼져 있어 알림이 오지 않아요. 설정에서 켤 수 있어요.',
    settingsAdsSection: '개인정보',
    settingsAdsPrivacy: '광고 개인 설정',
    settingsPrivacyPolicy: '개인정보처리방침',
    yesterdayMarkedDone: '어제 해냈다고 기록했어요',
    yesterdayMarkedNotDone: '어제는 못 했다고 기록했어요',
    journeyTarget: '/ %{target}일',
    cumulativeLabel: '누적',
    daysUnit: '일',
    obStep: '%{current} / %{total}',
    obStepA11y: '%{total}단계 중 %{current}단계',
    obStairSomeday: '언젠가',
    obStairFiveYears: '5년 안에',
    obStairYear: '올해',
    obStairToday: '오늘',
    calendarYesterday: '어제',
    calendarNoRecord: '기록 없음',
    settingsSaved: '저장했어요',
    settingsFinishHint: '목표를 마치면 기록과 함께 지난 목표로 넘어가고, 새 목표를 정하게 됩니다.',
  },
  en: {
    tagline: 'One goal this year. One thing today.',
    goalLabel: 'Goal',
    oneThingLabel: 'Today, one thing',
    done: 'Did it',
    notDone: 'Did not',
    markedDone: 'Marked as done today',
    markedNotDone: 'Marked as not done today',
    undo: 'Undo',
    yesterdayQuestion: 'How did yesterday go?',
    journeyLabel: 'Toward a habit',
    journeyValue: '%{done}/%{target} days',
    cumulative: '%{days} days total',
    monthDensity: 'This month %{done}/%{total}',
    celebrationTitle: '66 days',
    celebrationBody: 'The habit is formed. From here it is counted as a running total.',
    celebrationClose: 'OK',
    noGoalTitle: 'No goal for this year yet',
    noGoalBody: 'Pick one goal and the one thing that moves it forward.',
    obStairsTitle: 'How far do you want to go?',
    obStairsBody: 'Start from what you ultimately want, then walk back down. For that, what about the next five years, and this year? What you set now is one goal for this year.',
    obAreaTitle: 'Which area is it?',
    obAreaBody: 'Optional. Use it only as inspiration when the goal feels vague. There is no per-area goal.',
    obGoalTitle: 'Your goal this year',
    obGoalBody: 'Write it big and specific. Just one.',
    obGoalPlaceholder: 'e.g. Run a half marathon by June',
    obOneThingTitle: 'Today, one thing',
    obOneThingBody: 'What is the ONE thing that makes everything else easier or unnecessary for that goal?',
    obOneThingHint: 'Put the minimum bar in the wording. The app measures nothing - you judge it.',
    obOneThingPlaceholder: 'e.g. Run at least 5 km',
    obNotifyTitle: 'Reminder time',
    obNotifyBody: 'Pick a time while your willpower is still full. You have to choose one to start, and you can change or turn it off later.',
    obNotifyCustom: 'Enter a time',
    obNotifyOff: 'Start without reminders',
    timeFormatHint: 'Enter four digits in 24-hour time. e.g. 0730',
    timeInvalid: 'Check the time. Use 00:00 to 23:59.',
    obNext: 'Next',
    obBack: 'Back',
    obSkip: 'Skip',
    obStart: 'Start',
    area_spirit: 'Spiritual life',
    area_body: 'Physical health',
    area_personal: 'Personal life',
    area_relationships: 'Key relationships',
    area_job: 'Job',
    area_business: 'Business',
    area_finance: 'Finances',
    wd0: 'Sun',
    wd1: 'Mon',
    wd2: 'Tue',
    wd3: 'Wed',
    wd4: 'Thu',
    wd5: 'Fri',
    wd6: 'Sat',
    calendarTitle: 'Record',
    calendarPrevMonth: 'Previous month',
    calendarNextMonth: 'Next month',
    calendarEditHint: 'Tap today or yesterday to change its record.',
    archiveTitle: 'Past goals',
    archiveEmpty: 'No finished goals yet.',
    archiveEmptyHint: 'When you finish a goal in Settings, it stays here with its record.',
    archiveAchieved: 'Achieved',
    archiveClosed: 'Closed',
    archiveDays: '%{days} days done',
    archivePeriod: '%{from} - %{to}',
    settingsTitle: 'Settings',
    settingsOneThing: 'Wording of your one thing',
    settingsOneThingSave: 'Save wording',
    settingsNotification: 'Reminder time',
    settingsNotificationCurrent: 'Reminding you every day at %{value}.',
    settingsNotificationCurrentOff: 'Reminders are off right now.',
    settingsNotificationOff: 'No reminders',
    settingsGoalSection: 'Finish this goal',
    settingsAchieved: 'Achieved it',
    settingsClose: 'Close it',
    settingsConfirmAchieved: 'Finish this goal as achieved? It moves to past goals with its record, and you will set a new goal.',
    settingsConfirmClose: 'Close this goal? It moves to past goals with its record, and you will set a new goal.',
    settingsConfirmCancel: 'Never mind',
    navToday: 'Today',
    navCalendar: 'Record',
    navArchive: 'Past',
    navSettings: 'Settings',
    notificationBody: 'Today, one thing: %{oneThing}',
    notificationChannel: 'Daily one thing',
    settingsGoalEdit: 'Your goal this year',
    settingsGoalTitle: 'Title',
    settingsGoalArea: 'Area',
    settingsGoalAreaHint: 'Tap the selected one again to remove the area.',
    settingsGoalSave: 'Save goal',
    settingsNotificationBlocked: 'Notifications are blocked on this device, so nothing is scheduled. Turn them on in device settings.',
    settingsNotificationOpenSettings: 'Open device settings',
    settingsNotificationBatteryHint: "If reminders stop arriving, open App info > Battery and set this app to 'Unrestricted'. When battery saving stops the app, the schedule is cleared.",
    settingsNotificationExactAlarmHint: 'To get reminders on time, also allow App info > Alarms & reminders.',
    settingsNotificationOpenAppInfo: 'Open app info',
    settingsNotificationUnavailable: 'The reminder could not be scheduled. Check that notifications for this app are on in device settings.',
    settingsNotificationUnsupported: 'Reminders cannot be scheduled in this environment (Expo Go / web).',
    todayReminderDenied: 'Notification permission is off, so reminders will not arrive. You can turn it on in Settings.',
    settingsAdsSection: 'Privacy',
    settingsAdsPrivacy: 'Ad privacy settings',
    settingsPrivacyPolicy: 'Privacy policy',
    yesterdayMarkedDone: 'Marked yesterday as done',
    yesterdayMarkedNotDone: 'Marked yesterday as not done',
    journeyTarget: '/ %{target} days',
    cumulativeLabel: 'Total',
    daysUnit: 'days',
    obStep: '%{current} / %{total}',
    obStepA11y: 'Step %{current} of %{total}',
    obStairSomeday: 'Someday',
    obStairFiveYears: 'In five years',
    obStairYear: 'This year',
    obStairToday: 'Today',
    calendarYesterday: 'Yesterday',
    calendarNoRecord: 'No record',
    settingsSaved: 'Saved',
    settingsFinishHint: 'Finishing moves this goal to past goals with its record, and you will set a new one.',
  },
};
