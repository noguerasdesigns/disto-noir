import * as T from './three.js'
import {finishes} from './finishes.js'
import {nightlife} from './crossover/venues.js'
import {frontage} from './architecture.js'
import {streets,tree} from './street.js'
import {drawMap} from './map.js'
const renderer=new T.WebGLRenderer({powerPreference:"high-performance"})
world.append(renderer.domElement)
function resize(){renderer.setSize(innerWidth,innerHeight)}
resize()
addEventListener('resize',resize)
const city=new T.Scene(), eye=new T.PerspectiveCamera(64,1,.06,125)
const districtVenues=nightlife(city)
city.background=new T.Color(0x190c31)
city.fog=new T.FogExp2(0x932669,.013)
const pink=0xff1553, cyan=0x59edff,ink=0x10121b
const cube=new T.BoxGeometry(), mats=new Map()
function mesh(g,c,x,y,z,parent=city){
 if(!mats.has(c))mats.set(c,new T.MeshBasicMaterial({color:c}))
 const m=new T.Mesh(g,mats.get(c));m.position.set(x,y,z);parent.add(m);return m
}
function box(x,y,z,w,h,d,c,parent){
 const m=mesh(cube,c,x,y,z,parent);m.scale.set(w,h,d);return m
}
import {limit,block,district,move} from './city.mjs'
const pos=new T.Vector3(-1.4,1.42,-2.3)
function batch(cap,material,g=cube){
 const obj=new T.InstancedMesh(g,material,cap)
 obj.count=0;obj.frustumCulled=false;city.add(obj)
 return obj
}

