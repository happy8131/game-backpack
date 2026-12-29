#!/usr/bin/env node

/**
 * 게임 그림의 단색 배경을 투명하게 따내고 여백을 잘라 PNG로 저장한다.
 * 생성 그림(JPG)은 배경이 단색(비행기 슈팅 남색, 버블 해달 초록)이라, 가장자리에서 배경색과 비슷한 칸만 이어서 지운다
 * (가운데 어두운 조종석 등은 남음). 초록·분홍 배경은 그림 테두리에 묻은 배경색 기를 빼 준다.
 * 배경 그림(bg-*)과 블록(tile-*)은 따내지 않고 크기만 줄여 JPG로 저장한다.
 *
 * 실행: npm run sprites (한 게임만: npm run sprites -- jungle)
 * - preview/<게임>/*.jpg → assets/images/games/<게임>/<이름>.png (배경·블록은 .jpg)
 * 이미지 처리는 Expo가 이미 쓰는 jimp-compact를 쓴다 (새 라이브러리를 더하지 않음).
 */

const fs = require('fs');
const path = require('path');
const Jimp = require('jimp-compact');

const ROOT = path.join(__dirname, '..', '..');
const GAMES = ['sky-shooter', 'bubble-otter', 'runner', 'road-racer', 'tennis', 'jungle'];
// 배경 판정 (색 거리):
// - HARD 안쪽이면 배경
// - 배경이 가장자리로 갈수록 조금씩 밝아지는 그림이 있어서, 이웃 배경 칸과 STEP 안쪽으로 비슷하고
//   배경색과 MAX_DRIFT 안쪽이면 그것도 배경으로 이어 간다 (그림 테두리는 색이 확 바뀌어 여기서 멈춤)
// - 배경과 닿은 그림 테두리 칸은 SOFT까지 반투명으로 부드럽게
const HARD = 24;
const STEP = 6;
const MAX_DRIFT = 34;
const SOFT = 42;
// 잘라낸 뒤 긴 변 최대 크기 (보스는 크게 그려지므로 더 크게). 버블 해달은 화면에 작게 그려져 더 작게
const MAX_SIDES = {
  'sky-shooter': { normal: 256, boss: 384 },
  'bubble-otter': { normal: 160, boss: 320 },
  runner: { normal: 160, boss: 320 },
  // 로드 레이서: 차·장애물이 작게 그려진다 (운전사 얼굴은 약 18)
  'road-racer': { normal: 128, boss: 128 },
  // 테니스: 선수는 화면에서 약 44, 트로피·버튼은 조금 크게
  tennis: { normal: 160, boss: 160 },
  // 정글 모험: 주인공·탈 동물은 화면에서 약 40~60
  jungle: { normal: 160, boss: 320 },
};
const PADDING = 2;
// 배경 그림 가로 크기, 블록(무늬) 세로 크기 (가로는 비율대로: 러너 물 무늬는 2:1)
const BACKGROUND_WIDTH = 720;
const TILE_SIDE = 96;
const JPG_QUALITY = 82;

function colorDistance(data, index, color) {
  const dr = data[index] - color[0];
  const dg = data[index + 1] - color[1];
  const db = data[index + 2] - color[2];
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

// 가장자리 칸들의 가운데 값(중앙값)을 배경색으로 본다
function borderColor(image) {
  const { width, height, data } = image.bitmap;
  const channels = [[], [], []];
  const add = (x, y) => {
    const index = (y * width + x) * 4;
    for (let c = 0; c < 3; c += 1) channels[c].push(data[index + c]);
  };
  for (let x = 0; x < width; x += 1) {
    add(x, 0);
    add(x, height - 1);
  }
  for (let y = 0; y < height; y += 1) {
    add(0, y);
    add(width - 1, y);
  }
  return channels.map((values) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)]);
}

