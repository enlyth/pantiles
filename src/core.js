import * as T from 'three'
import {loadTexture} from './images.js'
import {mobileAssets} from './mobile.js'
import assetUrls from 'virtual:site-assets'
// Only the portable build supplies an in-memory asset table.
if(window.pantilesAssets){
  T.DefaultLoadingManager.setURLModifier(url=>{
    const entry=window.pantilesAssets[url]
    if(!entry)return url
    if(typeof entry==='string')return entry
    const [type,id]=entry,source=document.getElementById(id)
    if(!source)throw Error('Offline asset missing '+url)
    let bytes
    if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(source.textContent)
    else{
      const raw=atob(source.textContent)
      bytes=new Uint8Array(raw.length)
      for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
    }
    source.remove()
    return window.pantilesAssets[url]=URL.createObjectURL(new Blob([bytes],{type}))
  })
}else{
  T.DefaultLoadingManager.setURLModifier(url=>assetUrls[url]??url)
}
export const {PI,cos,sin,abs,max,min,round,hypot}=Math
export const clamp=(x,a=0,b=1)=>max(a,min(x,b))
export const lerp=(a,b,t)=>a+(b-a)*t
export const ramp=(x,a,b)=>clamp((x-a)/(b-a))
export function profile(x,points) {
  let a=points[0]
  for(let i=1;i<points.length;i++){
    const b=points[i]
    if(x<=b[0])return lerp(a[1],b[1],ramp(x,a[0],b[0]))
    a=b
  }
  return a[1]
}
export function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
export const group=()=>new T.Group()
export function place(g,obj,x,y,z,rot=0) {
  g.add(obj); obj.position.set(x,y,z);obj.rotation.y=rot;return obj
}
const colors=new Map(),textures=new Map()
export function paint(color,roughness=.78,metalness=0){
  if(color.isMaterial)return color
  let k=[color,roughness,metalness].join()
  if(!colors.has(k))colors.set(k,new T.MeshStandardMaterial({color,roughness,metalness}))
  return colors.get(k)
}
// A photograph shared by several blocks has one source and one GPU upload.
export function textureFile(path,srgb=true,anisotropy=6){
  const id=(srgb?'color/':'data/')+path
  if(!textures.has(id)){
    const t=loadTexture((mobileAssets&&path.endsWith('.webp')?'./mobile/':'./')+path)
    t.name=path
    if(srgb)t.colorSpace=T.SRGBColorSpace
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=anisotropy
    textures.set(id,t)
  }
  return textures.get(id)
}
export const tex=(name,srgb=true)=>textureFile('textures/'+name,srgb,8)
export function pbr(name,color=0xffffff,strength=.7) {
  return new T.MeshStandardMaterial({map:tex(name+'_diff.webp'),normalMap:tex(name+'_nor_gl.webp',false),normalScale:new T.Vector2(strength,strength),roughness:.86,color})
}
export function mesh(g,geo,c,x=0,y=0,z=0,rot=0){
  return place(g,new T.Mesh(geo,paint(c)),x,y,z,rot)
}
const cube=new T.BoxGeometry(),cylinders={}
export function box(g,c,x,y,z,w,h,d,rot=0){
  const o=mesh(g,cube,c,x,y,z,rot); o.scale.set(w,h,d);return o
}
export function cyl(g,c,x,y,z,rb,rt,h,n=16) {
  let k=[rb,rt,h,n].join()
  return mesh(g,cylinders[k]??=new T.CylinderGeometry(rt,rb,h,n),c,x,y,z)
}
export function bar(g,c,a,b,r,n=8){
  const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p);p.lerp(q,.5)
  const o=cyl(g,c,p.x,p.y,p.z,1,1,1,n);o.scale.set(r,v.length(),r)
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o
}
export function buffers(v,i,u,n,c){
  const b=new T.BufferGeometry()
  b.setAttribute('position', new T.Float32BufferAttribute(v,3))
  b.setAttribute('uv', new T.Float32BufferAttribute(u,2))
  b.setIndex(i)
  if(n)b.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  else b.computeVertexNormals()
  if(c)b.setAttribute('color',new T.Float32BufferAttribute(c,3))
  return b
}