import {carGeometry,enamel} from './cars.js'
import {locals} from './cast.js'
import {aerial,cable} from './highrise.js'
import {skyline,cinema} from './atmosphere.js'
const placeSky=skyline(city),renderView=cinema(renderer,city,eye)
const placePeople=locals(city)
const cars=[0,1,2].map(i=>batch(110,enamel,carGeometry(i)))
const moveSky=aerial(city,cars[1])
const walks=batch(60,streets(city))
city.add(new T.HemisphereLight(0xcacbff,0x995eaa,1.14))
const key=new T.DirectionalLight(0x99bafa,1.68);key.position.set(4,7,3);city.add(key)
const vents=batch(580,new T.MeshLambertMaterial(),new T.CylinderGeometry(1,1,1,24).rotateX(Math.PI/2))
const pipes=batch(1400,new T.MeshPhongMaterial({shininess:24}),new T.CylinderGeometry(1,1,1,12))
const dark=batch(128,new T.MeshBasicMaterial({color:0x02010a,transparent:true,opacity:.88}),new T.CylinderGeometry(1,1,.007,24))
const rims=batch(200,new T.MeshBasicMaterial(),new T.TorusGeometry(1,.018,6,42).rotateX(Math.PI/2))
const masts=batch(250,new T.MeshBasicMaterial(),new T.CylinderGeometry(.7,1,1,12))
const hazeCanvas=document.createElement('canvas');hazeCanvas.width=hazeCanvas.height=128
const ctx=hazeCanvas.getContext('2d'),grad=ctx.createRadialGradient(64,64,1,64,64,64)
grad.addColorStop(0,'rgba(255,255,255,0.5)');grad.addColorStop(.16,'rgba(255,255,255,0.22)');grad.addColorStop(.5,'rgba(255,255,255,.055)');grad.addColorStop(1,'rgba(255,255,255,0)')
ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
const glow=batch(360,new T.MeshBasicMaterial({map:new T.CanvasTexture(hazeCanvas),transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}),new T.PlaneGeometry())
const wires=batch(280,new T.MeshBasicMaterial({color:0x060419}),cable())
import {poster} from './lantern.js'
const screens=batch(100,poster(),new T.PlaneGeometry())
const props=batch(35000,new T.MeshLambertMaterial())
const blocks=[]
const lights=[0,1,2,3].map(()=>{const l=new T.PointLight(0xff1720,0,7,1.7);city.add(l);return l})
let sources=[]
const leaves=batch(260,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),tree())
const labels=['MERIDIAN','HOTEL','夜市場','NOODLES','ARCADE','CINEMA','地下鉄','TAXI','JAZZ','VINYL','MOTEL','電 気']
const palette=[0xff2357,0x974dff,0x14e9ff,0xff29ae,0xff5b32]
const signs=labels.map((t,i)=>{
 const a=document.createElement('canvas');a.width=224;a.height=768
 const c=a.getContext('2d');c.fillStyle='#0a0419';c.fillRect(0,0,224,768)
 c.strokeStyle=c.shadowColor=i===1?'#ff1137':'#'+palette[i%5].toString(16);c.shadowBlur=26;c.lineWidth=8
 c.strokeRect(8,8,208,752);c.lineWidth=3;c.strokeRect(19,19,186,730)
 c.textAlign='center';c.textBaseline='middle';c.font='900 '+Math.min(154,645/t.length)+'px sans-serif'
 c.fillStyle=i===1?'#ffefdf':'#e8d5ff'
 ;[...t].forEach((l,j)=>{for(let n=0;n<3;n++)c.fillText(l,112,38+692*(j+.5)/t.length,170)})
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
 ix=X;iz=Z;solid=[];placePeople(pos.x,pos.z)
 sources=[];let slot=0
 const all=[vents,pipes,screens,glow,masts,rims,dark,wires,walks,...cars,props,leaves,...signs]
 for(const b of all)b.count=0
 const part=(...a)=>put(props,...a)
 for(let i=X-3;i<=X+3;i++)for(let j=Z-3;j<=Z+3;j++){
 const items=district(i,j)
 if(!items.length)continue
 solid.push(...items)
 put(walks,i*40+20,.076,j*40+20,31.36,.152,31.36)
 for(let l=0;l<3;l++)put(wires,i*40,8.3+l*.34,j*40+24+l*.87,16,2.24+.64*l,11,undefined)
 if(j%2===-1||j%2===1){
 const z=j*40+1
 part(i*40+20,8,z,40,1.13,2.4,ink)
 for(let a of [-1,1]){
 part(i*40+20,8.42,z+a*1.23,40,.11,.09,pink)
 part(i*40+20,7.49,z+a*1.23,40,.035,.09,0x557eea)
 for(let k=0;k<16;k++){
 part(i*40+1.25+2.5*k,8.96,z+a, .064,1,.06,ink)
 part(i*40+1.25+2.5*k,8.05,z+a*1.22,1.85,.09,.06,0xe42075)
 }
 part(i*40+20,9.42,z+a,40,.075,.09,ink)
 }
 }
 for(const {kind,x,z,w,d,h,seed} of items){
 const col=x===-12&&z===-12?cyan:palette[Math.floor(seed*5)]
 if(kind==='tower'){
 const hotel=x===12&&z===-12
 const dist=Math.hypot(x-X*40-20,z-Z*40-20)
 if(dist>118)continue
 const detail=dist<43?2:dist<64?1:0
 const id=slot++
 if(!blocks[id]){
 const group=batch(1830,props.material)
 group.frustumCulled=true;group.instanceMatrix.setUsage(T.DynamicDrawUsage)
 blocks.push(group)
 }
 const group=blocks[id];group.count=0;group.visible=true;group.material=finishes[hotel?0:Math.floor(seed*4)]
 frontage({x,z,w,h,seed},(x,y,z,w,h,d,c,k=0)=>{
 put(group,x,y,z,w,h,d,c)
 if(k){color.r+=k*2;group.setColorAt(group.count-1,color)}
 },detail)
 group.instanceMatrix.needsUpdate=true;group.instanceColor.needsUpdate=true
 group.boundingSphere=new T.Sphere(new T.Vector3(x,h/2,z),Math.hypot(w*.8,h/2+1))
 part(x,h,z,w+.3,.35,d+.3,ink)
 part(x,h+1,z,4,2,4,ink)
 if(seed>.3){
 part(x+1,h+4,z,.08,8,.08,ink)
 part(x+1,h+8,z,.14,.18,.14,pink)
 }
 if(seed>.64){
 put(masts,x,h+3,z,3.1,6,3.1,ink)
 put(masts,x,h+7,z,1.76,5,1.76,0x212435)
 for(let k=0;k<2;k++)put(rims,x,h+5.5+k*.6,z,3.55,3,3.55,k?cyan:pink)
 }
 const sign=signs[hotel?1:x===-12&&z===-12?2:Math.floor(seed*signs.length)]
 const side=x>i*40+20?1:-1
 if(hotel||seed>.92){
 const a=z>j*40+20?1:-1
 mat.makeRotationY(a>0?0:Math.PI).scale(new T.Vector3(5.5,9.2,1)).setPosition(x,8.7,z+a*(w*.5+1.02))
 screens.setMatrixAt(screens.count++,mat)
 part(x,8.7,z+a*(w*.5+.917),5.75,9.5,.18,ink)
 }
 if(detail===2){
 const xx=x+side*(w*.5+.13)
 for(let k=0;k<3;k++){
 const zz=z-w*.5+.33+k*.21
 put(pipes,xx,5,zz,.067,10,.067,k===2?0x876651:0x414659)
 for(let m=1;m<=4;m++)put(pipes,xx,m*2.1,zz,.083,.065,.083,0x101320)
 }
 for(let level=0;level<3&&level*3.14+5<h;level++){
 const zz=z+3.18,yy=4.67+level*3.14
 part(xx,yy,zz,.45,.72,1.17,0x515865)
 mat.makeRotationY(Math.PI/2).scale(new T.Vector3(.29,.29,.08)).setPosition(xx+side*.24,yy,zz+.18)
 vents.setMatrixAt(vents.count,mat);vents.setColorAt(vents.count++,color.setHex(0x090917))
 for(let q=-4;q<=4;q++)part(xx+side*.293,yy+q*.06,zz+.18,.02,.018,.55,0x5b5a66)
 }
 }
 if(seed>.3||hotel){
 const bx=x+side*(w*.5+.91)
 sources.push({x:bx,y:3.75,z,c:hotel?pink:col})
 put(glow,bx,6,z+.23,5,9,1,hotel?pink:col);put(glow,bx,6,z-.23,5,9,1,col)
 part(bx,6.25,z,1.51,5.11,.22,ink)
 mat.makeScale(1.47,5.03,1).setPosition(bx,6.25,z+.12)
 sign.setMatrixAt(sign.count++,mat)
 mat.makeRotationY(Math.PI).scale(new T.Vector3(1.47,5.03,1)).setPosition(bx,6.25,z-.12)
 sign.setMatrixAt(sign.count++,mat)
 }
 if(hotel){
 sources.push({x:5.1,y:2.73,z:-10,c:0xff1459})
 put(glow,4.35,2.7,z,5,7,1,0xff185f)
 part(5.24,3.25,z,1.69,.44,6.5,ink)
 for(let l=0;l<3;l++)part(4.38,3.1+l*.145,z,.05,.064,6.45,0xff185f)
 for(let l=-2;l<=2;l++)part(5.23,3,z+l,1.52,.066,.27,0xffccb6)
 }
 }else if(kind==='car'){
 if(Math.hypot(x-pos.x,z-pos.z)>94)continue
 const type=seed===0?0:1+Math.floor(seed*2),b=cars[type]
 put(dark,x,.012,z,1.041,1,2.37,0x030107)
 const dir=seed>.48||x>0&&z===-13?-1:1
 for(let a of [-1,1]){
 put(glow,x+a*.61,.58,z+dir*2.29,1.8,1.3,1,0x55e8ff)
 put(glow,x+a*.61,.58,z-dir*2.29,2.6,1.3,1,0xff0434)
 }
 mat.makeRotationY(seed>.48||x>0&&z===-13?Math.PI:0).setPosition(x,0,z)
 b.setMatrixAt(b.count++,mat)
 }else if(kind==='lamp'){
 part(x,2,z,.16,4,.16,ink);part(x,4,z,1.7,.16,.32,ink);part(x,3.9,z,1.58,.07,.29,cyan)
 }else if(kind==='tree'){
 if(Math.hypot(pos.x-x,pos.z-z)<84){
 mat.makeRotationY(x+z).setPosition(x,.15,z)
 leaves.setMatrixAt(leaves.count++,mat)
 put(dark,x,.159,z,.56,1,.56,0x10151c)
 }
 }else{
 part(x,.43,z,6,.86,6,ink);part(x,.89,z,5.9,.1,5.9,cyan)
 for(let k=0;k<5;k++)part(x,2+k*1.1,z,3-k*.4,.28,3-k*.4,col)
 }
 }
 }
 for(let k=slot;k<blocks.length;k++)blocks[k].visible=false
 for(const b of all){b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true}
}
for(const s of [-1,1]){
 box(s*(limit+1),1,0,1,2,1612,ink);box(0,1,s*(limit+1),1612,2,1,ink)
 box(s*(limit+1),2,0,1,.08,1612,pink);box(0,2,s*(limit+1),1612,.08,1,pink)
}
const keys=new Set(),start=main.querySelector('button'),title=main.querySelector('section')
let active=false,yaw=-.163,pitch=.145,drag,joy,ax=0,az=0
function reset(){keys.clear();drag=joy=null;ax=az=0;const i=main.querySelector('i');if(i)i.style.transform=''}
let streetHeading=0
function useVenue(){
 if(!active||districtVenues.prompt.hidden)return
 const inside=districtVenues.inside
 if(!districtVenues.action(pos))return
 if(inside)yaw=streetHeading
 else{streetHeading=yaw;yaw=0}
 pitch=0;reset()
}
districtVenues.prompt.onclick=useVenue
function pause(){
 if(districtVenues.inside){districtVenues.action(pos);yaw=streetHeading}
 districtVenues.hide()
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
 if(e.code==='KeyE')useVenue()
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
function update(d,t){
 if(!districtVenues.inside)build()
 const down=(a,b)=>Number(keys.has(a)||keys.has(b))
 const f=az+down('KeyW','ArrowUp')-down('KeyS','ArrowDown'),r=ax+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')
 const step=d*(down('ShiftLeft','ShiftRight')?9:3.8)/Math.max(1,Math.hypot(f,r))
 const dx=(r*Math.cos(yaw)-f*Math.sin(yaw))*step,dz=(-r*Math.sin(yaw)-f*Math.cos(yaw))*step
 if(!districtVenues.inside)move(pos,dx,dz,solid)
 if(active)districtVenues.step(pos,dx,dz,audio,t)
 document.body.classList.toggle('indoors',districtVenues.inside)
 const curb=Math.min(Math.abs(pos.x-40*Math.round(pos.x/40)),Math.abs(pos.z-40*Math.round(pos.z/40)))
 if(!districtVenues.inside)pos.y=1.6+.152*T.MathUtils.smoothstep(curb,4.16,4.55)
 sources.sort((a,b)=>((a.x-pos.x)**2+(a.z-pos.z)**2)-((b.x-pos.x)**2+(b.z-pos.z)**2))
 lights.forEach((l,i)=>{
 const q=sources[i]
 if(!q){l.intensity=0;return}
 l.position.set(q.x,q.y,q.z);l.color.setHex(q.c);l.intensity=42
 })
 if(!districtVenues.inside)drawMap(pos,yaw,solid)
 eye.position.copy(pos);eye.rotation.set(pitch,yaw,0,'YXZ')
 eye.aspect=innerWidth/innerHeight;eye.updateProjectionMatrix()
}
let last=0,lastView=0
T.DefaultLoadingManager.onLoad=()=>{lastView=0}
const still=matchMedia('(prefers-reduced-motion: reduce)').matches
renderer.setAnimationLoop(t=>{
 const d=Math.min(.09,(t-last)/1000)
 last=t
 if(active||t<12000||!lastView||lastView!==innerWidth+innerHeight){
 lastView=innerWidth+innerHeight
 update(active?d:0,t)
 moveSky(pos,still?0:t);placeSky(pos);renderView(districtVenues.scene)
 }
})
