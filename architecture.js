export function frontage(o,part,detail){
 const {x,z,w,h,seed,venue}=o
 const dark=0x10121b,steel=0x353948,wall=[0x625967,0x514553,0x57566b,0x4e485e][Math.floor(seed*4)]
 const accent=seed>.21?0xff1759:0x26dbff
 // A recessed ground floor, with real piers, lintels and window bays.
 if(!venue)part(x,1.93,z,w-2.24,3.86,w-2.24,dark)
 part(x,(h+3.8)/2,z,w-.46,h-3.8,w-.46,wall,1)
 const half=w/2
 for(let side=0;side<4;side++){
 const sign=side%2?-1:1
 const bay=(u,y,r,a,b,c,color,k=0)=>side<2?
 part(x+u,y,z+sign*(half+r),a,b,c,color,k):part(x+sign*(half+r),y,z+u,c,b,a,color,k)
 if(!venue){
 bay(0,3.57,-.4,w,.62,1.32,steel)
 bay(0,3.91,-.1,w+.12,.13,.74,dark)
 for(let k of [-1,1]){
 bay(k*(half-.25),1.67,-.55,.5,3.34,1.1,wall,1)
 bay(k*1.19,1.68,-.53,.27,3.35,1,steel)
 const span=half-1.77,center=k*(1.32+span/2)
 bay(center,.42,-.64,span,.6,.79,wall,1)
 bay(center,1.91,-.96,span,2.38,.1,seed>.6?0x38232a:0x17283a,2)
 if(detail===2){
 for(let a=0;a<4;a++){
 bay(center+span*(a/4-.5),1.93,-.36,.075,2.46,.18,dark)
 }
 bay(center,2.97,-.45,span,.045,.14,0xd5b193)
 bay(center,2.53,-.32,span,.065,.16,steel)
 bay(center,.72,-.36,span,.07,.34,wall)
 }
 bay(k*.514,1.64,-1.065,.97,2.89,.12,0x313443)
 bay(k*.514,1.83,-.99,.84,2.26,.08,0x121726,2)
 bay(k*.135,1.39,-.85,.041,.64,.053,0xd0a275)
 }
 bay(0,.22,-.58,2.16,.14,1.4,steel)
 bay(0,3.15,-.42,w-.58,.044,.07,accent)
 if(detail===2){
 bay(0,3.26,.25,3.54,.23,1.23,dark)
 for(let l of [-1,0,1])bay(l,3.125,.34,.69,.035,.31,0xffe2b0)
 bay(-half+.45,1.65,.01,.106,3.3,.13,0x171923)
 }
 }
 if(detail>0 && side===Math.floor(seed*4)){
 const run=w*.39
 for(let level=0;level<3;level++){
 const y=4.38+level*3.14
 if(y>h-1)break
 bay(-run*.73,y,.51,run,.14,1.28,steel)
 bay(-run*.73,y+.91,1.1,run,.06,.09,dark)
 for(let rung=0;rung<=8;rung++)bay(-run*1.23+run*rung/8,y+.45,1.1,.055,.91,.061,dark)
 if(y+3.14<h){
 for(let tread=0;tread<11;tread++){
 bay(-run*.3+run*tread/12,y+tread*.283,.75,run*.122,.078,.57,steel)
 bay(-run*.3+run*tread/12,y+.52+tread*.283,1.04,.043,1.04,.052,dark)
 }
 }
 }
 }
 for(let y=5.48,level=0;y<h-.88;y+=3.14,level++){
 const close=detail>0&&level<6
 const balcony=close&&((level+side+Math.floor(seed*10))%3===0)
 const count=detail===0?2:4
 for(let a=0;a<count;a++){
 const mid=(a-(count-1)*.5)*(w-.9)/count
 const width=(w-.9)/count*.77
 const lit=Math.sin((x+z*2.41+a+side*4+y*7)*3)>.55
 bay(mid,y,-.194,width,1.72,.094,lit?(a%2?0x82cfe5:0xff9c75):0x0b101d,lit?3:4)
 if(close){
 bay(mid,y-.88,-.1,width+.25,.135,.45,steel)
 bay(mid,y,-.097,.086,1.78,.18,dark)
 bay(mid,y+.42,-.076,width,.066,.18,dark)
 if(lit)bay(mid,y+.67,-.1,width,.06,.1,0xfff3dc)
 }
 }
 if(balcony){
 bay(0,y-1.06,.28,w-1,.16,1.13,steel)
 for(let j=0;j<2;j++)bay(0,y-.15-j*.71,.84,w-.97,.07,.065,dark)
 for(let j=0;j<=14;j++)bay((w-1)*(j/14-.5),y-.6,.84,.049,.95,.05,dark)
 if(seed>.48)bay(half-1,y+.21,.15,.2,.64,.23,0xff1558)
 }
 }
 }
}
