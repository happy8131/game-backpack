import { useLocalSearchParams } from 'expo-router';

import { GameScreen } from '@/screens/game/game-screen';

// 게임 화면 라우트: /game/<게임 id>
export default function GameRoute() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  // 주소에 id가 여러 번 들어오는 경우를 대비해 첫 값만 쓴다
  const gameId = Array.isArray(id) ? id[0] : id;
  return <GameScreen gameId={gameId ?? ''} />;
}
