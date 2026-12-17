import * as T from 'three'
import {mobile} from './mobile.js'

// Preserve a few local bounds inside larger material batches. An object
// stays intact, including its normals and UVs, and the original order is
// unchanged. A shop doorway and the street beyond can then be clipped
// independently, even if they share the same brick or timber material.
function sections(obj,parts){
  if(parts.length<2)return
  const repeated=obj.isInstancedMesh
  const weight=repeated?(obj.geometry.index?.count??obj.geometry.attributes.position.count):1
  const n=repeated?obj.count:obj.geometry.index.count
  const shape=repeated?obj:obj.geometry
  if(n*weight<4500||shape.boundingSphere.radius<3.5)return
  const runs=[],bounds=new T.Box3(),block=new T.Box3(),span=new T.Vector3()
  let count=0
  for(const part of parts){
    const g=part.geometry
    bounds.copy(g.boundingBox).applyMatrix4(part.matrixWorld)
    if(count*weight>=1128){
      const size=bounds.getCenter(span)
      const dx=Math.max(block.min.x-size.x,size.x-block.max.x,0)
      const dz=Math.max(block.min.z-size.z,size.z-block.max.z,0)
      if(dx*dx+dz*dz>6.25||count*weight>=5256){
        runs.push({box:block.clone().expandByScalar(.085),count})
        block.makeEmpty()
        count=0
      }
    }
    block.union(bounds)
    count+=repeated?1:g.index?.count??g.attributes.position.count
  }
  if(runs.length){
    runs.push({box:block.expandByScalar(.085),count})
    obj.userData.sections=runs
  }
}

