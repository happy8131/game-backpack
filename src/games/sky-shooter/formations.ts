import type { RandomSource } from '../seeded-random';
import { ENEMY_KINDS, SKY_WORLD_SIZE, type EnemyKind } from './physics';
import type { Spawn } from './waves';

// 무리 모양: 적 종류마다 여러 모양 중 하나를 고른다 (시드 난수라 같은 스테이지는 늘 같음)

const { width } = SKY_WORLD_SIZE;
const DOWN = 0;
const HORIZONTAL = Math.PI / 2;

type SpawnInput = Omit<Spawn, 'time' | 'kind'> & { delay: number };

function make(kind: EnemyKind, time: number, items: SpawnInput[]): Spawn[] {
  return items.map(({ delay, ...rest }) => ({ ...rest, time: time + delay, kind }));
}

// 위에서 똑바로 내려오는 한 대
function fromTop(x: number, delay: number, holdY = 0, heading = DOWN): SpawnInput {
  return { delay, path: 'straight', x, y: -20, heading, dir: 1, holdY };
}

function pickSide(random: RandomSource): number {
  return random() < 0.5 ? 1 : -1;
}

// 정찰기 모양 8가지. first면 처음 보는 무리라 쉬운 모양만.
function scoutFormation(random: RandomSource, time: number, first: boolean): Spawn[] {
  const shape = first ? Math.floor(random() * 2) : Math.floor(random() * 8);
  const side = pickSide(random);
  switch (shape) {
    case 0:
      // 가로 한 줄 5대
      return make('scout', time, [0, 1, 2, 3, 4].map((i) => fromTop(44 + i * 68, 0)));
    case 1:
      // V자 5대: 가운데가 먼저
      return make('scout', time, [-2, -1, 0, 1, 2].map((i) => fromTop(width / 2 + i * 56, Math.abs(i) * 0.22)));
    case 2: {
      // 옆에서 줄지어 들어와 곡선을 그리며 내려감
      const y = 70 + random() * 90;
      return make(
        'scout',
        time,
        [0, 1, 2, 3, 4].map((i) => ({
          delay: i * 0.26,
          path: 'swoop' as const,
          x: side > 0 ? -18 : width + 18,
          y,
          heading: side * HORIZONTAL,
          dir: side,
          holdY: 0,
        }))
      );
    }
    case 3: {
      // 양쪽에서 동시에 곡선 진입 (집게)
      const y = 80 + random() * 60;
      return make(
        'scout',
        time,
        [1, -1].flatMap((dir) =>
          [0, 1, 2, 3].map((i) => ({
            delay: i * 0.3,
            path: 'swoop' as const,
            x: dir > 0 ? -18 : width + 18,
            y,
            heading: dir * HORIZONTAL,
            dir,
            holdY: 0,
          }))
        )
      );
    }
    case 4:
      // 양쪽 위 모서리에서 대각선으로 엇갈려 가로지름
      return make('scout', time, [
        ...[0, 1, 2, 3].map((i) => fromTop(30, i * 0.3, 0, 0.55)),
        ...[0, 1, 2, 3].map((i) => fromTop(width - 30, 0.6 + i * 0.3, 0, -0.55)),
      ]);
    case 5: {
      // 한 줄로 S자를 그리며 내려오는 뱀
      const x = 100 + random() * (width - 200);
      return make(
        'scout',
        time,
        [0, 1, 2, 3, 4, 5].map((i) => ({ ...fromTop(x, i * 0.28), path: 'snake' as const, dir: side }))
      );
    }
    case 6: {
      // 내려오다가 한 바퀴 돌고 다시 내려감
      const x = side > 0 ? 110 : width - 110;
      const loopY = 170 + random() * 70;
      return make(
        'scout',
        time,
        [0, 1, 2, 3].map((i) => ({ ...fromTop(x, i * 0.32, loopY), path: 'loop' as const, dir: side }))
      );
    }
    default:
      // 세로 한 줄 4대 (빠르게 연달아)
      return make('scout', time, [0, 1, 2, 3].map((i) => fromTop(60 + random() * (width - 120), i * 0.3)));
  }
}

// 중간 보스 count마리: 가로로 고르게 벌려 서고, 멈추는 높이를 조금씩 달리한다
export function createEliteFormation(count: number, time: number): Spawn[] {
  const xs = count === 1 ? [0.5] : count === 2 ? [0.3, 0.7] : [0.2, 0.5, 0.8];
  return make(
    'elite',
    time,
    xs.map((ratio, i) => fromTop(width * ratio, i * 0.35, 120 + (i % 2) * 45))
  );
}

// 보스전 중간 보스: 보스와 겹치지 않게 옆쪽, 보스보다 아래에 멈춘다. 1마리면 한쪽, 2마리면 양쪽
export function createBossFightElite(random: RandomSource, time: number, count: number): Spawn[] {
  if (count >= 2) return make('elite', time, [fromTop(width * 0.2, 0, 240), fromTop(width * 0.8, 0.3, 260)]);
  const x = pickSide(random) > 0 ? width * 0.25 : width * 0.75;
  return make('elite', time, [fromTop(x, 0, 240)]);
}

