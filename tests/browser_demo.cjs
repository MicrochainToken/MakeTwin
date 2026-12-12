/* Regression for the intentionally pinned, pre-outline public demo. */
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

(async () => {
  const [base, out] = process.argv.slice(2);
  await fs.mkdir(out, {recursive: true});
  const browser = await chromium.launch({headless: true,
    executablePath: process.env.CHROMIUM,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
  const report = [];
  try {
    for (const product of ['Sirius7', 'Tissot']) {
      for (const width of [1920, 1440]) {
        const page = await browser.newPage({viewport: {width, height: 1080}});
        const errors = [], failed = [], requests = [];
        page.on('pageerror', e => errors.push(e.message));
        page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
        page.on('response', r => { if (r.status() >= 400) failed.push(r.url()); });
        page.on('requestfailed', r => failed.push(r.url()));
        page.on('request', r => requests.push(r.url()));
        await page.goto(`${base}/products/${product}/`, {waitUntil: 'networkidle'});
        await page.waitForFunction(() => document.querySelector('#loading').hidden);
        await page.locator('#explorer-panel select').waitFor();
        await page.waitForFunction(() => window.guideViewer?.explorer);
        await page.evaluate(() => guideViewer.player.pause());
        const initialTime = await page.locator('#time-label').textContent();
        await page.locator('#play').click();
        await page.waitForFunction(initial =>
          document.querySelector('#time-label').textContent !== initial, initialTime);
        await page.locator('#play').click();
        await page.locator('#reset-view').click();
        await page.evaluate(() => scrollTo(0, 0));
        const canvas = await page.locator('#viewer canvas').boundingBox();
        let selected = false;
        for (const [x, y] of [[.5,.5], [.4,.5], [.6,.5], [.5,.4], [.5,.6], [.3,.5]]) {
          await page.mouse.click(canvas.x + canvas.width*x, canvas.y + canvas.height*y);
          if (await page.locator('.selected-part span').isVisible()) { selected = true; break; }
        }
        assert(selected, 'Real model click shows the original name label');
        const name = await page.locator('.selected-part span').textContent();
        assert(name.trim());
        assert.equal(await page.locator('.part-outline,.part-selection,.measure-card,.measure-svg').count(), 0,
          'Public demo has no outline or measurement card');
        assert(!requests.some(url => /part-selection\.js|measurement-preview\.js/.test(url)),
          'Outline runtime is not requested');
        const layout = await page.evaluate(() => ({
          stage: getComputedStyle(document.querySelector('.stage')).display,
          panel: getComputedStyle(document.querySelector('.showcase-readouts')).position,
        }));
        assert.equal(layout.stage, 'block', 'Original desktop composition');
        assert.equal(layout.panel, 'absolute', 'Original floating panels');
        // Capture the completed frame without continuous software WebGL rendering
        // competing with screenshot readback on the smaller CI runners.
        await page.evaluate(() => guideViewer.renderer.setAnimationLoop(null));
        await page.screenshot({path: path.join(out, `${product}-${width}.png`),
          fullPage: true, timeout: 90000});
        assert.deepEqual(errors, []);
        assert.deepEqual(failed, []);
        report.push({product, width, name, layout, errors, failed});
        await page.close();
      }
    }
    console.log('PASS: both pre-outline demos load, play, show original click-to-name labels and retain the original desktop layout');
  } finally {
    await fs.writeFile(path.join(out, 'demo-report.json'), JSON.stringify(report, null, 2));
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
