import * as T from './three.js'
const renderer=new T.WebGLRenderer({alpha:true}), scene=new T.Scene(), camera=new T.PerspectiveCamera(54,1,.1,40)
world.append(renderer.domElement)
const n=1800, xyz=new Float32Array(n*6),geo=new T.BufferGeometry()
for(let i=0;i<xyz.length;i+=6){
 const x=Math.random()*42-21,y=Math.random()*24-12,z=-3-Math.random()*17
 xyz.set([x,y,z,x+.025,y+.19,z],i)
}
const attr=new T.BufferAttribute(xyz,3)
geo.setAttribute('position',attr)
const rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xc8caff,transparent:true,opacity:.27}))
rain.frustumCulled=false
scene.add(rain)
function resize(){
 renderer.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight
 camera.updateProjectionMatrix()
}
resize()
addEventListener('resize',resize)
const city=new T.Scene(), eye=new T.PerspectiveCamera(64,1,.06,65)
city.background=new T.Color(0xe22767)
city.fog=new T.FogExp2(0xb21957,.048)
const pink=0xff174e, cyan=0x75f8ff,ink=0x09071a
const cube=new T.BoxGeometry(), mats=new Map()
function mesh(g,c,x,y,z,parent=city){
 if(!mats.has(c))mats.set(c,new T.MeshBasicMaterial({color:c}))
 const m=new T.Mesh(g,mats.get(c));m.position.set(x,y,z);parent.add(m);return m
}
function box(x,y,z,w,h,d,c,parent){
 const m=mesh(cube,c,x,y,z,parent);m.scale.set(w,h,d);return m
}
function sign(text,x,y,z,w,h,color,rot=0){
 const a=document.createElement('canvas');a.width=512;a.height=256
 const ctx=a.getContext('2d');ctx.fillStyle='#13091e';ctx.fillRect(0,0,512,256)
 ctx.strokeStyle=ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=23;ctx.lineWidth=7;ctx.strokeRect(12,12,488,232)
 ctx.textAlign='center';ctx.font='bold 150px sans-serif';ctx.fillText(text,256,183,466)
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}))
 m.position.set(x,y,z);m.rotation.y=rot;city.add(m)
}
for(let s of [-1,1]){
 for(let i=0;i<11;i++){
 let z=12-i*4
 box(s*6.6,9,z,3,19,4,i%2?0x180f30:0x22112c)
 box(s*5,2,z, .28,4,.25,ink)
 box(s*4.95,3.8,z,.55,.24,4,ink)
 box(s*4.75,3.7,z,.06,.055,3.9,i%3?pink:cyan)
 for(let j=0;j<5;j++){
 box(s*5.07,5+j*2.6,z,.09,1.65,3.3,ink)
 for(let k=-1;k<=1;k++)box(s*5,5+j*2.6,z+k,.08,1.4,.88,(i+j+k)%4?0x351440:j%2?0xf93475:0x768cff)
 }
 for(let k=0;k<10;k++)box(s*5.02,.3+k*.31,z+.28,.12,.26,3.15,0x24132c)
 }
 for(let i=0;i<6;i++)box(s*(5+i*.24),6,-24-i,1,20,2,ink)
}
for(let i=0;i<5;i++){
 sign('HOTEL'[i],3.4,9-i*1.05,-6,1.08,1.06,'#ff405d')
}
sign('MERIDIAN',3.68,3,-6,2.8,.7,'#ffda95')
box(3.7,1.4,-6.3,2.8,3,.45,ink)
for(let x of [3.18,4.22])box(x,1.27,-6.04,.94,2.5,.05,0xff7244)
box(2.5,1.26,-5.91,.7,1,.22,0x572035)
for(let x of [2.3,2.5,2.7])box(x,1.4,-5.78,.06,.22,.04,0xffc060)
sign('TEL',-4,2.5,2,1,.49,'#72faff',.65)
box(-4,1.25,2,.9,2.25,.7,ink)
box(-4,1.55,2.36,.8,1.1,.05,0x396693)
box(-4.21,1.55,2.42,.14,.76,.1,ink)
box(-4,2.15,2.41,.9,.07,.1,cyan)
sign('夜 雨',-3.8,5.6,-2,2.25,1.24,'#ea41ff')
sign('BAR',4,4.3,4,1.8,.84,'#54eaff')
box(-3.4,.64,-3,2.12,.83,4.4,ink)
box(-3.4,1.28,-3.4,1.88,.72,2.3,0x201436)
box(-3.4,1.27,-2.22,1.78,.55,.05,0x344373)
box(-3.4,1.67,-3.4,1.95,.09,2.4,pink)
sign('TAXI',-3.4,1.9,-3.25,.87,.38,'#ffcc44')
for(let x of [-4.14,-2.66]){
 box(x,.72,-.76,.49,.23,.1,cyan)
 for(let z of [-4.4,-1.6])box(x,.35,z,.68,.66,.76,0x05040b)
}
box(-3.4,.39,-.7,2.15,.08,.12,0x99719c)
box(.94,.04,3,.65,.06,.41,0xffc265).rotation.y=.33
box(.94,.08,3,.1,.02,.1,pink)
const floor=box(0,-.08,-6,14,.16,42,ink)
floor.material=new T.ShaderMaterial({
 vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
 fragmentShader:`varying vec3 p;
 float hash(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.54);}
 void main(){
 float a=hash(floor(p.xz*vec2(6.,69.))),b=hash(floor(p.xz*vec2(1.8,19.)));
 float x=p.x+(a+b-1.)*.81;
 vec3 c=vec3(.045,.026,.095)+(.22+a*b)*(
 vec3(.92,.012,.17)*exp(-abs(x-2.94)*1.4)+vec3(.08,.46,.74)*exp(-abs(x+3.5)*1.8)
 +vec3(.62,.01,.17)*exp(-abs(x)*.95));
 if(fract(p.z*.68)<.012||fract(p.x*.5)<.006)c*=.24;
 gl_FragColor=vec4(c,1.);
 }`})
