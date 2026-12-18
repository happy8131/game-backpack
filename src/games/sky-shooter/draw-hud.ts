import { fillBox, fillPolygon, type DrawContext } from '../action/drawing';
import { MAX_POWER, SKY_WORLD_SIZE, SPECIAL_FLASH_SECONDS, SPECIAL_MAX } from './physics';
import { isSpecialReady } from './special-gauge';
import type { SkyShooterWorld } from './world';

// 화면 아래 왼쪽 상태 표시 (worklet): 공격 단계 칸(1~3)과 필살기 게이지. 필살기를 쓴 순간 화면이 하얗게 번쩍인다

const HUD = { x: 12, bottom: 14, pip: 12, gap: 4, gaugeWidth: 96, gaugeHeight: 8 };
const COLORS = {
  panel: 'rgba(10, 16, 34, 0.45)',
  pipOn: '#ffb224',
  pipOff: 'rgba(255, 255, 255, 0.18)',
  arrow: '#ffffff',
  track: 'rgba(255, 255, 255, 0.18)',
  gauge: '#3cc7f7',
  full: '#ffe066',
  fullGlow: '#ffffff',
};

const { height } = SKY_WORLD_SIZE;

// 공격 단계 칸: 켜진 칸에는 위쪽 화살표
function drawPowerPips(ctx: DrawContext, world: SkyShooterWorld, x: number, y: number): void {
  'worklet';
  for (let level = 1; level <= MAX_POWER; level += 1) {
    const left = x + (level - 1) * (HUD.pip + HUD.gap);
    const on = level <= world.power;
    fillBox(ctx, { x: left, y, width: HUD.pip, height: HUD.pip }, on ? COLORS.pipOn : COLORS.pipOff, 3);
    if (on) {
      const cx = left + HUD.pip / 2;
      fillPolygon(ctx, [[cx, y + 2.5], [cx + 3.5, y + 7], [cx - 3.5, y + 7]], COLORS.arrow);
      fillBox(ctx, { x: cx - 1.2, y: y + 6.5, width: 2.4, height: 3 }, COLORS.arrow);
    }
  }
}

// 필살기 게이지: 차는 동안 파랑, 가득 차면 노랗게 깜빡임
function drawSpecialGauge(ctx: DrawContext, world: SkyShooterWorld, x: number, y: number): void {
  'worklet';
  const track = { x, y, width: HUD.gaugeWidth, height: HUD.gaugeHeight };
  fillBox(ctx, track, COLORS.track, HUD.gaugeHeight / 2);
  const ratio = Math.min(1, world.special / SPECIAL_MAX);
  if (ratio <= 0) return;
  const ready = isSpecialReady(world);
  const color = ready ? (Math.sin(world.time * 10) > 0 ? COLORS.full : COLORS.fullGlow) : COLORS.gauge;
  fillBox(ctx, { ...track, width: HUD.gaugeWidth * ratio }, color, HUD.gaugeHeight / 2);
}

export function drawHud(ctx: DrawContext, world: SkyShooterWorld): void {
  'worklet';
  const panelHeight = HUD.pip + HUD.gaugeHeight + 14;
  const top = height - HUD.bottom - panelHeight;
  fillBox(ctx, { x: HUD.x - 6, y: top, width: HUD.gaugeWidth + 12, height: panelHeight }, COLORS.panel, 8);
  drawPowerPips(ctx, world, HUD.x, top + 5);
  drawSpecialGauge(ctx, world, HUD.x, top + 5 + HUD.pip + 4);
}

// 필살기를 쓴 순간 화면 전체가 하얗게 번쩍였다가 사라진다
export function drawSpecialFlash(ctx: DrawContext, world: SkyShooterWorld): void {
  'worklet';
  if (world.specialFlash <= 0) return;
  const alpha = (0.7 * world.specialFlash) / SPECIAL_FLASH_SECONDS;
  fillBox(ctx, { x: 0, y: 0, width: SKY_WORLD_SIZE.width, height }, `rgba(255, 255, 255, ${alpha.toFixed(3)})`);
}
