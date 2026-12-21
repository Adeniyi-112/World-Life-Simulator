import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const root = document.querySelector("#scene");
if (!root) throw new Error("World scene container is missing.");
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
const enterableDoors=[];
const interiors=[];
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
  const door=new THREE.Mesh(new THREE.BoxGeometry(1.15,2.1,.16),mat(0x554536));
  door.position.set(0,1.05,d/2+.12); door.castShadow=true; group.add(door);
  const handle=new THREE.Mesh(new THREE.SphereGeometry(.045,10,8),mat(0xd7b66e,.35,{metalness:.65}));
  handle.position.set(.34,1.05,d/2+.22); group.add(handle);
  const interior=new THREE.Group();
  const floor=new THREE.Mesh(new THREE.BoxGeometry(Math.max(5,w-1),.16,Math.max(5,d-1)),mat(0x88745d));
  floor.position.y=.08; floor.receiveShadow=true; interior.add(floor);
  const back=new THREE.Mesh(new THREE.BoxGeometry(Math.max(5,w-1),2.8,.16),mat(0xd4c4a8));
  back.position.set(0,1.48,-Math.max(5,d-1)/2); interior.add(back);
  const sideMat=mat(0xc8b89e);
  for(const side of [-1,1]){
    const wall=new THREE.Mesh(new THREE.BoxGeometry(.16,2.8,Math.max(5,d-1)),sideMat);
    wall.position.set(side*Math.max(5,w-1)/2,1.48,0); interior.add(wall);
  }
  const ceiling=new THREE.Mesh(new THREE.BoxGeometry(Math.max(5,w-1),.14,Math.max(5,d-1)),mat(0xeee5d4));
  ceiling.position.y=2.88; interior.add(ceiling);
  const couch=new THREE.Mesh(new THREE.BoxGeometry(1.9,.55,.75),mat(0x49615c));
  couch.position.set(-.7,.42,-.65); interior.add(couch);
  const table=new THREE.Mesh(new THREE.BoxGeometry(1.1,.12,.7),mat(0x65452f));
  table.position.set(.8,.55,.35); interior.add(table);
  const lamp=new THREE.PointLight(0xffd99b,1.2,14); lamp.position.set(0,2.45,0); interior.add(lamp);
  interior.visible=false; interior.position.set(x,0,z); scene.add(interior);
  group.position.set(x,0,z); scene.add(group);
  enterableDoors.push({x:x,z:z+d/2+.9,centerZ:z,group,door,interior,w,d});
  interiors.push(interior);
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

