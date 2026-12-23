import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming, ZoomIn } from 'react-native-reanimated';

import { VerticalGradient } from '@/components/vertical-gradient';
import { Spacing } from '@/constants/theme';
import type { GameLoadingInfo } from '@/games/loading';
import { useI18n } from '@/i18n';

import { LoadingProgress } from './loading-progress';
import { LoadingTips } from './loading-tips';

// 진행 막대가 다 차기까지 (이 뒤에 "눌러서 시작"이 나온다)
const LOADING_MS = 1600;
// 이때부터 "거의 다 왔어요..."
const ALMOST_MS = 1000;
// 로딩 그림 크기 (2026-12-23 "더 크게" 168 → 화면 폭의 92%, 큰 화면에서는 최대 440)
const THUMB_WIDTH = '92%';
const THUMB_MAX_WIDTH = 440;

type GameLoadingProps = {
  info: GameLoadingInfo;
  // 홈 화면 카드와 같은 게임 썸네일. 없으면 아이콘
  thumbnail?: number;
  emoji: string;
  title: string;
  // 준비가 끝난 뒤 화면을 누르면 게임을 띄운다
  onStart: () => void;
};

// 액션 게임 로딩 화면 (2026-12-18 사용자 결정, 게임 모음 앱처럼): 위→아래 그라데이션 배경 가운데에
// 작은 게임 썸네일, 게임 이름, 진행 막대, "불러오는 중..." → "거의 다 왔어요...". 아래쪽에 돌아가는 게임 방법 팁.
// 막대가 다 차면 "화면을 눌러 시작!"이 깜빡이고, 누르면 게임이 열린다.
// 게임은 누른 뒤에 띄운다 (버블 해달·로드 레이서는 뜨자마자 시작해서, 덮어 둔 채 띄우면 안 보이는 사이에 시작됨)
export function GameLoading({ info, thumbnail, emoji, title, onStart }: GameLoadingProps) {
  const { t } = useI18n();
  const [almost, setAlmost] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const [loaded, setLoaded] = useState(!info.preload);
  // 막대가 다 차고 그림도 다 불러와야 시작할 수 있다 (그림이 늦으면 "거의 다 왔어요..."에서 기다림)
  const ready = timeUp && loaded;
  const blink = useSharedValue(1);

  useEffect(() => {
    const almostTimer = setTimeout(() => setAlmost(true), ALMOST_MS);
    const readyTimer = setTimeout(() => setTimeUp(true), LOADING_MS);
    return () => {
      clearTimeout(almostTimer);
      clearTimeout(readyTimer);
    };
  }, []);

  useEffect(() => {
    if (!info.preload) return;
    let alive = true;
    info
      .preload()
      .catch(() => undefined)
      .then(() => {
        if (alive) setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, [info]);

  useEffect(() => {
    if (ready) blink.set(withRepeat(withTiming(0.35, { duration: 600 }), -1, true));
  }, [ready, blink]);

  const tapStyle = useAnimatedStyle(() => ({ opacity: blink.get() }));
  const status = ready ? t('game.loadingTapToStart') : almost ? t('game.loadingAlmost') : t('game.loading');

  return (
    <Pressable
      style={[StyleSheet.absoluteFill, styles.container]}
      onPress={ready ? onStart : undefined}
      accessibilityRole="button"
      accessibilityLabel={status}>
      <VerticalGradient top={info.backgroundTop} bottom={info.backgroundBottom} />
      <View style={styles.center}>
        <Animated.View entering={ZoomIn.duration(350)} style={styles.thumbFrame}>
          {thumbnail ? (
            <Image source={thumbnail} style={styles.thumb} contentFit="cover" />
          ) : (
            <Text style={styles.emoji}>{emoji}</Text>
          )}
        </Animated.View>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <LoadingProgress durationMs={LOADING_MS} color={info.accentColor} />
        {ready ? (
          <Animated.View style={tapStyle}>
            <Text style={[styles.status, styles.tapText, { color: info.accentColor }]}>{status}</Text>
          </Animated.View>
        ) : (
          <Text style={styles.status}>{status}</Text>
        )}
      </View>
      <LoadingTips tips={info.tips} color={info.accentColor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.six,
    paddingBottom: Spacing.five,
  },
  center: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
  },
  thumbFrame: {
    width: THUMB_WIDTH,
    maxWidth: THUMB_MAX_WIDTH,
    aspectRatio: 16 / 9,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  emoji: {
    fontSize: 56,
    lineHeight: 68,
  },
  title: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: 800,
    textAlign: 'center',
  },
  // 세 문구가 같은 높이라 바뀔 때 화면이 덜컹거리지 않는다
  status: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 16,
    lineHeight: 24,
  },
  tapText: {
    fontSize: 18,
    fontWeight: 700,
  },
});
