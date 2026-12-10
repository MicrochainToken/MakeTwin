/* Actual hosted products at desktop, tablet and phone widths. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
(async()=>{
 const base=process.argv[2],out=process.argv[3];await fs.mkdir(out,{recursive:true});
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const results=[];
 try{
 for(const [product,title] of [['Sirius7','O.S. Engines FR7-420 Sirius'],['Tissot','Tissot T-Complication Squelette']]){
  for(const width of [1440,800,375]){
   const page=await browser.newPage({viewport:{width,height:900}}),errors=[],failed=[];
   page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   page.on('response',r=>{if(r.status()>=400)failed.push(`${r.status()} ${r.url()}`)});page.on('requestfailed',r=>failed.push(r.url()));
   await page.goto(`${base}/products/${product}/`,{waitUntil:'networkidle'});
   await page.locator('#explorer-panel select').waitFor({timeout:90000});
   await page.waitForFunction(()=>document.querySelector('#loading').hidden);
   await page.locator('#play').click();
   assert.equal(await page.locator('#guide-title').textContent(),title);
   assert.equal(await page.title(),`${title} | MakeTwin`);
   const layout=await page.evaluate(()=>{
    const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
    return {overflow:document.documentElement.scrollWidth>innerWidth+1,canvas:rect('#viewer canvas'),hint:rect('#gesture-hint'),picker:rect('#picker'),toolbar:rect('.viewer-top'),stats:rect('.showcase-readouts'),title:rect('#guide-title'),reset:rect('#reset-view'),downloads:[rect('#download'),rect('#download-json')]};
   });
   const overlaps=(a,b)=>a.x<b.right&&a.right>b.x&&a.y<b.bottom&&a.bottom>b.y;
   assert(!layout.overflow,'No horizontal overflow');
   assert(layout.canvas.w>=width*.5 && layout.canvas.h>=300,'Model has useful canvas space');
   for(const key of ['picker','toolbar','stats'])assert(!overlaps(layout.hint,layout[key]),`Hint does not overlap ${key}`);
   assert(!overlaps(layout.canvas,layout.stats),'Stats do not cover model canvas');
   for(const box of [layout.title,layout.reset,...layout.downloads])assert(box.x>=0&&box.right<=width+1,'Title and controls fit viewport');
   for(const box of layout.downloads)assert(box.h>=44,'Touch-sized downloads');
   assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
   await page.screenshot({path:path.join(out,`${product}-${width}.png`),fullPage:true});
   results.push({product,width,layout,errors,failed});await page.close();
  }
 }
 console.log('PASS: both live demos at 1440px, 800px and 375px, titles, loading, layout and console');
 }finally{await fs.writeFile(path.join(out,'layout-report.json'),JSON.stringify(results,null,2));await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
