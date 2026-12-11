import { Pressable, StyleSheet, View } from 'react-native';

import { setMockUserTier } from '@/api/subscription';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { TIER_LABEL_KEYS, type Tier } from '@/games/types';
import { useI18n } from '@/i18n';
import { useTheme } from '@/hooks/use-theme';

const TIERS: Tier[] = ['free', 'basic', 'premium'];

type DevTierSwitcherProps = {
  currentTier: Tier;
};

// [개발 전용] 목업 구독 등급을 바꿔 잠금 화면을 확인하는 버튼. 출시 빌드에서는 그리지 않는다.
export function DevTierSwitcher({ currentTier }: DevTierSwitcherProps) {
  const theme = useTheme();
  const { t } = useI18n();

  if (!__DEV__) return null;

  return (
    <ThemedView type="backgroundElement" style={styles.container}>
      <ThemedText type="small" themeColor="textSecondary">
        {t('dev.tierSwitcher')}
      </ThemedText>
      <View style={styles.buttons}>
        {TIERS.map((tier) => {
          const selected = tier === currentTier;
          return (
            <Pressable
              key={tier}
              onPress={() => setMockUserTier(tier)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={[styles.button, selected && { backgroundColor: theme.backgroundSelected }]}>
              <ThemedText type="smallBold" themeColor={selected ? 'text' : 'textSecondary'}>
                {t(TIER_LABEL_KEYS[tier])}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: Spacing.three,
    padding: Spacing.one,
    borderRadius: Spacing.three,
    marginTop: Spacing.two,
  },
  buttons: {
    flexDirection: 'row',
    gap: Spacing.one,
  },
  button: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
  },
});
