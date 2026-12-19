export const limit=804.672, block=40
export const hash=(a,b)=>Math.abs(Math.sin(a*73.1+b*159.7+a*b*5.1+3.7+15.65)*43758.54)%1
export function district(i,j){
 if(i< -20||i>=20||j< -20||j>=20)return []
 const x=i*block+20,z=j*block+20,items=[]
 function add(kind,x,z,w,d,h,seed){items.push({kind,x,z,w,d,h,seed})}
 const s=hash(i,j)
 if(i===-1&&j===-1)add("car",-3.12,-11.3,2,4.55,1.6,0)
 if(s<.11){
 for(let a of [-10,10])for(let b of [-10,10])add('tree',x+a,z+b,.65,.65,5,s)
 add('plaza',x,z,6,6,1,s)
 }else{
 for(let a of [-1,1])for(let b of [-1,1]){
 const seed=hash(i*2+a*.5,j*2+b*.5)
 const size=10+Math.floor(seed*3)
 add('tower',x+a*8,z+b*8,size,size,8+Math.floor(hash(i*3+a,j*3+b)*15)*3,seed)
 }
 }
 for(let a of [-1,1]){
 add('lamp',x+a*15.3,z+a*14,.16,.16,4,s)
 add("tree",x+a*14.9,z-a*1.1,.45,.45,5,s)
 if(hash(i+a,j)>.34)add('car',x+a*16.8,z-a*7,1.9,4.4,1.45,s)
 }
 return items
}
export function move(pos,dx,dz,items){
 const clamp=n=>Math.min(limit,Math.max(-limit,n))
 const hit=(x,z)=>items.some(o=>Math.abs(x-o.x)<o.w/2+.31&&Math.abs(z-o.z)<o.d/2+.31)
 const steps=Math.ceil(Math.hypot(dx,dz)/.24)
 for(let i=0;i<steps;i++){
 const x=clamp(pos.x+dx/steps),z=clamp(pos.z+dz/steps)
 if(!hit(x,pos.z))pos.x=x
 if(!hit(pos.x,z))pos.z=z
 }
}
