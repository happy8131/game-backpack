// 홈 화면 카드 썸네일 만들기: preview/thumbnails/<게임 id>.jpg (가로 16:9) → assets/images/thumbnails/<게임 id>.jpg
// 앱 크기를 줄이려고 가로 960으로 줄이고 JPG 품질 82로 저장한다. 실행: npm run thumbnails
const fs = require('fs');
const path = require('path');
const Jimp = require('jimp-compact');

const ROOT = path.join(__dirname, '..', '..');
const SOURCE_DIR = path.join(ROOT, 'preview', 'thumbnails');
const OUTPUT_DIR = path.join(ROOT, 'assets', 'images', 'thumbnails');
const WIDTH = 960;
const QUALITY = 82;

async function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const files = fs.readdirSync(SOURCE_DIR).filter((file) => /\.(jpe?g|png)$/i.test(file));
  for (const file of files) {
    const image = await Jimp.read(path.join(SOURCE_DIR, file));
    image.resize(WIDTH, Jimp.AUTO).quality(QUALITY);
    const name = file.replace(/\.(jpe?g|png)$/i, '.jpg');
    await image.writeAsync(path.join(OUTPUT_DIR, name));
    const size = fs.statSync(path.join(OUTPUT_DIR, name)).size;
    console.log(`${name} ${image.bitmap.width}x${image.bitmap.height} ${Math.round(size / 1024)}KB`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