// 기뢰 count개: 위에서 흩어져 차례로 떠내려온다
function mineFormation(random: RandomSource, time: number, count: number): Spawn[] {
  return make(
    'mine',
    time,
    Array.from({ length: count }, (_, i) => fromTop(50 + random() * (width - 100), i * 0.5))
  );
}

export function createFormation(random: RandomSource, kind: EnemyKind, time: number, first: boolean): Spawn[] {
  switch (kind) {
    case 'elite':
      return createEliteFormation(1, time);
    case 'scout':
      return scoutFormation(random, time, first);
    case 'zigzag': {
      // S자로 흔들리는 3대 (한 줄 또는 양쪽에서 엇갈려)
      if (random() < 0.5) {
        const x = 90 + random() * (width - 180);
        return make('zigzag', time, [0, 1, 2].map((i) => ({ ...fromTop(x, i * 0.5), path: 'snake' as const, dir: 1 })));
      }
      return make('zigzag', time, [
        { ...fromTop(90, 0), path: 'snake', dir: 1 },
        { ...fromTop(width - 90, 0.4), path: 'snake', dir: -1 },
        { ...fromTop(width / 2, 0.8), path: 'snake', dir: 1 },
      ]);
    }
    case 'gunner': {
      // 가운데 한 대, 또는 양쪽에 한 대씩 (멈추는 높이도 다르게)
      if (random() < 0.5) return make('gunner', time, [fromTop(width / 2, 0, 130 + random() * 50)]);
      return make('gunner', time, [fromTop(width * 0.27, 0, 120), fromTop(width * 0.73, 0.3, 170)]);
    }
    case 'diver': {
      // 3대가 흩어져 내려와 하나씩 돌진
      const xs = [0.2, 0.5, 0.8].map((ratio) => width * ratio + (random() - 0.5) * 40);
      return make('diver', time, xs.map((x, i) => fromTop(x, i * 0.45, 90 + random() * 70)));
    }
    case 'sniper': {
      // 한쪽 또는 양쪽 위에 자리 잡고 저격
      const half = ENEMY_KINDS.sniper.width;
      if (random() < 0.5) return make('sniper', time, [fromTop(half + random() * (width - half * 2), 0, 90)]);
      return make('sniper', time, [fromTop(70, 0, 80), fromTop(width - 70, 0.5, 110)]);
    }
    case 'shield':
      // 양쪽에 한 대씩 자리 잡고 버틴다 (높이를 다르게)
      return make('shield', time, [fromTop(width * 0.3, 0, 140), fromTop(width * 0.7, 0.4, 175)]);
    case 'mine':
      return mineFormation(random, time, 4);
  }
}

// 보스전 부하 무리: 보스를 가리지 않도록 작게 (2~3대), 옆에서 들어오는 모양 위주
export function createMinionFormation(random: RandomSource, kind: EnemyKind, time: number): Spawn[] {
  const side = pickSide(random);
  switch (kind) {
    case 'scout': {
      if (random() < 0.6) {
        // 한쪽 옆에서 3대가 곡선을 그리며 들어옴 (보스 아래쪽으로)
        const y = 190 + random() * 60;
        return make(
          'scout',
          time,
          [0, 1, 2].map((i) => ({
            delay: i * 0.26,
            path: 'swoop' as const,
            x: side > 0 ? -18 : width + 18,
            y,
            heading: side * HORIZONTAL,
            dir: side,
            holdY: 0,
          }))
        );
      }
      // 양쪽 위 모서리에서 대각선으로 한 대씩 엇갈림
      return make('scout', time, [fromTop(30, 0, 0, 0.55), fromTop(width - 30, 0.35, 0, -0.55)]);
    }
    case 'zigzag':
      // 양쪽 가장자리에서 S자로 2대
      return make('zigzag', time, [
        { ...fromTop(70, 0), path: 'snake', dir: 1 },
        { ...fromTop(width - 70, 0.4), path: 'snake', dir: -1 },
      ]);
    case 'diver':
      // 양쪽 가장자리에서 2대가 내려와 돌진
      return make('diver', time, [fromTop(50, 0, 200 + random() * 40), fromTop(width - 50, 0.5, 200 + random() * 40)]);
    case 'shield':
      // 한쪽 옆에 한 대 (보스보다 아래)
      return make('shield', time, [fromTop(side > 0 ? width * 0.22 : width * 0.78, 0, 230)]);
    case 'mine':
      return mineFormation(random, time, 2);
    case 'sniper':
      // 한쪽 가장자리에 한 대 (보스와 겹치지 않게)
      return make('sniper', time, [fromTop(side > 0 ? 40 : width - 40, 0, 210)]);
    default:
      return make(kind, time, [fromTop(width / 2, 0, 200)]);
  }
}
