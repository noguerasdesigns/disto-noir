import {limit,move,district} from './city.mjs'
import assert from 'node:assert/strict'
const all=[]
for(let i=-20;i<20;i++)for(let j=-20;j<20;j++)all.push(...district(i,j))
for(let axis of ['x','z']){
 const side=axis==='x'?'z':'x'
 for(let k=-19;k<=19;k++){
 const road=all.filter(o=>Math.abs(o[side]-40*k)<12)
 const p={[axis]:-limit,[side]:40*k}
 move(p,axis==='x'?1610:0,axis==='z'?1610:0,road)
 assert.equal(p[axis],limit)
 }
}
console.log('78 full crossings verified',2*limit,'m')
