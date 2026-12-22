import { GOAL_TITLE_MAX_LENGTH } from '@/lib/habit';

import { TextField, type TextFieldProps } from './TextField';

/**
 * 올해의 목표 제목 입력. 목표 설정과 설정 화면이 같은 것을 쓴다.
 *
 * 이름은 보이는 라벨 Text 의 nativeID 를 accessibilityLabelledBy 로 넘겨 붙인다.
 * label 은 Android 에서 입력값 대신 읽힐 수 있어 쓰지 않는다.
 */
export function GoalTitleInput(props: Omit<TextFieldProps, 'multiline' | 'maxLength'>) {
  return <TextField {...props} multiline maxLength={GOAL_TITLE_MAX_LENGTH} />;
}
