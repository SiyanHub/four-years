/* Run against the built site with Playwright and Chrome. The harness reads painted
   labels and sends browser input. Only animation time is controlled. */
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const output = path.join(root, '验收');
const images = path.join(output, '结局长卷');
const temp = path.join(os.tmpdir(), 'four-years-browser-qa');
for (const dir of [output, images, temp]) fs.mkdirSync(dir, { recursive: true });
const plans = [
  { id: 'E01', route: 'ACADEMIC', opps: { 3: 'OPP_08' }, cuts: 6 },
  { id: 'E02', route: 'ACADEMIC', opps: {}, cuts: 0 },
  { id: 'E03', route: 'ACADEMIC', opps: { 1: 'OPP_02', 2: 'OPP_05' }, cuts: 7 },
  { id: 'E04', route: 'ACADEMIC', opps: { 1: 'OPP_01' }, cuts: 7 },
  { id: 'E05', route: 'STARTUP', opps: { 2: 'OPP_04', 3: 'OPP_09' } },
  { id: 'E06', route: 'STARTUP', opps: { 4: 'OPP_11' } },
  { id: 'E07', route: 'GAMING', opps: { 1: 'OPP_01' }, awaken: 3, cuts: 11 },
  { id: 'E08', route: 'GAMING', opps: {}, closes: 0 },
  { id: 'E09', route: 'GAMING', opps: { 1: 'OPP_03', 2: 'OPP_06' }, awaken: 2, cuts: 0 },
  { id: 'E10', route: 'GAMING', opps: { 2: 'OPP_07', 3: 'OPP_10' }, closes: 0 },
  { id: 'E11', route: 'GAMING', opps: { 1: 'OPP_01' }, closes: 0 },
  { id: 'E12', route: 'GAMING', opps: { 4: 'OPP_12' }, closes: 9 },
];
const alarms = ['通宵五排', '外卖已放楼下', '再来一把', '这把打完就睡', '明天一定早起'];
const invites = ['社团百团大战', '通宵桌游局', '周末夜爬', '联机邀约', '夜游操场', '临时聚餐'];
const cards = [
  '真题三刷',
  '调剂线暴涨',
  '考公报录比 120:1',
  '已读不回',
  '名额已满',
  '简历初筛未通过',
  '复试名单',
  '调剂已满',
  '挂科欠账',
  '空白简历',
  '自我怀疑',
  '落后的两年',
  '两年空白',
  '挂科清考',
  '自我否定',
];
const oppLabels = [
  '校内黑客松缺个队友',
  '导师实验室门虚掩着',
  '城市高校外卡赛报名',
  '学长初创团队缺人',
  '冷门国奖保研加分项',
  '室友拉你一起做剪辑接单',
  '一封免费的校心理咨询邀约',
  '跨校跨考小众高薪方向',
  '大厂核心部门冷启动实习',
  '老友来电：一起去大理义工一个月？',
  '独立项目被陌生人付费支持',
  '校门口 24 小时小面馆招晚班',
];
const kind = [
  'slip',
  'door',
  'phone',
  'slip',
  'door',
  'slip',
  'phone',
  'slip',
  'door',
  'phone',
  'slip',
  'door',
];
const routeIndex = { GAMING: 0, ACADEMIC: 1, STARTUP: 2 };
function instrument(realTime) {
  let now = performance.now(),
    queue = [],
    records = [];
  if (realTime) {
    const native = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (fn) =>
      native((t) => {
        records = [];
        fn(t);
      });
  } else window.requestAnimationFrame = (fn) => (queue.push(fn), queue.length);
  const fill = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (v, x, y, ...rest) {
    if (this.canvas.id === 'book') {
      const m = this.getTransform(),
        d = this.canvas.width / 1440;
      records.push([String(v), (m.a * x + m.c * y + m.e) / d, (m.b * x + m.d * y + m.f) / d]);
    }
    return fill.call(this, v, x, y, ...rest);
  };
  window.__qaView = (frames = 0) => {
    for (let i = 0; i < frames; i++) {
      const batch = queue;
      queue = [];
      now += 75;
      records = [];
      for (const fn of batch) fn(now);
    }
    const el = document.querySelector('#book');
    return {
      phase: el?.dataset.phase,
      act: Number(el?.dataset.act),
      ending: el?.dataset.ending,
      op: el?.dataset.opportunity,
      labels: records,
    };
  };
  window.__rejections = [];
  addEventListener('unhandledrejection', (e) => window.__rejections.push(String(e.reason)));
}
class Reader {
  constructor(page, cdp, mobile, realTime = false) {
    this.realTime = realTime;
    this.p = page;
    this.cdp = cdp;
    this.mobile = mobile;
    this.diagnostics = [];
  }
  async init() {
    const p = this.p;
    p.on('pageerror', (e) => this.diagnostics.push('pageerror ' + e.message));
    p.on('console', (e) => {
      if (e.type() === 'error') this.diagnostics.push(e.text());
    });
    p.on('response', (r) => {
      if (r.status() >= 400) this.diagnostics.push(r.status() + ' ' + r.url());
    });
    await p.addInitScript(instrument, this.realTime);
    await p.goto(process.env.QA_URL || 'http://127.0.0.1:4176');
    await p.waitForFunction(() => !!document.getElementById('book')?.dataset.phase, null, {
      polling: 25,
    });
    this.box = await p.locator('#book').boundingBox();
    await this.step(0.16);
    const mute = p.locator('#chrome [data-action="sound"]');
    if (!this.realTime && (await mute.innerText()).includes('开')) await this.button(mute);
  }
  async step(seconds) {
    if (this.realTime && seconds) await this.p.waitForTimeout(seconds * 1000);
    return this.p.evaluate(
      (n) => window.__qaView(n),
      this.realTime ? 0 : Math.ceil(seconds / 0.075),
    );
  }
  async read() {
    return this.step(0);
  }
  point(x, y) {
    return [this.box.x + (x * this.box.width) / 1440, this.box.y + (y * this.box.height) / 810];
  }
  async button(locator) {
    await locator.click({ force: true });
  }
  async tap(x, y) {
    const [xx, yy] = this.point(x, y);
    if (this.mobile) await this.p.touchscreen.tap(xx, yy);
    else await this.p.mouse.click(xx, yy);
  }
  async drag(x, y, xx, yy) {
    const [a, b] = this.point(x, y),
      [d, e] = this.point(xx, yy);
    if (!this.mobile) {
      await this.p.mouse.move(a, b);
      await this.p.mouse.down();
      await this.p.mouse.move(d, e, { steps: 4 });
      await this.p.mouse.up();
      return;
    }
    const send = (type, l) => this.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: l });
    await send('touchStart', [{ x: a, y: b, id: 1 }]);
    for (let j = 1; j <= 4; j++)
      await send('touchMove', [{ x: a + ((d - a) * j) / 4, y: b + ((e - b) * j) / 4, id: 1 }]);
    await send('touchEnd', []);
  }
  async waitPhase(wanted, limit = 13) {
    for (let i = 0; i < limit * 4; i++) {
      const v = await this.step(0.24);
      if (v.phase === wanted) return v;
    }
    throw Error('Waiting for ' + wanted + '; got ' + (await this.read()).phase);
  }
  async wipe() {
    for (let j = 0; j < 5; j++)
      await this.drag(j % 2 ? 1180 : 247, 192 + j * 96, j % 2 ? 247 : 1180, 193 + j * 96);
  }
  async nextYear(act) {
    for (let i = 0; i < 12; i++) {
      const v = await this.step(0.27);
      if (v.act === act) {
        await this.step(1.0);
        return;
      }
    }
    throw Error('Missing act ' + act);
  }
  async rewind(act) {
    await this.button(this.p.locator('#chrome [data-action="album"]'));
    const n = this.p.locator('[data-rewind="' + act + '"]');
    assert.equal(await n.isEnabled(), true);
    await this.button(n);
    await this.step(1.35);
    assert.equal((await this.read()).act, act);
  }
  async opportunity(v, plan, trace) {
    if (!v.op) return;
    const want = plan.opps[v.act];
    if (!want) return;
    if (v.op !== want) {
      trace.rewinds[v.act] = (trace.rewinds[v.act] || 0) + 1;
      assert.ok(trace.rewinds[v.act] <= 5, 'Opportunity did not cycle');
      await this.rewind(v.act);
      return 'rewound';
    }
    const i = Number(v.op.slice(-2)) - 1,
      entry = v.labels.find((z) => z[0] === oppLabels[i]);
    if (!entry) return;
    const [, x, y] = entry;
    if (x < 50 || x > 1380) return;
    await this.tap(x, y - (kind[i] === 'phone' ? 60 : kind[i] === 'door' ? 107 : 0));
    const after = await this.read();
    if (!after.op && !trace.caught.includes(v.op)) trace.caught.push(v.op);
  }
  async cap(name) {
    const shot = await this.cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(temp, name + '.png'), Buffer.from(shot.data, 'base64'));
  }
  async run(plan, prefix = '') {
    const trace = {
      ending: plan.id,
      track: plan.route,
      awakening: plan.awaken || null,
      caught: [],
      rewinds: {},
      scenes: [],
      cuts: 0,
      clearedAlerts: 0,
    };
    let runCuts = 0,
      runClose = 0;
    const p = this.p;
    let oldPhase = '';
    let turn = 0;
    if ((await this.read()).act !== 0) {
      await this.button(p.locator('#chrome [data-action="restart"]'));
      await this.step(1.5);
    }
    while (turn++ < 1400) {
      const v = await this.step(0.46),
        phase = v.phase;
      if (!phase) throw Error('No scene loaded');
      if (oldPhase !== phase) {
        if (phase === 'year3-play') {
          runCuts = 0;
          runClose = 0;
        }
        trace.scenes.push(phase);
        oldPhase = phase;
      }
      if (v.op && !plan.opps[v.act]) continue;
      if (v.op) {
        const outcome = await this.opportunity(v, plan, trace);
        if (outcome === 'rewound') {
          oldPhase = '';
          continue;
        }
      }
      const find = (items) => v.labels.find((z) => items.includes(z[0]));
      if (phase === 'scratch') await this.wipe();
      else if (phase === 'promise') await this.tap(459 + 260 * (Number(plan.id.slice(1)) % 3), 430);
      else if (phase === 'door') {
        if (this.mobile) await this.drag(945, 565, 945, 242);
        else await p.mouse.wheel(0, 730);
      } else if (phase === 'choose') {
        const i = routeIndex[plan.route];
        await this.drag(370 + i * 350, i === 1 ? 520 : 540, 721, 381);
      } else if (phase === 'year1-play') {
        const target = find(
          plan.route === 'ACADEMIC'
            ? invites
            : plan.route === 'GAMING'
              ? alarms
              : ['痛点', '原型', '宣传', '第一单'].filter((s) =>
                  v.labels.some((z) => z[0] === s && (z[1] < 600 || z[1] > 820)),
                ),
        );
        if (target) {
          if (plan.route === 'STARTUP') await this.drag(target[1], target[2], 713, 516);
          else await this.tap(target[1], target[2]);
        }
      } else if (phase === 'year2-play') {
        if (plan.route === 'STARTUP') {
          const w = find(['高数期中', '服务器续费', '物料账单', '合作方催稿']);
          if (w) await this.tap(w[1], w[2]);
        } else if (plan.route === 'GAMING') {
          const x = v.labels.filter((z) => z[0] === '×').at(-1);
          if (x) await this.tap(x[1], x[2]);
        } else {
          const x = find(['绩点掉出前10%', '四六级刷分', '保研名单变动']);
          if (x) await this.drag(x[1] - 122, x[2] + 28, x[1] + 122, x[2] - 28);
        }
      } else if (phase === 'dinner') await this.tap(720, 421);
      else if (phase === 'plug' && plan.awaken === 2) await this.tap(1010, 419);
      else if (phase === 'stones' && plan.awaken === 3) {
        for (const z of v.labels.filter((x) =>
          ['明天再说', '还来得及吧', '再躺一天', '已经晚了'].includes(x[0]),
        )) {
          await this.tap(z[1], z[2]);
          await this.tap(z[1], z[2]);
        }
      } else if (phase === 'year3-play') {
        if (plan.cuts) {
          const z = find(cards);
          if (z) {
            await this.drag(z[1] - 132, z[2] + 26, z[1] + 132, z[2] - 26);
            runCuts++;
          }
        }
        if (plan.closes) {
          const z = v.labels.filter((x) => x[0] === '×').at(-1);
          if (z) {
            await this.tap(z[1], z[2]);
            runClose++;
          }
        }
        if (plan.route === 'STARTUP') {
          const user = find(['用户 1', '用户 2', '用户 3']);
          if (user) await this.drag(user[1], user[2], 1010, 328);
        }
      } else if (phase === 'erase') {
        if (this.mobile) {
          for (let j = 0; j < 5; j++) await this.tap(723, 531);
        } else {
          for (let j = 0; j < 7; j++) await p.keyboard.press('Backspace');
        }
      } else if (phase === 'send') await this.tap(909, 530);
      else if (phase === 'shaft-fog') await this.wipe();
      else if (phase === 'shaft-view') {
        if (v.labels.some((z) => z[0].includes('推开毕业那道门'))) await this.tap(1090, 612);
        else if (!v.op) {
          const cab = v.labels.find((z) => /^\d+F /.test(z[0]));
          if (cab) await this.tap(cab[1], cab[2]);
        }
      } else if (phase === 'graduation-door') await this.tap(905, 422);
      else if (phase === 'ending') {
        await this.step(3.2);
        trace.actual = v.ending;
        trace.cuts = runCuts;
        trace.clearedAlerts = runClose;
        if (v.ending !== plan.id) {
          await p.keyboard.press('Control+Shift+d');
          trace.stateAtFailure = await p.locator('dialog').innerText();
        }
        assert.equal(v.ending, plan.id, JSON.stringify(trace));
        assert.deepEqual([...trace.caught].sort(), Object.values(plan.opps).sort());
        if (this.mobile) {
          const caption = p.locator('.reading');
          assert.equal(await caption.isVisible(), true);
          assert.ok((await caption.innerText()).split('\n').length >= 4);
          const bounds = await caption.boundingBox();
          assert.ok(
            bounds.y >= 0 && bounds.y + bounds.height <= 844,
            'mobile epilogue outside viewport',
          );
          trace.mobileEpilogueVisible = true;
        }
        await this.cap(prefix + plan.id + (prefix ? '-view' : ''));
        await this.button(p.locator('.ending-actions [data-action="scroll"]'));
        const img = p.locator('img.scroll-preview');
        await p.waitForFunction(
          () => document.querySelector('img.scroll-preview')?.naturalWidth > 0,
          null,
          { polling: 30 },
        );
        assert.deepEqual(
          await img.evaluate((el) => [el.naturalWidth, el.naturalHeight]),
          [900, 1600],
        );
        const file = p.waitForEvent('download');
        await this.button(p.locator('.download'));
        const d = await file,
          filename = prefix + plan.id + '.png',
          dest = prefix ? path.join(temp, filename) : path.join(images, filename);
        await d.saveAs(dest);
        const buf = fs.readFileSync(dest);
        assert.equal(buf.toString('hex', 0, 8), '89504e470d0a1a0a');
        assert.equal(buf.readUInt32BE(16), 900);
        assert.equal(buf.readUInt32BE(20), 1600);
        trace.png = { width: 900, height: 1600, bytes: buf.length };
        await this.button(p.locator('dialog .close'));
        await this.button(p.locator('#chrome [data-action="album"]'));
        await this.button(p.getByRole('button', { name: '本局足迹' }));
        const events = await p
          .locator('.events li')
          .evaluateAll((items) =>
            items.map((el) => ({ kind: el.dataset.kind, label: el.textContent })),
          );
        const ids = (kind) =>
          events
            .filter((e) => e.kind === kind)
            .map(
              (e) =>
                'OPP_' +
                String(oppLabels.findIndex((label) => e.label.endsWith(label)) + 1).padStart(
                  2,
                  '0',
                ),
            );
        trace.actualCaught = ids('opportunity_caught');
        trace.actualMissed = ids('opportunity_missed');
        trace.history = events;
        for (const id of Object.values(plan.opps))
          assert.ok(trace.actualCaught.includes(id), 'Missing captured event ' + id);
        await this.button(p.locator('dialog .close'));
        return trace;
      }
    }
    throw Error(
      'Route timed out ' + plan.id + ' ' + JSON.stringify(await this.read()).slice(0, 300),
    );
  }
}
async function main() {
  const br = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || 'chrome',
    headless: true,
  });
  try {
    const mobile = process.argv.includes('--mobile'),
      realTime = process.argv.includes('--real');
    const selected = process.argv.filter((a) => /^E\d\d$/.test(a));
    const cases = realTime
      ? [plans[7]]
      : mobile
        ? [plans[8]]
        : selected.length
          ? plans.filter((p) => selected.includes(p.id))
          : plans;
    const ctx = await br.newContext({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 810 },
      isMobile: mobile,
      hasTouch: mobile,
      deviceScaleFactor: mobile ? 2 : 1,
      acceptDownloads: true,
    });
    const p = await ctx.newPage(),
      reader = new Reader(p, await ctx.newCDPSession(p), mobile, realTime);
    await reader.init();
    const results = [];
    for (const plan of cases) {
      const started = Date.now();
      const r = await reader.run(plan, realTime ? 'real-' : mobile ? 'mobile-' : '');
      r.wallSeconds = Math.round((Date.now() - started) / 1000);
      results.push(r);
      console.log(
        plan.id + ' passed ' + r.caught.join(' ') + ' rewinds ' + JSON.stringify(r.rewinds),
      );
    }
    const rejections = await p.evaluate(() => window.__rejections);
    assert.deepEqual(reader.diagnostics, []);
    assert.deepEqual(rejections, []);
    await reader.button(p.locator('#chrome [data-action="album"]'));
    const unlocked = await p.locator('.leaf.unlocked').count();
    assert.equal(unlocked, cases.length);
    await reader.button(p.locator('dialog .close'));
    const rewindAudit = [];
    for (const year of [4, 3, 2, 1]) {
      await reader.rewind(year);
      await reader.button(p.locator('#chrome [data-action="album"]'));
      const enabled = await p
        .locator('[data-rewind]:enabled')
        .evaluateAll((els) => els.map((el) => Number(el.dataset.rewind)));
      assert.deepEqual(
        enabled,
        [1, 2, 3, 4].filter((n) => n <= year),
      );
      await reader.button(p.getByRole('button', { name: '本局足迹' }));
      const history = await p.locator('.events li').allTextContents();
      assert.ok(!history.some((x) => x.startsWith('终章')));
      rewindAudit.push({ year, enabled, historyEvents: history.length });
      await reader.button(p.locator('dialog .close'));
    }
    await p.reload();
    await p.waitForFunction(() => !!document.querySelector('#chrome [data-action="album"]'), null, {
      polling: 25,
    });
    await reader.button(p.locator('#chrome [data-action="album"]'));
    assert.equal(await p.locator('.leaf.unlocked').count(), cases.length);
    const report = {
      browser: br.version(),
      viewport: mobile ? '390×844 touch' : '1440×810',
      method: realTime
        ? 'Native browser animation frames and audio. Normal browser input, no accelerated clock.'
        : 'Normal browser inputs, controlled animation clock, natural opportunity rotation and year rewinds. No debug jumps or stat injection.',
      diagnostics: reader.diagnostics,
      unhandledRejections: rejections,
      unlockedAfterReload: unlocked,
      rewindAudit,
      routes: results,
    };
    fs.writeFileSync(
      path.join(
        selected.length ? temp : output,
        realTime
          ? '实时通关.json'
          : mobile
            ? '手机通关.json'
            : selected.length
              ? 'partial-' + cases[0].id + '.json'
              : '十二结局通关.json',
      ),
      JSON.stringify(report, null, 2),
    );
    await ctx.close();
  } finally {
    await br.close();
  }
}
module.exports = { Reader, instrument, plans, opLabels: oppLabels };
if (require.main === module)
  main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