for(let z of [-22,13]){
 for(let i=-3;i<=3;i++){
 const h=7+Math.cos(i*2)*4
 box(i*2,h/2,z,2,h,2,ink)
 for(let j=0;j<h-1;j++)for(let k of [-.5,.2]){
 box(i*2+k,j+.5,z-Math.sign(z)*1.05,.4,.36,.12,(i+j)%3?0x381236:0xff9258)
 }
 }
}
for(let z of [-12,10.5]){
 box(0,3.4,z,10,.4,.35,ink)
 for(let i=-4;i<=4;i++)box(i,3.28,z,.7,.06,.39,pink)
}
for(let j=0;j<8;j++){
 box(-2.7+j*.75,.012,-9,.46,.02,1.6,0x723046)
}
for(let s of [-1,1])for(let i=0;i<7;i++){
 box(s*4.78,.1,i*3-8,.45,.2,2.98,0x1d1428)
 box(s*4.55,.18,i*3-8,.04,.055,2.94,0x802157)
}
const pos=new T.Vector3(), keys=new Set(), ray=new T.Raycaster(), ground=new T.Plane(new T.Vector3(0,1,0),0)
const points=[[-3.3,1,-.6,-1.75,.1],[-4,1.66,2.5,-3,3.2],[3.65,2.52,-5.9,3.58,-4.6],[.94,.35,3,.94,4.1],[2.5,1.4,-5.7,2.25,-4.55]]
const markers=points.map(([x,y,z])=>new T.Vector3(x,y,z))
const active=()=>document.body.classList.contains('pc')
let yaw=0,pitch=0,target,inspect,near=-1,drag,pins=[],hint,started=0
const clamp=T.MathUtils.clamp
function interact(i){
 target=null;keys.clear();inspect(i)
 pins[i].textContent='✓';pins[i].classList.add('done')
}
function approach(i){
 const [,,,x,z]=points[i]
 target={x,z,i}
}
window.walkAlley=fn=>{
 pos.set(0,1.62,8);yaw=0;pitch=-.13;target=null;inspect=fn;near=-1
 hint=main.querySelector('output');started=performance.now()
 pins=points.map((_,i)=>{
 const b=btn(found.has(i)?'✓':'+',()=>approach(i),'pin p'+i+(found.has(i)?' done':''))
 b.setAttribute('aria-label',clues[i][0]);b.title=clues[i][0];main.append(b);return b
 })
}
addEventListener('keydown',e=>{
 if(!active()||panel.open||e.metaKey||e.ctrlKey||e.altKey)return
 const k=e.code
 if(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k)){
 e.preventDefault();keys.add(k);target=null
 }
 if(e.repeat)return
 if(k==='KeyE'&&near>=0)interact(near)
 if(k==='KeyN'){keys.clear();target=null;book()}
 if(k==='KeyM'){
 if(document.pointerLockElement)document.exitPointerLock()
 else main.requestPointerLock()?.catch(()=>{})
 }
 if(k==='KeyR'){yaw=0;pitch=-.13}
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>{keys.clear();target=drag=null})
document.addEventListener('mousemove',e=>{
 if(document.pointerLockElement!==main||panel.open)return
 yaw-=e.movementX*.0026;pitch=clamp(pitch-e.movementY*.0026,-1.42,1.2)
})
document.addEventListener('pointerlockchange',()=>{drag=null})
main.addEventListener('pointerdown',e=>{
 if(!active()||e.target!==main)return
 if(document.pointerLockElement===main){
 if(near>=0)interact(near)
 else{
 const i=pins.findIndex(b=>{const r=b.getBoundingClientRect();return !b.hidden&&Math.hypot(r.x+17-innerWidth/2,r.y+17-innerHeight/2)<35})
 if(i>=0)approach(i)
 }
 return
 }
 main.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,yaw,pitch,moved:false}
})
main.addEventListener('pointermove',e=>{
 if(!drag)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(Math.hypot(dx,dy)>4)drag.moved=true
 if(drag.moved){yaw=drag.yaw-dx*.005;pitch=clamp(drag.pitch-dy*.005,-1.42,1.2)}
})
main.addEventListener('pointercancel',()=>drag=null)
main.addEventListener('pointerup',e=>{
 if(!drag)return
 let click=!drag.moved;drag=null
 if(!click)return
 ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},eye)
 const p=ray.ray.intersectPlane(ground,new T.Vector3())
 if(p)target={x:clamp(p.x,-4.2,4.2),z:clamp(p.z,-5,9)}
})
function update(dt,t){
 if(panel.open&&document.pointerLockElement)document.exitPointerLock()
 document.body.classList.toggle('locked',!!document.pointerLockElement)
 if(panel.open){keys.clear();drag=target=null}
 const down=(a,b)=>Number(keys.has(a)||keys.has(b))
 const f=down('KeyW','ArrowUp')-down('KeyS','ArrowDown'),r=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')
 let x=r*Math.cos(yaw)-f*Math.sin(yaw),z=-r*Math.sin(yaw)-f*Math.cos(yaw)
 if(target){
 x=target.x-pos.x;z=target.z-pos.z
 if(Math.hypot(x,z)<.05){
 const i=target.i;target=null
 if(i!=null)interact(i)
 }
 }
 let len=Math.hypot(x,z),step=Math.min(dt*4.4,len)/(len||1)
 let nx=clamp(pos.x+x*step,-4.38,4.38),nz=clamp(pos.z+z*step,-5.15,9)
 const blocked=(a,b)=>(a< -2.02&&b<-.32)||(a< -3.25&&b>1.35&&b<2.7)
 if(target&&blocked(target.x,target.z))target.x=-1.8
 if(target&&blocked(nx,nz)){
 if(nz<0&&target.z>0)nz=pos.z
 nx=pos.x+Math.min(step*len,-1.8-pos.x)
 }
 if(!blocked(nx,pos.z))pos.x=nx
 if(!blocked(pos.x,nz))pos.z=nz
 eye.position.copy(pos);eye.rotation.set(pitch,yaw,0,'YXZ')
 eye.aspect=innerWidth/innerHeight;eye.updateProjectionMatrix();eye.updateMatrixWorld()
 near=-1;let best=2.15
 markers.forEach((m,i)=>{
 const v=m.clone().project(eye),b=pins[i],dist=Math.hypot(pos.x-m.x,pos.z-m.z)
 if(dist<best){best=dist;near=i}
 b.hidden=v.z>1||v.z<0||Math.abs(v.x)>.97||Math.abs(v.y)>.95
 b.style.left=(v.x+1)*50+'%';b.style.top=(1-v.y)*50+'%'
 })
 const msg=near>=0?'E  /  '+clues[near][0]:target?'Walking…':''
 if(hint.textContent!==msg)hint.textContent=msg
 document.getElementById('tips').hidden=t-started>12000
}
let last=0
const still=matchMedia('(prefers-reduced-motion: reduce)').matches
renderer.setAnimationLoop(t=>{
 const d=Math.min(.09,(t-last)/1000)
 last=t
 if(!still){
 for(let i=0;i<xyz.length;i+=6){
  xyz[i]-=d*1.65;xyz[i+1]-=d*13
  if(xyz[i+1]<-12){xyz[i+1]+=24;xyz[i]=Math.random()*42-21}
  xyz[i+3]=xyz[i]+.025;xyz[i+4]=xyz[i+1]+.19
 }
 attr.needsUpdate=true
 }
 rain.visible=!still
 if(active()){
 update(d,t)
 if(rain.parent!==city)city.add(rain)
 rain.position.set(0,0,11)
 renderer.render(city,eye)
 }else{
 if(rain.parent!==scene)scene.add(rain)
 rain.position.z=0
 renderer.render(scene,camera)
 }
})
