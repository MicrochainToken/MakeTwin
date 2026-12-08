/* Exercise the shipped picker in a browser with deterministic, visible geometry. */
const assert = require('node:assert/strict');
const path = require('node:path');
module.exports = async function checkPartPicker(page, base, out) {
  const fixture = new URL('__picker-fixture.html', base.endsWith('/') ? base : base + '/').href;
  await page.route(fixture, route => route.fulfill({contentType: 'text/html', body: `<!doctype html>
    <link rel="stylesheet" href="guide.css"><style>body{margin:0}#fixture{position:relative;width:360px;height:300px}.selected-part{z-index:10}</style>
    <div id="fixture"></div><script type="importmap">{"imports":{"three":"./vendor-build-three.module.js"}}</script>
    <script type="module">
      import * as THREE from 'three'; import {installPartPicker} from './part-picker.js';
      const viewer=document.querySelector('#fixture'),renderer=new THREE.WebGLRenderer();renderer.setSize(360,300);viewer.append(renderer.domElement);
      const camera=new THREE.PerspectiveCamera(45,360/300,.1,100);camera.position.z=5;camera.updateMatrixWorld();
      const root=new THREE.Group(),back=new THREE.Mesh(new THREE.BoxGeometry(1.4,1.4,.3),new THREE.MeshBasicMaterial({color:0x5566aa}));
      back.userData.c3d_part='tray';root.add(back);
      const glass=new THREE.Mesh(new THREE.BoxGeometry(1.4,1.4,.1),new THREE.MeshBasicMaterial({transparent:true,opacity:.05}));
      glass.userData.c3d_part='glazing';glass.position.z=.5;root.add(glass);
      const scene=new THREE.Scene();scene.add(root);root.updateMatrixWorld(true);
      const picker=installPartPicker({viewer,renderer,camera,partName:id=>({tray:'Serving tray',glazing:'Clear glazing'})[id]});picker.setModel(root);
      window.fixture={root,back,glass,renderer,camera,picker};
      renderer.setAnimationLoop(()=>{root.updateMatrixWorld(true);renderer.render(scene,camera);picker.update()});
    </script>`}));
  await page.goto(fixture);
  await page.waitForFunction(() => window.fixture);
  const popup=page.locator('#fixture .selected-part'),label=popup.locator('span');
  await page.mouse.click(180,150);
  await assertLabel('Serving tray');
  // Orbit-like dragging must not select a different part or clear the label.
  await page.mouse.move(180,150);await page.mouse.down();await page.mouse.move(230,180,{steps:8});await page.mouse.up();
  await assertLabel('Serving tray');
  const before=await popup.boundingBox();
  await page.evaluate(()=>{window.fixture.back.position.x=.45});
  await page.waitForFunction(()=>parseFloat(document.querySelector('.selected-part').style.left)>190);
  const after=await popup.boundingBox();assert(after.x>before.x+10,'Label follows the selected animated/separated part');
  await page.mouse.click(12,12);await assertHidden();
  await page.evaluate(()=>{fixture.back.position.x=0;fixture.glass.visible=false;fixture.root.updateMatrixWorld(true)});
  await page.mouse.click(180,150);await assertLabel('Serving tray');
  // Clipped-away front surfaces must not be picked in a section preview.
  await page.evaluate(async()=>{const THREE=await import('three');fixture.renderer.localClippingEnabled=true;fixture.back.material.clippingPlanes=[new THREE.Plane(new THREE.Vector3(0,0,1),-2)]});
  await page.mouse.click(180,150);await assertHidden();
  await page.evaluate(()=>{fixture.back.material.clippingPlanes=[];fixture.renderer.localClippingEnabled=false});
  await page.touchscreen.tap(180,150);await assertLabel('Serving tray');
  await page.screenshot({path:path.join(out,'part-picker-mobile.png')});
  console.log('PASS: part-name click, clear-glass picking, drag suppression, tracking, isolation, section and touch');
  async function assertLabel(text){await label.waitFor({state:'visible'});assert.equal(await label.textContent(),text)}
  async function assertHidden(){await popup.waitFor({state:'hidden'})}
};
