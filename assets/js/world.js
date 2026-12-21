import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const root = document.querySelector("#scene");
const message = document.querySelector("#world-message");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9dbbc5);
scene.fog = new THREE.FogExp2(0x9dbbc5, 0.0048);

const camera = new THREE.PerspectiveCamera( sixty(), innerWidth / innerHeight, 0.1, 420);
function sixty(){ return 62; }

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdff3ff, 0x52614b, 1.65));
const sun = new THREE.DirectionalLight(0xffe3b7, 3.1);
sun.position.set(-35, 65, 28);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -115;
sun.shadow.camera.right = 115;
sun.shadow.camera.top = 115;
sun.shadow.camera.bottom = -115;
sun.shadow.bias = -0.00018;
scene.add(sun);

const mat = (color, roughness=0.85, extra={}) =>
  new THREE.MeshStandardMaterial({ color, roughness, ...extra });

function makeTexture(base, speckle, repeatX=8, repeatY=8) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = base; ctx.fillRect(0,0,256,256);
  for(let i=0;i<1700;i++){
    const x=Math.random()*256, y=Math.random()*256, a=Math.random()*0.12;
    ctx.fillStyle = speckle;
    ctx.globalAlpha=a; ctx.fillRect(x,y,1+Math.random()*3,1+Math.random()*3);
  }
  ctx.globalAlpha=1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.repeat.set(repeatX,repeatY);
  texture.colorSpace=THREE.SRGBColorSpace;
  return texture;
}

const asphalt = mat(0x343b3e, 0.96, { map: makeTexture("#353b3e","#aab0ae",12,12) });
const concrete = mat(0xb2aa98, 0.94, { map: makeTexture("#b2aa98","#514c43",5,5) });
const grassMat = mat(0x647d50, 1, { map: makeTexture("#657d50","#d4d4a0",24,24) });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(280,280), grassMat);
ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);

const roadMat=asphalt, laneMat=mat(0xe6d8a9), curbMat=mat(0xaaa99e);
function road(x,z,w,d){
  const r=new THREE.Mesh(new THREE.BoxGeometry(w,.12,d),roadMat);
  r.position.set(x,.06,z); r.receiveShadow=true; scene.add(r);
}
road(0,0,250,15); road(0,0,15,250);
for(let i=-120;i<=120;i+=12){
  const a=new THREE.Mesh(new THREE.BoxGeometry(.18,.035,4.4),laneMat);
  a.position.set(i,.135,0); scene.add(a);
  const b=new THREE.Mesh(new THREE.BoxGeometry(4.4,.035,.18),laneMat);
  b.position.set(0,.135,i); scene.add(b);
}
for(let i=-120;i<=120;i+=15){
  for(const [x,z,w,d] of [[i,8.1,.4,1.1],[i,-8.1,.4,1.1],[8.1,i,1.1,.4],[-8.1,i,1.1,.4]]){
    const c=new THREE.Mesh(new THREE.BoxGeometry(w,.18,d),curbMat);
    c.position.set(x,.09,z); scene.add(c);
  }
}

