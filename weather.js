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
let last=0
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)renderer.setAnimationLoop(t=>{
 const d=Math.min(.05,(t-last)/1000)
 last=t
 for(let i=0;i<xyz.length;i+=6){
  xyz[i]-=d*1.65;xyz[i+1]-=d*13
  if(xyz[i+1]<-12){xyz[i+1]+=24;xyz[i]=Math.random()*42-21}
  xyz[i+3]=xyz[i]+.025;xyz[i+4]=xyz[i+1]+.19
 }
 attr.needsUpdate=true
 renderer.render(scene,camera)
})
