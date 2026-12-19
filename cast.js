import * as T from './three.js'
// Anatomical sections: height, half width, half depth, forward offset.
function pedestrian(style){
 const verts=[],colors=[],tone=new T.Color()
 function add(g,c){
 const v=g.index?g.toNonIndexed():g
 verts.push(...v.attributes.position.array);tone.setHex(c)
 for(let j=0;j<v.attributes.position.count;j++)colors.push(tone.r,tone.g,tone.b)
 }
 function oval(x,y,z,w,h,d,c){
 add(new T.SphereGeometry(1,16,10).scale(w,h,d).translate(x,y,z),c)
 }
 function bone(a,b,r1,r2,c){
 const start=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(start)
 const g=new T.CylinderGeometry(r2,r1,v.length(),12)
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
 add(g.translate(...start.lerp(end,.5).toArray()),c)
 }
 function form(rows,c){
 const points=[],idx=[]
 rows.forEach(([y,w,d,z=0],j)=>{
 for(let i=0;i<24;i++){
 const a=i*Math.PI/12,k=j*24+i,l=j*24+(i+1)%24
 points.push(w*Math.sin(a),y,z+d*Math.cos(a))
 if(j)idx.push(k-24,l-24,k,k,l-24,l)
 }
 })
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(idx);add(g,c)
 }
 const coat=[0x1e2433,0x8a1725,0x394353][style],dark=0x0a0c17,skin=0xa4776c,trim=0x586077
 for(let s of [-1,1]){
 const hip=[s*.093,.96,0],knee=[s*.114,.535,s*.046],foot=[s*.148,.12,s*.075]
 bone(hip,knee,.098,.069,0x1c1f2a);oval(...knee,.072,.077,.077,dark)
 bone(knee,foot,.073,.046,0x181a29);bone(foot,[foot[0],.31,foot[2]],.065,.074,dark)
 oval(foot[0],.065,foot[2]+.045,.076,.066,.147,dark)
 oval(foot[0],.027,foot[2]+.045,.078,.027,.15,trim)
 const shoulder=[s*.213,1.435,0],elbow=[s*.288,1.158,-.052],wrist=[s*.237,.965,.11]
 oval(...shoulder,.089,.089,.10,coat)
 bone(shoulder,elbow,.088,.067,coat);oval(...elbow,.071,.074,.069,coat)
 bone(elbow,wrist,.073,.05,coat)
 bone([s*.246,1.007,.075],wrist,.059,.053,dark)
 oval(...wrist,.041,.07,.045,dark)
 for(let i=0;i<4;i++)oval(wrist[0],.902,.083+i*.019,.021,.041,.012,dark)
 }
 oval(0,.959,0,.19,.123,.125,dark)
 form([[style===0?.62:.953,.223,.16,-.018],[1.12,.163,.115],[1.34,.214,.14],[1.452,.239,.113],[1.521,.103,.102],[1.525,0,0]],coat)
 bone([0,1.49,0],[0,1.65,0],.074,.076,skin)
 form([[1.54,.067,.078],[1.6,.123,.11,-.015],[1.7,.128,.126,-.01],[1.8,.112,.119,-.02],[1.852,.072,.077,-.01],[1.87,0,0]],dark)
 form([[1.56,.045,.055,.07],[1.62,.087,.091,.047],[1.7,.095,.105,.036],[1.769,.092,.091,.028],[1.804,0,0]],skin)
 oval(0,1.711,.108,.105,.04,.051,dark)
 oval(0,1.71,.152,.082,.007,.009,style===1?0x79c7ff:0xff2331)
 oval(0,1.626,.121,.085,.062,.037,0x141827)
 form([[1.42,.138,.114],[1.553,.168,.145],[1.568,.157,.127]],coat)
 for(const s of [-1,1]){
 bone([s*.14,1.536,.087],[0,1.262,.144],.026,.014,trim)
 for(let k=0;k<4;k++)oval(s*.042,.998+.07*k,.132,.009,.009,.008,trim)
 }
 const out=new T.BufferGeometry()
 out.setAttribute('position',new T.Float32BufferAttribute(verts,3));out.setAttribute('color',new T.Float32BufferAttribute(colors,3));out.computeVertexNormals()
 return out
}
export function locals(scene){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const people=[0,1,2].map(i=>new T.InstancedMesh(pedestrian(i),mat,128))
 for(let p of people){scene.add(p);p.count=0;p.frustumCulled=false}
 const m=new T.Matrix4()
 return (x,z)=>{
 for(const p of people)p.count=0
 for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){
 for(const [dx,dz,id,angle] of [[-5.08,-9,0,.47],[5,-16.5,1,-.92],[-5,-32,2,1.5]]){
 const X=i*80+dx,Z=j*80+dz
 if(Math.hypot(X-x,Z-z)>70)continue
 const p=people[id];p.setMatrixAt(p.count++,m.makeRotationY(angle).setPosition(X,.154,Z))
 }
 }
 for(const p of people)p.instanceMatrix.needsUpdate=true
 }
}
