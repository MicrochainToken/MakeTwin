/* Validate actual caption/camera-only GLBs from both exporters in the shipped viewer. */
const assert=require('node:assert/strict');
const path=require('node:path');
module.exports=async function checkPassive(browser,base,out){
 for(const model of ['passive-guide','passive-guide-fast']){
  const page=await browser.newPage({viewport:{width:1000,height:800}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  try{
   const url=new URL(base);url.searchParams.set('model',model+'.glb');
   await page.goto(url.href,{waitUntil:'networkidle'});
   await page.locator('#explorer-panel select').waitFor({timeout:90000});
   await page.waitForFunction(()=>window.guideViewer?.player);
   assert.equal(await page.evaluate(()=>guideViewer.player.duration),7,'Stationary tour retains full duration');
   const poses=[];
   for(const t of [0,2,4,7]){
    poses.push(await page.evaluate(time=>{const s=guideViewer;s.player.pause();s.player.seek(time);s.root.updateMatrixWorld(true);return s.partObjects.get('passive_tray').matrixWorld.toArray()},t));
   }
   for(const pose of poses)assert(pose.every((v,i)=>Math.abs(v-poses[0][i])<1e-6),'Camera tour must not move the product');
   await page.locator('#tour').click();
   await page.waitForTimeout(600);
   assert(await page.locator('.step-instruction').isVisible(),'Stationary guide has readable captions');
   await page.screenshot({path:path.join(out,model+'.png'),fullPage:true});
   assert.deepEqual(errors,[],'Passive product browser errors');
  }finally{await page.close()}
 }
 console.log('PASS: caption/camera-only normal and fast GLBs have duration, captions, and unchanged physical poses');
};
