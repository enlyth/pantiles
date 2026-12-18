import * as T from 'three'
import {groupSurfaces,showSurface} from './staticGroups.js'
import {interiors} from './openings.js'
import {trackRooms} from './upperRoom.js'
import {distantGeometry,masonry} from './visibilityLod.js'

// Solid cross-sections well inside the terraces. A row can hide an entire
// batch only if its projected outline contains all eight corners. Keep the
// ends inset from alleys and the tops below the eaves. x,z,X,Z,bottom,top.
const walls=[
  // The Duke is glazed on two faces. Only the upper storey and the
  // solid party wall can hide objects behind the ground-floor windows.
  [50.42,7.54,68.11,9.43,.96,7.21],
  [49.93,5.72,49.41,16.98,.98,7.12],
  [45.22,6.45,44.91,16.08,4.18,7.12],
  [52.29,15.87,67.85,18.18,.8,8.48],
  [69.33,10.47,81.65,14.79,.67,8.34],
  [1.24,6.01,23.34,7.56,5.27,8.29],
  [4.57,10.49,23.62,11.45,1.16,7.33],
  [4.91,3.93,4.58,10.46,1.25,7.33],
  [23.96,4.78,23.64,11.38,1.32,7.33],
  [15.68,16.9,24.17,15.98,.55,7.95],
  [10.47,26.41,48.94,26.76,.45,8.18],
  [15.46,27.54,15.33,72.9,1.02,8.69],
  [1.07,26,1.42,50.93,.35,8.01],
  [1.42,50.93,1.53,59.43,.35,4.92],
  [-15.76,27.19,4.31,26.91,.54,8.14],
  [-44.96,24.35,-19.52,26.97,.39,8.17],
  [-67.64,21.08,-48.69,23.45,.53,8.28],
  [-28.74,38,-28.74,58,.38,7.39],
  [-28.59,51,4.17,53.35,.36,8.22],
  [-30.27,63.013,-18.55,63.013,-.245,4.63],
  [-76.78,-10.18,-22.54,-11.87,2.82,8.65],
  // The return onto Swan Passage has display glazing on the side.
  [-17.76,-11.83,-1.64,-11.61,6.27,8.29],
  [-15.58,-12.81,-2.36,-12.11,2.68,5.94],
  [-1.64,-11.61,7.48,-11.48,6.19,8.29],
  [7.48,-11.48,19.61,-11.36,6.18,8.29],
  [26.53,-11.27,52.5,-10.937,2.66,8.29],
  [52.5,-10.937,62.8,-10.81,6.2,8.29],
  [76.71,-9.17,82.41,-7.13,1.45,7.04],
  ...interiors.flatMap(r=>r.solid)
]
const occluders=walls.map(points=>{
  const [x,z,X,Z,lo,hi]=points
  const bounds=new T.Box3().setFromPoints([new T.Vector3(x,lo,z),new T.Vector3(X,hi,Z)])
  return {points,bounds:bounds.expandByScalar(.035)}
})

// Project the five half-spaces of the shadow of a wall from the eye. The
// support point of an axis-aligned box gives its minimum distance to a plane.
function prepareWall(planes,off,eye,[x,z,X,Z,bottom,top]){
  const ax=x-eye.x,az=z-eye.z,bx=X-eye.x,bz=Z-eye.z
  const side=Math.sign(ax*bz-az*bx)
  const k=side/Math.hypot(X-x,Z-z)
  const nx=(Z-z)*k,nz=(x-X)*k,depth=ax*nx+az*nz
  if(depth<.32)return off
  const low=bottom-eye.y,high=top-eye.y
  function plane(a,b,c,d=0){
    planes[off++]=a;planes[off++]=b;planes[off++]=c
    planes[off++]=a*eye.x+b*eye.y+c*eye.z+d
  }
  plane(nx,0,nz,depth)
  plane(-az*side,0,ax*side)
  plane(bz*side,0,-bx*side)
  plane(high*nx,-depth,high*nz)
  plane(-low*nx,depth,-low*nz)
  return off
}
function concealed(box,planes,count){
  const l=box.min,h=box.max
  walls:for(let k=0;k<count;k+=20){
    for(let j=k;j<k+20;j+=4){
      const nx=planes[j],ny=planes[j+1],nz=planes[j+2]
      if(nx*(nx>0?l.x:h.x)+ny*(ny>0?l.y:h.y)+nz*(nz>0?l.z:h.z)<=planes[j+3])continue walls
    }
    return true
  }
  return false
}