const buildingColors=[0xcbbba2,0xd8d2c5,0x9eafb0,0xb88f70,0xc7c5b9,0xd7b98b];
const buildingMats=buildingColors.map(c=>mat(c,.88));
const glass=mat(0x315568,.28,{metalness:.25});
const roofMat=mat(0x41494b,.92);
const trimMat=mat(0xebe1cc,.8);
function building(x,z,w,d,h,index){
  const group=new THREE.Group();
  const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),buildingMats[index%buildingMats.length]);
  body.position.y=h/2; body.castShadow=true; body.receiveShadow=true; group.add(body);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.3,.28,d+.3),roofMat);
  roof.position.y=h+.12; roof.castShadow=true; group.add(roof);
  const floors=Math.max(2,Math.floor(h/2.8));
  for(let floor=0;floor<floors;floor++){
    const y=1.25+floor*2.45;
    for(let px=-w/2+.8;px<w/2-.3;px+=1.45){
      const win=new THREE.Mesh(new THREE.BoxGeometry(.78,1.05,.075),glass);
      win.position.set(px,y,d/2+.045); group.add(win);
      const sill=new THREE.Mesh(new THREE.BoxGeometry(.9,.09,.1),trimMat);
      sill.position.set(px,y-.58,d/2+.07); group.add(sill);
    }
  }
  const door=new THREE.Mesh(new THREE.BoxGeometry(1.15,2.1,.12),mat(0x554536));
  door.position.set(0,1.05,d/2+.07); group.add(door);
  group.position.set(x,0,z); scene.add(group);
}
let seed=37;
function rand(){seed=(seed*9301+49297)%233280;return seed/233280;}
for(let x=-102;x<=102;x+=19){
  for(let z=-102;z<=102;z+=19){
    if(Math.abs(x)<17||Math.abs(z)<17) continue;
    const w=8+rand()*5,d=8+rand()*5,h=9+rand()*30;
    building(x+(rand()-.5)*4,z+(rand()-.5)*4,w,d,h,Math.floor(rand()*buildingMats.length));
  }
}

const trunkMat=mat(0x765239), leafMat=mat(0x285b3c);
function palm(x,z){
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16,.3,4.8,9),trunkMat);
  trunk.position.set(x,2.4,z); trunk.castShadow=true; scene.add(trunk);
  for(let i=0;i<8;i++){
    const leaf=new THREE.Mesh(new THREE.ConeGeometry(.32,4.2,7),leafMat);
    leaf.position.set(x+Math.cos(i*Math.PI/4)*1.35,4.55,z+Math.sin(i*Math.PI/4)*1.35);
    leaf.rotation.z=Math.PI/2.45; leaf.rotation.y=-i*Math.PI/4; leaf.castShadow=true; scene.add(leaf);
  }
}
for(let i=0;i<52;i++){
  const x=(rand()-.5)*220,z=(rand()-.5)*220;
  if(Math.abs(x)<13||Math.abs(z)<13) continue;
  palm(x,z);
}

// A more detailed, animated third-person player avatar.
const player=new THREE.Group();
const skin=mat(0x986849), shirt=mat(0x1d5260), trousers=mat(0x202d3b), shoes=mat(0x111719);
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.68,5,10),shirt);
torso.position.y=1.18; torso.castShadow=true; player.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.25,20,16),skin);
head.position.y=1.9; head.castShadow=true; player.add(head);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.255,16,10,0,Math.PI*2,0,Math.PI*.48),mat(0x171513));
hair.position.y=2.02; player.add(hair);
const leftArm=new THREE.Group(), rightArm=new THREE.Group();
function limb(group,x){
  const upper=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.42,4,8),shirt);
  upper.position.y=-.25; upper.castShadow=true; group.add(upper);
  group.position.set(x,1.48,0); player.add(group);
}
limb(leftArm,-.43); limb(rightArm,.43);
const leftLeg=new THREE.Group(), rightLeg=new THREE.Group();
function leg(group,x){
  const part=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.48,4,8),trousers);
  part.position.y=-.32; part.castShadow=true; group.add(part);
  const foot=new THREE.Mesh(new THREE.BoxGeometry(.25,.13,.4),shoes);
  foot.position.set(0,-.61,-.08); group.add(foot);
  group.position.set(x,.78,0); player.add(group);
}
leg(leftLeg,-.17); leg(rightLeg,.17);
const shadowRing=new THREE.Mesh(new THREE.CircleGeometry(.66,32),new THREE.MeshBasicMaterial({color:0x65e0d3,transparent:true,opacity:.18}));
shadowRing.rotation.x=-Math.PI/2; shadowRing.position.y=.025; player.add(shadowRing);
player.position.set(0,0,9); scene.add(player);

