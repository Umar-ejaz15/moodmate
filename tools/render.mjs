import { build } from 'esbuild';
import { writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PW ?? 'playwright');

const out = await build({ entryPoints: ['tools/render.tsx'], bundle: true, write: false, format: 'iife', jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'error' });
writeFileSync('/tmp/render.html', `<body style="margin:0;background:transparent"><div id="root"></div><script>${out.outputFiles[0].text.replace(/<\/script/g, '<\\/script')}</script></body>`);
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.log(e.message));
const shot = async (query, file) => {
  await page.goto(`file:///tmp/render.html?${query}`);
  await page.waitForFunction(() => window.png, null, { timeout: 60000 });
  writeFileSync(file, Buffer.from((await page.evaluate(() => window.png)).split(',')[1], 'base64'));
};
mkdirSync('assets/icons', { recursive: true });
for (const n of 'great good okay anxious sad angry study sleep friends family exercise food today journal insights breathe me'.split(' '))
  await shot(`name=${n}`, `assets/icons/${n}.png`);
await shot('name=app&size=1024&dist=5.6', '/tmp/app-fg.png');
await browser.close();
