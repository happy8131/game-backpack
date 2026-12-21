import { useEffect } from 'react';
import { Modal, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

// 광고를 보여 주는 시간 (개발용 자리)
const SHOW_MS = 1500;

// [개발 전용] 실제 광고(AdMob)를 붙이기 전, 광고가 나올 자리를 잠깐 보여 준다. 출시 빌드에서는 쓰지 않는다
// (개발자만 보는 화면이라 번역하지 않음)
export function AdPlaceholder({ visible, onDone }: { visible: boolean; onDone: () => void }) {
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(onDone, SHOW_MS);
    return () => clearTimeout(timer);
  }, [visible, onDone]);
  return (
    <Modal visible={visible} transparent={false} animationType="fade" statusBarTranslucent>
      <View style={styles.screen}>
        <ThemedText type="subtitle" style={styles.text}>
          📺 광고 자리 (개발용)
        </ThemedText>
        <ThemedText type="small" style={styles.sub}>
          무료 사용자에게 다음 스테이지 3번에 한 번 · 구독하면 안 나와요
        </ThemedText>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    backgroundColor: '#000000',
  },
  text: {
    color: '#ffffff',
  },
  sub: {
    color: '#adb5bd',
  },
});
