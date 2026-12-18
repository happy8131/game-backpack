import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useI18n } from '@/i18n';

import { TopBarColors } from './top-bar-colors';

// 게임 화면 왼쪽 위 "나가기": 홈으로 돌아간다 (주소로 바로 들어와 뒤가 없으면 홈으로 바꿔 띄움)
export function ExitButton() {
  const router = useRouter();
  const { t } = useI18n();
  const exit = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };
  return (
    <Pressable
      onPress={exit}
      accessibilityRole="button"
      accessibilityLabel={t('game.exit')}
      hitSlop={8}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Text style={styles.text}>✕ {t('game.exit')}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 34,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: TopBarColors.exit,
  },
  pressed: {
    opacity: 0.7,
  },
  text: {
    color: TopBarColors.text,
    fontSize: 13,
    fontWeight: 700,
  },
});
