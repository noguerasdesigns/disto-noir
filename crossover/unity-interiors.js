import * as T from '../three.js'
import {GLTFLoader} from './GLTFLoader.js'
import {MeshoptDecoder} from './meshopt_decoder.module.js'

const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const cache=new Map()

export function loadUnityInterior(key){
 if(!cache.has(key)){
  const file=new URL('./unity/'+key+'.glb',import.meta.url)
  const layout=new URL('./unity/'+key+'.json',import.meta.url)
  cache.set(key,Promise.all([
   loader.loadAsync(file.href),
   fetch(layout).then(response=>{
    if(!response.ok)throw Error('Unity layout could not load '+key)
    return response.json()
   })
  ]))
 }
 return cache.get(key).then(([asset,layout])=>{
  const group=asset.scene.clone(true)
  const lights=[]
  group.traverse(node=>{if(node.isLight)lights.push(node)})
  lights.sort((a,b)=>b.intensity-a.intensity)
  lights.forEach((lamp,i)=>{
   if(i>=5)lamp.removeFromParent()
   else {lamp.intensity=Math.min(42,lamp.intensity);lamp.castShadow=false}
  })
  group.updateMatrixWorld(true)
  const bounds=new T.Box3().setFromObject(group)
  if(bounds.max.z>layout.depth*.65&&bounds.min.z>-layout.depth*.3)group.rotation.y=Math.PI
  group.scale.set(13/layout.width,4.4/layout.height,16/layout.depth)
  return {group,colliders:layout.hulls.map(o=>({x:o.x*13/layout.width,z:o.z*16/layout.depth,w:o.w*13/layout.width,d:o.d*16/layout.depth}))}
 })
}
