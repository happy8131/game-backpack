// 정글 모험 소리 → assets/sounds/games/jungle/ (2027-01-01 이 게임 전용으로 모두 새로 만듦)
// 악기는 instruments.js(마림바·피리·손북), 곡은 songs/jungle.js

const { flute, handDrum, marimba, struck, woodBlock } = require('../instruments');
const { bossSong, jungleSong } = require('../songs/jungle');
const { mix, SAMPLE_RATE, tone } = require('../synth');

const noise = (duration, lowpass, volume, seed, attack = 0.002) =>
  tone({ duration, type: 'noise', lowpass, volume, attack, release: duration * 0.85, seed });
const slide = (freq, toFreq, duration, volume, type = 'sine') =>
  tone({ freq, toFreq, duration, type, volume, attack: 0.004, release: duration * 0.6 });
// 떨리는 목소리·날개 소리: 톱니 음이 1초에 rate번 커졌다 작아진다. 동물 소리처럼 배음이 많다
function warble(freq, toFreq, duration, rate, volume, attack = 0.012) {
  const out = tone({ freq, toFreq, duration, type: 'saw', volume, attack, release: duration * 0.45 });
  for (let i = 0; i < out.length; i++) out[i] *= 0.55 + 0.45 * Math.sin((2 * Math.PI * rate * i) / SAMPLE_RATE);
  return out;
}
// 마림바로 차례차례 (가락이 있는 효과음)
const run = (notes, gap, volume = 0.3) =>
  mix((notes.length - 1) * gap + 0.5, notes.map((note, i) => ({ at: i * gap, samples: marimba(note, volume) })));

