import * as T from 'three'

// Keep the original tiles for the visibility pass. They share one draw
// whenever they instance the same geometry and material. Only repack a
// suffix when a tile enters the view or its visible prefix changes.
function instanceGroup(world,parts,replaced){
  const source=parts[0].o
  const capacity=parts.reduce((n,{o})=>n+(o.count??1),0)
  const mesh=new T.InstancedMesh(source.geometry,source.material,capacity)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  if(source.instanceColor){
    mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(capacity*3),3)
    mesh.instanceColor.setUsage(T.DynamicDrawUsage)
  }
  mesh.castShadow=source.castShadow
  mesh.receiveShadow=source.receiveShadow
  mesh.renderOrder=source.renderOrder
  mesh.matrixAutoUpdate=mesh.matrixWorldAutoUpdate=false
  mesh.boundingBox=new T.Box3()
  for(const {o,box} of parts){
    mesh.boundingBox.union(box)
    replaced.add(o)
  }
  mesh.boundingSphere=mesh.boundingBox.getBoundingSphere(new T.Sphere())
  world.add(mesh)
  // Precompute views into the original, immutable instance data. In Turbo
  // discard whole occluded runs, including gaps between two visible runs.
  // Preserve the original order so depth ties resolve identically.
  const runs=[]
  for(const part of parts){
    const {o,children}=part
    if(!children){
      runs.push({o})
      continue
    }
    for(const child of children){
      const {start,count}=child
      const slice=(attr,k)=>attr.array.subarray(start*k,(start+count)*k)
      runs.push({o,child,matrices:slice(o.instanceMatrix,16),colors:slice(o.instanceColor,3)})
    }
  }
  const counts=new Uint32Array(runs.length)
  return shown=>{
    let changed=false,count=0
    for(let i=0;i<runs.length;i++){
      const {o,child,matrices,colors}=runs[i]
      let n=0
      if(o.visible){
        if(!child)n=o.count??1
        else if(child.start<o.count&&(!shown||shown(child)))n=child.count
      }
      if(counts[i]!==n){changed=true;counts[i]=n}
      if(!n)continue
      if(changed){
        if(o.isInstancedMesh){
          mesh.instanceMatrix.array.set(matrices??o.instanceMatrix.array,count*16)
          mesh.instanceColor.array.set(colors??o.instanceColor.array,count*3)
        }else mesh.setMatrixAt(count,o.matrixWorld)
      }
      count+=n
    }
    mesh.count=count
    mesh.visible=count>0
    if(changed&&count){
      mesh.instanceMatrix.needsUpdate=true
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
    }
  }
}

function groupInstances(world,items,replaced){
  const groups=new Map(),flat=new Map(),flush=[]
  const normal=new T.Vector3(),point=new T.Vector3()
  for(const part of items){
    const {o,distant}=part,{geometry:g,material:m}=o
    if(distant||!m.isMeshStandardMaterial||o.customDepthMaterial)continue
    let key
    if(o.isInstancedMesh&&o.instanceColor&&o.userData.detail!==undefined&&!m.transparent){
      key=g.id+'/'+m.id
    }else if(!o.isInstancedMesh&&g.type==='PlaneGeometry'&&m.transparent&&!m.depthWrite&&
      m.onBeforeCompile===T.Material.prototype.onBeforeCompile&&o.matrixWorld.determinant()>0){
      // A flat pane shows one face at any angle. Avoid Three's separate
      // front/back passes without affecting curved glass using the same material.
      if(m.side===T.DoubleSide&&!m.forceSinglePass){
        if(!flat.has(m)){
          const single=m.clone()
          single.forceSinglePass=true
          flat.set(m,single)
        }
        o.material=flat.get(m)
      }
      // Group only nearby panes on the same vertical plane so other
      // windows retain their own depth in the transparent sort.
      normal.set(0,0,1).transformDirection(o.matrixWorld)
      if(Math.abs(normal.y)>1e-6)continue
      point.setFromMatrixPosition(o.matrixWorld)
      const along=normal.z*point.x-normal.x*point.z
      key=[g.id,m.id,o.castShadow,o.renderOrder,normal.x.toFixed(6),normal.z.toFixed(6),
        normal.dot(point).toFixed(5),Math.floor(along/9)].join('/')
    }else continue
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(part)
  }
  for(const parts of groups.values()){
    if(parts.length>1)flush.push(instanceGroup(world,parts,replaced))
  }
  return shown=>{for(const update of flush)update(shown)}
}

// The geometry produced by batch() already uses world coordinates.
// Split the original index buffer only on whole object boundaries so
// that each part can be submitted by WEBGL_multi_draw without changing
// the UVs, normals, triangle order or camera-relative depth.
function slice(source,{start,count}){
  const ix=source.index.array.subarray(start,start+count)
  let lo=Infinity,hi=0
  for(let i=0;i<ix.length;i++){
    lo=Math.min(lo,ix[i]);hi=Math.max(hi,ix[i])
  }
  const g=new T.BufferGeometry()
  for(const [key,{array,itemSize:k}] of Object.entries(source.attributes)){
    g.setAttribute(key,new T.BufferAttribute(array.subarray(lo*k,(hi+1)*k),k))
  }
  const indices=new ix.constructor(count)
  for(let i=0;i<count;i++)indices[i]=ix[i]-lo
  g.setIndex(new T.BufferAttribute(indices,1))
  return g
}

