import { spawnBurst } from '../action/particles';
import { addRamImpact } from './impacts';
import { ENEMY_POINTS } from './physics';
import type { JungleEnemy, JungleEvent, JungleWorld } from './world';

// 적 쓰러뜨리기 (worklet): 점수, 튕겨 날아가는 모습, 별 조각
export function defeatEnemy(world: JungleWorld, enemy: JungleEnemy, direction: number, events: JungleEvent[]): void {
  'worklet';
  // 파수꾼은 무엇으로도 못 잡는다
  if (!enemy.alive || enemy.kind === 'guard') return;
  enemy.alive = false;
  enemy.defeatTime = 0;
  enemy.vx = direction * 120;
  enemy.vy = -320;
  world.score += ENEMY_POINTS;
  spawnBurst(world.particles, {
    x: enemy.x,
    y: enemy.y - 10,
    count: 8,
    colors: ['#ffd23f', '#ffffff', '#ff9f1c'],
    speed: 160,
    upward: false,
    size: 3,
    life: 0.35,
    gravity: false,
  });
  events.push({ type: 'defeat', score: world.score });
}

// 들이받힌 적이 놓이는 자리(멧돼지 코앞)와 날아가는 빠르기 (멧돼지보다 이만큼 빠르게)
const RAM_CONTACT = 34;
const RAM_AWAY_SPEED = 150;
const RAM_UP_SPEED = 215;

// 멧돼지가 들이받아 쓰러뜨리기: 큰 별이 터지고 적은 빙글빙글 돌며 앞으로 날아간다
export function ramEnemy(world: JungleWorld, enemy: JungleEnemy, events: JungleEvent[]): void {
  'worklet';
  if (!enemy.alive || enemy.kind === 'guard') return;
  const player = world.player;
  enemy.alive = false;
  enemy.defeatTime = 0;
  enemy.rammed = true;
  enemy.x = player.x + player.facing * Math.max(RAM_CONTACT, (enemy.x - player.x) * player.facing);
  enemy.vx = player.facing * (Math.abs(player.vx) + RAM_AWAY_SPEED);
  enemy.vy = -RAM_UP_SPEED;
  world.score += ENEMY_POINTS;
  addRamImpact(world);
  events.push({ type: 'ram', score: world.score });
}
