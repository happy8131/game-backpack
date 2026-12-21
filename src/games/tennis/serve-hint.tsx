import { StyleSheet, Text, View } from 'react-native';

// 내 서브 차례 안내 (코트 아래쪽, 터치를 막지 않음)
export function ServeHint({ text }: { text: string }) {
  return (
    <View pointerEvents="none" style={styles.wrap}>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: '14%',
    alignItems: 'center',
  },
  text: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
    overflow: 'hidden',
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
    backgroundColor: 'rgba(15, 20, 30, 0.6)',
  },
});
