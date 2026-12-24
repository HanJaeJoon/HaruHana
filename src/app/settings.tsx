import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import {
  AccessibilityInfo,
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { showPrivacyOptions, usePrivacyOptionsRequired } from '@/kit/ads/consent';
import { useAppColors, type AppColors } from '@/lib/branding';
import { GOAL_TITLE_MAX_LENGTH } from '@/lib/habit';
import { useHabit } from '@/lib/habitContext';
import { t } from '@/lib/i18n';
import { isTimeString, type Area, type Goal, type Outcome } from '@/lib/model';
import { batteryHint } from '@/lib/notifications';
import { radius, spacing, type } from '@/lib/tokens';
import { useToday } from '@/lib/useToday';

import { AreaPicker } from '@/components/AreaPicker';
import { Card } from '@/components/Card';
import { ChevronGlyph } from '@/components/Glyph';
import { GoalTitleInput } from '@/components/GoalTitleInput';
import { PressButton } from '@/components/PressButton';
import { PressScale } from '@/components/PressScale';
import { TextField } from '@/components/TextField';
import { TimeInput } from '@/components/TimeInput';

const PRIVACY_POLICY_URL = 'https://whochoolab.github.io/haruhana-privacy/';

const PRESET_TIMES = ['07:00', '08:00', '09:00'] as const;

function isPreset(time: string): boolean {
  return (PRESET_TIMES as readonly string[]).includes(time);
}

export default function Settings() {
  const colors = useAppColors();
  const { status, goal } = useHabit();

  if (status === 'loading') {
    return <View style={[styles.screen, { backgroundColor: colors.background }]} />;
  }
  if (status === 'onboarding' || !goal) {
    return <DismissToToday />;
  }
  return <SettingsForm goal={goal} />;
}

/**
 * 목표가 없으면 오늘로 돌아가고, 오늘이 자신을 온보딩으로 바꾼다.
 * 여기서 바로 온보딩으로 바꾸면 아래에 오늘이 남아 뒤로 가기 한 번을 삼킨다.
 */
function DismissToToday() {
  const router = useRouter();
  useFocusEffect(useCallback(() => router.dismissTo('/'), [router]));
  return null;
}

/** 초안의 초기값이 goal 에서 나오므로 goal 이 준비된 뒤에만 마운트한다. */
function SettingsForm({ goal }: { goal: Goal }) {
  const colors = useAppColors();
  const insets = useSafeAreaInsets();
  const today = useToday();
  // 규제 지역(EEA/UK)에서만 UMP 가 REQUIRED 를 준다. 그 밖에서는 항상 false 라 버튼이 없다.
  const privacyOptionsRequired = usePrivacyOptionsRequired();
  const { settings, reminderStatus, updateOneThing, updateGoal, setNotificationTime, finishGoal } = useHabit();

  const [draft, setDraft] = useState(goal.oneThing);
  const [titleDraft, setTitleDraft] = useState(goal.title);
  const [areaDraft, setAreaDraft] = useState<Area | undefined>(goal.area);
  // 저장 뒤 그 구획을 다시 고치기 전까지 버튼 라벨로 저장됐음을 보인다.
  const [goalSaved, setGoalSaved] = useState(false);
  const [oneThingSaved, setOneThingSaved] = useState(false);
  // null 이면 아직 입력 칸을 건드리지 않은 것이다 - 그동안은 저장된 값을 그대로 비춘다.
  const [customTime, setCustomTime] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<Outcome | null>(null);

  // 프리셋에 없는 시각으로 설정돼 있으면 입력 칸이 그 값을 보여준다.
  const savedCustom =
    settings.notificationTime !== null && !isPreset(settings.notificationTime) ? settings.notificationTime : '';

  // 저장된 시각이 있어도 OS 가 막고 있으면 알림은 오지 않는다. 그 차이를 화면에 보인다.
  const reminderFailed =
    settings.notificationTime !== null &&
    reminderStatus !== null &&
    reminderStatus !== 'scheduled' &&
    reminderStatus !== 'off';
  const reminderFailureText =
    reminderStatus === 'unsupported'
      ? t('settingsNotificationUnsupported')
      : reminderStatus === 'unavailable'
        ? t('settingsNotificationUnavailable')
        : t('settingsNotificationBlocked');

  const scrollRef = useRef<ScrollView>(null);
  // innerViewRef의 타입이 null을 받지 않는다.
  const contentRef = useRef<View>(null!);
  const goalTitleRef = useRef<View>(null);
  const oneThingRef = useRef<View>(null);
  const timeRef = useRef<View>(null);

  // Android는 포커스된 칸까지만 키보드 위로 올리므로, 칸 아래의 저장 버튼과 안내 줄도 보이게 묶음을 위로 올려 둔다.
  const focusedBlock = useRef<RefObject<View | null> | null>(null);
  const scrollToFocusedBlock = useCallback(() => {
    if (!contentRef.current) return;
    focusedBlock.current?.current?.measureLayout(contentRef.current, (_x, y) =>
      // 애니메이션 중에 키보드가 뜨면 네이티브 스크롤과 겹친다.
      scrollRef.current?.scrollTo({ y: y - spacing.xl, animated: false })
    );
  }, []);
  const focusBlock = (block: RefObject<View | null>) => {
    focusedBlock.current = block;
    scrollToFocusedBlock();
  };

  // 뒤로 가기로 키보드만 닫으면 포커스가 남아, 같은 칸을 다시 눌러도 onFocus가 오지 않는다.
  useEffect(() => {
    const subscription = Keyboard.addListener('keyboardDidShow', scrollToFocusedBlock);
    return () => subscription.remove();
  }, [scrollToFocusedBlock]);

  return (
    <KeyboardAvoidingView
      behavior="padding"
      // 루트가 상단 인셋만큼 화면을 내려 그린다.
      keyboardVerticalOffset={insets.top}
      style={[styles.screen, { backgroundColor: colors.background }]}
    >
      <ScrollView
        ref={scrollRef}
        innerViewRef={contentRef}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text accessibilityRole="header" style={[type.title, { color: colors.text }]}>
          {t('settingsTitle')}
        </Text>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.text }]}>
            {t('settingsGoalEdit')}
          </Text>
          <Card colors={colors}>
            {/* 저장 버튼까지 길어서 구획 제목이 아니라 이 칸을 맨 위에 맞춘다. */}
            <View ref={goalTitleRef} style={styles.field}>
              <Text nativeID="settings-goal-title-label" style={[type.small, { color: colors.text }]}>
                {t('settingsGoalTitle')}
              </Text>
              <GoalTitleInput
                value={titleDraft}
                onChangeText={(value) => {
                  setTitleDraft(value);
                  setGoalSaved(false);
                }}
                onFocus={() => focusBlock(goalTitleRef)}
                accessibilityLabelledBy="settings-goal-title-label"
                colors={colors}
              />
              <Text style={[type.caption, styles.count, { color: colors.subtext }]}>
                {`${titleDraft.length}/${GOAL_TITLE_MAX_LENGTH}`}
              </Text>
            </View>
            <View style={styles.field}>
              <View>
                <Text style={[type.small, { color: colors.text }]}>{t('settingsGoalArea')}</Text>
                <Text style={[type.caption, { color: colors.subtext }]}>{t('settingsGoalAreaHint')}</Text>
              </View>
              <AreaPicker
                value={areaDraft}
                onChange={(area) => {
                  setAreaDraft(area);
                  setGoalSaved(false);
                }}
                colors={colors}
              />
            </View>
            {/* 제목/영역만 고치는 것이므로 66일 카운트는 유지된다. */}
            <PressButton
              label={goalSaved ? t('settingsSaved') : t('settingsGoalSave')}
              onPress={() => {
                updateGoal({ title: titleDraft, area: areaDraft });
                setGoalSaved(true);
                AccessibilityInfo.announceForAccessibility(t('settingsSaved'));
              }}
              colors={colors}
              disabled={
                titleDraft.trim().length === 0 ||
                (titleDraft.trim() === goal.title && areaDraft === goal.area)
              }
            />
          </Card>
        </View>

        <View ref={oneThingRef} style={styles.section}>
          <Text
            nativeID="settings-one-thing-label"
            accessibilityRole="header"
            style={[styles.sectionTitle, { color: colors.text }]}
          >
            {t('settingsOneThing')}
          </Text>
          <Card colors={colors}>
            <TextField
              value={draft}
              onChangeText={(value) => {
                setDraft(value);
                setOneThingSaved(false);
              }}
              onFocus={() => focusBlock(oneThingRef)}
              accessibilityLabelledBy="settings-one-thing-label"
              multiline
              colors={colors}
            />
            {/* 문구만 고치는 것이므로 66일 카운트는 유지된다. */}
            <PressButton
              label={oneThingSaved ? t('settingsSaved') : t('settingsOneThingSave')}
              onPress={() => {
                updateOneThing(draft);
                setOneThingSaved(true);
                AccessibilityInfo.announceForAccessibility(t('settingsSaved'));
              }}
              colors={colors}
              disabled={draft.trim().length === 0 || draft.trim() === goal.oneThing}
            />
          </Card>
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.text }]}>
            {t('settingsNotification')}
          </Text>
          <Card colors={colors}>
            {/* 어느 버튼이 채워져 있는지만으로는 "지금 꺼져 있음"과 "누르면 꺼짐"이 구분되지 않는다. */}
            <Text style={[type.body, { color: colors.text }]}>
              {settings.notificationTime === null
                ? t('settingsNotificationCurrentOff')
                : t('settingsNotificationCurrent', { value: settings.notificationTime })}
            </Text>
            {reminderFailed ? (
              <Card colors={colors} variant="notice" style={styles.notice}>
                <Text style={[type.body, { color: colors.text }]}>{reminderFailureText}</Text>
                {reminderStatus !== 'unsupported' ? (
                  <PressButton
                    label={t('settingsNotificationOpenSettings')}
                    onPress={() => void Linking.openSettings()}
                    colors={colors}
                    variant="outline"
                  />
                ) : null}
              </Card>
            ) : null}
            <View style={styles.presets}>
              {PRESET_TIMES.map((time) => (
                <View key={time} style={styles.preset}>
                  <PressButton
                    label={time}
                    onPress={() => {
                      setNotificationTime(time);
                      // 틀린 직접 입력값과 오류 문구가 남지 않게 칸을 저장값으로 되돌린다.
                      setCustomTime(null);
                    }}
                    colors={colors}
                    variant={settings.notificationTime === time ? 'filled' : 'outline'}
                    selected={settings.notificationTime === time}
                  />
                </View>
              ))}
            </View>
            <View ref={timeRef}>
              <TimeInput
                value={customTime ?? savedCustom}
                onChangeText={(value) => {
                  setCustomTime(value);
                  // 같은 값이면 다시 예약할 것이 없다 (한 글자 지웠다 같은 값을 넣은 경우 등).
                  if (isTimeString(value) && value !== settings.notificationTime) setNotificationTime(value);
                }}
                onFocus={() => focusBlock(timeRef)}
                placeholder={t('obNotifyCustom')}
                colors={colors}
              />
            </View>
            <PressButton
              label={t('settingsNotificationOff')}
              onPress={() => {
                setNotificationTime(null);
                setCustomTime(null);
              }}
              colors={colors}
              variant={settings.notificationTime === null ? 'filled' : 'outline'}
              selected={settings.notificationTime === null}
            />
            {/* 배터리 항목으로 바로 가는 공개 인텐트가 없어 앱 정보 화면을 연다. */}
            {settings.notificationTime !== null && Platform.OS === 'android' ? (
              <>
                <Text style={[type.caption, { color: colors.subtext }]}>{batteryHint()}</Text>
                <PressButton
                  label={t('settingsNotificationOpenAppInfo')}
                  onPress={() => void Linking.openSettings()}
                  colors={colors}
                  variant="outline"
                />
              </>
            ) : null}
          </Card>
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.text }]}>
            {t('settingsGoalSection')}
          </Text>
          {confirming ? (
            <Card colors={colors} variant="notice" style={styles.confirm}>
              <Text accessibilityLiveRegion="polite" style={[type.body, { color: colors.text }]}>
                {confirming === 'achieved' ? t('settingsConfirmAchieved') : t('settingsConfirmClose')}
              </Text>
              <View style={styles.row}>
                <PressButton
                  label={t('settingsConfirmCancel')}
                  onPress={() => setConfirming(null)}
                  colors={colors}
                  variant="outline"
                  grow
                />
                <PressButton
                  label={confirming === 'achieved' ? t('settingsAchieved') : t('settingsClose')}
                  onPress={() => void finishGoal(confirming, today)}
                  colors={colors}
                  grow
                />
              </View>
            </Card>
          ) : (
            <Card colors={colors}>
              <Text style={[type.small, { color: colors.subtext }]}>{t('settingsFinishHint')}</Text>
              <View style={styles.row}>
                <PressButton
                  label={t('settingsAchieved')}
                  onPress={() => setConfirming('achieved')}
                  colors={colors}
                  variant="outline"
                  grow
                />
                <PressButton
                  label={t('settingsClose')}
                  onPress={() => setConfirming('closed')}
                  colors={colors}
                  variant="outline"
                  grow
                />
              </View>
            </Card>
          )}
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.text }]}>
            {t('settingsAdsSection')}
          </Text>
          <Card colors={colors} style={styles.linkCard}>
            {privacyOptionsRequired ? (
              <>
                <LinkRow label={t('settingsAdsPrivacy')} onPress={() => void showPrivacyOptions()} colors={colors} />
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
              </>
            ) : null}
            <LinkRow
              label={t('settingsPrivacyPolicy')}
              onPress={() => void Linking.openURL(PRIVACY_POLICY_URL)}
              colors={colors}
            />
          </Card>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function LinkRow({ label, onPress, colors }: { label: string; onPress: () => void; colors: AppColors }) {
  return (
    <PressScale onPress={onPress} accessibilityRole="button" contentStyle={styles.linkRow}>
      <Text style={[type.body, styles.linkLabel, { color: colors.text }]}>{label}</Text>
      <ChevronGlyph direction="right" color={colors.subtext} />
    </PressScale>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: spacing.xl,
    gap: spacing.xxl,
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    ...type.small,
    fontWeight: '600',
  },
  field: {
    gap: spacing.sm,
  },
  count: {
    fontVariant: ['tabular-nums'],
    textAlign: 'right',
  },
  notice: {
    padding: spacing.lg,
  },
  // 구획의 최상위 카드라 이웃 카드와 모서리를 맞춘다.
  confirm: {
    borderRadius: radius.lg,
  },
  // 한 줄에 셋을 놓되, 글꼴을 키워 안 들어가면 시각이 글자 중간에서 끊기는 대신 다음 줄로 넘어간다.
  presets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  preset: {
    flexGrow: 1,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  linkCard: {
    padding: 0,
    gap: 0,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 56,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  linkLabel: {
    flex: 1,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
});
