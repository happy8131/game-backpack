#!/usr/bin/env node

/**
 * 효과음과 배경음을 코드로 합성해서 WAV로 저장한다. 외부 소재가 없어 라이선스 확인이 필요 없다.
 *
 * 실행: npm run sounds
 * - 공통 효과음: scripts/sounds/common.js → assets/sounds/common/<이름>.wav
 * - 게임별 소리: scripts/sounds/games/<게임 id>.js → assets/sounds/games/<게임 id>/<이름>.wav, bgm.wav
 * 게임을 추가하면 scripts/sounds/games/ 에 파일 하나를 만들면 자동으로 포함된다.
 * 앱에서 쓰려면 src/feedback/common-sounds.ts 또는 src/games/<게임>/sounds.ts 에도 추가한다.
 */

const fs = require('fs');
const path = require('path');

const { SAMPLE_RATE } = require('./sounds/synth');
const { writeWav } = require('./sounds/wav');

const ROOT = path.join(__dirname, '..');
const OUTPUT_DIR = path.join(ROOT, 'assets', 'sounds');
const GAMES_DIR = path.join(__dirname, 'sounds', 'games');

// 소리 정의 하나({ effects, music })를 폴더에 저장한다
function writeSoundModule(outputDir, { effects = {}, music }) {
  // 지운 소리가 남지 않도록 폴더를 비우고 다시 만든다
  fs.rmSync(outputDir, { recursive: true, force: true });
  const outputs = Object.entries(effects).map(([name, make]) => [`${name}.wav`, make]);
  // 곡이 하나면 bgm.wav, 여러 개면 { 이름: 만들기 }
  const songs = typeof music === 'function' ? { bgm: music } : (music ?? {});
  for (const [name, make] of Object.entries(songs)) outputs.push([`${name}.wav`, make]);
  for (const [fileName, make] of outputs) {
    const samples = make();
    const filePath = path.join(outputDir, fileName);
    const bytes = writeWav(filePath, samples);
    const seconds = (samples.length / SAMPLE_RATE).toFixed(2);
    const label = path.relative(OUTPUT_DIR, filePath).replace(/\\/g, '/');
    console.log(`${label.padEnd(34)} ${seconds.padStart(6)}초  ${(bytes / 1024).toFixed(1)}KB`);
  }
}

function main() {
  writeSoundModule(path.join(OUTPUT_DIR, 'common'), require('./sounds/common'));
  const gameFiles = fs.readdirSync(GAMES_DIR).filter((file) => file.endsWith('.js'));
  for (const file of gameFiles) {
    const gameId = path.basename(file, '.js');
    writeSoundModule(path.join(OUTPUT_DIR, 'games', gameId), require(path.join(GAMES_DIR, file)));
  }
}

main();
