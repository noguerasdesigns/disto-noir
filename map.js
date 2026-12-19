import {limit} from './city.mjs'
const map=document.createElement('canvas')
map.width=map.height=384
map.id='map';map.setAttribute('aria-label','North-up street map, arrow shows position and heading')
document.body.append(map)
const c=map.getContext('2d')
let last=''
export function drawMap(pos,yaw,items){
 const key=[Math.round(pos.x*5),Math.round(pos.z*5),Math.round(yaw*200)].join('/')
 if(last===key)return
 last=key
 c.fillStyle='#070b14';c.fillRect(0,0,384,384)
 c.save();c.translate(192,192);c.scale(3.05,3.05);c.translate(-pos.x,-pos.z)
 c.fillStyle='#202736';c.fillRect(-limit,-limit,limit*2,limit*2)
 for(let i=-20;i<=20;i++){
 c.fillStyle='#576170'
 c.fillRect(i*40-4.35,-limit,8.7,2*limit);c.fillRect(-limit,i*40-4.35,2*limit,8.7)
 }
 for(const {x,z,w,d,kind} of items){
 if(Math.abs(x-pos.x)>72||Math.abs(z-pos.z)>72)continue
 if(kind==='tower'){
 c.fillStyle='#0d1320';c.strokeStyle='#7d8695';c.lineWidth=.32
 c.fillRect(x-w/2,z-d/2,w,d);c.strokeRect(x-w/2,z-d/2,w,d)
 }else if(kind==='plaza'){
 c.fillStyle='#36524b';c.fillRect(x-14,z-14,28,28)
 }
 }
 c.restore()
 c.save();c.translate(192,192);c.rotate(-yaw)
 c.fillStyle='rgba(100,220,255,.18)';c.beginPath();c.moveTo(0,0);c.arc(0,0,80,-2.13,-1.01);c.fill()
 c.shadowBlur=19;c.shadowColor='#00dfff';c.strokeStyle='#edfeff';c.lineWidth=3
 c.fillStyle='#42f0ff';c.beginPath();c.moveTo(0,-24);c.lineTo(16,19);c.lineTo(0,11);c.lineTo(-16,19);c.closePath();c.fill();c.stroke();c.restore()
 c.fillStyle='#090f1d';c.fillRect(173,0,38,33);c.fillStyle='white';c.font='bold 23px monospace';c.fillText('N',185,24)
}