// Reject only boxes wholly outside every sight line through the glazing.
// Use the far support point here, and the near one for opaque walls above.
function throughOpening(box,planes,count){
  const l=box.min,h=box.max
  openings:for(let i=0;i<count;i+=20){
    for(let j=i;j<i+20;j+=4){
      const x=planes[j],y=planes[j+1],z=planes[j+2]
      if(x*(x>0?h.x:l.x)+y*(y>0?h.y:l.y)+z*(z>0?h.z:l.z)<planes[j+3])continue openings
    }
    return true
  }
  return false
}

// A separate set of scratch planes per caller keeps animated subjects
// independent of the static render pass and its reflected camera.
function streetView(faces=[]){
  const frustum=new T.Frustum(),projection=new T.Matrix4()
  const extra=16,nearby=[]
  const planes=new Float64Array((walls.length+extra)*20)
  const openings=new Float64Array(20*Math.max(...interiors.map(r=>r.faces.length)))
  const rooms=interiors.map(room=>({...room,planes:new Float64Array(room.faces.length*20),count:0}))
  let count,portals,room
  function project(camera,quick){
    const p=camera.position
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth)
    count=portals=0
    for(const {points,bounds} of occluders){
      if(frustum.intersectsBox(bounds)&&!concealed(bounds,planes,count))
        count=prepareWall(planes,count,p,points)
    }
    if(quick){
      // Rank front-facing quads by projected area. The bounded shortlist
      // avoids testing each batch against every building in the street.
      nearby.length=0
      for(const face of faces){
        const [x,z,X,Z,lo,hi]=face.points
        const area=((X-x)*(p.z-z)-(Z-z)*(p.x-x))*(hi-lo)
        if(area<=0)continue
        const d2=face.centre.distanceToSquared(p)
        face.score=area/(d2*Math.sqrt(d2))
        if(face.score>.01&&frustum.intersectsBox(face.bounds))nearby.push(face)
      }
      nearby.sort((a,b)=>b.score-a.score)
      const limit=count+20*extra
      for(const {points,bounds} of nearby){
        if(!concealed(bounds,planes,count))count=prepareWall(planes,count,p,points)
        if(count===limit)break
      }
    }
    room=rooms.find(r=>r.shell.containsPoint(p)&&r.inside(p.x,p.z)>.98)
    // Project each glazed wall both ways. A passer-by sees the back
    // of a deep shop only in a narrow cone through its frontage.
    for(const r of rooms){
      r.count=-1
      if(r===room||r.shell.containsPoint(p))continue
      let n=0
      for(const face of r.faces){
        if(!frustum.intersectsBox(face.size))continue
        const [x,z,X,Z]=face.points
        if((X-x)*(p.z-z)-(Z-z)*(p.x-x)<0)continue
        const next=prepareWall(r.planes,n,p,face.points)
        if(next===n){n=-1;break}
        n=next
      }
      r.count=n
    }
    if(room)for(const face of room.faces){
      if(!frustum.intersectsBox(face.size))continue
      const end=prepareWall(openings,portals,p,face.points)
      // The eye is in the opening. Let the normal view take over.
      if(end===portals){room=null;break}
      portals=end
    }
  }
  function visible(box,owner){
    return frustum.intersectsBox(box)&&
      (!owner||owner.count<0||throughOpening(box,owner.planes,owner.count))&&
      (!room||room.shell.intersectsBox(box)||throughOpening(box,openings,portals))&&
      !concealed(box,planes,count)
  }
  return {rooms,project,visible}
}

export function movingVisibility(){
  const {project,visible,rooms}=streetView()
  const box=new T.Box3()
  function canSee(bounds){
    const b=bounds.isSphere?bounds.getBoundingBox(box):bounds
    return visible(b,rooms.find(r=>r.shell.containsBox(b)&&r.encloses(b)))
  }
  return camera=>{project(camera);return canSee}
}

