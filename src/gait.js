import * as T from 'three'
import {sin,cos,PI,hypot,clamp,lerp} from './core.js'

// The feet own the collision position. Only the rendered camera moves with
// the head. Bob cannot leak into the path finder, the compass or a later frame.
export function gait(camera,prefs,clearance){
  let phase=0,weight=0,run=0,lean=0,contact=0
  const base=new T.Vector3(),rotation=new T.Euler()
  const motion={lateral:0,vertical:0,forward:0,pitch:0,roll:0}
  function reset(){
    phase=weight=run=lean=contact=0
    for(const key in motion)motion[key]=0
  }
  function update(dx,dz,dt,rise=0){
    const travel=hypot(dx,dz)
    // Cadence grows more slowly than speed as the stride lengthens.
    const speed=Math.min(travel/Math.max(dt,.0001),7)
    const sprint=clamp((speed-2.17)/2.25)
    const level=clamp(.52+speed*.177+.21*sprint,.52,2.05)
    // At walking pace strike once per riser, skipping treads on a run.
    // Ease back into a full stride over the level part of each landing.
    const slope=Math.abs(rise)/Math.max(travel,.0001)
    const stair=clamp((slope-.2)/.43)
    const stride=lerp(level,clamp(.18/Math.max(slope,.12),speed*.29,level),stair)
    // Footfalls use the distance actually walked after collision, even with
    // camera motion disabled. The sign identifies alternating heel strikes.
    const next=phase+PI*travel/stride
    contact=next>=PI*2?speed:phase<PI&&next>=PI?-speed:0
    phase=next%(PI*2)
    const old=weight
    weight=lerp(weight,clamp(speed/1.48+.28*stair),1-Math.exp(-dt*(speed>.12?9:17)))
    if(weight<.002){reset();return old>0}
    if(prefs.reduce||!prefs.bob){
      const moving=!!(motion.lateral||motion.vertical||motion.forward)
      for(const key in motion)motion[key]=0
      run=lean=0
      return moving
    }
    run=lerp(run,sprint,1-Math.exp(-dt*6))
    const yaw=camera.rotation.y
    const lateral=(dx*cos(yaw)-dz*sin(yaw))/Math.max(dt,.001)
    lean=lerp(lean,clamp(lateral/3,-1,1),1-Math.exp(-dt*7.5))
    const scale=prefs.bob*.01*weight
    // Left/right weight transfer at half the heel-strike frequency. A small
    // high harmonic rounds the lift and sharpens the compression after landing.
    const gait=phase*2
    motion.lateral=scale*(sin(phase-.19)*(.034-.009*run)+lean*.026)
    motion.vertical=scale*(-cos(gait)*(.023+.019*run)-.004*cos(gait*2-.43))
    motion.forward=scale*sin(gait-.3)*(.009+.011*run)
    motion.pitch=scale*sin(gait-.57)*(.0027+.0024*run)
    motion.roll=scale*(-sin(phase-.51)*(.0046+.0027*run)-lean*.011)
    return true
  }
  function draw(render){
    if(!weight||prefs.reduce||!prefs.bob){render();return}
    const p=camera.position,r=camera.rotation
    base.copy(p);rotation.copy(r)
    const {lateral,vertical,forward,pitch,roll}=motion
    // Leave room for the near plane when leaning past a cabinet or door
    // jamb. Only damp the horizontal sway, never the player's translation.
    const space=clamp((clearance(p.x,p.z)-.205)/.088)
    const sway=space*space*(3-2*space)
    p.x+=(cos(r.y)*lateral-sin(r.y)*forward)*sway
    p.y+=vertical
    p.z-=(sin(r.y)*lateral+cos(r.y)*forward)*sway
    const damping=Math.min(1,camera.fov/64)
    r.x+=pitch*damping;r.z+=roll*damping
    try{render()}finally{
      p.copy(base);r.copy(rotation);camera.updateMatrixWorld()
    }
  }
  return {reset,update,draw,motion,get footfall(){return contact}}
}
