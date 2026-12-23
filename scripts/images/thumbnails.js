// 홈 화면 카드 썸네일과 로딩 화면 그림 만들기 (가로 16:9):
// preview/thumbnails/<게임 id>.jpg → assets/images/thumbnails/<게임 id>.jpg (홈 카드)
// preview/loading/<게임 id>.jpg → assets/images/loading/<게임 id>.jpg (로딩 화면, 2026-12-23 홈 카드와 다른 그림)
// 앱 크기를 줄이려고 가로 960으로 줄이고 JPG 품질 82로 저장한다. 실행: npm run thumbnails
const fs = require('fs');
const path = require('path');
const Jimp = require('jimp-compact');

const ROOT = path.join(__dirname, '..', '..');
const FOLDERS = [
  { source: path.join(ROOT, 'preview', 'thumbnails'), output: path.join(ROOT, 'assets', 'images', 'thumbnails') },
  { source: path.join(ROOT, 'preview', 'loading'), output: path.join(ROOT, 'assets', 'images', 'loading') },
];
const WIDTH = 960;
const QUALITY = 82;

async function convertFolder({ source, output }) {
  // 원본 폴더가 아직 없으면 건너뛴다
  if (!fs.existsSync(source)) return;
  fs.mkdirSync(output, { recursive: true });
  const files = fs.readdirSync(source).filter((file) => /\.(jpe?g|png)$/i.test(file));
  for (const file of files) {
    const image = await Jimp.read(path.join(source, file));
    image.resize(WIDTH, Jimp.AUTO).quality(QUALITY);
    const name = file.replace(/\.(jpe?g|png)$/i, '.jpg');
    await image.writeAsync(path.join(output, name));
    const size = fs.statSync(path.join(output, name)).size;
    console.log(`${path.basename(output)}/${name} ${image.bitmap.width}x${image.bitmap.height} ${Math.round(size / 1024)}KB`);
  }
}

async function main() {
  for (const folder of FOLDERS) await convertFolder(folder);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
