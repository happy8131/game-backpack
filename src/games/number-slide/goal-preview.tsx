import { StyleSheet, Text, View } from 'react-native';

// 목표 모양 미리 보기: 맞춘 판(1부터 순서대로, 오른쪽 아래가 빈칸)을 작게 그린다 (2026-12-21 사용자 요청)
const CELL = 20;
const GAP = 2;
const TILE_COLOR = '#8fd6a0';
const TILE_EDGE = '#3f9a5a';
const TEXT_COLOR = '#1f4d2c';
const BLANK_COLOR = 'rgba(74, 42, 6, 0.12)';

export function GoalPreview({ size }: { size: number }) {
  const rows = Array.from({ length: size }, (_, row) => row);
  return (
    <View style={styles.grid} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      {rows.map((row) => (
        <View key={row} style={styles.row}>
          {rows.map((col) => {
            const value = row * size + col + 1;
            const blank = value === size * size;
            return (
              <View key={col} style={[styles.cell, blank ? styles.blank : styles.tile]}>
                {!blank && <Text style={styles.label}>{value}</Text>}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: GAP,
  },
  row: {
    flexDirection: 'row',
    gap: GAP,
  },
  cell: {
    width: CELL,
    height: CELL,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 4,
  },
  tile: {
    backgroundColor: TILE_COLOR,
    borderWidth: 1,
    borderColor: TILE_EDGE,
  },
  blank: {
    backgroundColor: BLANK_COLOR,
  },
  label: {
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '800',
    color: TEXT_COLOR,
  },
});