// Plain paint, timber and metal often differ only in roughness and metalness.
// Carry those two values on the vertices so that one draw covers them all.
// Leave out anything lit, tagged or patched, as its material can change later.
const varied=['uuid','name','version','roughness','metalness','userData','_listeners']
function finishKey(m){
  if(m.onBeforeCompile!==T.Material.prototype.onBeforeCompile||m.roughnessMap||m.metalnessMap||
    m.emissiveMap||m.emissive.getHex()||Object.values(m.userData).some(v=>v!==undefined))return m
  return Object.keys(m).filter(k=>!varied.includes(k)).sort().map(k=>{
    const v=m[k]
    return k+':'+(v?.isTexture?v.uuid:v?.toArray?v.toArray():JSON.stringify(v))
  }).join('|')
}
function sharedFinish(source){
  const m=source.clone()
  m.customProgramCacheKey=()=>'vertex-finish'
  m.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec2 finish;\nflat varying vec2 vFinish;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n  vFinish=finish;')
    shader.fragmentShader='flat varying vec2 vFinish;\n'+shader.fragmentShader
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=vFinish.x;')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=vFinish.y;')
  }
  return m
}
function withFinish(g,{roughness,metalness}){
  const n=g.attributes.position.count,finish=new Float32Array(n*2)
  for(let i=0;i<n;i++){finish[2*i]=roughness;finish[2*i+1]=metalness}
  const copy=new T.BufferGeometry()
  for(const [key,attribute] of Object.entries(g.attributes))copy.setAttribute(key,attribute)
  copy.setAttribute('finish',new T.BufferAttribute(finish,2))
  copy.setIndex(g.index)
  return copy
}

export function groupSurfaces(world,items){
  const groups=new Map(),keys=new Map(),replaced=new Set()
  const flush=groupInstances(world,items,replaced)
  const depth=new T.MeshDepthMaterial()
  depth.onBeforeCompile=shader=>{shader.vertexShader='#undef USE_BATCHING\n'+shader.vertexShader}
  for(const part of items){
    const {o}=part,m=o.material
    if(o.isInstancedMesh||o.userData.detail===undefined||m.transparent||!m.isMeshStandardMaterial)continue
    // Keep alpha-tested leaves and the rain mask in their separate
    // draws. Both depend on pixel derivatives at subpixel boundaries.
    if(m.alphaTest||m.userData.paving)continue
    if(!keys.has(m))keys.set(m,finishKey(m))
    const key=keys.get(m)
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(part)
  }
  for(const parts of groups.values()){
    if(parts.length<2)continue
    const mixed=parts.some(({o})=>o.material!==parts[0].o.material)
    const material=mixed?sharedFinish(parts[0].o.material):parts[0].o.material
    let n=0,nv=0,ni=0
    for(const {o,children} of parts){
      nv+=o.geometry.attributes.position.count
      ni+=o.geometry.index.count
      n+=children?.length||1
    }
    const mesh=new T.BatchedMesh(n,nv,ni,material)
    mesh.perObjectFrustumCulled=false
    mesh.sortObjects=false
    mesh.castShadow=mesh.receiveShadow=true
    mesh.customDepthMaterial=depth
    mesh.matrixAutoUpdate=mesh.matrixWorldAutoUpdate=false
    const state=mesh.userData
    state.indices=ni
    // The static positions need no per-vertex matrix texture reads.
    // Keep the same world-space transform in the sun shadow pass.
    const original=material.onBeforeCompile
    material.onBeforeCompile=function(shader,renderer){
      original.call(this,shader,renderer)
      shader.vertexShader='#undef USE_BATCHING\n'+shader.vertexShader
    }
    // Visibility already measured each part in the same coordinates as
    // this mesh. Reuse those conservative bounds without rescanning each
    // triangle to compute a second set for Three's frustum test.
    const bounds=new T.Box3()
    for(const part of parts){
      bounds.union(part.box)
      const {o,children}=part
      const blocks=children||[part]
      for(const block of blocks){
        let g=children?slice(o.geometry,block):o.geometry
        if(mixed)g=withFinish(g,o.material)
        block.id=mesh.addInstance(mesh.addGeometry(g))
        block.count=g.index.count
        block.drawn=true
      }
      part.drawn=true
      part.mesh=mesh
      replaced.add(o)
      part.o=null
    }
    mesh.boundingBox=bounds
    mesh.boundingSphere=bounds.getBoundingSphere(new T.Sphere())
    world.add(mesh)
  }
  world.children=world.children.filter(o=>{
    if(!replaced.has(o))return true
    o.parent=null
    return false
  })
  flush()
  return flush
}

function toggle(mesh,block,visible){
  if(block.drawn===visible)return
  mesh.setVisibleAt(block.id,visible)
  block.drawn=visible
  mesh.userData.indices+=visible?block.count:-block.count
  mesh.visible=mesh.userData.indices!==0
}

export function showSurface(part,visible,shown){
  const {mesh,children}=part
  if(children){
    if(!visible&&!part.drawn)return
    part.drawn=visible
    for(const child of children)toggle(mesh,child,visible&&(!shown||shown(child)))
  }else toggle(mesh,part,visible)
}