// 가장자리에서 시작해 배경 칸을 이어서 지운다. 배경과 닿은 그림 테두리는 거리에 따라 반투명
function removeBackground(image) {
  const { width, height, data } = image.bitmap;
  const background = borderColor(image);
  const removed = new Uint8Array(width * height);
  const queued = new Uint8Array(width * height);
  // 칸 번호와 그 칸으로 이어 온 이웃 배경 칸 번호
  const queue = new Int32Array(width * height);
  const from = new Int32Array(width * height);
  const edges = [];
  let head = 0;
  let tail = 0;
  const push = (cell, parent) => {
    if (queued[cell]) return;
    queued[cell] = 1;
    queue[tail] = cell;
    from[tail] = parent;
    tail += 1;
  };
  for (let x = 0; x < width; x += 1) {
    push(x, -1);
    push((height - 1) * width + x, -1);
  }
  for (let y = 0; y < height; y += 1) {
    push(y * width, -1);
    push(y * width + width - 1, -1);
  }
  while (head < tail) {
    const cell = queue[head];
    const parent = from[head];
    head += 1;
    const index = cell * 4;
    const distance = colorDistance(data, index, background);
    let isBackground = distance <= HARD;
    if (!isBackground && parent >= 0 && distance <= MAX_DRIFT) {
      const p = parent * 4;
      isBackground = colorDistance(data, index, [data[p], data[p + 1], data[p + 2]]) <= STEP;
    }
    if (!isBackground) {
      edges.push(cell);
      continue;
    }
    removed[cell] = 1;
    data[index + 3] = 0;
    const x = cell % width;
    const y = (cell - x) / width;
    if (x > 0) push(cell - 1, cell);
    if (x < width - 1) push(cell + 1, cell);
    if (y > 0) push(cell - width, cell);
    if (y < height - 1) push(cell + width, cell);
  }
  // 그림 테두리: 배경색에 가까울수록 투명하게
  for (const cell of edges) {
    const index = cell * 4;
    const distance = colorDistance(data, index, background);
    if (distance < SOFT) data[index + 3] = Math.round((255 * Math.max(0, distance - HARD)) / (SOFT - HARD));
  }
  if (isGreen(background)) {
    removeGreenPockets(image, background, removed);
    removeGreenSpill(image, edges, removed);
    removeSpecks(image);
  }
  // 분홍 배경(풀처럼 초록이 들어간 그림, 2026-12-20 러너 땅·발판): 같은 방법으로 갇힌 배경과 분홍 기를 뺀다
  if (isMagenta(background)) {
    removeGreenPockets(image, background, removed);
    removeMagentaSpill(image, edges, removed);
    removeSpecks(image);
  }
}

// 그림 안에 갇힌 초록 배경(다리 사이 등)도 지운다. 초록 배경은 그림에 같은 색이 없어 안전하다
function removeGreenPockets(image, background, removed) {
  const { width, height, data } = image.bitmap;
  for (let cell = 0; cell < width * height; cell += 1) {
    if (removed[cell]) continue;
    const index = cell * 4;
    if (colorDistance(data, index, background) <= HARD) {
      data[index + 3] = 0;
      removed[cell] = 1;
    }
  }
}

// 배경을 지우고 남은 작은 점(따로 떨어진 진한 칸 덩어리)을 지운다. 점이 남으면 자를 상자가 커져
// 동작 그림마다 크기가 달라 보였다 (2026-12-19). 반짝이·물방울처럼 일부러 떨어진 조각은 이보다 크다.
// 그림 생성기가 오른쪽 아래 구석에 찍는 작은 별 표시도 지운다 (구석 안에만 있고 가장 큰 덩어리의 3%보다 작은 것)
const SPECK_MAX = 120;
const CORNER = 0.84;
const CORNER_MAX_SHARE = 0.03;

function removeSpecks(image, looseShare = 0) {
  const { width, height, data } = image.bitmap;
  const label = new Int32Array(width * height);
  const parts = [];
  for (let start = 0; start < width * height; start += 1) {
    if (label[start] !== 0 || data[start * 4 + 3] < 128) continue;
    const id = parts.length + 1;
    const cells = [start];
    label[start] = id;
    let minX = width;
    let minY = height;
    for (let read = 0; read < cells.length; read += 1) {
      const cell = cells[read];
      const x = cell % width;
      const y = (cell - x) / width;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          const other = ny * width + nx;
          if (label[other] !== 0 || data[other * 4 + 3] < 128) continue;
          label[other] = id;
          cells.push(other);
        }
      }
    }
    parts.push({ cells, minX, minY });
  }
  const largest = parts.reduce((most, part) => Math.max(most, part.cells.length), 0);
  for (const part of parts) {
    const small = part.cells.length <= SPECK_MAX || part.cells.length < largest * looseShare;
    const cornerMark =
      part.minX > width * CORNER && part.minY > height * CORNER && part.cells.length < largest * CORNER_MAX_SHARE;
    if (!small && !cornerMark) continue;
    // 덩어리와 그 둘레의 옅은 칸을 함께 지운다
    for (const cell of part.cells) {
      const x = cell % width;
      const y = (cell - x) / width;
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          const other = ny * width + nx;
          if (other === cell || data[other * 4 + 3] < 128) data[other * 4 + 3] = 0;
        }
      }
    }
  }
}

