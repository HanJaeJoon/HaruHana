import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, AppState, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';

import { BRANDING, useAppColors, type AppColors } from '@/lib/branding';
import { debounce } from '@/lib/debounce';
import { GOAL_TITLE_MAX_LENGTH } from '@/lib/habit';
import { t } from '@/lib/i18n';
import {
  ONBOARDING_STEPS,
  isTimeString,
  type Area,
  type OnboardingDraft,
  type OnboardingStep,
} from '@/lib/model';
import { useHabit } from '@/lib/habitContext';
import { requestReminderPermission } from '@/lib/notifications';
import { onboardingDraftStore } from '@/lib/store';
import { motion, radius, spacing, type } from '@/lib/tokens';
import { useToday } from '@/lib/useToday';

import { AreaPicker } from '@/components/AreaPicker';
import { Card } from '@/components/Card';
import { GoalTitleInput } from '@/components/GoalTitleInput';
import { PressButton } from '@/components/PressButton';
import { TextField } from '@/components/TextField';
import { TimeInput } from '@/components/TimeInput';

const PRESET_TIMES = ['07:00', '08:00', '09:00'] as const;

/** 텍스트 입력이 키 입력마다 AsyncStorage 를 두드리지 않게 저장을 이만큼 미룬다. */
const DRAFT_SAVE_DELAY_MS = 300;

const ORDER: readonly OnboardingStep[] = ONBOARDING_STEPS;

const TITLE_KEY = {
  stairs: 'obStairsTitle',
  area: 'obAreaTitle',
  goal: 'obGoalTitle',
  oneThing: 'obOneThingTitle',
  notify: 'obNotifyTitle',
} as const satisfies Record<OnboardingStep, string>;

function isPreset(time: string): boolean {
  return (PRESET_TIMES as readonly string[]).includes(time);
}

/**
 * 목표 설정 흐름. 첫 실행과 목표 교체가 같은 화면을 쓴다.
 *
 * 계단 안내와 영역 제시는 사고 도구이므로 저장하지 않는다 (영역만 태그로 남는다).
 * 알림 시각은 기본값을 두지 않고 선택을 강제한다 - notify 가 undefined 인 동안은
 * 시작 버튼이 잠긴다 (null 은 "알림 없이 쓰기"를 고른 상태다).
 *
 * 입력값은 단계마다 임시 저장한다. 흐름 도중 앱을 나갔다 와도 처음부터 다시 쓰지
 * 않게 하려는 것이고, 목표를 시작하는 순간 임시 저장은 지운다.
 * 저장은 300ms 디바운스한다 (텍스트 입력이 키 입력마다 저장하지 않게). 대신
 * 단계 이동, 앱 백그라운드 전환, unmount 시점에 flush 해서 마지막 입력이 유실되지 않게 한다.
 */
