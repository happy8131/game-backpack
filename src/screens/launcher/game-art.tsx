import { Image } from 'expo-image';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import type { GameInfo } from '@/games/types';

import { CARD_RADIUS } from './launcher-colors';

type GameArtProps = {
  game: GameInfo;
  // 아이콘 글자 크기 (썸네일 그림이 없을 때)
  emojiSize: number;
  style?: StyleProp<ViewStyle>;
};

// 카드 그림: 썸네일 그림이 있으면 꽉 채우고(잘라서 맞춤), 없으면 게임 색 바탕에 큰 아이콘과 둥근 무늬
export function GameArt({ game, emojiSize, style }: GameArtProps) {
  return (
    <View style={[styles.frame, { backgroundColor: game.color }, style]}>
      {game.thumbnail ? (
        <Image source={game.thumbnail} style={StyleSheet.absoluteFill} contentFit="cover" />
      ) : (
        <>
          <View style={[styles.glow, styles.glowTop]} />
          <View style={[styles.glow, styles.glowBottom]} />
          <Text style={{ fontSize: emojiSize, lineHeight: emojiSize * 1.25 }}>{game.emoji}</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: CARD_RADIUS,
  },
  // 단색이 밋밋하지 않게 밝고 어두운 큰 원을 겹친다
  glow: {
    position: 'absolute',
    width: '120%',
    aspectRatio: 1,
    borderRadius: 9999,
  },
  glowTop: {
    top: '-70%',
    left: '-40%',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  glowBottom: {
    bottom: '-80%',
    right: '-50%',
    backgroundColor: 'rgba(0, 0, 0, 0.22)',
  },
});
