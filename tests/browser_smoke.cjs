/* Browser integration check. Install playwright separately; no production dependency. */
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

(async () => {
  const url = process.argv[2] || 'http://127.0.0.1:8000';
  const out = path.resolve(process.argv[3] || 'browser-output');
  await fs.mkdir(out, {recursive: true});
  const browser = await chromium.launch({headless: true, ...(process.env.CHROMIUM ? {executablePath: process.env.CHROMIUM} : {}), args: [
    '--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'
  ]});
  const errors = [], warnings = [], responses = [], failedRequests = [];
  try {
    const page = await browser.newPage({viewport: {width: 1280, height: 900}});
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => {
      if (m.type() === 'error') errors.push(m.text());
      if (m.type() === 'warning') warnings.push(m.text());
    });
    page.on('response', r => responses.push({url: r.url(), status: r.status()}));
    page.on('requestfailed', r => failedRequests.push({url: r.url(), error: r.failure()}));
    await page.goto(url, {waitUntil: 'networkidle'});
    await page.locator('#explorer-panel select').waitFor({timeout: 90000});
    await page.waitForFunction(() => document.querySelector('#loading').hidden);
    assert((await page.locator('#download-json').getAttribute('href')).endsWith('model.manifest.json'));
    await page.locator('#play').click();
    const slider = page.getByRole('slider', {name: 'Illustrative separation'});
    for (const amount of [0, .25, .5, .75, 1]) {
      await slider.evaluate((el, value) => {el.value = value; el.dispatchEvent(new Event('input', {bubbles: true}));}, String(amount));
      assert.equal(await page.locator('.step-instruction').isVisible(), false, 'Physical guide caption is hidden during display inspection');
      await page.waitForTimeout(800);
      await page.screenshot({path: path.join(out, `separation-${amount}.png`), fullPage: true});
    }
    await page.getByRole('combobox', {name: 'Assembly to inspect'}).selectOption({index: 1});
    for (const name of ['Isolate', 'Section preview', 'Transparent context']) {
      await page.getByRole('button', {name, exact: true}).click();
    }
    await page.locator('#tour').click();
    assert.equal(await slider.inputValue(), '0', 'Playback restores assembled display');
    assert.equal(await page.locator('.step-instruction').isVisible(), true, 'Playback restores guide captions');
    await page.waitForTimeout(500);
    await page.locator('#play').click();
    await page.locator('#replay').click();
    await page.setViewportSize({width: 390, height: 844});
    await page.waitForTimeout(500);
    await page.screenshot({path: path.join(out, 'mobile.png'), fullPage: true});
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Mobile page must not overflow horizontally');
    for (const id of ['tour', 'replay', 'play', 'speed', 'back', 'next']) {
      const box = await page.locator('#' + id).boundingBox();
      assert(box && box.x >= 0 && box.x + box.width <= 391, `${id} must fit the mobile viewport`);
    }
    await page.locator('#next').click();
    await page.locator('#replay').click();
    for (const filename of ['model.glb', 'model.manifest.json', 'explorer.json']) {
      assert(responses.some(r => new URL(r.url).pathname.endsWith('/' + filename) && r.status === 200), `${filename} must load`);
    }
    assert(!warnings.some(w => w.includes('automatic take-apart')), 'Authored layout must be used');
    assert.deepEqual(errors, [], 'Browser console/page errors');
    assert.deepEqual(failedRequests, [], 'Failed resource requests');
    assert(!responses.some(r => r.status >= 400), 'HTTP errors');
    console.log('PASS: model, manifest, authored layout, exploration, reset/replay and mobile browser smoke');
    const pickerPage = await browser.newPage({viewport: {width: 390, height: 844}, hasTouch: true});
    pickerPage.on('pageerror', e => errors.push(e.message));
    pickerPage.on('console', m => {if(m.type()==='error')errors.push(m.text())});
    await require('./browser_part_picker.cjs')(pickerPage, page.url(), out);
    await pickerPage.close();
    // A genuinely static GLB must still load and install explorer controls.
    const staticPage = await browser.newPage({viewport: {width: 1280, height: 900}});
    staticPage.on('pageerror', e => errors.push(e.message));
    staticPage.on('console', m => {if(m.type()==='error')errors.push(m.text())});
    await staticPage.route('**/static-product.glb', async route => {
      const response=await route.fetch({url:new URL('model.glb',url.endsWith('/')?url:url+'/').href}), raw=await response.body();
      const length=raw.readUInt32LE(12), doc=JSON.parse(raw.subarray(20,20+length).toString());
      delete doc.animations;
      const json=Buffer.from(JSON.stringify(doc)), padded=Buffer.alloc(Math.ceil(json.length/4)*4,0x20);json.copy(padded);
      const header=Buffer.from(raw.subarray(0,20));header.writeUInt32LE(padded.length,12);
      const result=Buffer.concat([header,padded,raw.subarray(20+length)]);result.writeUInt32LE(result.length,8);
      await route.fulfill({response,body:result});
    });
    await staticPage.route('**/static-product.manifest.json', async route => {
      const response=await route.fetch({url:new URL('model.manifest.json',url.endsWith('/')?url:url+'/').href}), doc=await response.json();doc.clips=[];doc.guides=[];doc.clipCameras={};
      await route.fulfill({response,json:doc});
    });
    await staticPage.route('**/static-product.explorer.json', async route => {
      const response=await route.fetch({url:new URL('explorer.json',url.endsWith('/')?url:url+'/').href});await route.fulfill({response});
    });
    const staticUrl=new URL(url);staticUrl.searchParams.set('model','static-product.glb');
    await staticPage.goto(staticUrl.href,{waitUntil:'networkidle'});
    await staticPage.locator('#explorer-panel select').waitFor({timeout:90000});
    await staticPage.waitForFunction(()=>document.querySelector('#loading').hidden);
    assert(await staticPage.locator('#tour').isDisabled(),'Static model must not offer playback');
    assert.equal(await staticPage.locator('.controls').isVisible(),false,'Static playback controls are hidden despite theme CSS');
    assert((await staticPage.locator('#download-json').getAttribute('href')).endsWith('static-product.manifest.json'),'Custom model downloads its own metadata');
    await staticPage.getByRole('button',{name:'Take apart',exact:true}).click();
    await staticPage.screenshot({path:path.join(out,'static-product.png'),fullPage:true});
    await staticPage.close();
    assert.deepEqual(errors, [], 'Browser errors including picker and zero-clip product');
    console.log('PASS: zero-animation product loads with working explorer controls');
    if (process.argv[4]) await require('./browser_passive.cjs')(browser, process.argv[4], out);
  } finally {
    await fs.writeFile(path.join(out, 'browser-report.json'), JSON.stringify({errors, warnings, failedRequests, responses}, null, 2));
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