// Detailed human-style avatar: face, ears, nose, lips, textured hair, layered clothing and articulated limbs.
const player=new THREE.Group();
const skin=mat(0x8b5a3c,.82), skinLight=mat(0xa66f4c,.78), skinDark=mat(0x603b2b,.9);
const shirt=mat(0x173f50,.82), shirtLight=mat(0x24596b,.8), trousers=mat(0x202936,.9);
const shoeMat=mat(0x111719,.72), hairMat=mat(0x17120f,.96), hairHighlight=mat(0x29201a,.95);
const eyeWhite=mat(0xe9e5dc,.5), iris=mat(0x24170f,.4), black=mat(0x100e0d,.4);
function ellipsoid(parent,material,pos,scale,segments=20){
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,segments,16),material);
  mesh.position.set(...pos); mesh.scale.set(...scale); mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
}
function capsule(parent,material,radius,length,pos){
  const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(radius,length,5,12),material);
  mesh.position.set(...pos); mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
}
// Legs with shaped thighs, knees, calves and shoes.
const leftLeg=new THREE.Group(),rightLeg=new THREE.Group();
function makeLeg(group,x){
  capsule(group,trousers,.145,.43,[0,-.27,0]);
  ellipsoid(group,trousers,[0,-.53,0],[.14,.16,.145]);
  capsule(group,trousers,.115,.37,[0,-.79,.015]);
  const shoe=ellipsoid(group,shoeMat,[0,-1.04,-.075],[.145,.105,.25]);
  shoe.rotation.x=-.08;
  group.position.set(x,.91,0); player.add(group);
}
makeLeg(leftLeg,-.18); makeLeg(rightLeg,.18);
// Natural torso silhouette, shoulders, waist and clothing details.
const torso=new THREE.Group();
ellipsoid(torso,shirt,[0,0,0],[.36,.48,.205],24);
ellipsoid(torso,shirtLight,[0,.31,0],[.39,.19,.22],20);
torso.position.y=1.31; player.add(torso);
ellipsoid(player,trousers,[0,.91,0],[.29,.17,.19],20);
const collar=new THREE.Mesh(new THREE.TorusGeometry(.105,.025,8,24),mat(0xc4c9c5));
collar.position.set(0,1.68,.015); player.add(collar);
const seamMat=mat(0x527482,.8);
const seam=new THREE.Mesh(new THREE.BoxGeometry(.012,.34,.012),seamMat);
seam.position.set(0,1.35,.207); player.add(seam);
// Articulated arms, elbows, forearms and hands.
const leftArm=new THREE.Group(),rightArm=new THREE.Group();
function makeArm(group,x){
  capsule(group,shirt,.105,.34,[0,-.22,0]);
  ellipsoid(group,shirtLight,[0,-.43,0],[.105,.12,.11]);
  capsule(group,skin,.075,.31,[0,-.65,0]);
  ellipsoid(group,skinLight,[0,-.88,.015],[.085,.12,.075]);
  group.position.set(x,1.58,0); player.add(group);
}
makeArm(leftArm,-.43); makeArm(rightArm,.43);
// Neck and proportioned head.
capsule(player,skin,.105,.18,[0,1.79,0]);
const headGroup=new THREE.Group();
ellipsoid(headGroup,skinLight,[0,0,0],[.235,.305,.215],28);
// Jaw and cheeks give the face a more natural silhouette.
ellipsoid(headGroup,skin,[0,-.105,.035],[.19,.17,.185],24);
ellipsoid(headGroup,skinLight,[-.145,-.035,.125],[.09,.105,.075]);
ellipsoid(headGroup,skinLight,[.145,-.035,.125],[.09,.105,.075]);
// Ears on both sides.
for(const side of [-1,1]){
  ellipsoid(headGroup,skin,[side*.235,-.015,0],[.052,.085,.055]);
  ellipsoid(headGroup,skinDark,[side*.246,-.015,.043],[.018,.045,.022],12);
}
// Eyes, brows, nose and mouth face toward the camera/front (-Z).
for(const x of [-.085,.085]){
  ellipsoid(headGroup,skinDark,[x,.055,.183],[.052,.028,.024],16);
  ellipsoid(headGroup,eyeWhite,[x,.025,.195],[.042,.025,.018],16);
  ellipsoid(headGroup,iris,[x,.025,.211],[.018,.019,.01],12);
  ellipsoid(headGroup,black,[x,.025,.219],[.009,.012,.006],10);
  ellipsoid(headGroup,skinDark,[x,.095,.185],[.052,.012,.018],12);
}
ellipsoid(headGroup,skinLight,[0,-.015,.222],[.038,.065,.045],16);
ellipsoid(headGroup,skinDark,[-.018,-.052,.249],[.012,.009,.012],10);
ellipsoid(headGroup,skinDark,[.018,-.052,.249],[.012,.009,.012],10);
ellipsoid(headGroup,skinDark,[0,-.125,.205],[.055,.012,.012],16);
ellipsoid(headGroup,skinLight,[0,-.14,.205],[.042,.009,.01],16);
// Short natural textured afro haircut, built from overlapping curls.
ellipsoid(headGroup,hairMat,[0,.225,-.005],[.245,.16,.225],24);
for(let row=0;row<3;row++){
  const count=row===0?15:12;
  for(let i=0;i<count;i++){
    const a=(i/count)*Math.PI*2+(row%2)*.18;
    const x=Math.cos(a)*(.19-row*.012);
    const z=Math.sin(a)*(.18-row*.012);
    ellipsoid(headGroup,(i+row)%4===0?hairHighlight:hairMat,[x,.19-row*.045,z],[.045,.052,.045],10);
  }
}
headGroup.position.set(0,2.02,0); headGroup.rotation.x=-.03; player.add(headGroup);
// Small clothing details: sleeves, cuffs, belt and shirt hem.
for(const x of [-.43,.43]){
  ellipsoid(player,shirtLight,[x,1.48,0],[.12,.13,.12]);
}
const belt=new THREE.Mesh(new THREE.BoxGeometry(.48,.045,.31),mat(0x161b20));
belt.position.y=.99; player.add(belt);
const shadowRing=new THREE.Mesh(new THREE.CircleGeometry(.66,32),new THREE.MeshBasicMaterial({color:0x65e0d3,transparent:true,opacity:.14}));
shadowRing.rotation.x=-Math.PI/2; shadowRing.position.y=.025; player.add(shadowRing);
player.position.set(0,0,9); scene.add(player);

