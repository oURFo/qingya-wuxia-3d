import * as T from './vendor/three.module.min.js';
import {createCharacter} from './character.js';

const stage = document.querySelector('#stage');
const status = document.querySelector('#status');
const idle = document.querySelector('#idle');
const spin = document.querySelector('#spin');
const reset = document.querySelector('#reset');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const home = {yaw:.24, pitch:.05, distance:4.7};
const orbit = {...home};
let animate = !reducedMotion.matches;
let rotate = false;

async function start() {
  const renderer = new T.WebGLRenderer({antialias:true, alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label','沈青崖立體模型，方向鍵旋轉，加減鍵縮放');
  stage.append(canvas);

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(34,1,.1,30);
  scene.add(new T.HemisphereLight(0xe0eee9,0x68524b,2.05));
  for (const [color,intensity,position] of [
    [0xffe2bc,3.05,[3,5,4]],
    [0xa3ded1,1.9,[-3,2,-2]],
    [0xffc680,2.65,[1,2,-4]]
  ]) {
    const light = new T.DirectionalLight(color,intensity);
    light.position.set(...position);
    scene.add(light);
  }

  const fabric = await new T.TextureLoader().loadAsync('./assets/brocade.png');
  fabric.colorSpace = T.SRGBColorSpace;
  fabric.anisotropy = Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const {root,torso,head,ponytail,skirts,arms} = createCharacter(fabric);
  scene.add(root);

  function disk(geometry, material, y) {
    const mesh = new T.Mesh(geometry,material);
    mesh.position.y = y;
    scene.add(mesh);
    return mesh;
  }
  disk(new T.CylinderGeometry(.63,.69,.105,96),new T.MeshStandardMaterial({color:0x303a35,roughness:.78}),-.055);
  for(const [r,y] of [[.603,.001],[.653,-.058]]) {
    const trim = disk(new T.TorusGeometry(r,.004,8,96),new T.MeshStandardMaterial({color:0xa88a50,metalness:.54,roughness:.42}),y);
    trim.rotation.x=-Math.PI/2;
  }
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = shadowCanvas.height = 128;
  const ctx = shadowCanvas.getContext('2d');
  const gradient = ctx.createRadialGradient(64,64,0,64,64,62);
  gradient.addColorStop(0,'rgba(5,9,7,.82)');
  gradient.addColorStop(.56,'rgba(5,9,7,.35)');
  gradient.addColorStop(1,'rgba(5,9,7,0)');
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,128,128);
  const shadow = disk(new T.PlaneGeometry(.88,.65),new T.MeshBasicMaterial({
    map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false
  }),.001);
  shadow.rotation.x=-Math.PI/2;

  function resize() {
    const {width,height} = stage.getBoundingClientRect();
    if(!width || !height) return;
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
    renderer.setSize(width,height,false);
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  const clamp = T.MathUtils.clamp;
  const pointers = new Map();
  function pinchDistance() {
    const [a,b] = pointers.values();
    return Math.hypot(a[0]-b[0],a[1]-b[1]);
  }
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0 || pointers.size>=2) return;
    canvas.focus({preventScroll:true});
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId,[event.clientX,event.clientY]);
  });
  canvas.addEventListener('pointermove',event=>{
    const old = pointers.get(event.pointerId);
    if(!old) return;
    const priorDistance = pointers.size===2 ? pinchDistance() : 0;
    pointers.set(event.pointerId,[event.clientX,event.clientY]);
    if(pointers.size===2 && priorDistance>0) {
      const distance=pinchDistance();
      if(distance>1) orbit.distance=clamp(orbit.distance*priorDistance/distance,2.3,7.6);
    } else {
      orbit.yaw-=(event.clientX-old[0])*.009;
      orbit.pitch=clamp(orbit.pitch+(event.clientY-old[1])*.007,-.46,.85);
    }
  });
  for(const kind of ['pointerup','pointercancel','lostpointercapture']) {
    canvas.addEventListener(kind,event=>pointers.delete(event.pointerId));
  }
  canvas.addEventListener('wheel',event=>{
    event.preventDefault();
    const scale = event.deltaMode===1 ? 16 : event.deltaMode===2 ? stage.clientHeight : 1;
    orbit.distance=clamp(orbit.distance*Math.exp(event.deltaY*scale*.001),2.3,7.6);
  },{passive:false});
  canvas.addEventListener('keydown',event=>{
    switch(event.key) {
      case 'ArrowLeft': orbit.yaw+=.16; break;
      case 'ArrowRight': orbit.yaw-=.16; break;
      case 'ArrowUp': orbit.pitch=clamp(orbit.pitch+.10,-.46,.85); break;
      case 'ArrowDown': orbit.pitch=clamp(orbit.pitch-.10,-.46,.85); break;
      case '+': case '=': orbit.distance=clamp(orbit.distance-.25,2.3,7.6); break;
      case '-': orbit.distance=clamp(orbit.distance+.25,2.3,7.6); break;
      case 'Home': Object.assign(orbit,home); break;
      default: return;
    }
    event.preventDefault();
  });
  function updateButtons() {
    idle.setAttribute('aria-pressed',String(animate));
    spin.setAttribute('aria-pressed',String(rotate));
  }
  idle.addEventListener('click',()=>{animate=!animate;updateButtons();});
  spin.addEventListener('click',()=>{rotate=!rotate;updateButtons();});
  reset.addEventListener('click',()=>{Object.assign(orbit,home);rotate=false;updateButtons();});
  reducedMotion.addEventListener('change',event=>{
    if (event.matches) { animate=false;rotate=false;updateButtons(); }
  });
  updateButtons();
  for(const button of [idle,spin,reset]) button.disabled=false;
  status.hidden=true;

  let last=performance.now();
  let time=0;
  renderer.setAnimationLoop(now=>{
    const dt=clamp((now-last)/1000,0,.05);
    last=now;
    if(animate) time+=dt;
    if(rotate && !pointers.size) orbit.yaw+=dt*.34;
    const breath=Math.sin(time*1.7);
    torso.position.y=1.12+breath*.006;
    torso.rotation.z=.011*Math.sin(time*1.15);
    torso.scale.y=1+breath*.009;
    head.rotation.y=.055*Math.sin(time*.76);
    head.rotation.x=.027*Math.sin(time*1.27);
    arms[0].rotation.x=.024*Math.sin(time*1.5);
    arms[1].rotation.x=.049*Math.sin(time*1.5+.9);
    ponytail.rotation.z=.11*Math.sin(time*1.63);
    ponytail.rotation.x=.06*Math.sin(time*1.17);
    skirts.forEach((panel,i)=>{
      panel.rotation.x=.023*Math.sin(time*1.65+i);
      panel.rotation.z=.018*Math.sin(time*1.95+i*.8);
    });
    const widthFit=Math.max(1,.79/camera.aspect);
    const radius=orbit.distance*widthFit;
    const target=.93;
    camera.position.set(
      Math.sin(orbit.yaw)*Math.cos(orbit.pitch)*radius,
      target+Math.sin(orbit.pitch)*radius,
      Math.cos(orbit.yaw)*Math.cos(orbit.pitch)*radius
    );
    camera.lookAt(0,target,0);
    renderer.render(scene,camera);
  });
}

start().catch(error=>{
  status.textContent='無法載入 3D 模型。請確認瀏覽器支援 WebGL 2，再重新整理。';
  console.error(error);
});
