import * as T from 'three'
import {looseLeaves,streetTrees} from './trees.js'
import {windTime,pressure} from './gust.js'
import {ground} from './ground.js'
import {random,lerp,clamp,ramp,PI,sin,cos} from './core.js'

export function wind(parent){
  const rand=random(7121),blade=new T.Object3D(),screen=new T.Vector3()
  // Use the open sides of the limes. Aim clear of the low wall, café
  // parasols, the steps below the clock and the edge of the bandstand.
  const drops=streetTrees.filter(([id])=>id!==132&&id!==102).map(([id,x,z,,height])=>{
    const startY=ground(x,z)+Math.min(height*.61,6.1)
    function release(){
      const across=z<0?1.85+rand()*.47:z>5?-1.2:.72
      const X=x+1.1+rand()*2.3,Z=z<0?1.73+rand()*.54:z+across*1.72
      const y=ground(X,Z)+.013
      return {x:x+rand()*1.6-.8,z:z+across,startY,X,Z,y,
        size:.108+rand()*.056,phase:rand()*PI*2,duration:(startY-y)*(.82+.37*rand()),
        tint:new T.Color(1.45+rand()*2.1,1+rand()*.36,.55+rand()*.45)}
    }
    const leaf=release()
    return {leaf,release,age:leaf.duration*(id===130?.56:rand()*2.3-1)}
  })
  const leaves=looseLeaves(drops.length)
  leaves.name='Drifting lime leaves'
  // setColorAt normally creates instanceColor on the first falling leaf.
  // Compile the coloured shader during loading, before we reach that tree.
  leaves.setColorAt(0,drops[0].leaf.tint)
  leaves.instanceColor.setUsage(T.DynamicDrawUsage)
  leaves.visible=false
  parent.add(leaves)
  return (dt,camera,time,reduced,kmh)=>{
    if(reduced){
      leaves.visible=false
      return false
    }
    windTime.value+=dt*(kmh==null?1:clamp(.3+kmh/22,.35,2.25))
    const t=windTime.value,eye=camera.position
    let count=0
    for(const drop of drops){
      const {x,z,X,Z,y,startY,duration,size,phase,tint}=drop.leaf
      const gust=pressure(x,z,t)
      drop.age+=dt*(drop.age<0?.55+gust*1.65:1)
      const age=drop.age
      if(age<0)continue
      if(age>duration+4){
        drop.age=-2-rand()*9
        drop.leaf=drop.release()
        continue
      }
      if(Math.abs(eye.x-x)>27||Math.abs(eye.z-z)>19)continue
      // A flutter briefly stalls each descent. Ease the roll flat at
      // touchdown and slide a short distance along the paving.
      const u=clamp(age/duration),flight=ramp(u,1,.78)
      const flutter=phase+5.37*age
      const glide=sin(u*PI)*(.41+.53*gust)
      const slide=.17*(1-Math.exp(-5*Math.max(0,age-duration)))
      blade.position.set(
        lerp(x,X,u)+glide*(.46+.44*sin(flutter*.56))+slide,
        lerp(startY,y,u)+.068*flight*sin(flutter*1.71),
        lerp(z,Z,u)+glide*.49*cos(flutter*.65))
      screen.copy(blade.position).project(camera)
      if(Math.abs(screen.x)>1.18||Math.abs(screen.y)>1.18||screen.z>1||screen.z<(camera.reversedDepth?0:-1))continue
      blade.rotation.set(.62*flight*cos(flutter),phase+u*7.8,.95*flight*sin(flutter*.87),'YXZ')
      blade.scale.setScalar(size*ramp(age,0,.48)*ramp(age-duration,4,2.4))
      blade.updateMatrix()
      leaves.setMatrixAt(count,blade.matrix)
      leaves.setColorAt(count++,tint)
    }
    leaves.count=count
    leaves.visible=count>0
    if(count){
      leaves.instanceMatrix.needsUpdate=true
      leaves.instanceColor.needsUpdate=true
    }
    return leaves.visible
  }
}
