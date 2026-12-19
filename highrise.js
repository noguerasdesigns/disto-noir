import * as T from './three.js'
export function aerial(city,car){
 const flyers=new T.InstancedMesh(car.geometry,car.material,16)
 flyers.frustumCulled=false;city.add(flyers)
 const m=new T.Matrix4(),scale=new T.Vector3(1.05,.63,1.26)
 return (pos,t)=>{

 for(let i=0;i<16;i++){
 const x=Math.round(pos.x/40)*40+(i%4-2)*40
 const z=Math.round(pos.z/40)*40+(i%4-2)*40
 const k=(t*.009+i*37)%174-87,dir=i%2?-1:1
 const y=12+(i%5)*3.3
 if(i<8)m.makeRotationY(dir*Math.PI/2).setPosition(pos.x+dir*k,y,z+dir*1.6)
 else m.makeRotationY(dir>0?0:Math.PI).setPosition(x+dir*1.6,y,pos.z+dir*k)
 flyers.setMatrixAt(i,m.scale(scale))
 }
 flyers.instanceMatrix.needsUpdate=true
 }
}
export function cable(){
 const pts=[]
 for(let i=0;i<=12;i++)pts.push(new T.Vector3(i/12-.5,-Math.sin(i*Math.PI/12),0))
 return new T.TubeGeometry(new T.CatmullRomCurve3(pts),20,.0033,4,false)
}
