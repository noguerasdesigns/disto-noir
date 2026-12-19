import * as T from './three.js'
const loader=new T.TextureLoader()
const maps=new Map()
function tex(name){
 if(maps.has(name))return maps.get(name)
 const image=loader.load('materials/'+name+'.jpg')
 image.wrapS=image.wrapT=T.RepeatWrapping
 image.anisotropy=4
 if(!name.endsWith('nor_gl'))image.colorSpace=T.SRGBColorSpace
 maps.set(name,image)
 return image
}
export const cityLights=tex('shanghai_bund')
export const finishes=['red_brick_03','painted_worn_brick','concrete_tile_facade','concrete_wall_004'].map((key,index)=>{
 const mat=new T.MeshPhongMaterial({shininess:28,specular:0x242337})
 const textures={wallAlbedo:tex(key+'_Diffuse'),wallN:tex(key+'_nor_gl'),trimAlbedo:tex('metal_plate_Diffuse'),trimN:tex('metal_plate_nor_gl'),shop:tex(['warm_bar','comfy_cafe','cinema_lobby','comfy_cafe'][index]),room:tex('hotel_room'),streetView:cityLights}
 mat.onBeforeCompile=s=>{
 for(const [k,v] of Object.entries(textures))s.uniforms[k]={value:v}
 s.uniforms.repeatMetres={value:[1.8,2.5,3.4,2.8][index]}
 const shared='varying vec3 wp,wn,size3; varying vec2 localUV; varying float kind;\n'
 s.vertexShader=shared+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 wp=(instanceMatrix*vec4(position,1.)).xyz;wn=normal;
 size3=vec3(instanceMatrix[0].x,instanceMatrix[1].y,instanceMatrix[2].z);
 localUV=uv;kind=floor(instanceColor.r*.5);
 `)
 s.fragmentShader=shared+`
 uniform sampler2D wallAlbedo,wallN,trimAlbedo,trimN,shop,room,streetView;
 uniform float repeatMetres;
 vec2 envUv(vec3 d){return vec2(atan(d.x,d.z)*.159155+.5,asin(clamp(d.y,-1.,1.))*.31831+.5);}
 `+s.fragmentShader.replace('#include <color_fragment>',`
 vec3 tint=vColor.rgb-vec3(kind*2.,0.,0.);
 vec3 axis=abs(wn.x)>.5?vec3(0.,0.,-wn.x):abs(wn.z)>.5?vec3(wn.z,0.,0.):vec3(1.,0.,0.);
 vec3 up=cross(wn,axis);
 vec2 st=vec2(dot(wp,axis),dot(wp,up))/repeatMetres;
 vec3 roughN=vec3(0.,0.,1.);
 if(kind<1.5){
 vec3 albedo=kind>.5?texture2D(wallAlbedo,st).rgb:texture2D(trimAlbedo,st*2.).rgb;
 roughN=(kind>.5?texture2D(wallN,st):texture2D(trimN,st*2.)).xyz*2.-1.;
 diffuseColor.rgb=tint*(.23+albedo*3.7);
 if(kind>.5)diffuseColor.rgb+=albedo*.075;
 if(max(tint.r,tint.b)>.68)totalEmissiveRadiance+=tint*.79;
 }else{
 vec3 view=normalize(wp-cameraPosition);
 vec3 dir=vec3(dot(view,axis),dot(view,up),max(.09,-dot(view,wn)));
 vec2 wh=vec2(dot(abs(axis),size3),size3.y);
 vec3 origin=vec3((localUV-.5)*wh,0.);
 vec3 extent=vec3(wh*.5,kind<2.5?3.5:2.5);
 vec3 dist=(sign(dir)*extent-origin)/(dir+vec3(.00001));
 vec3 hit=origin+dir*min(min(abs(dist.x),abs(dist.y)),dist.z);
 vec2 inside=envUv(normalize(hit-vec3(0.,0.,.65)));
 vec3 picture=kind<2.5?texture2D(shop,inside).rgb:texture2D(room,inside).rgb;
 vec3 refl=reflect(view,wn);
 vec3 glint=texture2D(streetView,envUv(refl)).rgb;
 float fresnel=pow(1.-abs(dot(view,wn)),3.);
 vec3 light=kind<2.5?vec3(.38,.24,.47):kind<3.5?tint*.81:vec3(.014,.016,.045);
 totalEmissiveRadiance+=picture*light*(1.-.75*fresnel)+glint*vec3(.07,.11,.23)*(.31+fresnel);
 diffuseColor.rgb=vec3(.013,.014,.028);
 }
 float distSign=length(vec2(mod(wp.z,16.)-4.,wp.y-4.));
 vec3 hue=wp.x<0.?vec3(.085,.008,.24):vec3(.25,.001,.044);
 totalEmissiveRadiance+=diffuseColor.rgb*hue*max(0.,2.5-distSign*.5);
 `).replace('#include <normal_fragment_maps>',`
 vec3 grain=(axis*roughN.x+up*roughN.y)*.84;
 normal=normalize(normal+mat3(viewMatrix)*grain);
 `)
 }
 return mat
})
