import { StyleSheet, Text, View } from 'react-native';

import { PlayerName } from './player-name';
import { TOURNAMENT_COLORS as C } from './tournament-theme';

// 다음 내 경기 카드: "다음 경기 · 예선 2경기" 와 "나 vs 상대"
export function NextMatchCard({ heading, myName, opponentName }: { heading: string; myName: string; opponentName: string }) {
  return (
    <View style={styles.card}>
      <Text style={styles.heading}>{heading}</Text>
      <View style={styles.versus}>
        <PlayerName name={myName} mine style={styles.name} />
        <Text style={styles.vs}>VS</Text>
        <PlayerName name={opponentName} mine={false} style={styles.name} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: 6,
    padding: 14,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: C.accent,
    backgroundColor: C.card,
  },
  heading: {
    fontSize: 13,
    fontWeight: '800',
    color: C.accent,
  },
  versus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  name: {
    fontSize: 17,
    lineHeight: 22,
  },
  vs: {
    fontSize: 15,
    fontWeight: '900',
    color: C.muted,
  },
});
