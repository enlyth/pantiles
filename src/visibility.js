import * as T from 'three'
import {interiors} from './openings.js'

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
  [-2.08,6.01,23.34,7.56,5.27,8.29],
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
  [76.71,-9.17,82.41,-7.13,1.45,7.04]
]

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

export function visibility(world){
  const frustum=new T.Frustum(),projection=new T.Matrix4()
  const planes=new Float64Array(walls.length*20)
  const openings=new Float64Array(20*Math.max(...interiors.map(r=>r.faces.length)))
  const rooms=interiors.map(room=>({...room,planes:new Float64Array(room.faces.length*20),count:0}))
  world.updateMatrixWorld(true)
  const items=world.children.map(o=>{
    const shape=o.isInstancedMesh?o:o.geometry
    if(!shape.boundingSphere)shape.computeBoundingSphere()
    if(!shape.boundingBox)shape.computeBoundingBox()
    const sphere=shape.boundingSphere.clone().applyMatrix4(o.matrixWorld)
    const box=shape.boundingBox.clone().applyMatrix4(o.matrixWorld)
    box.expandByScalar(o.material.isMeshLambertMaterial?.45:.085)
    const owner=rooms.find(r=>r.shell.containsBox(box)&&r.encloses(box))
    const far=(o.userData.detail?40:162)+sphere.radius
    const range=o.matrixAutoUpdate?far*far:Infinity
    // All transforms are in world space after batching. Animated leaves,
    // water, lights and fire are driven by shader uniforms.
    o.matrixAutoUpdate=false
    o.matrixWorldAutoUpdate=false
    return {o,sphere,box,owner,range}
  })
  return (camera,enable)=>{
    const p=camera.position
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth)
    let count=0,portals=0,room
    if(enable){
      for(const w of walls)count=prepareWall(planes,count,p,w)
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
    for(const {o,sphere,box,owner,range} of items){
      o.visible=sphere.center.distanceToSquared(p)<range&&
        (!enable||frustum.intersectsBox(box)&&
          (!owner||owner.count<0||throughOpening(box,owner.planes,owner.count))&&
          (!room||room.shell.intersectsBox(box)||throughOpening(box,openings,portals))&&
          !concealed(box,planes,count))
    }
  }
}
