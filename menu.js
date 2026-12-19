const main=document.querySelector('main')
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
main.innerHTML='<section><h1>DISTO<br><em>NOIR</em></h1><button class="primary" disabled>Loading…</button></section>'
