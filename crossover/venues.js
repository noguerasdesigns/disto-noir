import * as T from '../three.js'
import {GLTFLoader} from './GLTFLoader.js'
import {MeshoptDecoder} from './meshopt_decoder.module.js'
import {BUSINESS_CATALOG,businessPlan,businessPropParts} from './catalog.js'
import {loadUnityInterior} from './unity-interiors.js'
import {district} from '../city.mjs'

const venues=[
 ['Ocho Nights','nightclub',-6,-12,0xff257d,['bully','coco','blondie'],122],
 ['Club Space','nightclub',6,-12,0x57dfff,['dj','bouncer','bobbybeyond'],128],
 ['Scallywag Social Club','nightclub',-6,12,0xaf70ff,['fi','dex','proph'],117],
 ...businessLocations()
]
function businessLocations(){
 const sites=[]
 for(let j=0;j>=-9;j--)for(const i of [0,-1,1,-2,2]){
 for(const o of district(i,j)){
 if(o.kind!=='tower'||o.x===12&&o.z===-12||o.x===-12&&Math.abs(o.z)===12)continue
 const side=o.x<i*40+20?-1:1
 sites.push([o.x+side*o.w/2,o.z,side])
 }
 }
 return BUSINESS_CATALOG.categories.filter(c=>c.id!=='nightclub').map((c,i)=>{
 const [x,z,side]=sites[i]
 return [c.label,c.id,x,z,0xffbd76,[],0,side]
 })
}
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const boxGeo=new T.BoxGeometry(), cylinder=new T.CylinderGeometry(.5,.5,1,16)
const colors=[0x242433,0x513347,0x753958,0x424953,0x263a49,0xc65d4c,0x56adcf,0x874ad7,0xaf8061,0x192837,0x9eaebe,0x49e5ff,0xd266a9,0xfae3b2,0x84a4a8]
const masonry=new T.TextureLoader().load(new URL('../materials/red_brick_03_Diffuse.jpg',import.meta.url).href)
masonry.colorSpace=T.SRGBColorSpace;masonry.wrapS=masonry.wrapT=T.RepeatWrapping
masonry.repeat.set(3,1.3)
const wallMaterial=new T.MeshStandardMaterial({map:masonry,color:0x8f8298,roughness:.96})
const cached=new Map()
const models=new Map()
function actor(id,scene,x,z,turn){
 if(!models.has(id))models.set(id,loader.loadAsync(new URL('./models/'+id+'.glb',import.meta.url).href))
 models.get(id).then(gltf=>{
 const model=gltf.scene
 const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3())
 const scale=1.74/size.y
 const pivot=new T.Group()
 model.scale.multiplyScalar(scale)
 model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale)
 pivot.position.set(x,.03,z);pivot.rotation.y=turn;pivot.add(model);scene.add(pivot)
 }).catch(console.error)
}
function room(v,index){
 if(cached.has(v))return cached.get(v)
 const [name,category,,,color,cast,bpm]=v
 const scene=new T.Group(),solid=[],tiles=[]

 const mat=new Map()
 function box(x,y,z,w,h,d,color,hit=false,lit=false,shape=boxGeo){
 const key=color+'/'+lit
 if(!mat.has(key))mat.set(key,lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.8,emissive:color,emissiveIntensity:.27}))
 const m=new T.Mesh(shape,mat.get(key));m.position.set(x,y,z);m.scale.set(w,h,d);scene.add(m)
 if(hit)solid.push({x,z,w,d})
 return m
 }
 box(0,-.18,-8,13,.36,16,0x292533)
 box(0,4.5,-8,13,.4,16,0x171222)
 box(-6.3,2.2,-8,.4,4.4,16,0x302435,true);box(6.3,2.2,-8,.4,4.4,16,0x302435,true)
 box(0,2.2,-16,13,4.4,.4,0x302435,true)
 for(const side of [-1,1]){
  box(side*3.99,2.2,0,4.7,4.4,.36,0x262334,true)
  box(side*1.65,1.45,.05,.135,2.9,.22,color,false,true)
 }
 box(0,3.65,0,3.35,1.5,.36,0x262334)
 for(const m of scene.children.slice(2,8))if(m.isMesh&&m.geometry===boxGeo)m.material=wallMaterial
 for(const side of [-1,1]){
  box(side*6.09,1.83,.22,.29,3.66,.27,0x43394a)
  box(side*3.92,.31,.22,4.32,.57,.23,0x4c4854)
  box(side*3.92,2.7,.23,4.32,.13,.22,0x786178)
  for(const x of [2,3.2,4.4,5.6])box(side*x,1.39,.205,.09,2.07,.13,0x31293b)
 }
 box(0,2.94,.05,3.35,.1,.21,color,false,true)
 for(const z of [-3,-8,-13]){
 box(0,4.21,z,8,.065,.11,color,false,true)
 }
 const sign=label(name,color,1024,144)
 sign.scale.set(8,1.12,1);sign.position.set(0,3.4,-15.75);scene.add(sign)
 const fitoutStart=scene.children.length
 const spec={category,width:12,depth:16,height:4.2,layoutIndex:index%5,layoutSeed:index,facadeSeed:index}
 for(const item of businessPlan(spec)){
  if(item.solid)solid.push({x:item.x,z:-item.z,w:item.w,d:item.d})
  for(const p of businessPropParts(item)||[item]){
   box(p.x,p.y+p.h/2,-p.z,p.w,p.h,p.d,colors[p.mat]??colors[0],false,p.mat===11||p.mat===13,p.geometry==='cylinder'?cylinder:boxGeo)
  }
 }
 if(bpm){
  box(0,.19,-13.9,5,.38,2.2,0x343340)
  box(0,.94,-13.55,3.1,1,.83,0x161321,true)
  box(0,1.47,-13.55,2.7,.08,.68,color,false,true)
  for(const x of [-2.7,2.7])box(x,1.55,-14.55,.72,2.2,.7,0x0e101c,true)
  for(let i=0;i<7;i++)for(let j=0;j<7;j++){
   const tile=box((i-3)*.66,.019,-9+(j-3)*.66,.62,.038,.62,color,false,true)
   tile.material=tile.material.clone();tiles.push(tile)
  }

 }
 const result={scene,solid,tiles,bpm,color:new T.Color(color),index}
 const authoredKey=name==='Ocho Nights'?'ocho-nights':['convenience','restaurant','cafeteria','boutique'].includes(category)?category:null
 const placeholders=scene.children.slice(fitoutStart)
 if(authoredKey)loadUnityInterior(authoredKey).then(({group,colliders})=>{
  for(const item of placeholders)scene.remove(item)
  result.tiles.length=0
  result.solid.splice(5,result.solid.length-5,...colliders)
  scene.add(group)
  result.collisionChanged=true
 }).catch(error=>console.warn('Unity fit-out:',error))
 if(bpm)cast.forEach((id,i)=>actor(id,scene,i===0?0:i===1?-4.7:4.7,i===0?-14.45:-9.2,i===0?0:i===1?1.24:-1.24))
 cached.set(v,result);return result
}
function label(name,color,w=768,h=128){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d');c.fillStyle='#11081b';c.fillRect(0,0,w,h)
 c.strokeStyle=c.shadowColor='#'+color.toString(16).padStart(6,'0');c.shadowBlur=25;c.lineWidth=5;c.strokeRect(9,9,w-18,h-18)
 c.fillStyle='#fff5ed';c.textAlign='center';c.textBaseline='middle';c.font='bold 65px sans-serif';c.fillText(name.toUpperCase(),w/2,h/2,w-42)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 return new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map,side:T.DoubleSide}))
}
const loops=new Map()
let source,gain
function music(context,r){
 if(!loops.has(r.index)){
 const beat=60/r.bpm,rate=context.sampleRate,buf=context.createBuffer(1,Math.floor(rate*beat*32),rate),d=buf.getChannelData(0)
 const roots=[0,0,-4,-4,3,3,-2,-2],tau=2*Math.PI
 let seed=r.index+73
 for(let i=0;i<d.length;i++){
  const t=i/rate,b=t/beat,bi=Math.floor(b),phase=(b-bi)*beat,off=phase-beat/2,bass=440*2**((45+r.index+roots[bi>>2]-69)/12)
  seed=(1664525*seed+1013904223)>>>0
  const noise=seed/2147483648-1
  const kick=Math.sin(tau*(45*phase+30*(1-Math.exp(-30*phase))))*Math.exp(-9*phase)*.9
  const clap=bi%2?noise*Math.exp(-28*phase)*.28:0
  const hats=off>=0?noise*Math.exp(-70*off)*.13:0
  const bassNote=off>=0?Math.sign(Math.sin(tau*bass*t))*Math.exp(-6*off)*.12:0
  const chord=bi%4===1&&off>=0?[12,15+(r.index%2),19].reduce((s,n)=>s+Math.sin(tau*bass*2**(n/12)*t),0)*Math.exp(-8*off)*.07:0
  d[i]=Math.max(-1,Math.min(1,kick+clap+hats+bassNote+chord))*.8
 }
 loops.set(r.index,buf)
 }
 source=context.createBufferSource();gain=context.createGain();gain.gain.value=.45
 source.buffer=loops.get(r.index);source.loop=true;source.connect(gain).connect(context.destination);source.start()
}
export function nightlife(city){
 const locations=venues.map(v=>{
  const side=v[7]??(v[2]<0?1:-1)
  const tower=district(Math.floor(v[2]/40),Math.floor(v[3]/40)).find(o=>o.kind==='tower'&&o.z===v[3]&&Math.abs(Math.abs(o.x-v[2])-o.w/2)<.6)
  if(!tower)return null
  const door=tower.x+side*tower.w/2
  const sign=label(v[0],v[4]);sign.position.set(door+side*.3,3.42,v[3]);sign.rotation.y=side*Math.PI/2;sign.scale.set(4.5,.75,1);city.add(sign)
  return {v,tower,side,door,sign,room:null,colliders:[]}
 }).filter(Boolean)
 let current=null
 return {
  isVenue(x,z){return locations.some(o=>o.tower.x===x&&o.tower.z===z)},
  collision(items,pos){
   const result=items.filter(o=>o.kind!=='tower'||!this.isVenue(o.x,o.z))
   for(const l of locations){
    const {tower,door,v,side}=l
    const near=Math.hypot(pos.x-door,pos.z-v[3])<49
    l.sign.visible=near
    if(near&&!l.room){
     const r=l.room=room(v,venues.indexOf(v)),w=tower.w/13,d=tower.d/16
     r.scene.position.set(door,.152,v[3]);r.scene.rotation.y=side*Math.PI/2;r.scene.scale.set(w,.825,d)
     city.add(r.scene)
     r.collisionChanged=true
    }
    if(l.room){
     l.room.scene.visible=near
     if(l.room.collisionChanged){
      const w=tower.w/13,d=tower.d/16
      l.colliders=l.room.solid.map(p=>({x:door+side*p.z*d,z:v[3]-side*p.x*w,w:p.d*d,d:p.w*w}))
      l.room.collisionChanged=false
     }
    }
    if(near)result.push(...l.colliders)
   }
   return result
  },
  step(pos,context,t){
   const location=locations.find(l=>l.room&&(l.door-pos.x)*l.side>.23&&Math.abs(pos.x-l.tower.x)<l.tower.w/2&&Math.abs(pos.z-l.v[3])<l.tower.d/2)
   const next=location?.room
   if(next!==current){if(source){source.stop();source=null};current=next}
   if(!current?.bpm)return
   if(context?.state==='running'&&!source)music(context,current)
   current.tiles.forEach((tile,i)=>tile.material.color.copy(current.color).multiplyScalar(.18+.6*Math.exp(-6*((t*current.bpm/60000+i*.08)%1))))
  }
 }
}
