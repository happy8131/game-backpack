import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';

type GameLayoutProps = {
  // 위에 고정되는 부분 (스테이지 탭, 상태 줄 등). 스크롤해도 움직이지 않는다.
  top?: ReactNode;
  // 판 영역. 화면보다 길 때만 이 부분이 스크롤된다.
  children: ReactNode;
  // 게임 내용의 최대 너비 (가운데 정렬)
  maxWidth: number;
};

// 게임 화면 공통 틀: 상단 고정 + 판 영역만 스크롤
export function GameLayout({ top, children, maxWidth }: GameLayoutProps) {
  return (
    <View style={styles.container}>
      {top && (
        <View style={styles.top}>
          <View style={[styles.topInner, { maxWidth }]}>{top}</View>
        </View>
      )}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, !top && styles.scrollContentWithoutTop]}
        // 내용이 화면보다 짧으면 튕기지 않는다 (iOS)
        alwaysBounceVertical={false}
        // 안드로이드 끝 당김 효과도 끈다
        overScrollMode="never">
        <View style={[styles.body, { maxWidth }]}>{children}</View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  // 여백은 바깥에, 최대 너비는 안쪽에 둬서 아래 판과 너비를 맞춘다
  top: {
    width: '100%',
    alignItems: 'center',
    paddingTop: Spacing.four,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
  },
  topInner: {
    width: '100%',
    alignItems: 'center',
    gap: Spacing.three,
  },
  scroll: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
  },
  scrollContentWithoutTop: {
    paddingTop: Spacing.four,
  },
  body: {
    width: '100%',
    alignItems: 'center',
    gap: Spacing.four,
  },
});
