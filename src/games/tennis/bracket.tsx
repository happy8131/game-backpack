import { Image, StyleSheet, Text, View } from 'react-native';

import { useI18n, type MessageKey } from '@/i18n';

import { PlayerName } from './player-name';
import { TENNIS_UI_IMAGES } from './sprites';
import { playerName } from './player-names';
import { MY_ID } from './tournament-groups';
import { TOURNAMENT_COLORS as C } from './tournament-theme';
import type { KnockoutRound, TournamentMatch, TournamentState } from './tournament-types';

export const ROUND_KEYS: Record<KnockoutRound, MessageKey> = {
  quarter: 'tennis.round.quarter',
  semi: 'tennis.round.semi',
  final: 'tennis.round.final',
};
const ROUNDS: KnockoutRound[] = ['quarter', 'semi', 'final'];
// 칸 수: 8강 4, 4강 2, 결승 1 (아직 안 정해진 라운드도 빈칸으로 그린다)
const SLOTS: Record<KnockoutRound, number> = { quarter: 4, semi: 2, final: 1 };
const COLUMN_HEIGHT = 300;

// 한 선수 줄: 자리 이름표(8강만), 이름, 끝난 경기면 딴 게임 수. 이긴 쪽은 초록, 진 쪽은 흐리게
function Line({ seed, id, games, done, won, state, myName }: { seed: string; id: string; games: number; done: boolean; won: boolean; state: TournamentState; myName: string }) {
  const mine = id === MY_ID;
  return (
    <View style={[styles.line, mine && styles.mineLine]}>
      {seed !== '' && <Text style={styles.seed}>{seed}</Text>}
      <PlayerName name={id ? playerName(state, id, myName) : '—'} mine={mine} style={done && !won ? styles.loser : done && won ? styles.winner : undefined} />
      {done && <Text style={[styles.games, won && styles.winner]}>{games}</Text>}
    </View>
  );
}

function MatchBox({ match, seeds, state, myName }: { match: TournamentMatch | undefined; seeds: string[]; state: TournamentState; myName: string }) {
  const done = !!match?.winner;
  return (
    <View style={styles.box}>
      <Line seed={seeds[0] ?? ''} id={match?.a ?? ''} games={match?.setsA ?? 0} done={done} won={match?.winner === match?.a} state={state} myName={myName} />
      <View style={styles.divider} />
      <Line seed={seeds[1] ?? ''} id={match?.b ?? ''} games={match?.setsB ?? 0} done={done} won={match?.winner === match?.b} state={state} myName={myName} />
    </View>
  );
}

// 토너먼트 표 (사용자 그림 #36): 8강 → 4강 → 결승 세로 칸, 아래에 우승자
export function Bracket({ state, myName }: { state: TournamentState; myName: string }) {
  const { t } = useI18n();
  const champion = state.final[0]?.winner ?? '';
  return (
    <View style={styles.wrap}>
      <View style={styles.columns}>
        {ROUNDS.map((round) => {
          const matches = round === 'quarter' ? state.quarter : round === 'semi' ? state.semi : state.final;
          const active = state.stage === 'knockout' && state.knockoutRound === round;
          return (
            <View key={round} style={styles.column}>
              <Text style={[styles.header, active && styles.activeHeader]}>{t(ROUND_KEYS[round])}</Text>
              <View style={styles.boxes}>
                {Array.from({ length: SLOTS[round] }, (_, index) => (
                  <MatchBox key={index} match={matches[index]} seeds={round === 'quarter' ? (state.quarterSeeds[index] ?? []) : []} state={state} myName={myName} />
                ))}
              </View>
            </View>
          );
        })}
      </View>
      <View style={styles.champion}>
        <Image source={TENNIS_UI_IMAGES.trophy} style={styles.trophyImage} resizeMode="contain" accessibilityIgnoresInvertColors />
        <Text style={styles.championLabel}>{t('tennis.champion')}</Text>
        <PlayerName name={champion ? playerName(state, champion, myName) : '?'} mine={champion === MY_ID} style={styles.championName} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.cardBorder,
    backgroundColor: C.card,
  },
  columns: {
    flexDirection: 'row',
    gap: 6,
  },
  column: {
    flex: 1,
    gap: 6,
  },
  header: {
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'center',
    color: C.muted,
  },
  activeHeader: {
    color: C.accent,
  },
  boxes: {
    height: COLUMN_HEIGHT,
    justifyContent: 'space-around',
  },
  box: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.cardBorder,
    backgroundColor: C.background,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    backgroundColor: C.cardBorder,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 5,
    paddingVertical: 5,
  },
  mineLine: {
    backgroundColor: C.meBackground,
  },
  seed: {
    fontSize: 10,
    fontWeight: '800',
    color: C.accent,
  },
  games: {
    marginLeft: 'auto',
    fontSize: 12,
    fontWeight: '800',
    color: C.lose,
  },
  winner: {
    color: C.win,
    fontWeight: '800',
  },
  loser: {
    color: C.lose,
  },
  champion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingTop: 4,
  },
  trophyImage: {
    width: 26,
    height: 34,
  },
  championLabel: {
    fontSize: 14,
    fontWeight: '900',
    color: C.accent,
  },
  championName: {
    fontSize: 15,
    fontWeight: '800',
  },
});