export default function Onboarding() {
  const colors = useAppColors();
  const today = useToday();
  const router = useRouter();
  const { startGoal } = useHabit();

  const [step, setStep] = useState<OnboardingStep>('stairs');
  const [area, setArea] = useState<Area | undefined>();
  const [title, setTitle] = useState('');
  const [oneThing, setOneThing] = useState('');
  const [notify, setNotify] = useState<string | null | undefined>(undefined);
  const [customTime, setCustomTime] = useState('');
  const [customOpen, setCustomOpen] = useState(false);
  // 임시 저장을 읽기 전에는 화면을 그리지 않는다 (첫 단계가 스쳐 보이지 않게).
  const [restored, setRestored] = useState(false);
  // 시작 직후에는 다시 저장하지 않는다 (지운 것을 되살리지 않기 위해).
  const [starting, setStarting] = useState(false);
  // 권한은 시각을 처음 고르는 순간 한 번만 묻는다. 시각을 바꿀 때마다 다이얼로그를 띄우지 않는다.
  const permissionAsked = useRef(false);
  const scrollRef = useRef<ScrollView>(null);

  const pickTime = (time: string | undefined) => {
    setNotify(time);
    if (time === undefined || permissionAsked.current) return;
    permissionAsked.current = true;
    void requestReminderPermission();
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const draft = await onboardingDraftStore.load();
      if (cancelled) return;
      if (draft) {
        setStep(draft.step);
        setArea(draft.area);
        setTitle(draft.title);
        setOneThing(draft.oneThing);
        setNotify(draft.notificationTime);
        if (typeof draft.notificationTime === 'string' && !isPreset(draft.notificationTime)) {
          setCustomTime(draft.notificationTime);
          setCustomOpen(true);
        }
      }
      setRestored(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const saveDraftRef = useRef(
    debounce((draft: OnboardingDraft) => {
      void onboardingDraftStore.save(draft);
    }, DRAFT_SAVE_DELAY_MS)
  );

  useEffect(() => {
    if (!restored || starting) return;
    saveDraftRef.current({ step, area, title, oneThing, notificationTime: notify });
  }, [restored, starting, step, area, title, oneThing, notify]);

  // 단계가 바뀌는 순간에는 미루지 않고 바로 저장한다. 위의 저장 effect 가 먼저 돌아
  // 새 단계가 포함된 최신 초안을 예약해 두므로, 여기서 그것을 즉시 반영하게 된다.
  useEffect(() => {
    saveDraftRef.current.flush();
  }, [step]);

  // 화면 unmount 또는 앱이 포그라운드를 떠날 때 대기 중인 마지막 입력을 유실하지 않는다
  // (마지막 키 입력 후 300ms 안에 나가는 경우).
  useEffect(() => () => saveDraftRef.current.flush(), []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') saveDraftRef.current.flush();
    });
    return () => subscription.remove();
  }, []);

  // 긴 단계에서 내려가 있던 스크롤 위치가 다음 단계에 남지 않게 한다.
  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [step]);

  const go = (delta: number) => {
    const index = ORDER.indexOf(step) + delta;
    const next = ORDER[index];
    if (!next) return;
    setStep(next);
    // 스크린 리더 포커스는 아래 버튼에 남으므로 바뀐 단계를 따로 알린다.
    // 첫 진입과 초안 복원은 여기를 지나지 않아 낭독하지 않는다.
    const position = t('obStepA11y', { current: index + 1, total: ORDER.length });
    AccessibilityInfo.announceForAccessibility(`${position}, ${t(TITLE_KEY[next])}`);
  };

  const start = async () => {
    setStarting(true);
    // 지우기 직전에 대기 중인 저장을 버린다. flush 하면 지운 초안이 되살아난다.
    saveDraftRef.current.cancel();
    await onboardingDraftStore.remove();
    await startGoal({ title, oneThing, area, notificationTime: notify ?? null }, today);
    // 설정에서 들어온 [오늘, 온보딩]에서는 아래의 오늘로 돌아가고, 첫 실행이면 이 화면을 바꿔 끼운다.
    router.dismissTo('/');
  };

  const canGoOn =
    step === 'goal' ? title.trim().length > 0 : step === 'oneThing' ? oneThing.trim().length > 0 : true;

  // 키보드의 다음 키. 내용이 없으면 [다음] 버튼과 마찬가지로 넘어가지 않는다.
  const submit = () => {
    if (canGoOn) go(1);
  };

  if (!restored) {
    return <View style={[styles.screen, { backgroundColor: colors.background }]} />;
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        ref={scrollRef}
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <StepProgress current={ORDER.indexOf(step) + 1} total={ORDER.length} colors={colors} />

        <Animated.View
          key={step}
          entering={FadeIn.duration(motion.base).reduceMotion(ReduceMotion.System)}
          style={styles.step}
        >
          {step === 'stairs' && (
            <>
              <View style={styles.brand}>
                <Text style={[type.label, styles.appName, { color: colors.subtext }]}>{BRANDING.appName}</Text>
                <Text style={[type.subtitle, { color: colors.text }]}>{t('tagline')}</Text>
              </View>
              <Block title={t(TITLE_KEY.stairs)} body={t('obStairsBody')} colors={colors} />
              <Stairs colors={colors} />
            </>
          )}

          {step === 'area' && (
            <>
              <Block title={t(TITLE_KEY.area)} body={t('obAreaBody')} colors={colors} />
              <AreaPicker value={area} onChange={setArea} colors={colors} />
            </>
          )}

          {step === 'goal' && (
            <>
              <Block title={t(TITLE_KEY.goal)} body={t('obGoalBody')} colors={colors} titleId="ob-goal-title" />
              <View style={styles.field}>
                <GoalTitleInput
                  value={title}
                  onChangeText={setTitle}
                  placeholder={t('obGoalPlaceholder')}
                  accessibilityLabelledBy="ob-goal-title"
                  // multiline 이라 이것이 없으면 다음 키가 줄바꿈이 된다.
                  submitBehavior="blurAndSubmit"
                  returnKeyType="next"
                  onSubmitEditing={submit}
                  colors={colors}
                  size="lg"
                />
                <Text style={[type.caption, styles.count, { color: colors.subtext }]}>
                  {`${title.length}/${GOAL_TITLE_MAX_LENGTH}`}
                </Text>
              </View>
            </>
          )}

          {step === 'oneThing' && (
            <>
              <Card colors={colors} variant="muted" style={styles.context}>
                <Text style={[type.label, { color: colors.subtext }]}>{t('goalLabel')}</Text>
                <Text style={[type.bodyStrong, { color: colors.text }]}>{title}</Text>
              </Card>
              <Block
                title={t(TITLE_KEY.oneThing)}
                body={t('obOneThingBody')}
                colors={colors}
                titleId="ob-one-thing-title"
              />
              <View style={styles.field}>
                <TextField
                  value={oneThing}
                  onChangeText={setOneThing}
                  placeholder={t('obOneThingPlaceholder')}
                  accessibilityLabelledBy="ob-one-thing-title"
                  submitBehavior="blurAndSubmit"
                  returnKeyType="next"
                  onSubmitEditing={submit}
                  colors={colors}
                  size="lg"
                  multiline
                />
                <Text style={[type.caption, { color: colors.subtext }]}>{t('obOneThingHint')}</Text>
              </View>
            </>
          )}

          {step === 'notify' && (
            <>
              <Block title={t(TITLE_KEY.notify)} body={t('obNotifyBody')} colors={colors} />
              <View style={styles.list}>
                <View style={styles.presets}>
                  {PRESET_TIMES.map((time) => (
                    <View key={time} style={styles.preset}>
                      <PressButton
                        label={time}
                        onPress={() => {
                          pickTime(time);
                          setCustomOpen(false);
                        }}
                        colors={colors}
                        variant={!customOpen && notify === time ? 'filled' : 'outline'}
                        selected={!customOpen && notify === time}
                      />
                    </View>
                  ))}
                </View>
                <PressButton
                  label={t('obNotifyCustom')}
                  onPress={() => {
                    setCustomOpen(true);
                    pickTime(isTimeString(customTime) ? customTime : undefined);
                  }}
                  colors={colors}
                  variant={customOpen ? 'filled' : 'outline'}
                  selected={customOpen}
                />
                {customOpen && (
                  <TimeInput
                    value={customTime}
                    onChangeText={(value) => {
                      setCustomTime(value);
                      // 형식이 맞을 때만 선택으로 인정한다. 그 전에는 시작 버튼이 잠긴 채다.
                      pickTime(isTimeString(value) ? value : undefined);
                    }}
                    placeholder="--:--"
                    colors={colors}
                  />
                )}
                <PressButton
                  label={t('obNotifyOff')}
                  onPress={() => {
                    setNotify(null);
                    setCustomOpen(false);
                  }}
                  colors={colors}
                  variant={notify === null ? 'filled' : 'outline'}
                  selected={notify === null}
                />
              </View>
            </>
          )}
        </Animated.View>
      </ScrollView>

      <View style={[styles.nav, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
        {step !== 'stairs' && (
          <PressButton
            label={t('obBack')}
            onPress={() => go(-1)}
            colors={colors}
            variant="outline"
            size="lg"
          />
        )}
        {step === 'notify' ? (
          <PressButton
            label={t('obStart')}
            onPress={start}
            colors={colors}
            disabled={notify === undefined}
            size="lg"
            grow
          />
        ) : (
          <PressButton
            label={t(step === 'area' && area === undefined ? 'obSkip' : 'obNext')}
            onPress={() => go(1)}
            colors={colors}
            disabled={!canGoOn}
            size="lg"
            grow
          />
        )}
      </View>
    </View>
  );
}

function StepProgress({ current, total, colors }: { current: number; total: number; colors: AppColors }) {
  return (
    <View accessible accessibilityLabel={t('obStepA11y', { current, total })} style={styles.progress}>
      <Text style={[type.caption, styles.tabular, { color: colors.subtext }]}>{t('obStep', { current, total })}</Text>
      <View style={styles.segments}>
        {ORDER.map((name, index) => (
          <View
            key={name}
            style={[styles.segment, { backgroundColor: index < current ? colors.accent : colors.buttonBg }]}
          />
        ))}
      </View>
    </View>
  );
}

/** 계단 그림. 앱이 저장하는 두 층(올해, 오늘)만 채운다. 본문이 같은 내용을 말하므로 낭독에서는 뺀다. */
function Stairs({ colors }: { colors: AppColors }) {
  const outlined = { borderColor: colors.border };
  const filled = { borderColor: colors.accent, backgroundColor: colors.accent };
  const stairs = [
    { label: t('obStairSomeday'), face: outlined, ink: colors.subtext },
    { label: t('obStairFiveYears'), face: outlined, ink: colors.subtext },
    { label: t('obStairYear'), face: filled, ink: colors.onAccent },
    { label: t('obStairToday'), face: filled, ink: colors.onAccent },
  ];

  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.stairs}
    >
      {stairs.map(({ label, face, ink }, index) => (
        <View key={label} style={[styles.stair, face, { marginLeft: spacing.xxl * index }]}>
          <Text style={[type.bodyStrong, { color: ink }]}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

function Block({
  title,
  body,
  colors,
  titleId,
}: {
  title: string;
  body: string;
  colors: AppColors;
  titleId?: string;
}) {
  return (
    <View style={styles.block}>
      <Text nativeID={titleId} accessibilityRole="header" style={[type.title, { color: colors.text }]}>
        {title}
      </Text>
      <Text style={[type.body, { color: colors.subtext }]}>{body}</Text>
    </View>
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
  progress: {
    gap: spacing.sm,
  },
  segments: {
    flexDirection: 'row',
    gap: 6,
  },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: radius.full,
  },
  step: {
    gap: spacing.xxl,
  },
  brand: {
    gap: spacing.xs,
  },
  appName: {
    // 라벨의 대문자 변환을 끈다. 앱 이름은 표기 그대로 보인다.
    textTransform: 'none',
  },
  block: {
    gap: spacing.md,
  },
  stairs: {
    gap: spacing.sm,
  },
  stair: {
    // 높이를 고정하지 않는다 (글꼴을 키우면 같이 늘어난다).
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    // 버튼과 같은 알약이면 눌리는 것처럼 보인다.
    borderRadius: radius.sm,
    borderCurve: 'continuous',
  },
  field: {
    gap: spacing.sm,
  },
  count: {
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  context: {
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  list: {
    gap: spacing.md,
  },
  presets: {
    flexDirection: 'row',
    // 평소에는 한 줄이고, 글꼴을 크게 키웠을 때만 다음 줄로 넘어간다.
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  preset: {
    flexGrow: 1,
  },
  nav: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
