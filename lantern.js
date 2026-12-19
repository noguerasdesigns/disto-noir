import * as T from './three.js'
// Original screen print for the illuminated cinema signs.
export function poster(){
 const a=document.createElement('canvas');a.width=512;a.height=860
 const c=a.getContext('2d')
 const path=(d,fill)=>{c.fillStyle=fill;c.fill(new Path2D(d))}
 const oval=(x,y,w,h,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
 const black='#0b0c14',rice='#ebe1d6',red='#be1724'
 c.fillStyle='#360912';c.fillRect(0,0,512,860)
 oval(256,450,231,231,red)
 c.fillStyle=rice;c.textAlign='center';c.font='bold 64px sans-serif';c.fillText('真 夜 中',256,83)
 c.font='24px monospace';c.fillText('M I D N I G H T',256,126)
 oval(255,248,100,70,black);oval(255,362,155,114,black)
 path('M57 268 L456 226 L68 281 Z',rice)
 oval(448,230,13,13,red)
 path('M155 395 Q247 372 302 289 Q319 352 361 371 L349 488 Q329 545 256 572 Q176 546 158 476 Z',rice)
 path('M257 357 L348 375 L339 481 L264 555 L276 481 L245 473 L261 462 Z','#ad9e9c')
 path('M146 411 Q173 387 235 424 L168 410 Z M279 420 Q327 380 361 404 L336 400 Z',black)
 path('M151 421 L232 446 L184 441 Z M278 445 L353 419 L328 440 Z',black)
 oval(204,439,9,9,black);oval(309,437,9,9,black)
 path('M50 860 L67 661 L197 545 L254 665 L325 539 L453 663 L506 860 Z',black)
 path('M0 860 L82 653 L192 588 L340 860 Z M512 860 L421 654 L326 581 L279 683 L388 860 Z',red)
 for(let i=0;i<15;i++){
 c.fillStyle=i%2?'#ded1bb':'#97877f';c.beginPath();c.moveTo(257,729);c.arc(257,729,247,3.83+i*.119,3.83+(i+1)*.119+.002);c.fill()
 }
 oval(257,587,46,46,red)
 for(let i=0;i<860;i+=4){c.fillStyle='rgba(0,0,0,.19)';c.fillRect(0,i,512,1)}
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({map})
}
