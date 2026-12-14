import { createServer } from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const root = new URL('../', import.meta.url);
const dist = new URL('dist/', root);
const output = new URL('public/resumes/', root);
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff': 'font/woff',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
};

const locales = [
  ['en', ''], ['ja', 'ja/'], ['zh-cn', 'zh-cn/'], ['es', 'es/'], ['de', 'de/'], ['fr', 'fr/'],
];

const server = createServer(async (request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  const file = new URL(`.${pathname}${pathname.endsWith('/') ? 'index.html' : ''}`, dist);
  if (!file.href.startsWith(dist.href)) {
    response.writeHead(404).end();
    return;
  }
  try {
    const bytes = await readFile(file);
    response.setHeader('Content-Type', contentTypes[extname(file.pathname)] || 'application/octet-stream');
    response.end(bytes);
  } catch {
    response.writeHead(404).end();
  }
});

await mkdir(output, { recursive: true });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CV_CHROMIUM_PATH });
  const page = await browser.newPage({ viewport: { width: 1150, height: 1020 } });
  const origin = `http://127.0.0.1:${server.address().port}`;
  for (const [language, path] of locales) {
    const route = await page.goto(`${origin}/${path}resume/`, { waitUntil: 'networkidle' });
    if (!route?.ok()) throw new Error(`Build the site before generating the ${language} résumé.`);
    await page.emulateMedia({ media: 'print' });
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({
      path: new URL(`suproteek-banerjee-${language}.pdf`, output).pathname,
      preferCSSPageSize: true,
      tagged: true,
      outline: true,
    });
    console.log(`Generated ${language} résumé PDF.`);
  }
} finally {
  await browser?.close();
  server.close();
}
