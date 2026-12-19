import * as T from './three.js'
// Build a continuous coachwork shell from transverse sections. +Z is the nose.
export function carGeometry(type){
 const vertices=[],colors=[],paint=new T.Color()
 const metal=type===0?0x141821:type===1?0x3e1017:0x182347, black=0x060414,glass=0x060623,chrome=0x806684
 function add(g,c,x=0,y=0,z=0,rot=0){
 const h=g.index?g.toNonIndexed():g
 h.rotateZ(rot);h.translate(x,y,z)
 vertices.push(...h.attributes.position.array)
 paint.setHex(c)
 for(let i=0;i<h.attributes.position.count;i++)colors.push(paint.r,paint.g,paint.b)
 }
 function box(x,y,z,w,h,d,c,rot){add(new T.BoxGeometry(w,h,d),c,x,y,z,rot)}
 function line(points,c,r=.012){
 const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
 add(new T.TubeGeometry(path,points.length*2,r,5,false),c)
 }
 function loft(rows,c){
 const vs=[],idx=[]
 for(const row of rows)for(const a of row)vs.push(...a)
 const n=rows[0].length
 for(let j=1;j<rows.length;j++)for(let i=1;i<n;i++){
 const k=j*n+i
 idx.push(k-n-1,k-n,k,k-n-1,k,k-1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(idx);add(g,c)
 }
 const body=[[-2.22,.66,.73],[-2.18,.84,.86],[-2,.91,.92],[-1.53,.94,.95],[-.86,.91,.9],[0,.9,.88],[.86,.91,.87],[1.43,.94,.84],[1.96,.89,.76],[2.16,.82,.689],[2.22,.63,.64]]
 loft(body.map(([z,w,h])=>[[-w*.88,.19,z],[-w,.42,z],[-w,h-.13,z],[-w*.92,h-.032,z],[-w*.72,h,z],[0,h+.022,z],[w*.72,h,z],[w*.92,h-.032,z],[w,h-.13,z],[w,.42,z],[w*.88,.19,z]]),metal)
 const top=type===1?1.29:1.47
 const cab=[[-1.75,.84,.941],[-1,.696,top-.045],[-.68,.68,top],[.04,.67,top],[.25,.68,top-.04],[1.03,.828,.88]]
 loft(cab.map(([z,w,h])=>[[-.866,.855,z],[-w,h,z],[0,h+.05,z],[w,h,z],[.866,.855,z]]),glass)
 loft(cab.slice(1,-1).map(([z,w,h])=>[[-w-.02,h-.008,z],[-w*.9,h+.043,z],[0,h+.065,z],[w*.9,h+.043,z],[w+.02,h-.008,z]]),metal)
 for(let s of [-1,1]){
 line(cab.map(([z,w,h])=>[s*w,h,z]),metal,.044)
 line([[-.855*s,.9,-1.77],[-.683*s,top,-.71]],metal,.055)
 line([[s*.674,top,-.31],[s*.88,.88,-.23]],black,.043)
 line(body.map(([z,w,h])=>[s*(w+.01),h-.13,z]),s<0?0xfa2357:0x8568a9,.015)
 line([[s*.88,.89,-1.7],[s*.876,.866,0],[s*.85,.86,1]],chrome)
 line([[s*.93,.76,-.22],[s*.917,.51,-.23],[s*.882,.24,-.29]],black)
 box(s*.925,.711,-.106,.04,.046,.168,chrome)
 box(s*.93,.955,.69,.23,.105,.16,metal)
 for(let z of [-1.425,1.403]){
 const wheel=(r,l,x,c)=>add(new T.CylinderGeometry(r,r,l,24),c,s*x,.35,z,Math.PI/2)
 wheel(.349,.247,.845,0x030209);wheel(.234,.028,.97,chrome);wheel(.206,.03,.98,black);wheel(.071,.04,.99,chrome)
 for(let i=0;i<7;i++){
 const a=i*2*Math.PI/7
 line([[s*1,.35,z],[s*1,.35+.207*Math.cos(a),z+.207*Math.sin(a)]],chrome,.018)
 }
 const arc=[]
 for(let i=0;i<=12;i++)arc.push([s*.949,.35+.373*Math.sin(i*Math.PI/12),z+.373*Math.cos(i*Math.PI/12)])
 line(arc,metal,.032)
 }
 for(let j of [.528,.74]){
 add(new T.CylinderGeometry(.12,.12,.115,20).rotateX(Math.PI/2),chrome,j*s,.572,2.17)
 add(new T.CylinderGeometry(.09,.09,.12,20).rotateX(Math.PI/2),0xceffff,j*s,.572,2.185)
 }
 box(s*.565,.649,-2.205,.53,.127,.043,0xff1641)
 }
 box(0,.2,2.118,1.64,.14,.13,black)
 box(0,.21,-2.10,1.67,.14,.14,black)
 for(const x of [-.63,.63])box(x,.206,2.192,.23,.048,.015,chrome)
 box(0,.43,2.15,1.69,.423,.12,black)
 box(0,.471,-2.156,1.69,.53,.12,metal)
 for(let j=0;j<5;j++)box(0,.433+j*.048,2.224,.81,.016,.025,chrome)
 for(let s of [-1,1]){
 box(0,.278,2.165*s,1.77,.103,.15,chrome)
 box(0,.33,2.257*s,.442,.145,.026,0x856885)
 for(let j=-3;j<=3;j++)box(j*.051,.33,2.274*s,.027,.074,.014,black)
 box(0,.74,-2.21,1.55,.031,.046,0x5d4866)
 box(0,.75,-2.237,.16,.045,.028,chrome)
 }
 if(type===0){
 box(0,1.594,-.32,.48,.149,.173,0xffac22)
 for(let i=-2;i<=2;i++)box(i*.081,1.59,-.226,.038,.076,.016,black)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 return g
}
const carEnv=new T.TextureLoader().load('materials/horizon.jpg');carEnv.colorSpace=T.SRGBColorSpace;carEnv.wrapS=T.MirroredRepeatWrapping
export const enamel=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
enamel.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 N;varying vec3 V;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nN=mat3(instanceMatrix)*normal; V=cameraPosition-(instanceMatrix*vec4(position,1.)).xyz;')
 s.uniforms.environment={value:carEnv}
 s.fragmentShader='uniform sampler2D environment;varying vec3 N;varying vec3 V;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 v=normalize(V);vec3 n=normalize(N);vec3 r=reflect(-v,n);
 float rim=1.-abs(dot(n,v));
 vec2 uv=vec2(atan(r.x,r.z)*.48+.5,.18+r.y*.34);
 vec3 skyline=texture2D(environment,uv).rgb;
 float bands=sin(r.x*12.+r.y*7.);
 if(max(diffuseColor.r,diffuseColor.b)<.65){
 diffuseColor.rgb*=.34+step(.15,r.y)*.71;
 diffuseColor.rgb+=vec3(.4,.005,.04)*smoothstep(.75,1.,bands)*smoothstep(-.01,.35,r.y)*.65+skyline*vec3(.33,.37,.54)*(.12+rim*.44);
 diffuseColor.rgb+=vec3(.009,.011,.021)*step(.38,r.y);
 diffuseColor.rgb+=vec3(.092,.02,.027)*smoothstep(.66,.89,rim);
 if(rim>.94)diffuseColor.rgb*=.04;
 }`)
}
