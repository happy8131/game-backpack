import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionHud } from '../action/ui/action-hud';
import { GameTopBar } from '../ui/game-top-bar';
import { GAME_TOP_BAR_HEIGHT } from '../ui/top-bar-colors';
import { TOURNAMENT_COLORS as C } from './tournament-theme';

// 대회 화면 공통 틀 (19-2b): 위 막대(나가기·소리, 가운데 대회 이름) + 스크롤되는 내용 + 아래 고정 버튼 줄.
// 다른 게임처럼 위에 스테이지 탭을 두지 않는다 (2026-12-21 사용자 요청: 게임마다 특징)
export function TournamentLayout({
  title,
  detail,
  children,
  footer,
}: {
  title: string;
  detail?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top + GAME_TOP_BAR_HEIGHT }]}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} alwaysBounceVertical={false} overScrollMode="never">
        <View style={styles.inner}>{children}</View>
      </ScrollView>
      {footer && <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>{footer}</View>}
      <GameTopBar hud={<ActionHud title={title} detail={detail ?? ''} />} />
    </View>
  );
}

// 큰 노란 버튼 (secondary는 테두리만)
export function TournamentButton({ label, onPress, secondary }: { label: string; onPress: () => void; secondary?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.button, secondary && styles.secondary, pressed && styles.pressed]}>
      <Text style={[styles.buttonText, secondary && styles.secondaryText]}>{label}</Text>
    </Pressable>
  );
}

// 회색 안내 한 줄
export function TournamentNote({ text }: { text: string }) {
  return <Text style={styles.note}>{text}</Text>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 24,
  },
  inner: {
    width: '100%',
    maxWidth: 520,
    gap: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: C.cardBorder,
    backgroundColor: C.background,
  },
  button: {
    flex: 1,
    maxWidth: 260,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: C.button,
  },
  secondary: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: C.button,
  },
  pressed: {
    opacity: 0.7,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '800',
    color: C.buttonText,
  },
  secondaryText: {
    color: C.button,
  },
  note: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    color: C.muted,
  },
});
