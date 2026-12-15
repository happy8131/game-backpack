import { fillBox, fillCircle, type DrawContext } from '../action/drawing';
import { SKY_WORLD_SIZE } from './physics';
import type { SkyShooterWorld } from './world';

// 효과 그리기: 위쪽 막대(무리 진행 또는 보스 체력), 보스 경고 깜빡임

const BAR = {
  x: 16,
  y: 14,
  height: 8,
  track: 'rgba(255, 255, 255, 0.18)',
  progress: '#3c87f7',
  marker: '#ffffff',
  bossHp: '#e5484d',
  bossHpLow: '#ffd23f',
};

const WARNING_COLOR = 'rgba(229, 72, 77, 0.35)';

const { width, height } = SKY_WORLD_SIZE;

// 보스 전에는 무리가 얼마나 나왔는지, 보스가 나오면 보스 남은 체력
export function drawTopBar(ctx: DrawContext, world: SkyShooterWorld): void {
  'worklet';
  const barWidth = width - BAR.x * 2;
  const track = { x: BAR.x, y: BAR.y, width: barWidth, height: BAR.height };
  fillBox(ctx, track, BAR.track, BAR.height / 2);

  const boss = world.boss;
  if (boss) {
    const ratio = Math.max(0, boss.hp / boss.maxHp);
    if (ratio > 0) {
      const color = ratio <= 0.5 ? BAR.bossHpLow : BAR.bossHp;
      fillBox(ctx, { ...track, width: barWidth * ratio }, color, BAR.height / 2);
    }
    return;
  }

  const ratio = world.spawns.length > 0 ? world.nextSpawn / world.spawns.length : 0;
  if (ratio > 0) fillBox(ctx, { ...track, width: barWidth * ratio }, BAR.progress, BAR.height / 2);
  fillCircle(ctx, { x: BAR.x + barWidth * ratio, y: BAR.y + BAR.height / 2, radius: 6 }, BAR.marker);
}

// 보스 경고: 화면 위아래 띠가 빨갛게 깜빡인다
export function drawBossWarning(ctx: DrawContext, world: SkyShooterWorld): void {
  'worklet';
  if (world.bossWarning <= 0 || Math.floor(world.bossWarning * 6) % 2 === 1) return;
  fillBox(ctx, { x: 0, y: 0, width, height: 90 }, WARNING_COLOR);
  fillBox(ctx, { x: 0, y: height - 90, width, height: 90 }, WARNING_COLOR);
}