function isGreen(color) {
  return color[1] > color[0] + 60 && color[1] > color[2] + 60;
}

function isMagenta(color) {
  return color[0] > color[1] + 60 && color[2] > color[1] + 60;
}

// 분홍 배경에서 따낸 그림: 테두리 안쪽 몇 칸의 분홍 기(빨강·파랑이 함께 초록보다 큰 만큼)를 뺀다.
// 흰색·회색(셋이 같음)과 흙색(파랑이 초록보다 작음)은 그대로다
function removeMagentaSpill(image, edges, removed) {
  const { width, height, data } = image.bitmap;
  const seen = new Uint8Array(width * height);
  let ring = edges.filter((cell) => !removed[cell]);
  for (let depth = 0; depth <= SPILL_DEPTH && ring.length > 0; depth += 1) {
    const next = [];
    for (const cell of ring) {
      if (seen[cell]) continue;
      seen[cell] = 1;
      const index = cell * 4;
      const excess = Math.min(data[index], data[index + 2]) - data[index + 1];
      if (excess > 0) {
        data[index] -= excess;
        data[index + 2] -= excess;
      }
      const x = cell % width;
      const y = (cell - x) / width;
      if (x > 0 && !removed[cell - 1]) next.push(cell - 1);
      if (x < width - 1 && !removed[cell + 1]) next.push(cell + 1);
      if (y > 0 && !removed[cell - width]) next.push(cell - width);
      if (y < height - 1 && !removed[cell + width]) next.push(cell + width);
    }
    ring = next;
  }
}

// 초록 배경에서 따낸 그림: 테두리와 그 안쪽 두 칸까지 초록이 비쳐 있으면 초록을 빨강·파랑 중 큰 값까지 낮춘다
const SPILL_DEPTH = 2;

function removeGreenSpill(image, edges, removed) {
  const { width, height, data } = image.bitmap;
  const seen = new Uint8Array(width * height);
  let ring = edges.filter((cell) => !removed[cell]);
  for (let depth = 0; depth <= SPILL_DEPTH && ring.length > 0; depth += 1) {
    const next = [];
    for (const cell of ring) {
      if (seen[cell]) continue;
      seen[cell] = 1;
      const index = cell * 4;
      const cap = Math.max(data[index], data[index + 2]);
      if (data[index + 1] > cap) data[index + 1] = cap;
      const x = cell % width;
      const y = (cell - x) / width;
      if (x > 0 && !removed[cell - 1]) next.push(cell - 1);
      if (x < width - 1 && !removed[cell + 1]) next.push(cell + 1);
      if (y > 0 && !removed[cell - width]) next.push(cell - width);
      if (y < height - 1 && !removed[cell + width]) next.push(cell + width);
    }
    ring = next;
  }
}

// 보이는 칸을 감싸는 상자로 자른다. 지우다 남은 작은 점은 무시하도록, 진하게 보이는 칸이
// MIN_COUNT개 이상인 줄만 센다. 상자 밖에 남은 점은 잘려 나간다
const MIN_COUNT = 3;

function cropToContent(image) {
  const { width, height, data } = image.bitmap;
  const columns = new Int32Array(width);
  const rows = new Int32Array(height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] < 128) continue;
      columns[x] += 1;
      rows[y] += 1;
    }
  }
  const first = (counts) => counts.findIndex((count) => count >= MIN_COUNT);
  const last = (counts) => counts.length - 1 - [...counts].reverse().findIndex((count) => count >= MIN_COUNT);
  const left = first(columns);
  if (left < 0) return image;
  const x0 = Math.max(0, left - PADDING);
  const y0 = Math.max(0, first(rows) - PADDING);
  const x1 = Math.min(width - 1, last(columns) + PADDING);
  const y1 = Math.min(height - 1, last(rows) + PADDING);
  return image.crop(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
}

async function cutSprite(source, target, maxSide, looseShare = 0, noGreen = false) {
  const image = await Jimp.read(source);
  removeBackground(image);
  if (noGreen) removeAllGreen(image);
  if (looseShare > 0) removeSpecks(image, looseShare);
  const cropped = cropToContent(image);
  const { width, height } = cropped.bitmap;
  const scale = Math.min(1, maxSide / Math.max(width, height));
  if (scale < 1) cropped.resize(Math.round(width * scale), Math.round(height * scale), Jimp.RESIZE_BILINEAR);
  await cropped.writeAsync(target);
  return cropped.bitmap;
}

