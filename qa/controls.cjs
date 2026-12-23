const { chromium } = require('playwright');
const { Reader, opLabels } = require('./verify.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const base = process.env.QA_URL || 'http://127.0.0.1:4176',
  root = path.resolve(__dirname, '..');
const checks = {};
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const p = await browser.newPage({
      viewport: { width: 1920, height: 1080 },
      deviceScaleFactor: 1,
    });
    const issues = [];
    p.on('pageerror', (e) => issues.push(e.message));
    p.on('console', (e) => {
      if (e.type() === 'error') issues.push(e.text());
    });
    await p.addInitScript(() => {
      const original = window.AudioContext;
      window.AudioContext = class extends original {
        constructor(...a) {
          super(...a);
          window.__sound = this;
        }
        createGain() {
          const g = super.createGain();
          if (!window.__master) window.__master = g;
          return g;
        }
      };
      window.__unhandled = [];
      addEventListener('unhandledrejection', (e) => window.__unhandled.push(String(e.reason)));
    });
    await p.goto(base);
    await p.waitForFunction(() => document.querySelector('#book')?.dataset.phase === 'scratch');
    const box = await p.locator('#book').boundingBox();
    assert.deepEqual([box.width, box.height], [1920, 1080]);
    checks.desktop1920x1080 = true;
    const [x, y] = [box.width * 0.5, box.height * 0.48];
    for (let i = 0; i < 10; i++) await p.mouse.click(x + i, y);
    await p.waitForFunction(() => document.querySelector('#book').dataset.phase === 'promise');
    await p.waitForFunction(() => window.__sound?.state === 'running');
    assert.ok(await p.evaluate(() => window.__master.gain.value > 0.5));
    await p.locator('[data-action=sound]').click();
    await p.waitForTimeout(380);
    assert.ok(await p.evaluate(() => window.__master.gain.value < 0.002));
    await p.locator('[data-action=sound]').click();
    await p.waitForTimeout(310);
    assert.ok(await p.evaluate(() => window.__master.gain.value > 0.62));
    checks.realAudioUnlockAndSmoothMute = true;
    await p.locator('[data-action=full]').click();
    await p.waitForFunction(() => !!document.fullscreenElement);
    await p.locator('[data-action=full]').click();
    await p.waitForFunction(() => !document.fullscreenElement);
    checks.fullscreenToggle = true;
    const pt = (a, b) => [box.x + (a * box.width) / 1440, box.y + (b * box.height) / 810];
    await p.mouse.click(...pt(720, 430));
    await p.waitForFunction(() => document.querySelector('#book').dataset.phase === 'door');
    await p.waitForTimeout(2100);
    await p.mouse.click(...pt(954, 565));
    await p.waitForFunction(() => document.querySelector('#book').dataset.phase === 'choose');
    await p.waitForTimeout(670);
    await p.mouse.move(...pt(370, 540));
    await p.mouse.down();
    await p.waitForTimeout(980);
    await p.mouse.up();
    assert.equal(await p.locator('#book').getAttribute('data-phase'), 'year1-play');
    checks.tenTapClearDoorFallbackAndLongPress = true;
    assert.deepEqual(await p.evaluate(() => window.__unhandled), []);
    await p.close();
    const page = await browser.newPage({
      viewport: { width: 1440, height: 810 },
      deviceScaleFactor: 1,
    });
    const reader = new Reader(page, await page.context().newCDPSession(page), false);
    await reader.init();
    const hot = () => page.keyboard.press('Control+Shift+d');
    await hot();
    assert.equal(await page.locator('dialog').getAttribute('data-kind'), 'debug');
    const summary = await page.locator('dialog summary').innerText();
    assert.ok(summary.includes('PNG 0 /'));
    checks.allArtFallback = summary;
    await hot();
    for (let i = 0; i < 12; i++) {
      await hot();
      const id = 'OPP_' + String(i + 1).padStart(2, '0');
      await page.getByLabel('机遇', { exact: true }).selectOption(id);
      await reader.button(page.getByRole('button', { name: '立刻投放' }));
      const v = await reader.step(0.75);
      assert.equal(v.op, id);
      assert.ok(v.labels.some((z) => z[0] === opLabels[i]));
      await reader.step(6);
      assert.ok(!(await reader.read()).op);
    }
    checks.forcedOpportunities = 12;
    for (let i = 1; i <= 12; i++) {
      const id = 'E' + String(i).padStart(2, '0');
      await hot();
      await reader.button(page.getByRole('button', { name: new RegExp('^' + id + ' ') }));
      await reader.step(2);
      assert.equal((await reader.read()).ending, id);
    }
    await reader.button(page.locator('#chrome [data-action=album]'));
    assert.equal(await page.locator('.leaf.unlocked').count(), 0);
    await reader.button(page.locator('dialog .close'));
    checks.debugPreviewsWithoutUnlocking = 12;
    for (const [act, track, phase] of [
      [1, 'ACADEMIC', 'year1-play'],
      [2, 'STARTUP', 'year2-play'],
      [3, 'AWAKENED', 'year3-play'],
      [4, 'GAMING', 'shaft-fog'],
    ]) {
      await hot();
      await page.getByLabel('学年', { exact: true }).selectOption(String(act));
      await page.getByLabel('轨道', { exact: true }).selectOption(track);
      await reader.button(page.getByRole('button', { name: '跳转', exact: true }));
      const v = await reader.step(0.15);
      assert.equal(v.act, act);
      assert.equal(v.phase, phase);
    }
    await hot();
    await reader.button(page.getByRole('button', { name: '断电夜', exact: true }));
    assert.equal((await reader.step(0.12)).phase, 'plug');
    await hot();
    await reader.button(page.getByRole('button', { name: '最后一年通牒', exact: true }));
    assert.equal((await reader.step(0.12)).phase, 'stones');
    checks.debugJumpsAndOrdeals = true;
    await hot();
    await page.getByLabel('学年', { exact: true }).selectOption('2');
    await page.getByLabel('轨道', { exact: true }).selectOption('STARTUP');
    await reader.button(page.getByRole('button', { name: '跳转', exact: true }));
    await reader.step(0.3);
    await reader.drag(720, 530, 580, 530);
    await reader.step(17.4);
    assert.equal((await reader.read()).phase, 'dinner');
    await reader.button(page.locator('#chrome [data-action=album]'));
    await reader.button(page.getByRole('button', { name: '本局足迹' }));
    assert.ok((await page.locator('.events').innerText()).includes('账单压倒天平'));
    await reader.button(page.locator('dialog .close'));
    checks.unbalancedBeamRecordsConsequence = true;
    await hot();
    const input = page.locator('.stats input').first();
    await input.fill('72');
    assert.equal(await page.locator('.stats output').first().innerText(), '72');
    await page.keyboard.press('Escape');
    assert.ok(!(await page.locator('dialog').isVisible()));
    checks.statSliderAndEscape = true;
    await page.setViewportSize({ width: 390, height: 844 });
    await reader.step(0.2);
    const b = await page.locator('#book').boundingBox();
    assert.ok(b.x >= -0.1 && b.y >= 0 && b.x + b.width <= 390.1 && b.y + b.height <= 844);
    assert.ok(Math.abs(b.width / b.height - 16 / 9) < 0.003);
    checks.resizeMapping = true;
    assert.deepEqual(reader.diagnostics, []);
    assert.deepEqual(issues, []);
    checks.errors = issues;
    fs.writeFileSync(path.join(root, '验收', '交互专项.json'), JSON.stringify(checks, null, 2));
    console.log(checks);
    await page.close();
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