// Retain UVs, per-vertex tint and material properties while combining geometry by street
// section. Repeated parts (window bars, ironwork, chair legs) use one instance buffer.
export function batch(root){
  const result=new T.Group(),buckets=new Map(),mats=new Map(),lamps=new Map()
  const center=new T.Vector3(),size=new T.Vector3(),temp=new T.Box3()
  root.updateMatrixWorld(true)
  let count=0
  root.traverse(o=>{
    if(!o.isMesh)return
    count++
    const geo=o.geometry,m=o.material
    if(m.userData.light==='festoon'&&m.isMeshBasicMaterial){
      const key=geo.id+'/'+m.id+'/'+Math.floor(o.matrixWorld.elements[12]/36)
      if(!lamps.has(key))lamps.set(key,[])
      lamps.get(key).push(o)
      return
    }
    if(o.isInstancedMesh||!m.isMeshStandardMaterial||m.transparent||m.onBeforeCompile!==T.Material.prototype.onBeforeCompile){
      const copy=o.clone()
      copy.customDepthMaterial=o.customDepthMaterial
      copy.receiveShadow=true;copy.matrix.copy(o.matrixWorld);copy.matrixAutoUpdate=false
      result.add(copy);return
    }
    if(!geo.boundingBox)geo.computeBoundingBox()
    temp.copy(geo.boundingBox).applyMatrix4(o.matrixWorld)
    temp.getCenter(center);temp.getSize(size)
    const span=Math.max(size.x,size.y,size.z)
    const detail=span<.18?1:0
    const mapped=!!(m.map||m.normalMap)
    const key=[m.map?.id,m.normalMap?.id,m.roughnessMap?.id,m.normalScale.x,m.side,m.alphaTest,
      Math.round(m.metalness*6),Math.round(m.roughness*6),m.emissive.getHex(),m.emissiveIntensity,m.envMapIntensity,
      m.userData.sash,m.userData.light,m.userData.pubLight,m.userData.indoorLamp,m.userData.paving].join('/')
    if(!mats.has(key)){
      const mat=m.clone();mat.color.set(0xffffff);mat.vertexColors=true;mats.set(key,mat)
    }
    const tile=detail?15:mapped?42:24
    const bin=[key,detail,Math.floor(center.x/tile),Math.floor(center.z/30)].join('-')
    if(!buckets.has(bin))buckets.set(bin,{m:mats.get(key),detail,parts:new Map()})
    const parts=buckets.get(bin).parts
    if(!parts.has(geo))parts.set(geo,[])
    parts.get(geo).push(o)
  })
  // The strings of bulbs share an emissive colour and cast no shadows.
  for(const strand of lamps.values()){
    const {geometry,material}=strand[0]
    const lights=new T.InstancedMesh(geometry,material,strand.length)
    strand.forEach((o,i)=>lights.setMatrixAt(i,o.matrixWorld))
    lights.computeBoundingSphere()
    result.add(lights)
  }
  function emit(obj,d,parts){
    obj.castShadow=obj.receiveShadow=true
    obj.userData.detail=d
    obj.computeBoundingSphere?.()
    if(!obj.isInstancedMesh)obj.geometry.computeBoundingSphere()
    sections(obj,parts)
    result.add(obj)
  }
  const p=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3()
  const imats=new Map()
  for(const {m,parts,detail} of buckets.values()){
    let nv=0,ni=0
    const rest=[]
    for(const [geo,items] of parts){
      // Fold short runs of simple shapes into the shared material draw.
      // On phones prefer the smaller buffers of separate instance draws.
      const count=geo.attributes.position.count
      if(items.length>=10&&(mobile||items.length*count>=1100)&&!geo.attributes.color&&!m.userData.sash){
        if(!imats.has(m)){const mat=m.clone();mat.vertexColors=false;imats.set(m,mat)}
        const obj=new T.InstancedMesh(geo,imats.get(m),items.length)
        items.forEach((o,i)=>{obj.setMatrixAt(i,o.matrixWorld);obj.setColorAt(i,o.material.color)})
        emit(obj,detail,items)
      }else{
        for(const o of items){rest.push(o);nv+=count;ni+=geo.index?.count??count}
      }
    }
    if(!nv)continue
    const v=new Float32Array(nv*3),uv=new Float32Array(nv*2)
    // Keep positions and repeating UVs at full precision. Normals have
    // unit length, while material tints may exceed one in bright signs.
    const norm=mobile?new Int8Array(nv*3):new Float32Array(nv*3)
    const colors=mobile?new T.Float16BufferAttribute(nv*3,3):new T.BufferAttribute(new Float32Array(nv*3),3)
    const sash=m.userData.sash?new Float32Array(nv*3):null
    const ix=nv>65534?new Uint32Array(ni):new Uint16Array(ni)
    let i=0,k=0
    for(const o of rest){
      const {position,normal,color,uv:t}=o.geometry.attributes
      const mat=o.matrixWorld,rgb=o.material.color,idx=o.geometry.index
      if(sash){
        // Each flat sash is one unit plane with an independent transform.
        // Preserve its metric width, height and stable variation across a batch.
        const e=mat.elements
        const seed=Math.abs(Math.sin(e[12]*51.96+e[13]*13.63+e[14]*29.82)*273.84)%1
        const info=[Math.hypot(e[0],e[1],e[2]),Math.hypot(e[4],e[5],e[6]),seed]
        for(let j=0;j<position.count;j++)sash.set(info,(i+j)*3)
      }
      nm.getNormalMatrix(mat)
      const count=idx?idx.count:position.count,neg=mat.determinant()<0
      for(let j=0;j<count;j++){
        const q=neg?j-j%3+2-j%3:j
        ix[k++]=i+(idx?idx.array[q]:q)
      }
      // Bulk-copy UVs and read ordinary float attributes directly. Packed
      // colour and normal streams still need Three's normalization.
      const fastUV=t&&!t.normalized&&!t.isInterleavedBufferAttribute&&!t.isFloat16BufferAttribute
      if(fastUV)uv.set(t.array,2*i)
      const xyz=!position.normalized&&!position.isInterleavedBufferAttribute&&!position.isFloat16BufferAttribute&&position.array
      const normals=normal&&!normal.normalized&&!normal.isInterleavedBufferAttribute&&!normal.isFloat16BufferAttribute&&normal.array
      for(let j=0;j<position.count;j++,i++){
        // Keep writes into these packed Float32 arrays local. Vector3's
        // generic toArray also receives normal JS arrays during the build.
        const a=i*3
        if(xyz)p.fromArray(xyz,3*j)
        else p.fromBufferAttribute(position,j)
        p.applyMatrix4(mat)
        v[a]=p.x;v[a+1]=p.y;v[a+2]=p.z
        if(normal){
          if(normals)n.fromArray(normals,3*j)
          else n.fromBufferAttribute(normal,j)
          n.applyNormalMatrix(nm)
          if(mobile){
            norm[a]=Math.round(n.x*127);norm[a+1]=Math.round(n.y*127);norm[a+2]=Math.round(n.z*127)
          }else{norm[a]=n.x;norm[a+1]=n.y;norm[a+2]=n.z}
        }
        if(t&&!fastUV){uv[i*2]=t.getX(j);uv[i*2+1]=t.getY(j)}
        colors.setXYZ(i,rgb.r*(color?color.getX(j):1),rgb.g*(color?color.getY(j):1),rgb.b*(color?color.getZ(j):1))
      }
    }
    const b=new T.BufferGeometry()
    b.setAttribute('position',new T.BufferAttribute(v,3))
    b.setAttribute('uv',new T.BufferAttribute(uv,2))
    b.setAttribute('normal',new T.BufferAttribute(norm,3,mobile))
    b.setAttribute('color',colors)
    if(sash)b.setAttribute('sash',new T.BufferAttribute(sash,3))
    b.setIndex(new T.BufferAttribute(ix,1))
    emit(new T.Mesh(b,m),detail,rest)
  }
  console.info('Static scene',count,'parts in',result.children.length,'batches')
  return result
}
