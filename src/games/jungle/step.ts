import { updateParticles } from '../action/particles';
import type { TouchInput } from '../action/touch-input';
import { stepBoxes } from './boxes';
import { updateCamera } from './camera';
import { updateCannonSmoke } from './cannon-smoke';
import { stepInCannon, stepLaunched, tryEnterCannon, updateCannons } from './cannons';
import { followHeldCoconut, grabCoconut, hitWithHeldCoconut, nearbyCoconut, throwCoconut, updateCoconuts } from './carry';
import { resolveCombat } from './combat';
import { stepDown } from './respawn';
import { resetBoss, updateBoss } from './boss';
import { tryEnterBonus, updateBonus } from './bonus-room';
import { stepOnClimb, tryGrabClimb, updateClimbs } from './climbs';
import { tryEnterDoor } from './secret-doors';
import { collectStatues } from './statues';
import { resetGoStop, updateGoStop } from './go-stop';
import { updateImpacts } from './impacts';
import { updatePickups } from './pickups';
import { updateBoulders } from './boulders';
import { moveFloats, updateFloats } from './floaters';
import { updateSnowballs } from './snowballs';
import { moveThorns, updateThorns } from './thorns';
import { updateEnemies } from './enemies';
import { collectLetters } from './letters';
import { updateSeeds } from './seeds';
import { resetStalactites, updateStalactites } from './stalactites';
import { moveGates, resetGates, smashWalls } from './walls';
import { GRAVITY, WALK_SPEED } from './physics';
import { groundTopAt } from './terrain';
import { startCharge, startRoll, stepPlayer, type JungleAction } from './player';
import { checkProgress, collectBalloons, collectFruits } from './progress';
import { stepBlast } from './room-blast';
import { updateRoomChange } from './room-change';
import { mountStanding, updateAnimals } from './rides';
import { updateTires } from './tires';
import { recordTrail, swapHeroes, updateFleers } from './team';
import { stepOnVine, tryGrabVine, updateVineTimer } from './vines';
import type { JungleEvent, JungleWorld } from './world';

// 정글 모험 한 프레임 (worklet)

// 조이스틱을 이만큼 위아래로 밀어야 오르내린다
const STICK_Y = 0.4;

function anyPress(touch: TouchInput): boolean {
  'worklet';
  return touch.presses > 0 || touch.jumpPresses > 0 || touch.shootPresses > 0;
}

function readAction(world: JungleWorld, touch: TouchInput): JungleAction {
  'worklet';
  // 수레 판: 수레가 저절로 오른쪽으로 달린다 (점프만)
  const dir = world.level.cart ? 1 : touch.right && !touch.left ? 1 : touch.left && !touch.right ? -1 : 0;
  const climb = touch.stickY < -STICK_Y ? -1 : touch.stickY > STICK_Y ? 1 : 0;
  return { dir, jumpPressed: touch.jumpPresses > 0, jumpHeld: touch.jumpHeld, climb };
}

// 구르기 버튼: 탔으면 멧돼지 돌진(캥거루는 없음), 들고 있으면 던지기, 발밑에 코코넛이 있으면 집기, 아니면 구르기
function pressRollButton(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  if (world.ride >= 0) {
    startCharge(world, events);
    return;
  }
  if (world.player.carrying >= 0) {
    throwCoconut(world, events);
    return;
  }
  const nearby = nearbyCoconut(world);
  if (nearby >= 0) {
    grabCoconut(world, nearby, events);
    return;
  }
  startRoll(world, events);
}

// 주인공 움직임: 대포 안 / 대포로 날아감 / 덩굴 / 보통
function movePlayer(world: JungleWorld, dt: number, touch: TouchInput, action: JungleAction, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  if (player.mode === 'cannon') {
    stepInCannon(world, dt, action.jumpPressed, events);
    return;
  }
  if (player.mode === 'launched') {
    if (world.blast !== null && (world.blast.flying || world.blast.wait > 0)) {
      stepBlast(world, dt, events);
      return;
    }
    stepLaunched(world, dt);
    tryEnterCannon(world, events);
    return;
  }
  if (player.mode === 'vine') {
    stepOnVine(world, dt, action.dir, action.climb, action.jumpPressed, events);
    return;
  }
  if (player.mode === 'climb') {
    stepOnClimb(world, dt, action.dir, action.climb, action.jumpPressed, events);
    return;
  }
  if (touch.shootPresses > 0 && !world.level.cart) pressRollButton(world, events);
  stepPlayer(world, dt, action, events);
  tryEnterCannon(world, events);
  tryGrabVine(world, events);
  tryGrabClimb(world, events);
}

