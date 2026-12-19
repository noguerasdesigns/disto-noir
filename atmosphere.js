import * as T from './three.js'
export function skyline(scene){
 const panorama=new T.TextureLoader().load('materials/horizon.jpg')
 panorama.colorSpace=T.SRGBColorSpace
 panorama.wrapS=T.MirroredRepeatWrapping
 const sky=new T.Mesh(new T.SphereGeometry(115,64,32),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{panorama:{value:panorama}},
 vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 p;uniform sampler2D panorama;
 void main(){
 vec3 d=normalize(p);
 float u=atan(d.x,-d.z)*.63661977+.716;
 float v=asin(d.y)*.815+.04;
 vec3 art=texture2D(panorama,vec2(u,v)).rgb;
 gl_FragColor=vec4(mix(art*1.45,vec3(.004,.001,.015),smoothstep(.68,.97,v)),1.);
 #include <colorspace_fragment>
 }`}))
 sky.renderOrder=-20;scene.add(sky)
 return p=>sky.position.copy(p)
}
export function cinema(renderer,city,eye){
 const frame=new T.WebGLRenderTarget(1,1,{colorSpace:T.SRGBColorSpace,samples:2})
 frame.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
 const screen=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const px=new T.Vector2()
 function resize(){
 frame.setSize(innerWidth,innerHeight);px.set(1/innerWidth,1/innerHeight)
 }
 resize();addEventListener('resize',resize)
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{pic:{value:frame.texture},px:{value:px},depth:{value:frame.depthTexture}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D pic,depth; uniform vec2 px;varying vec2 v;
 void main(){
 vec3 original=texture2D(pic,v).rgb;
 float z=texture2D(depth,v).r;
 float depthEdge=0.,inkEdge=0.;
 vec3 haze=vec3(0.);
 for(int i=0;i<8;++i){
 float a=float(i)*.7854;
 vec2 d=vec2(cos(a),sin(a))*px;
 vec3 n=texture2D(pic,v+d*1.25).rgb;
 depthEdge=max(depthEdge,max(0.,texture2D(depth,v+d*1.35).r-z));
 inkEdge=max(inkEdge,length(n-original));
 haze+=max(texture2D(pic,v+d*8.).rgb-.31,0.)*.052;
 }
 vec3 c=pow(max(original,vec3(.0001)),vec3(.48));
 float lum=dot(c,vec3(.299,.587,.114));
 float band=floor(lum*8.+.5)/8.;
 c*=mix(1.,band/max(.04,lum),.30);
 c=max(vec3(0.),(c-.09)*vec3(1.34,1.12,1.36));
 float edge=max(smoothstep(.00045,.004,depthEdge)*.83,smoothstep(.094,.47,inkEdge)*.48);
 c=mix(c,vec3(.019,.009,.043),edge*(1.-.72*smoothstep(.5,.8,lum)));
 vec2 p=gl_FragCoord.xy;
 float stipple=sin((p.x+p.y)*1.49)*sin((p.x-p.y)*1.49);
 float hatching=smoothstep(.62,.96,sin((p.x+p.y)*1.74));
 c*=1.-(.148*hatching+.12*stipple)*smoothstep(.04,.18,lum)*(1.-smoothstep(.23,.49,lum));
 c+=haze*vec3(1.01,.59,1.12);
 c*=1.13-.87*dot(v-.5,v-.5);
 gl_FragColor=vec4(c,1.);
 }` })))
 return (world=city)=>{renderer.setRenderTarget(frame);renderer.render(world,eye);renderer.setRenderTarget(null);renderer.render(screen,camera)}
}
