const { chromium } = require('playwright');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
(async () => {
  const vite = await import('vite');
  const tmp = fs.realpathSync(os.tmpdir());
  const dir = fs.mkdtempSync(path.join(tmp, 'four-years-art-'));
  let dev, production, browser;
  const errors = [];
  try {
    fs.cpSync(path.join(root, 'src'), path.join(dir, 'src'), { recursive: true });
    fs.copyFileSync(path.join(root, 'index.html'), path.join(dir, 'index.html'));
    const art = path.join(dir, 'public', 'assets', 'layers');
    for (const sub of ['endings', 'year1']) fs.mkdirSync(path.join(art, sub), { recursive: true });
    const opts = {
      root: dir,
      base: './',
      configFile: false,
      logLevel: 'error',
      cacheDir: path.join(dir, '.vite-cache'),
    };
    dev = await vite.createServer({ ...opts, server: { host: '127.0.0.1', port: 0 } });
    await dev.listen();
    browser = await chromium.launch({ channel: 'chrome', headless: true });
    async function sample(url) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 810 } });
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (e) => {
        if (e.type() === 'error') errors.push(e.text());
      });
      page.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
      });
      await page.goto(url);
      await page.waitForFunction(
        () => document.querySelector('#book')?.dataset.phase === 'scratch',
      );
      await page.keyboard.press('Control+Shift+d');
      const slots = await page.locator('dialog pre').textContent();
      await page.getByRole('button', { name: /^E02 / }).click();
      await page.waitForTimeout(300);
      const pixels = await page.locator('#book').evaluate((el) => {
        const ctx = el.getContext('2d'),
          rgb = (x, y) => [...ctx.getImageData(x, y, 1, 1).data].slice(0, 3);
        return { mark: rgb(856, 256), paper: rgb(635, 185) };
      });
      await page.close();
      return {
        ready: /endings\/e02　PNG Ready/.test(slots),
        corruptFallback: /year1\/prop_books　Procedural Fallback/.test(slots),
        ...pixels,
      };
    }
    const url = dev.resolvedUrls.local[0],
      before = await sample(url);
    assert.equal(before.ready, false);
    const generator = await browser.newPage();
    const png = await generator.evaluate(() => {
      const a = document.createElement('canvas');
      a.width = 1440;
      a.height = 810;
      const c = a.getContext('2d');
      c.fillStyle = 'white';
      c.fillRect(0, 0, 1440, 810);
      c.fillStyle = 'black';
      c.fillRect(425, 143, 245, 117);
      return a.toDataURL('image/png').split(',')[1];
    });
    await generator.close();
    fs.writeFileSync(path.join(art, 'endings', 'e02.png'), Buffer.from(png, 'base64'));
    fs.writeFileSync(path.join(art, 'year1', 'prop_books.png'), 'invalid image for fallback QA');
    await new Promise((r) => setTimeout(r, 900));
    const after = await sample(url);
    assert.equal(after.ready, true);
    assert.equal(after.corruptFallback, true);
    assert.ok(after.mark.every((x) => x < 30));
    assert.ok(after.paper.every((v, i) => Math.abs(v - before.paper[i]) <= 2));
    assert.ok(after.paper[0] < 252);
    await dev.close();
    dev = undefined;
    await vite.build(opts);
    production = await vite.preview({ ...opts, preview: { port: 0, host: '127.0.0.1' } });
    const built = await sample(production.resolvedUrls.local[0]);
    assert.equal(built.ready, true);
    assert.ok(built.mark.every((x) => x < 30));
    assert.deepEqual(errors, []);
    const report = { empty: before, whiteAndInkLayer: after, productionBuild: built, errors };
    fs.writeFileSync(path.join(root, '验收', '可选图层.json'), JSON.stringify(report, null, 2));
    console.log(report);
  } finally {
    if (browser) await browser.close();
    if (dev) await dev.close();
    if (production) await new Promise((r) => production.httpServer.close(r));
    const resolved = fs.realpathSync(dir);
    if (path.dirname(resolved) === tmp && path.basename(resolved).startsWith('four-years-art-'))
      fs.rmSync(resolved, { recursive: true, force: true });
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
