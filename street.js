import * as T from './three.js'
export function streets(city){
 const road=new T.Mesh(new T.PlaneGeometry(1700,1700).rotateX(-Math.PI/2),new T.ShaderMaterial({
 vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 p;
 float n(vec2 x){vec3 q=fract(x.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 void main(){
 vec2 q=abs(mod(p.xz+20.,40.)-20.);
 float f=min(q.x,q.y),l=max(q.x,q.y),dist=distance(p,cameraPosition);
 float a=n(floor(p.xz*118.)),b=n(floor(p.xz*30.));
 vec3 c=vec3(.024,.028,.043)*(.69+a*.38+b*.18);
 if(l>6.9&&((f<.053&&fract(l*.27)<.55)||abs(f-3.95)<.05))c=vec3(.29,.29,.27)*(.62+a*.38);
 if(abs(l-5.55)<.95&&f<3.8&&fract(f*1.35)<.56)c=vec3(.24,.25,.27)*(.5+a*.45);
 if(f>4.16)c*=.4;
 if(abs(f-3.78)<.115&&fract(l*.1)<.05)c*=.22;
 c*=.78+.18*cos(l*.48);
 gl_FragColor=vec4(mix(c,vec3(.008,.012,.031),smoothstep(18.,97.,dist)),1.);
 #include <colorspace_fragment>
 }`}))
 city.add(road)
 const mat=new T.MeshBasicMaterial({color:0x535964})
 mat.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=(instanceMatrix*vec4(position,1.)).xyz;')
 s.fragmentShader='varying vec3 wp;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 vec2 st=fract(wp.xz*.8);
 float edge=min(st.x,st.y);
 float curb=min(abs(mod(wp.x+20.,40.)-20.),abs(mod(wp.z+20.,40.)-20.));
 float v=fract(sin(dot(floor(wp.xz*78.),vec2(12.84,54.2)))*43758.5);
 diffuseColor.rgb*=.45+v*.23;
 if(edge<.014)diffuseColor.rgb*=.4;
 if(curb<4.55)diffuseColor.rgb*=1.7;
 if(wp.y<.14)diffuseColor.rgb*=.3;
 if(curb>5.7)diffuseColor.rgb*=.49;
 `)
 }
 return mat
}
export function tree(){
 const verts=[],cols=[],c=new T.Color()
 let seed=3
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 function append(g,color){
 const h=g.index?g.toNonIndexed():g
 verts.push(...h.attributes.position.array);c.setHex(color)
 for(let i=0;i<h.attributes.position.count;i++)cols.push(c.r,c.g,c.b)
 }
 function branch(a,b,r){
 const v=b.clone().sub(a)
 const g=new T.CylinderGeometry(r*.52,r,v.length(),7)
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
 append(g.translate(...a.clone().lerp(b,.5).toArray()),0x302931)
 }
 branch(new T.Vector3(),new T.Vector3(.08,2.9,0),.16)
 for(let i=0;i<10;i++){
 const a=i*2.4,r=1.25-i*.08
 const t=new T.Vector3(Math.cos(a)*r,2.93+i*.245,Math.sin(a)*r)
 branch(new T.Vector3(.06,1.79+i*.115,0),t,.081)
 for(let k=0;k<4;k++){
 const x=t.x+rand()-.5,y=t.y+rand()*.6,z=t.z+rand()-.5
 const g=new T.IcosahedronGeometry(.43+rand()*.39,0)
 append(g.scale(1,.8,1).rotateY(rand()*6).translate(x,y,z),[0x1e3032,0x344841,0x233532,0x152729][k])
 }
 for(let k=0;k<60;k++){
 const dx=rand()*2-1,dz=rand()*2-1
 const g=new T.PlaneGeometry(.16,.29)
 append(g.rotateX(rand()*5).rotateY(rand()*6).translate(t.x+dx,t.y+rand(),t.z+dz),k%2?0x344a42:0x15271f)
 }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.computeVertexNormals()
 return g
}
