import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import type { AppColors } from '@/lib/branding';
import { radius } from '@/lib/tokens';

import { PressScale } from './PressScale';

// TabIcon 과 같은 이유로 아이콘 의존성 없이 View 도형으로 그린다.

type GlyphProps = {
  color: string;
  /** 글리프가 차지하는 정사각형 한 변. 기본 20dp. */
  size?: number;
};

const STROKE = 2;

/** 직사각형의 이웃한 두 변만 그리고 45도 돌린 꺾쇠. 체크와 화살괄호가 같은 방식이다. */
export function CheckGlyph({ color, size = 20 }: GlyphProps) {
  return (
    <Box size={size}>
      <View
        style={{
          width: size * 0.36,
          height: size * 0.64,
          borderColor: color,
          borderRightWidth: STROKE,
          borderBottomWidth: STROKE,
          // 돌리면 꼭짓점이 아래로 쏠려 보여 위로 조금 올린다.
          transform: [{ translateY: -size * 0.08 }, { rotate: '45deg' }],
        }}
      />
    </Box>
  );
}

export function ChevronGlyph({ color, size = 20, direction }: GlyphProps & { direction: 'left' | 'right' }) {
  const left = direction === 'left';
  const edges: ViewStyle = left
    ? { borderLeftWidth: STROKE, borderBottomWidth: STROKE }
    : { borderRightWidth: STROKE, borderTopWidth: STROKE };
  return (
    <Box size={size}>
      <View
        style={{
          width: size * 0.5,
          height: size * 0.5,
          borderColor: color,
          ...edges,
          // 꺾쇠는 돌린 사각형의 한쪽 절반이라 반대쪽으로 밀어야 가운데로 보인다.
          transform: [{ translateX: (left ? 1 : -1) * size * 0.16 }, { rotate: '45deg' }],
        }}
      />
    </Box>
  );
}

export function DashGlyph({ color, size = 20 }: GlyphProps) {
  return (
    <Box size={size}>
      <View style={{ width: size * 0.6, height: STROKE, backgroundColor: color }} />
    </Box>
  );
}

/** 글리프는 장식이다. 의미는 옆의 문구나 버튼의 accessibilityLabel 이 읽는다. */
function Box({ size, children }: { size: number; children: ReactNode }) {
  return (
    <View
      style={[styles.box, { width: size, height: size }]}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      {children}
    </View>
  );
}

type IconButtonProps = {
  onPress: () => void;
  colors: AppColors;
  accessibilityLabel: string;
  disabled?: boolean;
  children: ReactNode;
};

export function IconButton({ onPress, colors, accessibilityLabel, disabled, children }: IconButtonProps) {
  return (
    <PressScale
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled }}
      style={disabled ? styles.disabled : null}
      contentStyle={[styles.iconButton, { borderColor: colors.outline }]}
    >
      {children}
    </PressScale>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButton: {
    // 옆 요소가 높아도 원이 늘어나지 않게 PressScale 의 flexGrow 를 끈다.
    flexGrow: 0,
    width: 48,
    height: 48,
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.38,
  },
});