const keys=new Set(),touch=new Set();
addEventListener("keydown",e=>{
  const key=e.key.toLowerCase();
  if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright","shift"].includes(key)){keys.add(key);e.preventDefault();}
});
addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
document.querySelectorAll("[data-move]").forEach(btn=>{
  const key={forward:"w",back:"s",left:"a",right:"d"}[btn.dataset.move];
  const down=e=>{e.preventDefault();touch.add(key);};
  const up=e=>{e.preventDefault();touch.delete(key);};
  btn.addEventListener("pointerdown",down);
  ["pointerup","pointerleave","pointercancel"].forEach(ev=>btn.addEventListener(ev,up));
});

// Drag on the world to rotate the follow camera on desktop and touch screens.
let yaw=0, dragging=false, lastX=0;
renderer.domElement.addEventListener("pointerdown",e=>{dragging=true;lastX=e.clientX;renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.addEventListener("pointermove",e=>{
  if(!dragging)return;
  yaw-= (e.clientX-lastX)*.006;
  lastX=e.clientX;
});
renderer.domElement.addEventListener("pointerup",()=>dragging=false);
renderer.domElement.addEventListener("pointercancel",()=>dragging=false);

let paused=false;
document.querySelector("#pause-btn").addEventListener("click",()=>{
  paused=!paused;
  document.querySelector("#pause-btn").textContent=paused?"▶":"Ⅱ";
  message.textContent=paused?"Game paused":"Back in the world";
  message.classList.remove("hidden");
});
document.querySelector("#reset-btn").addEventListener("click",()=>{
  player.position.set(0,0,9); yaw=0;
  message.textContent="Position reset"; message.classList.remove("hidden");
});

const clock=new THREE.Clock();
let messageTime=0;
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);
  if(!paused){
    let forward=0,side=0;
    if(keys.has("w")||keys.has("arrowup")||touch.has("w"))forward+=1;
    if(keys.has("s")||keys.has("arrowdown")||touch.has("s"))forward-=1;
    if(keys.has("a")||keys.has("arrowleft")||touch.has("a"))side-=1;
    if(keys.has("d")||keys.has("arrowright")||touch.has("d"))side+=1;
    const moving=forward!==0||side!==0;
    if(moving){
      const length=Math.hypot(forward,side); forward/=length; side/=length;
      const speed=(keys.has("shift")?10:5.4)*dt;
      const sin=Math.sin(yaw),cos=Math.cos(yaw);
      player.position.x+=(-side*cos+forward*sin)*speed;
      player.position.z+=(-side*sin-forward*cos)*speed;
      player.position.x=THREE.MathUtils.clamp(player.position.x,-118,118);
      player.position.z=THREE.MathUtils.clamp(player.position.z,-118,118);
      player.rotation.y=Math.atan2(-side,forward)+yaw;
      const stride=clock.elapsedTime*11;
      leftLeg.rotation.x=Math.sin(stride)*.65;
      rightLeg.rotation.x=-Math.sin(stride)*.65;
      leftArm.rotation.x=-Math.sin(stride)*.48;
      rightArm.rotation.x=Math.sin(stride)*.48;
      torso.position.y=1.18+Math.abs(Math.sin(stride*2))*.035;
    }else{
      leftLeg.rotation.x*=.78; rightLeg.rotation.x*=.78;
      leftArm.rotation.x*=.78; rightArm.rotation.x*=.78;
      torso.position.y=THREE.MathUtils.lerp(torso.position.y,1.18,.15);
    }
    const distance=10.5;
    const target=new THREE.Vector3(
      player.position.x+Math.sin(yaw)*distance,
      player.position.y+5.2,
      player.position.z+Math.cos(yaw)*distance
    );
    camera.position.lerp(target,.09);
    camera.lookAt(player.position.x,1.15,player.position.z);
  }
  renderer.render(scene,camera);
}
animate();

addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
});
document.querySelector("#location-label").textContent=(localStorage.getItem("wlsCity")||"LAGOS").toUpperCase()+" · MAINLAND";
message.textContent="Move with WASD / arrows. Drag the screen to look around.";
