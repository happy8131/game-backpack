// 반복 배경음 작곡 도구. 게임별 곡은 games/<게임>.js 에서 이 함수로 만든다.

const { mix, tone } = require('./synth');

/**
 * 마디 목록으로 반복 곡을 만든다. 곡 길이를 마디 길이에 딱 맞춰 끝과 처음이 자연스럽게 이어진다.
 * - bars: [베이스 음, [아르페지오 음 4개]] 목록 (한 마디씩)
 * - bassHits: 마디당 베이스 횟수 (2: 느긋, 8: 달리는 느낌)
 * - leadSteps: 마디당 아르페지오 음 수 (4: 4분음표, 8: 8분음표, 16: 16분음표)
 * - hatSteps: 마디당 하이햇 수 (0이면 없음)
 */
function composeLoop({
  bpm,
  bars,
  bassWave = 'triangle',
  bassVolume = 0.35,
  bassHits = 2,
  leadWave = 'square',
  leadVolume = 0.07,
  leadSteps = 8,
  hatSteps = 4,
  hatVolume = 0.07,
}) {
  const barLength = (60 / bpm) * 4;
  const parts = [];
  bars.forEach(([bass, arpeggio], bar) => {
    const barStart = bar * barLength;
    const bassGap = barLength / bassHits;
    for (let i = 0; i < bassHits; i++) {
      parts.push({
        at: barStart + i * bassGap,
        samples: tone({ note: bass, duration: bassGap * 0.9, type: bassWave, volume: bassVolume, release: Math.min(0.15, bassGap / 3) }),
      });
    }
    const leadGap = barLength / leadSteps;
    for (let i = 0; i < leadSteps; i++) {
      parts.push({
        at: barStart + i * leadGap,
        samples: tone({ note: arpeggio[i % arpeggio.length], duration: leadGap * 0.9, type: leadWave, volume: leadVolume, release: Math.min(0.08, leadGap / 3) }),
      });
    }
    const hatGap = barLength / Math.max(1, hatSteps);
    for (let i = 0; i < hatSteps; i++) {
      parts.push({
        at: barStart + i * hatGap,
        samples: tone({ duration: 0.04, type: 'noise', lowpass: 0.9, volume: i % 2 === 0 ? hatVolume : hatVolume * 0.6, release: 0.03, seed: bar * 16 + i + 100 }),
      });
    }
  });
  return mix(bars.length * barLength, parts);
}

module.exports = { composeLoop };
