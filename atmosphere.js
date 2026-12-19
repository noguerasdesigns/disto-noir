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
 const screen=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const px=new T.Vector2()
 function resize(){
 frame.setSize(innerWidth,innerHeight);px.set(1/innerWidth,1/innerHeight)
 }
 resize();addEventListener('resize',resize)
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{pic:{value:frame.texture},px:{value:px}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D pic; uniform vec2 px;varying vec2 v;
 void main(){
 vec3 c=texture2D(pic,v).rgb;
 vec3 haze=vec3(0.);
 for(int i=0;i<12;++i){
 float a=float(i)*2.4;
 vec2 delta=vec2(cos(a),sin(a))*px;
 vec3 sampleC=texture2D(pic,v+delta*(2.+float(i)*1.38)).rgb;
 haze+=max(sampleC-.23,0.)*.047;
 }
 c=(c+haze)*vec3(1.12,1.,1.15);
 c=pow(max(c,vec3(.0001)),vec3(.482));
 c*=1.11-.82*dot(v-.5,v-.5);
 c+=.024*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5);
 gl_FragColor=vec4(c,1.);
 }` })))
 return (world=city)=>{renderer.setRenderTarget(frame);renderer.render(world,eye);renderer.setRenderTarget(null);renderer.render(screen,camera)}
}