// 여러 동작을 나란히 그린 그림(이름이 -sheet로 끝남): 배경을 따낸 뒤 빈 세로줄로 칸을 나눠
// <이름>1.png, <이름>2.png …로 저장한다 (runner-run-sheet → runner-run1~4).
// 칸마다 같은 크기로 만들고 아래(발)를 맞춰 땅 줄이 칸끼리 같게 한다
const SHEET_GAP = 6;
const SHEET_INSET = 6;
// 게임마다 다른 묶음 자르기 (없으면 위 값). 정글 모험: 칸 테두리 선이 없어 안쪽으로 자르지 않고(귀·발끝이 잘림),
// 칸 사이가 좁고, 팔·꼬리 폭이 칸마다 달라 머리 자리를 맞춘다 (걸을 때 몸이 앞뒤로 떨리지 않게)
const SHEET_OPTIONS = {
  jungle: { gap: 2, inset: 0, alignHead: true },
};
// 몸에서 떨어진 조각(콧김 등)을 지우는 게임: 가장 큰 덩어리의 이 비율보다 작으면 지운다
const LOOSE_SHARES = { jungle: 0.05 };

// 그림에 초록이 전혀 없는 게임: 다리 사이 등에 남은 어두운 초록 배경(JPG 번짐)도 마저 지운다
const NO_GREEN = new Set(['jungle']);
// 그 게임 안에서 몸이 초록인 그림 (분홍 배경으로 만든다): 초록을 지우지 않는다
const GREEN_ART = /^(frog|turtle|boss-turtle)-/;

function dropsGreen(game, name) {
  return NO_GREEN.has(game) && !GREEN_ART.test(name);
}

function removeAllGreen(image) {
  const { data } = image.bitmap;
  for (let index = 0; index < data.length; index += 4) {
    const cap = Math.max(data[index], data[index + 2]);
    if (data[index + 1] > cap + 40) data[index + 3] = 0;
    else if (data[index + 1] > cap) data[index + 1] = cap;
  }
}

// 분홍 배경에서 따낸 그림: 다리 사이에 남은 어두운 분홍 배경(JPG 번짐)을 마저 지운다 (이 그림들에는 분홍이 없다)
function removeAllMagenta(image) {
  const { data } = image.bitmap;
  for (let index = 0; index < data.length; index += 4) {
    if (Math.min(data[index], data[index + 2]) > data[index + 1] + 24) data[index + 3] = 0;
  }
}

// 위쪽 HEAD_SHARE 안에 있는 칸들의 가로 가운데 (머리 자리)
const HEAD_SHARE = 0.35;

function headCenter(image) {
  const { width, height, data } = image.bitmap;
  let sum = 0;
  let count = 0;
  for (let y = 0; y < height * HEAD_SHARE; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] < 128) continue;
      sum += x;
      count += 1;
    }
  }
  return count > 0 ? sum / count : width / 2;
}

