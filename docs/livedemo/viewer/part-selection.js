import * as THREE from 'three';

export function outerContour(width,height,pixels){
 const n=width*height,inside=new Uint8Array(n),outside=new Uint8Array(n),queue=new Int32Array(n);let head=0,tail=0;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)inside[y*width+x]=pixels[((height-1-y)*width+x)*4]>100;
 function enqueue(i){if(!inside[i]&&!outside[i]){outside[i]=1;queue[tail++]=i;}}
 for(let x=0;x<width;x++){enqueue(x);enqueue((height-1)*width+x);}for(let y=0;y<height;y++){enqueue(y*width);enqueue(y*width+width-1);}
 while(head<tail){const i=queue[head++],x=i%width,y=Math.floor(i/width);if(x>0)enqueue(i-1);if(x+1<width)enqueue(i+1);if(y>0)enqueue(i-width);if(y+1<height)enqueue(i+width);}
 const solid=(x,y)=>x>=0&&y>=0&&x<width&&y<height&&!outside[y*width+x];
 const edges=new Map(),key=(x,y)=>y*(width+1)+x;
 function edge(x,y,a,b){const k=key(x,y);if(!edges.has(k))edges.set(k,[]);edges.get(k).push(key(a,b));}
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(solid(x,y)){
  if(!solid(x,y-1))edge(x,y,x+1,y);if(!solid(x+1,y))edge(x+1,y,x+1,y+1);if(!solid(x,y+1))edge(x+1,y+1,x,y+1);if(!solid(x-1,y))edge(x,y+1,x,y);
 }
 let best=[],maxArea=0;
 while(edges.size){const start=edges.keys().next().value;let cur=start,points=[];
  for(let limit=0;limit<n*4;limit++){const list=edges.get(cur);if(!list?.length)break;points.push([cur%(width+1),Math.floor(cur/(width+1))]);const next=list.pop();if(!list.length)edges.delete(cur);cur=next;if(cur===start)break;}
  if(cur!==start||points.length<3)continue;let area=0;for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];area+=a[0]*b[1]-b[0]*a[1];}
  if(Math.abs(area)>maxArea){maxArea=Math.abs(area);best=points;}
 }
 // Keep corners and omit collinear pixel runs.
 return best.filter((p,i)=>{const a=best[(i+best.length-1)%best.length],b=best[(i+1)%best.length];return (p[0]-a[0])*(b[1]-p[1])!==(p[1]-a[1])*(b[0]-p[0]);});
}

// Round each raster corner within one mask pixel, preserving narrow features.
function smoothContourPath(points) {
  if (points.length < 3) return '';
  const toward = (point, neighbor) => {
    const dx = neighbor[0] - point[0];
    const dy = neighbor[1] - point[1];
    const fraction = Math.min(0.5, 1 / Math.hypot(dx, dy));
    return [point[0] + dx * fraction, point[1] + dy * fraction];
  };
  return points.map((point, i) => {
    const before = toward(point, points[(i + points.length - 1) % points.length]);
    const after = toward(point, points[(i + 1) % points.length]);
    return `${i ? 'L' : 'M'}${before} Q${point} ${after}`;
  }).join(' ') + ' Z';
}

const partId = object => {
  for (let node = object; node; node = node.parent) {
    if (node.userData?.c3d_part) return node.userData.c3d_part;
  }
};
const visible = object => {
  for (let node = object; node; node = node.parent) if (!node.visible) return false;
  return true;
};

/* Display-only selection. Shares geometry read-only; never changes source materials,
   hierarchy or animation. Dimensions are local component bounds in model units. */
