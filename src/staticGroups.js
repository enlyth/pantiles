import * as T from 'three'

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

export function groupSurfaces(world,items){
  const groups=new Map(),replaced=new Set()
  const depth=new T.MeshDepthMaterial()
  depth.onBeforeCompile=shader=>{shader.vertexShader='#undef USE_BATCHING\n'+shader.vertexShader}
  for(const part of items){
    const {o}=part,m=o.material
    if(o.isInstancedMesh||o.userData.detail===undefined||m.transparent||!m.isMeshStandardMaterial)continue
    // Keep alpha-tested leaves and the rain mask in their separate
    // draws. Both depend on pixel derivatives at subpixel boundaries.
    if(m.alphaTest||m.userData.paving)continue
    if(!groups.has(m))groups.set(m,[])
    groups.get(m).push(part)
  }
  for(const [material,parts] of groups){
    if(parts.length<2)continue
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
        const g=children?slice(o.geometry,block):o.geometry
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
