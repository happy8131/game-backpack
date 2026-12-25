import { StyleSheet, Text, View } from 'react-native';

import { useI18n } from '@/i18n';

// 위 막대의 글자 조각 4칸 (19-3c1): 모은 칸은 금빛. 한국어·일본어·중국어는 "정글모험" 같은 네 글자, 그 밖은 ●
export function LetterPieces({ taken }: { taken: readonly boolean[] }) {
  const { t } = useI18n();
  const word = Array.from(t('jungle.letters'));
  const count = taken.filter(Boolean).length;
  return (
    <View style={styles.row} accessible accessibilityLabel={t('jungle.lettersLabel', { count })}>
      {taken.map((got, index) => (
        <Text key={index} style={[styles.letter, got ? styles.got : styles.missing]}>
          {word.length === taken.length ? word[index] : '●'}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 1,
  },
  letter: {
    fontSize: 12,
    fontWeight: '900',
  },
  got: {
    color: '#ffd23f',
  },
  missing: {
    color: 'rgba(255, 255, 255, 0.3)',
  },
});
