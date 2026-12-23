import type { ReactNode } from 'react';
import { Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { easeOut, motion } from '@/lib/tokens';

type Props = Pick<
  PressableProps,
  | 'onPress'
  | 'disabled'
  | 'hitSlop'
  | 'accessibilityRole'
  | 'accessibilityLabel'
  | 'accessibilityState'
  | 'accessibilityHint'
> & {
  /** 바깥 Pressable 의 레이아웃 (flex 등). */
  style?: StyleProp<ViewStyle>;
  /** 누를 때 함께 줄어드는 안쪽 면. */
  contentStyle?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/** 누름 피드백이 있는 조작 요소의 공통 뼈대. 버튼, 칩, 아이콘 버튼, 목록 행, 날짜 칸이 쓴다. */
export function PressScale({ style, contentStyle, children, ...pressable }: Props) {
  const reduced = useReducedMotion();

  return (
    <Pressable {...pressable} pressRetentionOffset={12} style={style}>
      {({ pressed }) => (
        <Animated.View
          style={[
            styles.content,
            contentStyle,
            {
              // 축소가 빠지면 0.85 만으로는 눌림이 거의 보이지 않는다.
              opacity: pressed ? (reduced ? 0.6 : 0.85) : 1,
              transform: [{ scale: pressed && !reduced ? 0.97 : 1 }],
              transitionProperty: ['opacity', 'transform'],
              transitionDuration: reduced ? 0 : motion.fast,
              transitionTimingFunction: easeOut,
            },
          ]}
        >
          {children}
        </Animated.View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    // 옆 버튼의 라벨이 줄바꿈돼 바깥이 늘어나면 안쪽 면도 같이 늘어난다.
    flexGrow: 1,
  },
});
