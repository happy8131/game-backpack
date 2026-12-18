import { Pressable, StyleSheet, Text } from 'react-native';

import { TopBarColors } from './top-bar-colors';

type TopBarButtonProps = {
  icon: string;
  label: string;
  onPress: () => void;
};

// 위 막대 오른쪽 둥근 아이콘 버튼 (소리, 일시정지)
export function TopBarButton({ icon, label, onPress }: TopBarButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Text style={styles.icon}>{icon}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: TopBarColors.button,
  },
  pressed: {
    opacity: 0.6,
  },
  icon: {
    fontSize: 16,
    lineHeight: 20,
    color: TopBarColors.text,
  },
});
