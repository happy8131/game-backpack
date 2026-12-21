import { Image, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

import { DRIVERS } from './driver-choice';
import { RACER_SPRITE_SOURCES } from './sprites';
import type { Driver } from './world';

const FACE_SIZE = 34;
const SELECTED = '#ffd43b';

// 운전사 고르기 줄 (2026-12-21): 동물 얼굴 6개 중 하나를 누르면 그 동물로 이 코스를 처음부터 다시 달린다 (겉모습만).
// 출발 전·결승 뒤·일시정지 때 스테이지 탭 아래에 보인다
export function DriverPicker({ driver, onSelect }: { driver: Driver; onSelect: (driver: Driver) => void }) {
  const { t } = useI18n();
  return (
    <View style={styles.row}>
      <ThemedText type="small" style={styles.label}>
        {t('roadRacer.driverTitle')}
      </ThemedText>
      {DRIVERS.map((item) => {
        const selected = item === driver;
        return (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={t('roadRacer.driverOption', { name: t(`roadRacer.driver.${item}`) })}
            onPress={() => onSelect(item)}
            style={[styles.face, selected ? styles.selected : styles.idle]}>
            <Image source={RACER_SPRITE_SOURCES[`driver-${item}`]} resizeMode="contain" style={styles.image} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  label: {
    marginRight: Spacing.one,
  },
  face: {
    width: FACE_SIZE + 6,
    height: FACE_SIZE + 6,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(120, 130, 150, 0.22)',
    borderWidth: 2.5,
  },
  selected: {
    borderColor: SELECTED,
  },
  idle: {
    borderColor: 'transparent',
    opacity: 0.55,
  },
  image: {
    width: FACE_SIZE,
    height: FACE_SIZE,
  },
});
