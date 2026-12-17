import * as T from 'three'
import {clamp,cos,hypot,lerp,ramp,sin,random} from './core.js'
import {ground} from './ground.js'
import {catRig} from './catRig.js'

const angle=a=>Math.atan2(sin(a),cos(a))
const smooth=t=>t*t*(3-2*t)
const blend=(x,a,b)=>smooth(ramp(x,a,b))

// A short circuit between the café tables and the steps. All stops are
// on the same continuous stretch of brick so even the tail clears the kerb.
const stops=[[63.89,4.08],[67.27,3.31],[65.1,2.29],[59.98,2.42],[56.17,3.74],[57.65,3.15]]
export function cat(parent,route){
  const root=new T.Group()
  root.name='Lower Walk tabby'
  const pose=catRig(root)
  parent.add(root)
  root.visible=false
  const view=new T.Frustum(),projection=new T.Matrix4(),bounds=new T.Sphere()
  const rng=random(724)
  const position={x:57.65,z:3.15}
  let age=0,distance=0,speed=0,yaw=.15,turn=0,look=0,raise=0,sit=0,lick=0
  let target=0,rest=.7,watch=0,curious=false
  function wander(dt,eye,range){
    age+=dt
    // Stop for a curious look once, then go about the normal routine.
    if(range<2.6&&!curious){curious=true;watch=1.6}
    if(range>4.3)curious=false
    rest-=dt;watch-=dt
    if(range<1.04){rest=0;watch=0}
    const {x,z}=position
    const [u,v]=stops[target]
    const gap=hypot(u-x,v-z)
    const bearing=angle(Math.atan2(v-z,u-x)-yaw)
    const ready=rest<=0&&watch<=0&&sit<.04
    // Step around an approaching walker and keep a clear margin from
    // the storefronts. Pause turning when the cat is settled on its haunches.
    const player=angle(Math.atan2(eye.z-z,eye.x-x)-yaw)
    const avoid=blend(range,1.65,.5)*blend(Math.abs(player),1.59,0)
    const offset=(player>0?-1:1)*avoid*1.72
    const next=clamp(z+.75*sin(yaw+bearing+offset),2.18,4.5)
    const steer=angle(Math.atan2(next-z,.75*cos(yaw+bearing+offset))-yaw)
    const rotation=ready?clamp(steer,-dt*2.64,dt*2.64):0
    yaw+=rotation
    turn=lerp(turn,clamp(-steer,-1,1),1-Math.exp(-dt*6))
    const desired=ready?(.47+.055*sin(age)+.18*avoid)*blend(Math.abs(steer),1.72,.17)*blend(gap,.03,.36):0
    speed=lerp(speed,desired,1-Math.exp(-dt*7))
    const step=speed*dt
    const px=x+step*cos(yaw),pz=z+step*sin(yaw)
    if(gap<.14||route.clearance(px,pz)<.43){
      target=(target+1)%stops.length
      rest=target===1||target===5?9+rng()*4:1+rng()*1.6
    }else{
      position.x=px;position.z=pz
      distance+=step+.078*Math.abs(rotation)
    }
    const interest=blend(range,3.8,1.14)*blend(Math.abs(player),2.35,1.21)
    const glance=.23*sin(age*1.72)+.17*sin(age*.85)
    look=lerp(look,lerp(glance,clamp(-player,-1,1),interest),1-Math.exp(-dt*6))
    raise=lerp(raise,.41*interest+.026*cos(age*3),1-Math.exp(-dt*5))
    sit=lerp(sit,rest>1.2&&(target===1||target===5)&&speed<.028?1:0,1-Math.exp(-dt*4))
    const groom=blend(rest,7.5,6.5)*blend(rest,3.2,4.1)*blend(sit,.9,.99)*(1-interest)
    lick=lerp(lick,groom,1-Math.exp(-dt*7))
  }
  function tick(dt,camera,time,reduced,walkers){
    const eye=camera.position
    const range=hypot(position.x-eye.x,position.z-eye.z)
    tick.near=false
    root.visible=false
    if(range>36)return false
    if(!reduced){
      let nearest=eye,distance=range
      if(walkers)for(const p of walkers){
        const d=hypot(position.x-p.x,position.z-p.z)
        if(d<distance){distance=d;nearest=p}
      }
      wander(dt,nearest,distance)
    }
    const {x,z}=position,y=ground(x,z)
    camera.updateMatrixWorld()
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    view.setFromProjectionMatrix(projection,camera.coordinateSystem,camera.reversedDepth)
    bounds.center.set(x,y+.17,z);bounds.radius=.47
    if(!view.intersectsSphere(bounds))return false
    root.visible=true
    root.position.set(x,y,z)
    const dx=.11*cos(yaw),dz=.11*sin(yaw)
    const slope=(ground(x+dx,z+dz)-ground(x-dx,z-dz))/.22
    const cross=(ground(x-dz,z+dx)-ground(x+dz,z-dx))/.22
    root.rotation.set(-cross,-yaw,slope,'YXZ')
    const gait=clamp(speed/.41+(rest<=0?.45*Math.abs(turn):0))
    pose(age,distance,reduced?0:gait,sit,reduced?0:lick,look,raise,turn)
    tick.near=!reduced&&range<12
    return !reduced
  }
  tick.position=position
  return tick
}