async function cutSheet(source, outputDir, baseName, maxSide, options = {}) {
  const { gap = SHEET_GAP, inset = SHEET_INSET, alignHead = false, noGreen = false, noMagenta = false } = options;
  const image = await Jimp.read(source);
  removeBackground(image);
  const { width, height, data } = image.bitmap;
  const columnHas = (x) => {
    for (let y = 0; y < height; y += 1) if (data[(y * width + x) * 4 + 3] >= 128) return true;
    return false;
  };
  // 빈 세로줄이 SHEET_GAP칸 넘게 이어지면 칸 경계
  const frames = [];
  let start = -1;
  let empty = 0;
  for (let x = 0; x < width; x += 1) {
    if (columnHas(x)) {
      if (start < 0) start = x;
      empty = 0;
    } else if (start >= 0) {
      empty += 1;
      if (empty > gap) {
        frames.push([start, x - empty]);
        start = -1;
        empty = 0;
      }
    }
  }
  if (start >= 0) frames.push([start, width - 1 - empty]);
  // 칸마다 한 번 더 배경을 따낸다: 칸 그림을 붙여 만든 묶음은 칸마다 배경색이 조금 다르다.
  // 그 뒤 칸마다 내용으로 자르고, 가장 큰 칸 높이에 맞춰 아래(발)를 맞춘 같은 크기 그림으로 만든다
  const cells = frames.map(([x0, x1]) => {
    // 칸 상자에 딱 맞게 자른 뒤(테두리가 칸 배경색이 되게) 배경을 따낸다
    let y0 = height;
    let y1 = 0;
    for (let y = 0; y < height; y += 1) {
      for (let x = x0; x <= x1; x += 1) {
        if (data[(y * width + x) * 4 + 3] < 128) continue;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    // 칸 상자에 테두리 선이 그려진 그림이 있어 SHEET_INSET만큼 안쪽으로 자른다
    const cell = image
      .clone()
      .crop(x0 + inset, y0 + inset, x1 - x0 + 1 - inset * 2, y1 - y0 + 1 - inset * 2);
    removeBackground(cell);
    if (noGreen) removeAllGreen(cell);
    if (noMagenta) removeAllMagenta(cell);
    return cropToContent(cell);
  });
  // 칸 안에서 맞출 세로줄: 머리 가운데 또는 칸 가운데
  const centers = cells.map((cell) => (alignHead ? headCenter(cell) : cell.bitmap.width / 2));
  const left = Math.max(...centers);
  const cellWidth = alignHead
    ? Math.ceil(left + Math.max(...cells.map((cell, index) => cell.bitmap.width - centers[index])))
    : Math.max(...cells.map((cell) => cell.bitmap.width));
  const cellHeight = Math.max(...cells.map((cell) => cell.bitmap.height));
  const results = [];
  for (const [index, cell] of cells.entries()) {
    const frame = new Jimp(cellWidth, cellHeight, 0x00000000);
    const offset = alignHead ? left - centers[index] : (cellWidth - cell.bitmap.width) / 2;
    frame.composite(cell, Math.round(offset), cellHeight - cell.bitmap.height);
    const scale = Math.min(1, maxSide / Math.max(cellWidth, cellHeight));
    if (scale < 1) {
      frame.resize(Math.round(cellWidth * scale), Math.round(cellHeight * scale), Jimp.RESIZE_BILINEAR);
    }
    const target = path.join(outputDir, `${baseName}${index + 1}.png`);
    await frame.writeAsync(target);
    results.push({ target, width: frame.bitmap.width, height: frame.bitmap.height });
  }
  return results;
}

// 배경·블록: 배경을 따내지 않고 크기만 줄인다
async function resizeOnly(source, target, width, height) {
  const image = await Jimp.read(source);
  image.resize(width, height, Jimp.RESIZE_BILINEAR).quality(JPG_QUALITY);
  await image.writeAsync(target);
  return image.bitmap;
}

async function main() {
  const only = process.argv[2];
  for (const game of GAMES.filter((name) => !only || name === only)) {
    const sourceDir = path.join(ROOT, 'preview', game);
    const outputDir = path.join(ROOT, 'assets', 'images', 'games', game);
    fs.mkdirSync(outputDir, { recursive: true });
    for (const file of fs.readdirSync(sourceDir).filter((name) => name.endsWith('.jpg')).sort()) {
      const name = path.basename(file, '.jpg');
      // 정글 모험 캐릭터는 도트 그림을 따로 만든다: 매끈한 원본으로 덮어쓰지 않게 배경·블록만 처리
      if (game === 'jungle' && !/^(bg|banner|tile)-/.test(name)) continue;
      if (name.endsWith('-sheet')) {
        const maxSheetSide = MAX_SIDES[game][name.includes('boss') ? 'boss' : 'normal'];
        for (const frame of await cutSheet(path.join(sourceDir, file), outputDir, name.slice(0, -'-sheet'.length), maxSheetSide, { ...SHEET_OPTIONS[game], noGreen: dropsGreen(game, name), noMagenta: game === 'jungle' && GREEN_ART.test(name) })) {
          const kb = (fs.statSync(frame.target).size / 1024).toFixed(1);
          console.log(`${game}/${path.basename(frame.target)}`.padEnd(40), `${frame.width}x${frame.height}`.padStart(9), `${kb}KB`.padStart(9));
        }
        continue;
      }
      // 테니스 대회 첫 화면 큰 그림(banner-*)도 배경처럼 따내지 않는다
      const isBackground = name.startsWith('bg-') || name.startsWith('banner-');
      const isTile = name.startsWith('tile-');
      const target = path.join(outputDir, `${name}.${isBackground || isTile ? 'jpg' : 'png'}`);
      const maxSide = MAX_SIDES[game][name.includes('boss') ? 'boss' : 'normal'];
      const { width, height } = isBackground
        ? await resizeOnly(path.join(sourceDir, file), target, BACKGROUND_WIDTH, Jimp.AUTO)
        : isTile
          ? await resizeOnly(path.join(sourceDir, file), target, Jimp.AUTO, TILE_SIDE)
          : await cutSprite(path.join(sourceDir, file), target, maxSide, LOOSE_SHARES[game], dropsGreen(game, name));
      const kb = (fs.statSync(target).size / 1024).toFixed(1);
      console.log(`${game}/${path.basename(target)}`.padEnd(40), `${width}x${height}`.padStart(9), `${kb}KB`.padStart(9));
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
