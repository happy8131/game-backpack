import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { TIER_LABEL_KEYS, type Tier } from '@/games/types';
import { useI18n } from '@/i18n';

type SubscribeGuideModalProps = {
  visible: boolean;
  // 열려면 필요한 등급 (예: 베이직)
  tier: Tier;
  // 무료로 할 수 있는 스테이지 수
  trialStages: number;
  onClose: () => void;
};

// 구독 안내 창: 무료 맛보기 밖의 스테이지를 고르거나 맛보기 마지막 스테이지를 깬 뒤 다음 스테이지를 누르면 뜬다.
// 지금은 닫기만 있고, 29번(결제 화면)에서 결제 화면으로 가는 버튼을 붙인다
export function SubscribeGuideModal({ visible, tier, trialStages, onClose }: SubscribeGuideModalProps) {
  const { t } = useI18n();
  const tierLabel = t(TIER_LABEL_KEYS[tier]);
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        {/* 창 바깥을 누르면 닫는다 */}
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t('subscribe.close')}
        />
        <ThemedView type="backgroundElement" style={styles.panel}>
          <ThemedText style={styles.icon}>🎒</ThemedText>
          <ThemedText type="subtitle" style={styles.center}>
            {t('subscribe.title')}
          </ThemedText>
          <ThemedText type="default" themeColor="textSecondary" style={styles.center}>
            {t('subscribe.body', { tier: tierLabel, count: trialStages })}
          </ThemedText>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
            <ThemedText type="smallBold" style={styles.buttonText}>
              {t('subscribe.close')}
            </ThemedText>
          </Pressable>
        </ThemedView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  panel: {
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.four,
    borderRadius: Spacing.four,
  },
  icon: {
    fontSize: 44,
    lineHeight: 54,
  },
  center: {
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#3c87f7',
    paddingHorizontal: Spacing.five,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.five,
  },
  buttonText: {
    color: '#ffffff',
  },
  pressed: {
    opacity: 0.7,
  },
});
