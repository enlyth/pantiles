import * as T from 'three'

// Find the actual opaque, upright rectangular faces of merged masonry.
// Only accept complete quad pairs with the BoxGeometry winding. Framing,
// glazing, shader-driven meshes and anything containing holes stay out.
export function masonry(world){
  const result=[]
  const identity=new T.Matrix4()
  for(const o of world.children){
    const m=o.material
    if(o.isInstancedMesh||o.userData.detail!==0||!m.map||m.alphaTest||m.transparent||m.side!==T.FrontSide)continue
    const g=o.geometry
    if(!g.index||!g.boundingSphere||g.boundingSphere.radius<2||!o.matrixWorld.equals(identity))continue
    const p=g.attributes.position.array,ix=g.index.array
    for(let i=0;i+5<ix.length;i+=6){
      const a=ix[i]*3,b=ix[i+1]*3
      if(Math.abs(p[a+1]-p[b+1])<2||ix[i+3]!==ix[i+1]||ix[i+5]!==ix[i+2])continue
      const c=ix[i+2]*3,d=ix[i+4]*3
      if(p[a]!==p[b]||p[a+2]!==p[b+2]||p[c]!==p[d]||p[c+2]!==p[d+2]||
        p[a+1]!==p[c+1]||p[b+1]!==p[d+1])continue
      const left=p[a+1]>p[b+1]?a:c,right=left===a?c:a
      const x=p[left],z=p[left+2],X=p[right],Z=p[right+2]
      const width=Math.hypot(X-x,Z-z)
      if(width<3)continue
      const lo=Math.min(p[a+1],p[b+1])+.04,hi=Math.max(p[a+1],p[b+1])-.04
      const bounds=new T.Box3().setFromPoints([new T.Vector3(x,lo,z),new T.Vector3(X,hi,Z)])
      result.push({points:[x,z,X,Z,lo,hi],bounds,centre:bounds.getCenter(new T.Vector3()),score:0})
    }
  }
  return result
}

// The display-room generator appends a disjoint vertex range per plane,
// box face, turned vessel or spindle. Keep the tessellated floor, lining,
// furniture and all other large surfaces intact. Small fittings can be
// left out of a distant view through the glass. Never split a surface.
function roomIndices(g){
  const ix=g.index.array,p=g.attributes.position.array
  const keep=[]
  let start=0,first=0,last=Math.max(ix[0],ix[1],ix[2])
  for(let i=3;i<=ix.length;i+=3){
    if(i===ix.length||Math.min(ix[i],ix[i+1],ix[i+2])>last){
      let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity
      for(let j=first*3;j<=last*3;j+=3){
        x=Math.min(x,p[j]);X=Math.max(X,p[j])
        y=Math.min(y,p[j+1]);Y=Math.max(Y,p[j+1])
        z=Math.min(z,p[j+2]);Z=Math.max(Z,p[j+2])
      }
      if(Math.max(X-x,Y-y,Z-z)>.2)for(let j=start;j<i;j++)keep.push(ix[j])
      if(i===ix.length)break
      start=i;first=last+1
    }
    last=Math.max(last,ix[i],ix[i+1],ix[i+2])
  }
  return keep
}

// Share the original vertices, UVs (including the Arcade pillars' hand-
// adjusted coordinates), normals and seam vertices with the near mesh.
const simplified=new WeakMap()
export function distantGeometry(o){
  const g=o.geometry,p=g.parameters
  if(!g.index||(!o.userData.roomDisplay&&!(o.isInstancedMesh&&p)))return
  if(simplified.has(g))return simplified.get(g)
  let indices=[]
  if(o.userData.roomDisplay){
    indices=roomIndices(g)
    if(!indices.length||indices.length>g.index.count*.9)return
  }else if(g.type==='PlaneGeometry'&&p.widthSegments===2&&p.heightSegments===2){
    // Straighten the folded bay leaves onto their corner vertices.
    indices.push(0,6,2,6,8,2)
  }else if(g.type==='LatheGeometry'&&p.segments>=10){
    const rows=p.points.length
    const steps=Math.max(6,Math.ceil(p.segments/3))
    for(let i=0;i<steps;i++){
      const a=Math.round(i*p.segments/steps)*rows,b=Math.round((i+1)*p.segments/steps)*rows
      for(let j=0;j<rows-1;j++)indices.push(a+j,b+j,a+j+1,b+j,b+j+1,a+j+1)
    }
  }else return
  const far=new T.BufferGeometry()
  for(const [key,attribute] of Object.entries(g.attributes))far.setAttribute(key,attribute)
  far.setIndex(indices)
  far.boundingBox=g.boundingBox
  far.boundingSphere=g.boundingSphere
  simplified.set(g,far)
  return far
}