export function installPartSelection({viewer, cardHost, renderer, camera, partName, onClear}) {
  const card = document.createElement('aside');
  card.className = 'part-selection';
  card.hidden = true;
  card.setAttribute('aria-label', 'Selected part');
  card.innerHTML = `<button class="part-selection-close" type="button" aria-label="Clear part selection">×</button>
    <div role="status" aria-live="polite"><h2 class="part-selection-name"></h2>
    <div class="part-size-row"><p class="part-size-label">Model size
      <button class="part-size-help" type="button" aria-label="About the model size estimate" aria-expanded="false" aria-controls="part-size-explanation">?</button>
    </p><div class="part-dimensions"></div></div></div>
    <p class="part-size-explanation" id="part-size-explanation" hidden>These estimates come from the outer bounds of the selected part’s geometry in the generated 3D model. The viewer converts them to millimetres and lists them longest to shortest. The physical part may differ.</p>`;
  const helpButton = card.querySelector('.part-size-help');
  const explanation = card.querySelector('.part-size-explanation');
  function showSizeHelp(open) {
    explanation.hidden = !open;
    helpButton.setAttribute('aria-expanded', String(open));
  }
  helpButton.onclick = () => showSizeHelp(explanation.hidden);
  cardHost.append(card);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('part-outline');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('preserveAspectRatio', 'none');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  svg.append(path); viewer.append(svg);
  const maskScene = new THREE.Scene();
  maskScene.background = new THREE.Color(0);
  const target = new THREE.WebGLRenderTarget(1, 1, {depthBuffer: true});
  const proxies = new THREE.Group(); maskScene.add(proxies);
  let root, selected, lastSignature = '', lastDraw = -Infinity;

  function clear() {
    selected = null; lastSignature = ''; card.hidden = true;
    showSizeHelp(false);
    path.removeAttribute('d');
    for (const mesh of [...proxies.children]) {
      proxies.remove(mesh);
      for (const material of [mesh.material].flat()) material.dispose();
    }
  }
  card.querySelector('.part-selection-close').onclick = () => { clear(); onClear?.(); };

  function select(hit) {
    clear();
    if (!hit || !root) return;
    const meshes = [];
    root.updateMatrixWorld(true);
    root.traverse(mesh => {
      if (mesh.isMesh && partId(mesh) === hit.id && visible(mesh)) meshes.push(mesh);
    });
    if (!meshes.length) return;
    let anchor = hit.mesh;
    while (anchor.parent && anchor.userData.c3d_part !== hit.id) anchor = anchor.parent;
    const inverse = anchor.matrixWorld.clone().invert(), box = new THREE.Box3();
    const point = new THREE.Vector3();
    for (const mesh of meshes) {
      const transform = inverse.clone().multiply(mesh.matrixWorld);
      const positions = mesh.geometry.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        box.expandByPoint(point.fromBufferAttribute(positions, i).applyMatrix4(transform));
      }
      const makeMaterial = source => new THREE.MeshBasicMaterial({
        color: 0xffffff, side: THREE.DoubleSide, toneMapped: false,
        visible: source.visible && source.opacity > 0,
        clippingPlanes: source.clippingPlanes,
        clipIntersection: source.clipIntersection,
      });
      const material = Array.isArray(mesh.material) ? mesh.material.map(makeMaterial) : makeMaterial(mesh.material);
      const proxy = new THREE.Mesh(mesh.geometry, material);
      proxy.matrixAutoUpdate = false;
      proxy.userData.source = mesh;
      proxies.add(proxy);
    }
    const scale = anchor.getWorldScale(new THREE.Vector3());
    const mm = box.getSize(new THREE.Vector3()).multiply(scale).toArray().map(v => Math.abs(v) * 1000).sort((a,b) => b-a);
    card.querySelector('h2').textContent = partName(hit.id);
    const dimensions = card.querySelector('.part-dimensions');
    dimensions.replaceChildren();
    mm.forEach((value, i) => {
      if (i) { const separator = document.createElement('span'); separator.className = 'part-size-separator'; separator.textContent = '×'; separator.setAttribute('aria-hidden', 'true'); dimensions.append(separator); }
      const token = document.createElement('span'); token.className = 'part-size-value';
      token.textContent = `${Number(value.toFixed(1))}${i === 2 ? ' mm' : ''}`; dimensions.append(token);
    });
    dimensions.setAttribute('aria-label', mm.map(v => Number(v.toFixed(1))).join(' by ') + ' millimetres, longest to shortest');
    card.hidden = false; selected = {id:hit.id, meshes};
  }

  function update(now = performance.now()) {
    if (!selected || now - lastDraw < 80) return;
    if (!selected.meshes.some(visible)) { clear(); onClear?.(); return; }
    lastDraw = now;
    root.updateMatrixWorld(true); camera.updateMatrixWorld(true);
    const bounds = renderer.domElement.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const signature = [bounds.width, bounds.height, ...camera.matrixWorld.elements, ...camera.projectionMatrix.elements,
      renderer.localClippingEnabled, ...selected.meshes.flatMap(mesh => [visible(mesh), ...mesh.matrixWorld.elements,
        ...[mesh.material].flat().flatMap(m => [m.visible, m.opacity, ...(m.clippingPlanes || []).flatMap(p => [...p.normal.toArray(), p.constant])])])].join(',');
    if (signature === lastSignature) return;
    lastSignature = signature;
    const ratio = Math.min(2, 960 / Math.max(bounds.width, bounds.height));
    const width = Math.max(1, Math.round(bounds.width * ratio)), height = Math.max(1, Math.round(bounds.height * ratio));
    target.setSize(width, height);
    for (const proxy of proxies.children) {
      const source = proxy.userData.source;
      proxy.matrix.copy(source.matrixWorld); proxy.visible = visible(source);
      [proxy.material].flat().forEach((m,i) => {
        const original = [source.material].flat()[i];
        m.visible = original.visible && original.opacity > 0;
        m.clippingPlanes = original.clippingPlanes; m.clipIntersection = original.clipIntersection;
      });
    }
    const oldTarget = renderer.getRenderTarget(), viewport = renderer.getViewport(new THREE.Vector4());
    const scissor = renderer.getScissor(new THREE.Vector4()), scissorTest = renderer.getScissorTest();
    const autoClear = renderer.autoClear;
    const pixels = new Uint8Array(width * height * 4);
    try {
      renderer.setRenderTarget(target); renderer.setScissorTest(false); renderer.autoClear = true;
      renderer.render(maskScene, camera);
      renderer.readRenderTargetPixels(target, 0, 0, width, height, pixels);
    } finally {
      renderer.setRenderTarget(oldTarget); renderer.setViewport(viewport);
      renderer.setScissor(scissor); renderer.setScissorTest(scissorTest); renderer.autoClear = autoClear;
    }
    const points = outerContour(width, height, pixels);
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    path.setAttribute('d', smoothContourPath(points));
  }
  return {setModel(model) { root = model; clear(); }, select, update, clear};
}