function stepRunning(world: JungleWorld, dt: number, touch: TouchInput, events: JungleEvent[]): void {
  'worklet';
  // 비밀의 방으로 바뀌며 어두워지는 동안: 통에서 쏘여 날아가는 것만 이어진다
  if (updateRoomChange(world, dt)) {
    updateCannons(world, dt);
    if (world.player.mode === 'launched') stepLaunched(world, dt);
    return;
  }
  const action = readAction(world, touch);
  // 적 쪽 시간만 빠르게 흐른다 (주인공·발판은 그대로)
  const foeDt = dt * world.level.pace;
  world.grace = Math.max(0, world.grace - dt);
  updateCannons(world, dt);
  updateVineTimer(world, dt);
  updateClimbs(world, dt);
  if (touch.swapPresses > 0) swapHeroes(world, events);
  const prevBottom = world.player.y;
  movePlayer(world, dt, touch, action, events);
  updateTires(world, dt, prevBottom, action.jumpPressed, action.jumpHeld, events);
  updateGoStop(world, dt, events);
  smashWalls(world, events);
  updateBoulders(world, dt, prevBottom, events);
  updateFloats(world, dt, prevBottom, events);
  if (world.phase !== 'running') return;
  updateCoconuts(world, dt, events);
  updateEnemies(world, foeDt, events);
  updateAnimals(world, dt);
  if (world.player.mode !== 'cannon') {
    hitWithHeldCoconut(world, events);
    resolveCombat(world, prevBottom, action.jumpHeld, events);
    if (world.phase !== 'running') return;
    stepBoxes(world, prevBottom, events);
    mountStanding(world, prevBottom, events);
  }
  updateSeeds(world, dt, events);
  updateThorns(world, foeDt, events);
  if (world.phase !== 'running') return;
  updateSnowballs(world, foeDt, events);
  if (world.phase !== 'running') return;
  updateBoss(world, foeDt, prevBottom, action.jumpHeld, events);
  if (world.phase !== 'running') return;
  moveGates(world, dt);
  updateStalactites(world, foeDt, events);
  if (world.phase !== 'running') return;
  recordTrail(world);
  collectFruits(world, events);
  collectBalloons(world, events);
  collectLetters(world, events);
  collectStatues(world, dt, events);
  tryEnterBonus(world, dt, events);
  tryEnterDoor(world, action.climb < 0, events);
  updateBonus(world, dt, events);
  checkProgress(world, events);
}

export function stepJungle(world: JungleWorld, dt: number, touch: TouchInput, events: JungleEvent[]): void {
  'worklet';
  world.time += dt;
  world.particles = updateParticles(world.particles, dt);
  updatePickups(world, dt);
  updateImpacts(world, dt);
  updateCannonSmoke(world, dt);
  world.shake = Math.max(0, world.shake - dt);
  world.invincible = Math.max(0, world.invincible - dt);
  updateFleers(world, dt);

  switch (world.phase) {
    case 'ready':
      updateCamera(world, dt, true);
      // 처음 누르면 시작 (이 누름으로는 점프하지 않는다)
      if (anyPress(touch)) {
        world.phase = 'running';
        events.push({ type: 'start' });
      }
      return;
    case 'running':
      // 들이받는 순간 잠깐 멈칫. 버튼을 누르면 바로 풀어 누름을 놓치지 않는다
      if (world.hitStop > 0) {
        world.hitStop -= dt;
        if (!anyPress(touch) && touch.swapPresses === 0) return;
        world.hitStop = 0;
      }
      stepRunning(world, dt, touch, events);
      updateCamera(world, dt, false);
      return;
    case 'down':
      updateEnemies(world, dt);
      updateBoss(world, dt, world.player.y, false, events);
      updateCoconuts(world, dt, events);
      updateAnimals(world, dt);
      moveFloats(world, dt);
      moveThorns(world, dt);
      stepDown(world, dt, events);
      // 다시 시작했으면 보스·보스 문·씨앗을 처음대로, 화면을 바로 깃발 자리로
      if ((world.phase as string) === 'running') {
        resetBoss(world);
        resetGates(world);
        resetGoStop(world);
        resetStalactites(world);
        world.seeds = [];
        world.bonusRoom = -1;
        world.fade = 'none';
        updateCamera(world, dt, true);
      }
      return;
    case 'cleared':
      // 결승을 지나 조금 더 걸어간다
      world.clearTime += dt;
      world.player.facing = 1;
      if (world.player.x < world.level.length - 20) world.player.x += WALK_SPEED * 0.6 * dt;
      world.player.walkCycle += WALK_SPEED * 0.6 * dt;
      // 점프 중에 결승을 지났으면 땅까지 떨어진다 (공중에 떠서 걷지 않게)
      {
        const player = world.player;
        const floor = groundTopAt(world.level.ground, player.x);
        if (floor !== null && player.y < floor) {
          player.vy = Math.max(player.vy, 0) + GRAVITY * dt;
          player.y = Math.min(floor, player.y + player.vy * dt);
          player.onGround = player.y >= floor;
        } else if (floor !== null) {
          player.y = floor;
          player.vy = 0;
          player.onGround = true;
        }
      }
      // 들고 있던 코코넛·짝 상자도 끝까지 같이 들고 들어간다 (2026-12-28)
      followHeldCoconut(world);
      updateEnemies(world, dt);
      updateAnimals(world, dt);
      recordTrail(world);
      return;
    case 'failed':
      return;
  }
}