const keys=new Set(),touch=new Set();
let insideHouse=null;
const interactBtn=document.querySelector("#interact-btn");
const cityPicker=document.querySelector("#city-picker");
function showMessage(text){ if(!message)return; message.textContent=text; message.classList.remove("hidden"); }
function enterOrExitHouse(){
  if(insideHouse){
    insideHouse.interior.visible=false;
    player.position.set(insideHouse.x,0,insideHouse.z+2.4);
    insideHouse=null; showMessage("You stepped outside."); return;
  }
  let nearest=null,dist=Infinity;
  for(const item of enterableDoors){const d=Math.hypot(player.position.x-item.x,player.position.z-item.z);if(d<dist){dist=d;nearest=item;}}
  if(nearest&&dist<3.3){
    insideHouse=nearest; nearest.interior.visible=true;
    player.position.set(nearest.x,0,nearest.centerZ+nearest.d/2-1.5);
    player.rotation.y=Math.PI; showMessage("Inside house · Tap EXIT HOUSE to leave.");
  } else showMessage("Move closer to a house entrance first.");
}
if(interactBtn) interactBtn.addEventListener("click",enterOrExitHouse);
if(cityPicker) cityPicker.addEventListener("change",()=>{
  const option=cityPicker.options[cityPicker.selectedIndex];
  const city=cityPicker.value;
  const country=option?.dataset.country||"Nigeria";
  localStorage.setItem("wlsCity",city);
  const label=document.querySelector("#location-label");
  if(label)label.textContent=city.toUpperCase()+" · "+country.toUpperCase();
  const palettes={Lagos:[0x91b4c3,0x8eb0bd],Abuja:[0xb8c3b8,0xa4b6ad],Kano:[0xd0b38a,0xc8a77b],Accra:[0x9ebbc0,0x8db3b9],London:[0x9baeb9,0x9baeb9],"New York":[0x9aafc0,0x9aafc0]};
  const palette=palettes[city]||palettes.Lagos; scene.background.setHex(palette[0]); scene.fog.color.setHex(palette[1]);
  showMessage("Location selected: "+city+", "+country+". Explore the district.");
});
addEventListener("keydown",e=>{
  const key=e.key.toLowerCase();
  if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright","shift"].includes(key)){keys.add(key);e.preventDefault();}
  if(key==="e"&&!e.repeat)enterOrExitHouse();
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
      if(insideHouse){player.position.x=THREE.MathUtils.clamp(player.position.x,insideHouse.x-insideHouse.w/2+1,insideHouse.x+insideHouse.w/2-1);player.position.z=THREE.MathUtils.clamp(player.position.z,insideHouse.centerZ-insideHouse.d/2+1,insideHouse.centerZ+insideHouse.d/2-1);}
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
    const distance=insideHouse?5.5:10.5;
    const target=new THREE.Vector3(
      player.position.x+Math.sin(yaw)*distance,
      player.position.y+5.2,
      player.position.z+Math.cos(yaw)*distance
    );
    camera.position.lerp(target,.09);
    camera.lookAt(player.position.x,1.15,player.position.z);
  }
  if(interactBtn){
    if(insideHouse){interactBtn.textContent="EXIT HOUSE";interactBtn.classList.add("available");}
    else {let close=false;for(const item of enterableDoors){if(Math.hypot(player.position.x-item.x,player.position.z-item.z)<3.3){close=true;break;}}interactBtn.textContent=close?"ENTER HOUSE":"INTERACT";interactBtn.classList.toggle("available",close);}
  }
  renderer.render(scene,camera);
}
animate();

addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
});
const savedCity=localStorage.getItem("wlsCity")||"Lagos";
if(cityPicker)cityPicker.value=savedCity;
const savedOption=cityPicker?.options[cityPicker.selectedIndex];
const savedCountry=savedOption?.dataset.country||"Nigeria";
const locationLabel=document.querySelector("#location-label");
if(locationLabel)locationLabel.textContent=savedCity.toUpperCase()+" · "+savedCountry.toUpperCase();
showMessage("Explore the city. Approach a front door and press E to enter.");
