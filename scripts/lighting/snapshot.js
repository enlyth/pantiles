import * as T from 'three'
import {world} from '../../src/world.js'

// One scalar diffuse reflectance per triangle. This keeps the ray data
// independent of all runtime textures. Translucent glazing transmits light.
export async function snapshot(){
  const scene=world(),maps=new Map()
  scene.updateMatrixWorld()
  scene.traverse(o=>{const m=o.material;if(m?.map)maps.set(m.map,1)})
  const start=performance.now()
  while([...maps.keys()].some(t=>!t.image)&&performance.now()-start<9000)
    await new Promise(r=>setTimeout(r,35))
  const swatch=document.createElement('canvas')
  swatch.width=swatch.height=16
  const ctx=swatch.getContext('2d',{willReadFrequently:true})
  for(const t of maps.keys()){
    if(!t.image?.width||t.isDataTexture)continue
    ctx.clearRect(0,0,16,16)
    ctx.drawImage(t.image,0,0,16,16)
    const a=ctx.getImageData(0,0,16,16).data
    let value=0,count=0
    for(let k=0;k<a.length;k+=4)if(a[k+3]>20){
      value+=Math.pow((a[k]*.27+a[k+1]*.63+a[k+2]*.10)/255,2.22);count++
    }
    if(count)maps.set(t,value/count)
  }
  const lights=[],area=new T.Vector3(),edge=new T.Vector3()
  const p=new T.Vector3(),q=new T.Vector3(),r=new T.Vector3()
  const v=new Float32Array(16e6)
  let index=0
  scene.traverseVisible(o=>{
    if(o.userData.intensity){o.getWorldPosition(p);lights.push(p.x,p.y,p.z,o.userData.intensity)}
    if(!o.isMesh)return
    const g=o.geometry,m=o.material
    const type=m.userData.light||m.userData.pubLight
    const power=({street:7,festoon:.045,pendant:1.2,lamp:1.35,lantern:4.8,window:.9,sconce:1.5})[type]
    if(power){
      o.getWorldPosition(p)
      lights.push(p.x,p.y,p.z,power)
    }
    if(m.transparent||power||o.isInstancedMesh||!m.color)return
    const pos=g.attributes.position,ix=g.index,n=ix?ix.count:pos.count
    const {r:R,g:G,b:B}=m.color
    const albedo=Math.min(.78,Math.max(.042,(R*.27+G*.63+B*.1)*(maps.get(m.map)??1)))
    const leaf=m.alphaTest>0
    const set=(p,k)=>p.fromBufferAttribute(pos,ix?ix.getX(k):k).applyMatrix4(o.matrixWorld)
    for(let k=0;k<n;k+=3){
      set(p,k);set(q,k+1);set(r,k+2)
      if(p.x < -99||p.x > 128||p.z < -35||p.z > 100)continue
      const a2=area.subVectors(q,p).cross(edge.subVectors(r,p)).lengthSq()
      // Very small details are handled by the contact pass. A leaf card
      // represents an open spray. Thin those cards for the diffuse bake.
      if(a2<.000155||leaf&&(Math.imul(k+o.id,2654435769)>>>0)>8.3e8)continue
      if(index+10>v.length)throw Error('Scene exceeds snapshot capacity')
      p.toArray(v,index);q.toArray(v,index+3);r.toArray(v,index+6)
      v[index+9]=leaf?.17:albedo
      index+=10
    }
  })
  const data=new Float32Array(2+lights.length+index)
  data[0]=lights.length/4;data[1]=index/10
  data.set(lights,2);data.set(v.subarray(0,index),2+lights.length)
  console.log(data[0]+' light sources, '+data[1]+' triangles for indirect illumination')
  await fetch('/snapshot.bin',{method:'POST',body:data})
}
