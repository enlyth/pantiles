// Four individual meshes packed by scripts/vehicles.mjs. The scene and
// offline survey share these dimensions, measured over the door mirrors.
import * as T from 'three'
import {place,group,box,cyl,paint,textureFile,PI,sin,cos} from './core.js'
import {ground,hit} from './ground.js'
import {vehicleDimensions} from './vehicleDimensions.js'
import {caption} from './masonry.js'

const fleet=[
  {model:'burgundy-hatchback-car',x:-38.97,z:11.924,yaw:PI,
    axles:[-1.40,1.18],plate:'KN22 UWP',mounts:[.529,.754]},
  {model:'blue-hatchback-car',x:-68.89,z:71.84,yaw:-PI/2,
    axles:[-1.30,1.14],plate:'GX17 NKT',mounts:[.516,.821]},
  {model:'white-crossover-suv',x:-49.18,z:71.69,yaw:PI/2,
    axles:[-1.31,1.24],plate:'LF23 RDU',mounts:[.459,.747]},
  {model:'white-delivery-van',x:-55.14,z:11.994,yaw:0,
    axles:[-1.67,1.82],plate:'GV19 TLE',mounts:[.461,.517]}
]
async function load({model}){
  const [length,height,width]=vehicleDimensions[model]
  const path='vehicles/'+model
  const res=await fetch(T.DefaultLoadingManager.resolveURL('./'+path+'.bin'))
  if(!res.ok)throw Error('Missing vehicle '+model)
  const stream=res.body.pipeThrough(new DecompressionStream('gzip'))
  const bytes=await new Response(stream).arrayBuffer()
  const [count,n]=new Uint32Array(bytes,0,2)
  const position=new Uint16Array(bytes,8,3*count)
  const uv=new Uint16Array(bytes,8+6*count,2*count)
  const index=new Uint16Array(bytes,8+10*count,n)
  const normal=new Int8Array(bytes,8+10*count+2*n,3*count)
  const shape=new T.BufferGeometry()
  // glTF faces +Z. In the street frames +X points towards the bonnet.
  const p=new T.Float32BufferAttribute(position,3)
  for(let i=0;i<count;i++)p.setXYZ(i,(p.getZ(i)/65535-.5)*length,p.getY(i)/65535*height,(.5-p.getX(i)/65535)*width)
  shape.setAttribute('position',p)
  shape.setAttribute('normal',new T.BufferAttribute(normal,3,true).applyNormalMatrix(new T.Matrix3().set(0,0,1,0,1,0,-1,0,0)))
  shape.setAttribute('uv',new T.BufferAttribute(uv,2,true))
  shape.setIndex(new T.BufferAttribute(index,1))
  const orm=textureFile(path+'-orm.webp',false)
  const finish=new T.MeshStandardMaterial({
    map:textureFile(path+'-diffuse.webp'),normalMap:textureFile(path+'-normal.webp',false),
    normalScale:new T.Vector2(.48,-.48),roughnessMap:orm,metalnessMap:orm,metalness:.47,roughness:1
  })
  return new T.Mesh(shape,finish)
}
const models=await Promise.all(fleet.map(load))
// Dynamic traffic shares each parked car's compressed geometry and maps.
// Only its animated material and registration belong to the passing car.
export function movingVehicle(i,plate){
  const car=fleet[i],body=models[i].clone(),root=group()
  body.material=body.material.clone()
  body.receiveShadow=true
  root.name='Passing '+car.model
  root.rotation.order='YXZ'
  plates(root,body,{...car,plate})
  root.add(body)
  return {root,body,dimensions:vehicleDimensions[car.model]}
}
const trim=paint(0x151619,.48)
function plates(g,body,{plate,mounts}){
  for(const sign of [1,-1]){
    const y=mounts[sign>0?0:1]
    const ray=new T.Raycaster(new T.Vector3(4*sign,y,0),new T.Vector3(-sign,0,0))
    // The bumper can overhang the recess at the centre of the plate.
    let distance=Infinity
    for(const v of [-.062,0,.062])for(const u of [-.246,0,.246]){
      ray.ray.origin.set(4*sign,y+v,u)
      distance=Math.min(distance,ray.intersectObject(body)[0].distance)
    }
    const at=sign*(4-distance)
    const q=place(g,group(),at,y,0,sign*PI/2)
    box(q,trim,0,0,-.012,.54,.125,.054)
    caption(q,plate,0,0,.016,.52,.111,sign>0?'#efefe9':'#edb429','#101113',
      {font:'Arial',style:'bold',border:false,size:1.11,track:.045})
  }
}
export function parkedVehicles(g){
  for(const [i,car] of fleet.entries()){
    const {model,x,z,yaw,axles:[back,front]}=car
    const [length,,width]=vehicleDimensions[model]
    const q=place(g,group(),x,ground(x,z),z,yaw)
    q.name=model
    const h=(u,v)=>ground(x+u*cos(yaw)+v*sin(yaw),z-u*sin(yaw)+v*cos(yaw))
    const track=.375*width
    q.rotation.order='YXZ'
    q.rotation.z=Math.atan((h(front,0)-h(back,0))/(front-back))
    q.rotation.x=-Math.atan((h(0,track)-h(0,-track))/(2*track))
    q.position.y-=.008
    const body=models[i].clone()
    plates(q,body,car)
    // Small enamel badge in the delivery van’s grille.
    if(model==='white-delivery-van'){
      const ray=new T.Raycaster(new T.Vector3(4,.904,0),new T.Vector3(-1,0,0))
      const badge=place(q,group(),ray.intersectObject(body)[0].point.x,.904,0,PI/2)
      cyl(badge,paint(0xa7aaaf,.25,.72),0,0,0,.107,.107,.034,40).rotation.x=PI/2
      cyl(badge,trim,0,0,.019,.094,.094,.011,40).rotation.x=PI/2
      for(const s of [-1,1])box(badge,0xced2d4,s*.029,0,.026,.017,.104,.005).rotation.z=-s*.49
    }
    q.add(body)
    hit(x,z,length+.074,width,yaw)
  }
}
