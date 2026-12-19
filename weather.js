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
const city=new T.Scene(), eye=new T.PerspectiveCamera(64,1,.06,125)
city.background=new T.Color(0xb02561)
city.fog=new T.FogExp2(0xb02561,.021)
const pink=0xff174e, cyan=0x75f8ff,ink=0x09071a
const cube=new T.BoxGeometry(), mats=new Map()
function mesh(g,c,x,y,z,parent=city){
 if(!mats.has(c))mats.set(c,new T.MeshBasicMaterial({color:c}))
 const m=new T.Mesh(g,mats.get(c));m.position.set(x,y,z);parent.add(m);return m
}
function box(x,y,z,w,h,d,c,parent){
 const m=mesh(cube,c,x,y,z,parent);m.scale.set(w,h,d);return m
}
import {limit,block,district,move} from './city.mjs'
const pos=new T.Vector3(0,1.65,8)
function batch(cap,material,g=cube){
 const obj=new T.InstancedMesh(g,material,cap)
 obj.count=0;obj.frustumCulled=false;city.add(obj)
 return obj
}
const wall=new T.MeshBasicMaterial()
wall.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 local;varying vec3 norm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocal=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));local.y+=instanceMatrix[3].y;norm=normal;')
 s.fragmentShader='varying vec3 local;varying vec3 norm;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float u=abs(norm.x)>.5?local.z:local.x;
 vec2 v=vec2(u/1.65,local.y/3.);
 vec2 f=fract(v);
 vec3 neon=diffuseColor.rgb;
 vec3 base=vec3(.008,.003,.022)*(norm.x!=0.?1.:2.);
 float lit=fract(sin(dot(floor(v),vec2(36.2,92.6)))*1587.3);
 if(f.x>.09&&f.x<.91&&f.y>.15&&f.y<.87)base+=neon*(lit>.69?.65:.038);
 if(f.y<.055)base*=.2;
 if(local.y<3.5){
 base=vec3(.008,.003,.017);
 if(f.x>.075&&f.x<.925&&local.y<2.65&&local.y>.18)base+=neon*(.09+.24*pow(local.y/2.65,4.));
 if(local.y>2.75&&local.y<2.86)base=neon;
 if(local.y<2.7&&abs(fract(local.y*4.)-.5)<.08)base*=.42;
 }
 diffuseColor.rgb=base;`)
}
const towers=batch(240,wall),props=batch(9500,new T.MeshBasicMaterial()),leaves=batch(300,new T.MeshBasicMaterial(),new T.IcosahedronGeometry(1))
const labels=['MERIDIAN','HOTEL','夜 市','NOODLES','ARCADE','CINEMA','地下鉄','TAXI','JAZZ','VINYL','MOTEL','電 気']
const palette=[0xff164d,0x8660ff,0x24daff,0xff2ca6,0xff7243]
const signs=labels.map((t,i)=>{
 const a=document.createElement('canvas');a.width=512;a.height=128
 const c=a.getContext('2d');c.fillStyle='#100619';c.fillRect(0,0,512,128)
 c.fillStyle=c.strokeStyle=c.shadowColor='#'+palette[i%5].toString(16);c.shadowBlur=19;c.lineWidth=4;c.strokeRect(6,6,500,116);c.textAlign='center';c.font='900 89px sans-serif';c.fillText(t,256,96,462)
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace
 return batch(800,new T.MeshBasicMaterial({map,side:T.DoubleSide}),new T.PlaneGeometry())
})
const mat=new T.Matrix4(),color=new T.Color()
function put(b,x,y,z,w,h,d,c){
 const i=b.count++
 mat.makeScale(w,h,d);mat.setPosition(x,y,z);b.setMatrixAt(i,mat)
 if(c!==undefined)b.setColorAt(i,color.setHex(c))
}
let ix,iz,solid=[]
function build(){
 const X=Math.floor(pos.x/block),Z=Math.floor(pos.z/block)
 if(ix===X&&iz===Z)return
 ix=X;iz=Z;solid=[]
 const all=[props,towers,leaves,...signs]
 for(const b of all)b.count=0
 const part=(...a)=>put(props,...a)
 for(let i=X-3;i<=X+3;i++)for(let j=Z-3;j<=Z+3;j++){
 const items=district(i,j)
 if(!items.length)continue
 solid.push(...items)
 for(const {kind,x,z,w,d,h,seed} of items){
 const col=palette[Math.floor(seed*5)]
 if(kind==='tower'){
 put(towers,x,h*.5,z,w,h,d,col)
 part(x,h,z,w+.14,.26,d+.14,col)
 part(x,h+1,z,4,2,4,ink)
 const sign=signs[(Math.floor(seed*signs.length)+Math.abs(i+2*j))%signs.length]
 for(const a of [-1,1]){
 const height=3.65+Math.floor(seed*3)*.44
 const width=4.8+seed*3
 mat.makeRotationY(a>0?0:Math.PI).scale(new T.Vector3(width,1.45,1)).setPosition(x,height,z+a*(d*.5+.04))
 sign.setMatrixAt(sign.count++,mat)
 mat.makeRotationY(a*Math.PI*.5).scale(new T.Vector3(width,1.45,1)).setPosition(x+a*(w*.5+.04),height,z)
 sign.setMatrixAt(sign.count++,mat)
 part(x,2.69,z+a*d*.5,w-.36,.17,1.36,ink)
 part(x,2.61,z+a*(d*.5+.68),w-.36,.056,.06,col)
 part(x+a*w*.5,2.69,z,.95,.17,d-.36,ink)
 part(x+a*(w*.5+.47),2.61,z,.06,.056,d-.36,col)
 part(x,1.19,z+a*(d*.5+.02),1.86,2.38,.12,ink)
 part(x+a*(w*.5+.02),1.19,z,.12,2.38,1.86,ink)
 }
 for(const a of [-1,1]){
 part(x+a*w*.49,2.4,z,.24,4.8,d+.24,ink)
 part(x+a*w*.49,2.75,z,.28,.045,d+.27,col)
 }
 if(seed>.33)part(x+w*.5,8,z+d*.5,.25,9,.25,col)
 }else if(kind==='car'){
 part(x,.58,z,w,.79,d,ink)
 part(x,1.14,z,w-.23,.54,2.42,0x211736)
 part(x,1.43,z,w-.2,.06,2.43,col)
 for(let a of [-.62,.62]){
 part(x+a,.72,z+2.21,.52,.14,.04,cyan)
 part(x+a,.72,z-2.21,.52,.14,.04,pink)
 for(let b of [-1.34,1.34])part(x+a,.32,z+b,.61,.64,.7,0x040212)
 }
 }else if(kind==='lamp'){
 part(x,2,z,.16,4,.16,ink);part(x,4,z,1.7,.16,.32,ink);part(x,3.9,z,1.58,.07,.29,cyan)
 }else if(kind==='tree'){
 part(x,2,z,.62,4,.62,ink);put(leaves,x,4,z,2.8,2,2.7,0x801447)
 put(leaves,x+.6,5,z,2,1.45,2,0xf72f69)
 }else{
 part(x,.43,z,6,.86,6,ink);part(x,.89,z,5.9,.1,5.9,cyan)
 for(let k=0;k<5;k++)part(x,2+k*1.1,z,3-k*.4,.28,3-k*.4,col)
 }
 }
 }
 for(const b of all){b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true}
}
const floor=box(0,-.08,0,2000,.16,2000,ink)
floor.material=new T.ShaderMaterial({
 vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
 fragmentShader:`varying vec3 p;
 float hash(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.54);}
 void main(){
 vec2 q=mod(p.xz+20.,40.)-20.;
 float a=hash(floor(p.xz*vec2(5.,65.))),b=hash(floor(p.xz*vec2(1.8,17.)));
 float x=q.x+(a+b-1.)*.91;
 vec3 c=vec3(.05,.024,.095)+(.18+a*b)*(
 vec3(.94,.012,.24)*exp(-abs(x-3.2)*.87)+vec3(.09,.44,.82)*exp(-abs(x+3.5)*1.5)
 +vec3(.78,.015,.27)*exp(-abs(q.y+3.+b)*.85));
 if(min(abs(q.x),abs(q.y))>4.)c+=vec3(.07,.026,.07)*a;
 if((abs(abs(q.x)-5.)<.7&&abs(q.y)<3.&&fract(q.y*1.5)<.62)||(abs(abs(q.y)-5.)<.7&&abs(q.x)<3.&&fract(q.x*1.5)<.62))c+=vec3(.21,.13,.21)*(.5+a);
 if(fract(p.z*.68)<.012||fract(p.x*.5)<.006)c*=.24;
 gl_FragColor=vec4(mix(c,vec3(.69,.145,.38),smoothstep(14.,82.,distance(cameraPosition,p))),1.);
 }`})
for(const s of [-1,1]){
 box(s*(limit+1),1,0,1,2,1612,ink);box(0,1,s*(limit+1),1612,2,1,ink)
 box(s*(limit+1),2,0,1,.08,1612,pink);box(0,2,s*(limit+1),1612,.08,1,pink)
}
const keys=new Set(),start=main.querySelector('button'),title=main.querySelector('section')
let active=false,yaw=0,pitch=-.045,drag,joy,ax=0,az=0
function reset(){keys.clear();drag=joy=null;ax=az=0;const i=main.querySelector('i');if(i)i.style.transform=''}
function pause(){
 active=false;reset();document.exitPointerLock?.()
 document.body.className='';main.replaceChildren(title);start.textContent='Resume  →'
}
start.disabled=false;start.textContent='Enter city  →'
start.onclick=()=>{
 active=true;document.body.className='playing'
 main.innerHTML='<button id="pause" aria-label="Pause">Ⅱ</button><div id="stick"><i></i></div>'
 main.querySelector('button').onclick=pause
}
addEventListener('keydown',e=>{
 if(!active||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.code.startsWith('Arrow'))e.preventDefault()
 keys.add(e.code)
 if(e.repeat)return
 if(e.code==='KeyP'||e.code==='Escape'&&!document.pointerLockElement)pause()
 if(e.code==='KeyM'){
 if(document.pointerLockElement)document.exitPointerLock()
 else main.requestPointerLock()?.catch(()=>{})
 }
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',reset)
function look(x,y){yaw-=x*.003;pitch=T.MathUtils.clamp(pitch-y*.003,-1.44,1.44)}
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===main)look(e.movementX,e.movementY)})
main.onpointerdown=e=>{
 if(!active||e.target.closest('button')||document.pointerLockElement)return
 main.setPointerCapture(e.pointerId)
 if(e.target.closest('#stick'))joy=e.pointerId
 else drag={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false}
}
main.onpointermove=e=>{
 if(joy===e.pointerId){
 const x=e.clientX-86,y=e.clientY-innerHeight+91,l=Math.max(40,Math.hypot(x,y))
 ax=x/l;az=-y/l;main.querySelector('i').style.transform='translate('+ax*38+'px,'+-az*38+'px)'
 }else if(drag?.id===e.pointerId){
 look(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY;drag.moved=true
 }
}
main.onpointerup=main.onpointercancel=e=>{
 if(e.pointerId===joy){joy=null;ax=az=0;main.querySelector('i').style.transform=''}
 if(drag?.id===e.pointerId){
 if(!drag.moved&&e.pointerType==='mouse'&&e.type==='pointerup')main.requestPointerLock()?.catch(()=>{})
 drag=null
 }
}
function update(d){
 build()
 const down=(a,b)=>Number(keys.has(a)||keys.has(b))
 const f=az+down('KeyW','ArrowUp')-down('KeyS','ArrowDown'),r=ax+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')
 const step=d*(down('ShiftLeft','ShiftRight')?9:3.8)/Math.max(1,Math.hypot(f,r))
 move(pos,(r*Math.cos(yaw)-f*Math.sin(yaw))*step,(-r*Math.sin(yaw)-f*Math.cos(yaw))*step,solid)
 eye.position.copy(pos);eye.rotation.set(pitch,yaw,0,'YXZ')
 eye.aspect=innerWidth/innerHeight;eye.updateProjectionMatrix()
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
 if(active){
 update(d,t)
 if(rain.parent!==city)city.add(rain)
 rain.position.set(pos.x,0,pos.z+11)
 renderer.render(city,eye)
 }else{
 if(rain.parent!==scene)scene.add(rain)
 rain.position.set(0,0,0)
 renderer.render(scene,camera)
 }
})
