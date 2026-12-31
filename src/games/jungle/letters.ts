import { addPickup } from './pickups';
import { gainLives } from './progress';
import { playerBox, type JungleEvent, type JungleWorld } from './world';

// "정글모험" 글자 조각 (worklet, 19-3c1): 코스마다 4개를 숨겨 두고, 한 판에 4개를 다 모으면 목숨 +1.
// 쓰러져 다시 시작해도 모은 글자는 그대로

export const LETTER_RADIUS = 10;

export function collectLetters(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const body = playerBox(world);
  for (let i = 0; i < world.letters.length; i++) {
    const letter = world.letters[i];
    if (letter.taken) continue;
    if (letter.x + LETTER_RADIUS < body.x || letter.x - LETTER_RADIUS > body.x + body.width) continue;
    if (letter.y + LETTER_RADIUS < body.y || letter.y - LETTER_RADIUS > body.y + body.height) continue;
    letter.taken = true;
    addPickup(world, letter.x, letter.y);
    world.lettersTaken += 1;
    events.push({ type: 'letter', index: i });
    if (world.lettersTaken === world.letters.length) gainLives(world, 1, letter.x, letter.y, events);
  }
}