module.exports = {
  effects: {
    // ---- 움직임 (자주 나므로 작고 짧게) ----
    // 점프: 나무 "퐁"
    jump: () => mix(0.16, [
      { at: 0, samples: slide(330, 640, 0.13, 0.2) },
      { at: 0, samples: woodBlock(720, 0.08) },
    ]),
    // 구르기: 데굴데굴 세 번
    roll: () => mix(0.31, [0, 0.07, 0.14].map((at, i) => ({ at, samples: handDrum(210 - i * 20, 0.2 - i * 0.04, 31 + i) }))),
    // 공작새 날갯짓
    flap: () => mix(0.2, [
      { at: 0, samples: noise(0.1, 0.3, 0.5, 41, 0.02) },
      { at: 0.08, samples: noise(0.1, 0.2, 0.4, 42, 0.02) },
    ]),
    // 멧돼지 달리기: 흙길 발굽 "다그닥" (계속 이어지므로 작게)
    gallop: () => mix(0.31, [[0, 215, 0.2], [0.055, 255, 0.15], [0.14, 185, 0.24]].flatMap(([at, freq, volume], i) => [
      { at, samples: handDrum(freq, volume, 101 + i) },
      { at, samples: noise(0.04, 0.35, volume * 0.8, 104 + i) },
    ])),
    // 캥거루 뛰기: 땅을 차고 튀어 오르는 "통" (계속 이어지므로 작고 짧게, 점프보다 낮게)
    hop: () => mix(0.19, [
      { at: 0, samples: handDrum(205, 0.24, 121) },
      { at: 0.02, samples: slide(240, 430, 0.12, 0.13) },
    ]),
    // 줄 잡기: 밧줄이 "끼익" 하고 조여진다
    rope: () => mix(0.2, [
      { at: 0, samples: noise(0.07, 0.5, 0.2, 51) },
      { at: 0.03, samples: slide(260, 350, 0.14, 0.1, 'triangle') },
    ]),

    // ---- 통 ----
    grab: () => mix(0.17, [
      { at: 0, samples: handDrum(240, 0.22, 61) },
      { at: 0.05, samples: slide(300, 430, 0.1, 0.12, 'triangle') },
    ]),
    throw: () => mix(0.18, [
      { at: 0, samples: noise(0.15, 0.4, 0.28, 62, 0.03) },
      { at: 0, samples: slide(520, 260, 0.14, 0.09) },
    ]),
    // 쇠통이 깨짐: 어긋난 배음이 길게 울리는 "깡그랑"
    ironBreak: () => mix(0.6, [
      { at: 0, samples: struck(415, [[1, 1, 0.12], [2.41, 0.7, 0.16], [3.87, 0.5, 0.12], [5.93, 0.35, 0.07]], 0.55, 0.22, 0.001) },
      { at: 0, samples: noise(0.08, 0.8, 0.26, 63) },
      { at: 0.11, samples: struck(690, [[1, 1, 0.07], [2.63, 0.6, 0.06]], 0.25, 0.12, 0.001) },
      { at: 0.2, samples: struck(560, [[1, 1, 0.06], [2.5, 0.6, 0.05]], 0.25, 0.08, 0.001) },
    ]),
    // 나무통·상자가 깨짐: "우지끈"
    woodBreak: () => mix(0.34, [
      { at: 0, samples: handDrum(190, 0.34, 64) },
      { at: 0, samples: noise(0.1, 0.5, 0.34, 65) },
      { at: 0.06, samples: woodBlock(540, 0.2) },
      { at: 0.12, samples: woodBlock(700, 0.14) },
      { at: 0.19, samples: woodBlock(430, 0.1) },
    ]),

    // ---- 적 ----
    // 밟아 잡기: 통통한 "뽁"
    stomp: () => mix(0.24, [
      { at: 0, samples: slide(260, 130, 0.09, 0.3) },
      { at: 0.05, samples: slide(420, 900, 0.09, 0.18) },
      { at: 0.05, samples: marimba('A5', 0.12, 0.18) },
    ]),
    // 딱딱한 등에 튕김
    bounce: () => mix(0.24, [
      { at: 0, samples: struck(620, [[1, 1, 0.05], [2.3, 0.5, 0.04]], 0.18, 0.2, 0.001) },
      { at: 0.03, samples: slide(300, 760, 0.18, 0.15) },
    ]),
    // 앵무새가 씨앗을 "퉷"
    spit: () => mix(0.12, [
      { at: 0, samples: noise(0.04, 0.7, 0.18, 66) },
      { at: 0.015, samples: slide(900, 420, 0.08, 0.12, 'triangle') },
    ]),
    // ---- 적의 공격 (자주 나는 개구리·말벌은 작게) ----
    // 개구리가 뛰어오름: "개굴"
    frog: () => mix(0.2, [
      { at: 0, samples: warble(210, 330, 0.08, 34, 0.3) },
      { at: 0.09, samples: warble(300, 200, 0.1, 30, 0.27) },
    ]),
    // 뱀이 움츠리며 "쉬익"
    hiss: () => mix(0.42, [
      { at: 0, samples: noise(0.14, 0.9, 0.12, 131, 0.04) },
      { at: 0.12, samples: noise(0.28, 0.95, 0.17, 132, 0.08) },
    ]),
    // 도마뱀이 폴짝: 짧고 작은 "찍" (자주 나므로 작게)
    lizard: () => mix(0.14, [
      { at: 0, samples: slide(620, 1050, 0.07, 0.1, 'triangle') },
      { at: 0.01, samples: woodBlock(520, 0.08) },
    ]),
    // 고무 타이어: 살짝 "통", 높이 "또오잉"
    tire: () => mix(0.16, [
      { at: 0, samples: handDrum(210, 0.24, 133) },
      { at: 0.01, samples: slide(250, 380, 0.11, 0.16) },
    ]),
    tireHigh: () => mix(0.42, [
      { at: 0, samples: handDrum(180, 0.34, 134) },
      { at: 0.01, samples: slide(220, 720, 0.16, 0.26) },
      { at: 0.14, samples: warble(700, 980, 0.24, 24, 0.07, 0.01) },
    ]),
    // GO/STOP 통: "땡" 하고 광산 불이 "위이잉" 꺼진다
    stopHit: () => mix(0.75, [
      { at: 0, samples: handDrum(190, 0.3, 141) },
      { at: 0, samples: struck(520, [[1, 1, 0.16], [2.41, 0.6, 0.12], [3.9, 0.35, 0.07]], 0.5, 0.2, 0.001) },
      { at: 0.08, samples: slide(420, 70, 0.55, 0.16, 'triangle') },
    ]),
    // 깨기 전 경고: 시계 같은 "째깍"
    stopTick: () => mix(0.16, [
      { at: 0, samples: woodBlock(1150, 0.2) },
      { at: 0.07, samples: woodBlock(860, 0.14) },
    ]),
    // 불이 다시 켜지고 파수꾼이 "크르릉" 일어난다
    goAgain: () => mix(0.6, [
      { at: 0, samples: slide(80, 360, 0.28, 0.15, 'triangle') },
      { at: 0.12, samples: warble(95, 70, 0.42, 23, 0.3, 0.05) },
    ]),
    // 말벌 "위잉"
    buzz: () => warble(255, 300, 0.32, 26, 0.2, 0.09),
    // 박쥐가 덮침: 높은 "끼익" 두 번
    screech: () => mix(0.34, [
      { at: 0, samples: slide(2100, 2900, 0.09, 0.17, 'triangle') },
      { at: 0.12, samples: slide(2700, 1700, 0.2, 0.2, 'triangle') },
      { at: 0.12, samples: noise(0.16, 0.3, 0.16, 111, 0.03) },
    ]),
    // 거북이 "콱"
    bite: () => mix(0.16, [
      { at: 0, samples: woodBlock(470, 0.3) },
      { at: 0.025, samples: woodBlock(340, 0.26) },
      { at: 0, samples: noise(0.05, 0.5, 0.24, 112) },
    ]),
    // 말벌 여왕: 더 크고 낮은 "부우웅"
    queen: () => warble(190, 280, 0.6, 22, 0.28, 0.15),
    // 두더지 대장 돌진: 으르렁과 땅 구르는 발소리 네 번
    bossDash: () => mix(0.64, [
      { at: 0, samples: warble(150, 215, 0.42, 28, 0.2, 0.05) },
      ...[0.1, 0.22, 0.34, 0.46].map((at, i) => ({ at, samples: handDrum(i % 2 ? 200 : 165, 0.3, 113 + i) })),
    ]),
    // 멧돼지 들이받기: 묵직한 "쿵". 휴대폰 스피커는 아주 낮은 음을 못 내므로 200~400Hz 몸통 소리와 둔한 잡음을 겹친다
    ram: () =>
      mix(0.34, [
        { at: 0, samples: tone({ freq: 210, toFreq: 62, duration: 0.32, type: 'sine', volume: 0.44, attack: 0.002, release: 0.24 }) },
        { at: 0, samples: tone({ freq: 420, toFreq: 130, duration: 0.12, type: 'triangle', volume: 0.22, attack: 0.002, release: 0.09 }) },
        { at: 0, samples: tone({ duration: 0.13, type: 'noise', lowpass: 0.28, volume: 0.4, attack: 0.001, release: 0.11, seed: 71 }) },
      ]),
    // 다침: 북 "퍽" 뒤에 내려가는 피리
    hit: () => mix(0.42, [
      { at: 0, samples: handDrum(170, 0.38, 67) },
      { at: 0, samples: noise(0.09, 0.45, 0.28, 68) },
      { at: 0.07, samples: slide(620, 280, 0.3, 0.16, 'triangle') },
    ]),

    // ---- 얻는 것 ----
    // 과일: 마림바 두 음 (아주 자주 나므로 가장 작게)
    fruit: () => mix(0.3, [
      { at: 0, samples: marimba('A5', 0.15, 0.2) },
      { at: 0.05, samples: marimba('D6', 0.15, 0.24) },
    ]),
    // 글자 조각
    letter: () => run(['D5', 'A5', 'D6'], 0.08),
    // 목숨·동물 조각상: 피리까지 붙는 가장 반가운 소리
    lifeUp: () => mix(0.95, [
      ...['D5', 'F5', 'A5', 'D6'].map((note, i) => ({ at: i * 0.08, samples: marimba(note, 0.24) })),
      { at: 0.32, samples: flute('A5', 0.16, 0.12, 72) },
      { at: 0.48, samples: flute('D6', 0.42, 0.13, 73) },
    ]),
    // 깃발
    checkpoint: () => run(['A4', 'D5', 'F5', 'A5'], 0.07, 0.28),
    // 짝이 나옴, 둘이 자리 바꿈
    partner: () => run(['F5', 'D5', 'A5'], 0.07, 0.26),
    // 동물에 올라탐: 북 두 번과 신나는 두 음
    mount: () => mix(0.66, [
      { at: 0, samples: handDrum(200, 0.26, 74) },
      { at: 0.09, samples: handDrum(280, 0.22, 75) },
      { at: 0.16, samples: marimba('D5', 0.24) },
      { at: 0.24, samples: marimba('A5', 0.24, 0.34) },
    ]),
    // 비밀의 방 드나들기: 신비롭게 흩어지는 음
    secret: () => run(['D5', 'F#5', 'A#5', 'D6', 'F#6'], 0.075, 0.2),

    // ---- 큰 것 ----
    // 대포 발사
    cannon: () => mix(0.45, [
      { at: 0, samples: slide(330, 80, 0.3, 0.42) },
      { at: 0, samples: noise(0.3, 0.3, 0.42, 76) },
      { at: 0.03, samples: slide(260, 820, 0.36, 0.1, 'triangle') },
    ]),
    // 바위·벽이 부서짐
    rockBreak: () => mix(0.5, [
      { at: 0, samples: handDrum(150, 0.4, 77) },
      { at: 0, samples: noise(0.32, 0.25, 0.5, 78) },
      { at: 0.1, samples: handDrum(230, 0.2, 79) },
      { at: 0.19, samples: handDrum(190, 0.15, 80) },
    ]),
    // 종유석이 떨어져 부서짐 (여러 개가 이어지므로 짧게)
    rockFall: () => mix(0.24, [
      { at: 0, samples: handDrum(240, 0.26, 81) },
      { at: 0, samples: noise(0.14, 0.45, 0.28, 82) },
      { at: 0.07, samples: woodBlock(1100, 0.08) },
    ]),

    // ---- 두더지 대장과 보스들 ----
    // 등장: 큰북 세 번, 점점 세게
    bossAppear: () => mix(1.2, [
      { at: 0, samples: handDrum(130, 0.34, 83) },
      { at: 0.28, samples: handDrum(130, 0.4, 84) },
      { at: 0.56, samples: handDrum(130, 0.5, 85) },
      { at: 0.56, samples: tone({ freq: 165, toFreq: 155, duration: 0.6, type: 'saw', volume: 0.1, attack: 0.05, release: 0.4 }) },
      { at: 0.56, samples: tone({ freq: 233, toFreq: 220, duration: 0.6, type: 'saw', volume: 0.08, attack: 0.05, release: 0.4 }) },
    ]),
    // 대장이 껄껄 웃음 (이때 밟는다는 신호): "허! 허! 허!"
    bossLaugh: () => mix(0.72, [0, 0.17, 0.34, 0.51].flatMap((at, i) => [
      { at, samples: slide(265 - i * 14, 185 - i * 12, 0.13, 0.27, 'saw') },
      { at, samples: slide(530 - i * 28, 370 - i * 24, 0.12, 0.17, 'triangle') },
      { at, samples: noise(0.06, 0.4, 0.16, 86 + i, 0.01) },
    ])),
    // 보스가 맞음
    bossHit: () => mix(0.42, [
      { at: 0, samples: handDrum(180, 0.42, 90) },
      { at: 0, samples: noise(0.09, 0.55, 0.3, 91) },
      { at: 0.05, samples: slide(700, 330, 0.32, 0.17, 'triangle') },
    ]),
    // 보스를 이김: 크게 무너지고 밝은 가락
    bossDefeat: () => mix(1.9, [
      { at: 0, samples: noise(0.5, 0.3, 0.42, 92) },
      { at: 0, samples: slide(240, 70, 0.45, 0.36) },
      ...['D5', 'F#5', 'A5', 'D6'].map((note, i) => ({ at: 0.45 + i * 0.12, samples: marimba(note, 0.28) })),
      { at: 0.93, samples: flute('A5', 0.2, 0.12, 93) },
      { at: 1.13, samples: flute('D6', 0.7, 0.14, 94) },
      { at: 1.13, samples: flute('F#5', 0.7, 0.08, 95) },
    ]),
  },
  // 1~4스테이지와 지도는 bgm, 5스테이지 대장 싸움은 boss
  music: { bgm: jungleSong, boss: bossSong },
};