export function visibility(world,{props,trim=true,multi=false,economy=()=>false,adaptive=()=>false,fast=()=>false}={}){
  world.updateMatrixWorld(true)
  const view=streetView(trim?masonry(world):[]),{rooms}=view
  const holder=box=>rooms.find(r=>r.shell.containsBox(box)&&r.encloses(box))
  const filterProps=props?.(holder)
  const items=world.children.map(o=>{
    const shape=o.isInstancedMesh?o:o.geometry
    if(!shape.boundingSphere)shape.computeBoundingSphere()
    if(!shape.boundingBox)shape.computeBoundingBox()
    const sphere=shape.boundingSphere.clone().applyMatrix4(o.matrixWorld)
    const box=shape.boundingBox.clone().applyMatrix4(o.matrixWorld)
    box.expandByScalar(o.material.isMeshLambertMaterial?.45:.085)
    const owner=holder(box)
    const children=trim?o.userData.sections:null
    let length=0
    if(children)for(const child of children){
      child.owner=owner||holder(child.box)
      child.start=length
      length+=child.count
    }
    const far=(o.userData.detail?40:162)+sphere.radius
    const reduced=(o.userData.detail?22:112)+sphere.radius
    const range=o.matrixAutoUpdate?far*far:Infinity
    const lowRange=o.matrixAutoUpdate?reduced*reduced:Infinity
    const autoRange=o.userData.detail?(27+sphere.radius)**2:range
    const blades=o.userData.outerLeaves?o.count:0
    // All transforms are in world space after batching. Animated leaves,
    // water, lights and fire are driven by shader uniforms.
    o.matrixAutoUpdate=false
    o.matrixWorldAutoUpdate=false
    const detail=!!o.userData.detail
    const distant=trim?distantGeometry(o):null
    const near=distant?o.geometry:null
    return {o,sphere,box,owner,range,lowRange,autoRange,length,children,blades,detail,near,distant}
  })
  const flushInstances=multi?groupSurfaces(world,items):null
  trackRooms(world)
  const foliage=world.children.filter(o=>o.material.userData.wind)
  const water=world.children.filter(o=>o.material.userData.spring)
  // Skip a prefix and suffix without uploading any data. Gaps in the
  // middle remain covered by the same opaque surfaces as before.
  function span({o,length},start=0,end=length){
    if(o.isInstancedMesh)o.count=end
    else o.geometry.setDrawRange(start,end-start)
  }
  // Between captures the partition stays fixed in world space. The first
  // near pass hides the entire far set. Subsequent passes only revisit
  // nearby tiles, even on a turn. Mirrors and shadow passes invalidate it.
  let previousLayer
  const subset=[]
  const filter=(camera,enable,include)=>{
    const p=camera.position
    const quick=trim&&fast()&&!camera.view?.enabled
    if(enable)view.project(camera,quick)
    else camera.updateMatrixWorld()
    function shown({box,owner}){
      return !enable||view.visible(box,owner)
    }
    filterProps?.(p,shown)
    const low=trim&&economy(),auto=trim&&adaptive()
    // The mirror uses its own off-axis projection. Its FOV doesn't
    // describe the player's zoom and it should keep the standard meshes.
    const zoom=quick?Math.max(1,camera.projectionMatrix.elements[5]/(1.6*camera.zoom)):1
    const threshold=15*zoom
    function fine(part){
      return part.box.distanceToPoint(p)<threshold&&shown(part)
    }
    const reuse=include&&previousLayer===include
    previousLayer=include
    if(!reuse)subset.length=0
    for(const item of reuse?subset:items){
      const {o,sphere,range,lowRange,autoRange,children,blades}=item
      const keep=!include||reuse||include(item)
      if(include&&!reuse&&keep)subset.push(item)
      const distance2=sphere.center.distanceToSquared(p)
      const test=quick&&item.detail?fine:shown
      const visible=keep&&distance2<(low?lowRange:auto?autoRange:range)&&test(item)
      if(!o){showSurface(item,visible,test);continue}
      o.visible=visible
      if(!visible)continue
      if(item.distant){
        const cutoff=o.userData.roomDisplay?40*zoom:threshold
        o.geometry=quick&&item.box.distanceToPoint(p)>cutoff?item.distant:item.near
      }
      const sprays=o.userData.sprays
      if(trim&&(blades||sprays)){
        const distance=Math.sqrt(distance2)*(quick?1.95/zoom:low?1.65:1)
        if(blades){
          o.count=quick||low||auto?Math.round(blades*(1-T.MathUtils.smoothstep(distance,11,29))):blades
          o.visible=o.count>0
        }else{
          const flat=quick||low||auto?Math.round(sprays*T.MathUtils.smoothstep(distance,15,36)):0
          o.geometry.setDrawRange(flat*12,sprays*12-flat*6)
        }
      }
      if(!children)continue
      if(!enable){span(item);continue}
      let last=children.length-1
      while(last>=0&&!test(children[last]))last--
      if(last<0){o.visible=false;continue}
      let first=0
      if(!o.isInstancedMesh)while(first<last&&!test(children[first]))first++
      span(item,children[first].start,children[last].start+children[last].count)
    }
    flushInstances?.()
  }
  filter.animated=({x,z})=>foliage.some(isVisible)||x>71&&z<14&&water.some(isVisible)
  function isVisible(o){return o.visible}
  filter.reveal=()=>{
    previousLayer=undefined
    filterProps?.()
    for(const item of items){
      if(!item.o){showSurface(item,true);continue}
      if(item.distant)item.o.geometry=item.near
      if(item.children)span(item)
      if(item.blades)item.o.count=item.blades
      if(item.o.userData.sprays)item.o.geometry.setDrawRange(0,item.o.userData.sprays*12)
      item.o.visible=true
    }
    flushInstances?.()
  }
  return filter
}
