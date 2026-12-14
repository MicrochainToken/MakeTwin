/* Click real parts, verify their silhouette/card and guard renderer state. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');const path=require('node:path');
(async()=>{
 const url=process.argv[2],out=process.argv[3];await fs.mkdir(out,{recursive:true});
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const report=[];
 try{
 for(const width of [1280,375,320]){
  const page=await browser.newPage({viewport:{width,height:900},hasTouch:true});const errors=[],failed=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('response',r=>{if(r.status()>=400)failed.push(r.url())});
  await page.goto(url,{waitUntil:'networkidle'});await page.waitForFunction(()=>window.guideViewer?.explorer);
  const before=await page.evaluate(()=>{
   const s=guideViewer;s.player?.pause();s.root.updateMatrixWorld(true);
   return JSON.stringify([...s.partObjects.values()].map(o=>[o.name,o.matrixWorld.elements,o.material?.uuid]));
  });
  // Use a true raycast click to choose a visible component; no select API bypass.
  const canvas=await page.locator('#viewer canvas').boundingBox();let clicked=false;
  for(const [x,y] of [[.5,.5],[.4,.5],[.6,.5],[.5,.4],[.5,.6]]){
   await page.mouse.click(canvas.x+canvas.width*x,canvas.y+canvas.height*y);
   if(await page.locator('.part-selection').isVisible()){clicked=true;break}
  }
  assert(clicked,'Click selects an actual mesh');
  await page.waitForFunction(()=>document.querySelector('.part-outline path').getAttribute('d')?.length>10);
  assert.match(await page.locator('.part-outline path').getAttribute('d'), / Q/, 'Outline rounds the mask corners');
  const outline = await page.locator('.part-outline').boundingBox();
  for (const edge of ['x', 'y', 'width', 'height']) {
   assert(Math.abs(outline[edge] - canvas[edge]) < 1, `Outline matches canvas ${edge}`);
  }
  const sizeHelp = page.getByRole('button', {name:'About the model size estimate'});
  const sizeExplanation = page.locator('#part-size-explanation');
  assert(!await sizeExplanation.isVisible());
  await sizeHelp.click();
  assert.equal(await sizeHelp.getAttribute('aria-expanded'), 'true');
  assert(await sizeExplanation.isVisible());
  assert.match(await sizeExplanation.textContent(), /outer bounds.*generated 3D model/);
  await sizeHelp.press('Enter');
  assert(!await sizeExplanation.isVisible());
  const selectedName=await page.locator('.part-selection-name').textContent();assert(selectedName);
  const contour = await page.evaluate(async()=>{
   const {outerContour}=await import(new URL('part-selection.js',location.href));
   const pixels=new Uint8Array(12*12*4);
   for(let y=2;y<9;y++)for(let x=2;x<9;x++)if(x<4||x>6||y<4||y>6)pixels[((11-y)*12+x)*4]=255;
   pixels[((11-10)*12+10)*4]=255;
   return outerContour(12,12,pixels);
  });
  assert.equal(contour.length,4,'Trace outside boundary; omit enclosed hole and smaller disconnected island');
  assert(await page.locator('.part-size-value').last().textContent().then(t=>t.endsWith(' mm')));
  const layout=await page.locator('.part-selection').evaluate(el=>{
   const box=el.getBoundingClientRect();return {card:{x:box.x,right:box.right,bottom:box.bottom},overflow:el.scrollWidth>el.clientWidth+1,tokens:[...el.querySelectorAll('.part-size-value')].map(n=>{const b=n.getBoundingClientRect();return {x:b.x,right:b.right,bottom:b.bottom}})};
  });
  assert(!layout.overflow,'Numbers/unit fit the card');
  const appearance = await page.locator('.part-selection').evaluate(el => ({
    left: el.getBoundingClientRect().left,
    top: el.getBoundingClientRect().top,
    guideLeft: document.querySelector('#guide-select').getBoundingClientRect().left,
    guideBottom: document.querySelector('#guide-select').getBoundingClientRect().bottom,
    grey: getComputedStyle(el).backgroundColor,
    panelGrey: getComputedStyle(document.querySelector('.showcase-readouts')).backgroundColor,
    nameSize: parseFloat(getComputedStyle(el.querySelector('h2')).fontSize),
    dimensionSize: parseFloat(getComputedStyle(el.querySelector('.part-dimensions')).fontSize),
    values: [...el.querySelectorAll('.part-size-value')].map(n => n.textContent),
  }));
  assert(Math.abs(appearance.left - appearance.guideLeft) <= 1, 'Card aligns with How it works');
  assert(appearance.top > appearance.guideBottom && appearance.top - appearance.guideBottom <= 16,
    'Card sits directly below How it works');
  assert.equal(appearance.grey, appearance.panelGrey, 'Card uses the shared panel grey');
  assert(appearance.nameSize > appearance.dimensionSize, 'Part name is the primary text');
  for (const value of appearance.values) assert(/^\d+(\.\d)?( mm)?$/.test(value), 'At most one decimal place');
  for(const token of layout.tokens)assert(token.x>=layout.card.x&&token.right<=layout.card.right&&token.bottom<=layout.card.bottom,'No clipped size tokens');
  const initialPath=await page.locator('.part-outline path').getAttribute('d');
  await page.evaluate(()=>guideViewer.camera.position.x+=.1);
  await page.waitForFunction(d=>document.querySelector('.part-outline path').getAttribute('d')!==d,initialPath);
  await page.screenshot({path:path.join(out,`selection-${width}.png`),fullPage:true});
  await page.locator('.viewer-panel').screenshot({path:path.join(out,`part-card-${width}.png`)});
  // Exercise the reported long number/unit combination at a narrow card width.
  await page.locator('.part-selection-name').evaluate(el=>el.textContent='Layout test: supplied values');
  await page.locator('.part-size-value').evaluateAll(nodes=>nodes.forEach((n,i)=>n.textContent=['345.9','192.6','108.7 mm'][i]));
  await page.locator('.part-selection').evaluate(el=>el.style.maxWidth='244px');
  assert(await page.locator('.part-selection').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Original 244px card case wraps without overflowing');
  await page.screenshot({path:path.join(out,`size-wrap-${width}.png`),fullPage:true});
  await page.getByRole('button',{name:'Clear part selection',exact:true}).click();
  assert(!await page.locator('.part-selection').isVisible());assert.equal(await page.locator('.part-outline path').getAttribute('d'),null);
  const after=await page.evaluate(()=>JSON.stringify([...guideViewer.partObjects.values()].map(o=>[o.name,o.matrixWorld.elements,o.material?.uuid])));
  assert.equal(after,before,'Selection leaves model transforms and source materials unchanged');
  await page.mouse.click(canvas.x+canvas.width*.5,canvas.y+canvas.height*.5);
  if (await page.locator('.part-selection').isVisible()) {
   await page.locator('#play').click();
   assert(!await page.locator('.part-selection').isVisible(), 'Playback clears stale component selection');
  }
  assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);report.push({width,selectedName,layout,errors,failed});await page.close();
 }
 console.log('PASS: real click, outer outline, model-size tokens, mobile layout, orbit tracking, clear and unchanged model');
 }finally{await fs.writeFile(path.join(out,'selection-report.json'),JSON.stringify(report,null,2));await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
