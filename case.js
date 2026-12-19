const main=document.querySelector('main'), panel=document.querySelector('dialog')
let audio
function soundIcon(){
 sound.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="'+(audio?.state==='running'?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg>'
}
soundIcon()
sound.onclick=async()=>{
 if(!audio){
 audio=new AudioContext()
 const buf=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate)
 let a=buf.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=(Math.random()-.5)*.19
 let src=audio.createBufferSource(),filter=audio.createBiquadFilter()
 src.buffer=buf;src.loop=true;filter.frequency.value=1700
 src.connect(filter).connect(audio.destination);src.start()
 for(let frequency of [73.42,110,146.4,174.61]){
 let o=audio.createOscillator(),g=audio.createGain()
 o.frequency.value=frequency;g.gain.value=.021;o.connect(g).connect(audio.destination);o.start()
 }
 }else if(audio.state==='running')await audio.suspend()
 else await audio.resume()
 soundIcon()
}
const clues=[
 ['Taxi','The cab’s dashcam shows Vera handing a red film tube to a gloved figure at 00:12. The figure boards the hotel lift. A brass staff key glints in the doorway.'],
 ['Payphone','The last call went to my office at 00:14. Vera’s voice is still on tape. “I handed over a decoy. The real film’s in the envelope. They’re dragging me back inside.”'],
 ['Hotel','The lift log lists one trip after midnight. At 00:13 a staff key took the lift straight to the darkroom. There’s no stair access.'],
 ['Envelope','Inside is the original negative. It shows the hotel owner paying off a city inspector. Vera penciled three names on the flap.'],
 ['Key rack','Behind the front desk, two keys hang on intact wax seals. The only staff key in circulation tonight was issued to the night porter.']
]
const people=[
 ['Iris • Owner','“Vera’s been chasing me for weeks. Yes, I wanted that roll. Ask the driver who else was out there.”'],
 ['Sol • Driver','“I saw someone get into the lift with her film. Never saw a face. Check my camera.”'],
 ['Ren • Porter','“I didn’t go up tonight. My key stayed on its hook the whole shift.”']
]
let found=new Set(),asked=new Set(),stage=0
try{let s=JSON.parse(localStorage.disto1);found=new Set(s.f);asked=new Set(s.a);stage=s.s}catch{}
function save(){try{localStorage.disto1=JSON.stringify({f:[...found],a:[...asked],s:stage})}catch{}}
function btn(label,fn,css=''){
 const b=document.createElement('button');b.className=css;b.textContent=label;b.onclick=fn;return b
}
function show(title,body,actions=[],tag='CASE 01   /   MIDNIGHT DISTRICT'){
 panel.innerHTML='<small>'+tag+'</small><h2>'+title+'</h2><p>'+body+'</p>'
 panel.append(...actions,btn('Back to alley',()=>panel.close(),'back'))
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
const intro='Photographer Vera Lin called me from outside the Meridian Hotel. Then the line went dead. Someone trapped her in the upstairs darkroom and took a roll of film. Find out who took it and prove they lied.'
function menu(){
 document.body.className=''
 main.innerHTML='<section><small>THE MIDNIGHT NEGATIVE</small><h1>DISTO<br><em>NOIR</em></h1></section>'
 const box=main.querySelector('section')
 box.append(btn(stage===1?'Continue case   →':stage===2?'Replay case   →':'Start case   →',()=>{
 const fresh=stage!==1
 if(fresh){found.clear();asked.clear()}
 stage=1;save();street()
 if(fresh)show('The midnight negative',intro+' In 3D, use WASD or arrows to walk, drag to look, and press E nearby. You can also click a marker to walk to it. Inspect the marked objects, then open your notebook to question the suspects.',[],'CASE 01   /   00:19')
 },'primary'))
}
let walking=matchMedia('(pointer:fine)').matches
function street(){
 if(walking&&window.walkAlley){
 document.body.className='playing pc'
 main.innerHTML='<header><small>CASE 01</small><br>Meridian Alley</header><div id="tips">WASD / Arrows · Move　 Drag or M · Look　 Click · Walk　 E · Inspect　 N · Notes</div><output></output><footer></footer>'
 const notes=btn('Notebook  '+found.size+'/5',book,'primary')
 main.querySelector('footer').append(btn('Menu',menu),btn('Illustrated view',()=>{walking=false;street()}),notes)
 walkAlley(i=>{
 found.add(i);save();notes.textContent='Notebook  '+found.size+'/5'
 show(...clues[i],[btn('Notebook',book)])
 })
 return
 }

 document.body.className='playing'
 main.innerHTML='<div class="scene"></div><header><small>CASE 01</small><br>Meridian Alley</header><footer></footer>'
 clues.forEach(([name,body],i)=>{
 const b=btn(found.has(i)?'✓':'+',()=>{
 const x=main.scrollLeft;found.add(i);save();street();main.scrollLeft=x;show(name,body,[btn('Notebook',book)])
 },'pin p'+i+(found.has(i)?' done':''))
 b.title=name;b.setAttribute('aria-label',name);main.firstChild.append(b)
 })
 for(const dir of [-1,1]){
 const arrow=btn(dir<0?'←':'→',()=>main.scrollBy({left:innerWidth*.55*dir,behavior:'smooth'}),'pan '+(dir<0?'left':'right'))
 arrow.setAttribute('aria-label',dir<0?'Pan left':'Pan right')
 main.append(arrow)
}
main.onscroll=syncPan
main.scrollLeft=main.scrollWidth*.32-innerWidth/2;syncPan();main.querySelector('footer').append(btn('Menu',menu),...(window.walkAlley?[btn('3D',()=>{walking=true;street()})]:[]),btn('Notebook  '+found.size+'/5',book,'primary'))
}
function syncPan(){
 if(!main.querySelector('.left'))return
 main.querySelector('.left').hidden=main.scrollLeft<=1
 main.querySelector('.right').hidden=main.scrollLeft+innerWidth>=main.scrollWidth-1
}
addEventListener('resize',syncPan)
function book(){
 show('Notebook',found.size<5?'Inspect all five clues and interview each suspect.':'Who lied about the trip upstairs?',[
 ...people.map(([name,line],i)=>btn((asked.has(i)?'✓ ':'')+name,()=>{
 asked.add(i);save();show(name,line,[btn('Notebook',book)],'INTERVIEW')
 })),
 ...(found.size===5&&asked.size===3?[btn('Make a case',accuse,'primary')]:[]),
 btn('Review evidence',()=>show('Evidence',intro+[...found].map(i=>'<br><br><b>'+clues[i][0]+'</b> · '+clues[i][1]).join(''),[btn('Notebook',book)]))
 ],found.size+'/5 CLUES   /   '+asked.size+'/3 INTERVIEWS')
}
function accuse(){
 show('Who took the film?','Choose a suspect, then present the evidence that directly contradicts their statement.',people.map(([name,line],i)=>btn(name,()=>{
 show(name,line,clues.map(([label],j)=>btn(label,()=>{
 if(i!==2||j!==4)return show('Objection',i!==2?'That statement still fits the evidence. Who denied having access to the lift?':'The lift needed a staff key. What proves who had one?',[btn('Try again',accuse),btn('Notebook',book)])
 stage=2;save()
 show('Negative recovered','Ren looks at the broken seal in my hand. “She paid me to bring her the roll.” He gives up the key. Upstairs, Vera steps out of the darkroom with a grin. By sunrise, the photograph is on every front page.',[btn('End case',()=>{panel.close();menu()},'primary')],'CASE 01   /   CLOSED')
 panel.lastChild.remove()
 })))
 })))
}
panel.oncancel=e=>{if(stage===2){e.preventDefault();panel.close();menu()}}
menu()
