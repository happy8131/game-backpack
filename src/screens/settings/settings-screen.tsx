import { ScrollView, StyleSheet } from 'react-native';

import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';

import { FeedbackSection } from './feedback-section';
import { LanguageSection } from './language-section';

// 설정 화면. 항목은 기능을 만들 때마다 섹션 파일을 하나씩 추가한다.
export function SettingsScreen() {
  return (
    <ThemedView style={styles.container}>
      {/* iOS 26 투명 헤더 밑으로 첫 줄이 들어가지 않게 헤더 높이만큼 내용을 내린다 (Expo 권장 방식) */}
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
        <FeedbackSection />
        <LanguageSection />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.four,
    width: '100%',
    maxWidth: MaxContentWidth,
  },
});
