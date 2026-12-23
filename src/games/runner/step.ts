import { updateParticles } from '../action/particles';
import type { TouchInput } from '../action/touch-input';
import { moveBalloons, throwBalloon } from './balloons';
import { collectCoins } from './coins';
import { updateFlyingBike } from './bike';
import { updateShoes } from './shoes';
import { updateGiftBoxes } from './gift-boxes';
import { anyPress, readRunnerAction } from './controls';
import { updateCamera } from './camera';
import { knockDown, passCheckpoints, respawn } from './damage';
import { slopeSpeedAt } from './ground';
import { bossIntroPlaying, checkBossTouch, updateBoss } from './boss';
import { updateBossShots } from './boss-shots';
import { BOSS_ROOM_WIDTH } from './boss-specs';
import { checkEnemies, updateEnemies } from './enemies';
import { updateScorePopups } from './score-popups';
import { clearCourse } from './finish';
import { updateFallingRocks } from './falling-rocks';
import { checkObstacles, moveObstacles } from './obstacles';
import { speedAt } from './pace';
import { CAMERA_PUSH_X, ENERGY_DRAIN, PLAYER_SIZE } from './physics';
import { jump, movePlayer, playerScreenX, walkPlayer } from './player';
import { playerCenter, updateClouds } from './terrain';
import type { RunnerEvent, RunnerWorld } from './world';

// 러너 한 프레임 (worklet, 2026-12-19 러너 개편 2): 조작(걷기·점프·던지기) → 움직임 → 화면 따라가기 → 장애물 → 적 → 간식 →
// 에너지 → 중간 지점 → 결승선. 쓰러지면 잠시 뒤 중간 지점에서 다시 (damage.ts)
const ENERGY_COLORS = ['#ffd23f', '#f76b15', '#ffffff'] as const;

// 걷는 빠르기: 코스 안에서 조금씩 빨라지고(pace.ts), 오르막은 느리게·내리막은 빠르게(ground.ts)
function updateSpeed(world: RunnerWorld): void {
  'worklet';
  const base = speedAt(world.baseSpeed, world.ramp, world.courseLength, world.distance);
  world.speed = base * slopeSpeedAt(world.ground, playerCenter(world));
}

// 화면은 앞으로만 따라간다: 몸이 CAMERA_PUSH_X를 넘으면 화면을 민다
// 보스를 쓰러뜨린 뒤 결승 걷기에서는 부드럽게 따라간다
const BOSS_CLEAR_FOLLOW = 3;

function followForward(world: RunnerWorld, dt: number): void {
  'worklet';
  const over = playerScreenX(world) - CAMERA_PUSH_X;
  const boss = world.boss;
  if (boss !== null && world.phase === 'cleared') {
    if (over > 0) world.scroll += over * Math.min(1, dt * BOSS_CLEAR_FOLLOW);
    return;
  }
  if (over > 0) world.scroll += over;
  // 보스 방: 화면은 방에서 멈추고, 사람은 방 오른쪽 끝을 못 넘는다.
  // 보스가 쓰러지는 동안에도 멈춰 둔다 (2026-12-21: 쓰러지는 순간 화면이 한 번에 넘어가 보스가 가운데로 순간이동해 보였다)
  if (boss !== null) {
    world.scroll = Math.min(world.scroll, world.arenaStart);
    if (world.arena) world.distance = Math.min(world.distance, world.arenaStart + BOSS_ROOM_WIDTH - PLAYER_SIZE.width - 4);
  }
}

// 사람이 움직이는 공통 부분 (달리는 중·결승선 뒤)
function moveAll(world: RunnerWorld, dt: number, events: RunnerEvent[]): void {
  'worklet';
  updateSpeed(world);
  // 보스가 나오는 동안은 자전거도 저절로 가지 않게 걷기를 건너뛴다
  if (bossIntroPlaying(world)) world.playerVx = 0;
  else walkPlayer(world, dt);
  movePlayer(world, dt, events);
  followForward(world, dt);
  moveObstacles(world, dt);
  updateEnemies(world, dt, events);
}

export function stepRunner(world: RunnerWorld, dt: number, touch: TouchInput, events: RunnerEvent[]): void {
  'worklet';
  world.time += dt;
  world.particles = updateParticles(world.particles, dt);
  updateScorePopups(world, dt);
  world.shake = Math.max(0, world.shake - dt);
  world.invincible = Math.max(0, world.invincible - dt);
  world.stumble = Math.max(0, world.stumble - dt);
  world.pushBack = Math.max(0, world.pushBack - dt);
  updateClouds(world, dt);
  updateCamera(world, dt, world.phase === 'ready');
  updateFlyingBike(world, dt);

  switch (world.phase) {
    case 'ready':
      // 처음 누르면 시작 (이 누름으로는 점프하지 않는다)
      if (anyPress(touch)) {
        world.phase = 'running';
        events.push({ type: 'start' });
      }
      return;

    case 'running': {
      // 보스가 걸어 들어와 한마디 하는 동안은 조작을 받지 않는다 (예고 없이 부딪히지 않게)
      const action = readRunnerAction(touch);
      const frozen = bossIntroPlaying(world);
      world.walk = frozen ? 0 : action.walk;
      if (!frozen && action.jump) jump(world, events);
      if (!frozen && action.throw) throwBalloon(world, events);
      moveAll(world, dt, events);
      moveBalloons(world, dt, events);
      updateGiftBoxes(world, dt, events);
      updateShoes(world, dt, events);
      if (world.phase !== 'running') return;
      checkObstacles(world, events);
      if (world.phase !== 'running') return;
      checkEnemies(world, dt, events);
      if (world.phase !== 'running') return;
      updateFallingRocks(world, dt, events);
      if (world.phase !== 'running') return;
      updateBoss(world, dt, events);
      updateBossShots(world, dt, events);
      if (world.phase !== 'running') return;
      checkBossTouch(world, events);
      if (world.phase !== 'running') return;
      collectCoins(world, events);
      // 에너지는 시간이 지나면 닳는다 (바닥나면 쓰러짐). 보스 방에서는 안 닳는다
      if (!world.arena) world.energy = Math.max(0, world.energy - ENERGY_DRAIN * dt);
      if (world.energy <= 0) {
        knockDown(world, events, 'energy', playerScreenX(world) + PLAYER_SIZE.width / 2, world.player.y - 20, ENERGY_COLORS);
        return;
      }
      passCheckpoints(world, events);
      // 결승선 (보스 스테이지는 보스를 쓰러뜨려야 깸, boss.ts)
      if (world.boss === null && world.distance >= world.courseLength) clearCourse(world, events);
      return;
    }

    case 'down':
      // 쓰러져 있다가(빠졌으면 떨어지다가) 잠시 뒤 중간 지점에서 다시
      movePlayer(world, dt, events);
      moveBalloons(world, dt, events);
      updateEnemies(world, dt);
      updateFallingRocks(world, dt, events);
      updateBossShots(world, dt, events);
      world.downTime -= dt;
      if (world.downTime <= 0) respawn(world, events);
      return;

    case 'cleared':
      // 결승선을 지나서도 앞으로 걸어가며 축하 (더 부딪히지 않음)
      world.walk = 1;
      moveAll(world, dt, events);
      updateBoss(world, dt, events);
      moveBalloons(world, dt, events);
      return;

    case 'failed':
      // 공중에서 실패했으면 땅까지 떨어진다
      movePlayer(world, dt, events);
      return;
  }
}
