import * as T from 'three'
import {gait} from './gait.js'
import {ground} from './ground.js'
import {PI,sin,cos,hypot,clamp,lerp} from './core.js'

const eye=1.63
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const angle=r=>Math.atan2(sin(r),cos(r))
const down=(keys,k)=>Number(keys.has(k))
const screen=new T.Vector3(),ray=new T.Raycaster()

export function walker(camera,route,prefs,ui,people=[]){
  const p=camera.position,r=camera.rotation
  const velocity=new T.Vector2(),head=gait(camera,prefs,route.clearance)
  const keys=new Set(),stick=new T.Vector2()
  const nearby=[]
  let trail=null,landing=null,manualLook=0,footing=0,seat=null
  function sit(point,front){
    stop()
    const destination=point.clone().addScaledVector(front,.065)
    destination.y+=.67
    seat={from:p.clone(),destination,age:0,yaw:angle(Math.atan2(-front.x,-front.z)-r.y),pitch:-.02-r.x}
    footing=0
  }
  function stand(){
    if(!seat)return
    // The bench itself is solid. Return to the last clear point in front
    // of it before submitting another step to the collision solver.
    p.copy(seat.from)
    seat=null
    ui.refresh()
  }
  function cancel(){
    stand()
    trail=landing=null
    ui.clear()
  }
  function stop(){
    cancel()
    velocity.set(0,0);keys.clear();setStick(0,0);head.reset();ui.refresh()
  }
  function view(x,z,heading=0,pitch=.08,height=eye){
    stop()
    p.set(x,ground(x,z)+height,z)
    r.set(pitch,heading-PI/2,0,'YXZ')
    camera.updateMatrixWorld()
    footing=0
    ui.refresh()
  }
  function jump(dest){
    view(...dest)
    route.slide(p)
    p.y=ground(p.x,p.z)+eye
  }
  function follow(way,name='',pose){
    if(!way.length)return false
    cancel();velocity.set(0,0)
    const end=way.at(-1)
    let total=0
    for(let i=way.length-1;i>=0;i--){
      way[i].after=total
      total+=dist(i?way[i-1]:p,way[i])
    }
    trail={way,name,pose,total,remaining:total,speed:0,stall:0,
      marker:new T.Vector3(end.x,ground(end.x,end.z)+.025,end.z)}
    manualLook=0
    ui.begin(name,total)
    return true
  }
  function travel(dest,name,walking,way){
    if(!walking){jump(dest);return true}
    const [x,z,heading,pitch]=dest
    const end={x,z}
    const pose=[heading-PI/2,pitch]
    const path=way||route(p,end)
    if(!path.length&&dist(p,end)<.3){landing=pose;return true}
    return follow(path,name,pose)
  }
  function walkTo(px,py){
    stand()
    camera.updateMatrixWorld()
    ray.setFromCamera({x:px/innerWidth*2-1,y:1-py/innerHeight*2},camera)
    if(ray.ray.direction.y>-.012)return false
    // March the actual sloping ground. Reject rays running into a building.
    const q=new T.Vector3()
    let obstructed=0
    for(let i=.12;i<54;i+=.055){
      ray.ray.at(i,q)
      if(q.y<=ground(q.x,q.z)){
        return follow(route(p,q))
      }
      if(route.inside(q.x,q.z))obstructed=0
      else if(++obstructed>37)return false
    }
    return false
  }
  function look(dx,dy,gain){
    r.y-=dx*gain
    r.x=clamp(r.x-dy*gain,-1.44,1.46)
    if(trail)manualLook=3.2
    landing=null
    ui.refresh()
  }
  function steer(yaw,pitch,dt){
    const d=angle(yaw-r.y),step=dt*2.38
    r.y+=clamp(d*(1-Math.exp(-dt*4.7)),-step,step)
    r.x=lerp(r.x,pitch,1-Math.exp(-dt*4))
    return Math.abs(d)
  }
  function lookAhead(way,limit){
    let a=p
    for(const b of way){
      const d=dist(a,b)
      if(d>limit)return {x:lerp(a.x,b.x,limit/d),z:lerp(a.z,b.z,limit/d)}
      limit-=d;a=b
    }
    return a
  }
  // A flight of stairs takes shorter strides than the adjacent street.
  // Measure the slope along the actual collision response. Looking up an
  // unchecked endpoint would slow people passing a raised shop window.
  function stride(dx,dz){
    const {x,z}=p
    route.move(p,dx,dz,nearby)
    const step=hypot(p.x-x,p.z-z)
    if(step<.0001)return
    const grade=Math.abs(ground(p.x,p.z)-ground(x,z))/step
    if(grade<=.14)return
    const pace=Math.max(.32,1/hypot(1,(grade-.14)*4.63))
    p.x=x;p.z=z
    route.move(p,dx*pace,dz*pace,nearby)
  }
  function advance(dt,speed){
    const t=trail,{way,name,pose}=t
    // Aim around the next corner. A deliberate look temporarily overrides
    // automatic steering, leaving the route intact.
    const guided=!!name
    let turn=0
    manualLook=Math.max(0,manualLook-dt)
    if(guided&&!manualLook){
      const q=lookAhead(way,Math.min(4,1.45+t.speed*.63))
      const pitch=clamp(Math.atan2(ground(q.x,q.z)-ground(p.x,p.z),Math.max(1,dist(p,q))),-.46,.295)+.052
      const desired=Math.atan2(p.x-q.x,p.z-q.z)
      const near=pose?clamp(1-t.remaining/1.87):0
      turn=steer(desired+(pose?angle(pose[0]-desired)*near:0),pose?lerp(pitch,pose[1],near):pitch,dt)
    }
    const limit=guided?speed*(1-.86*clamp((turn-.56)/1.35)*clamp(t.remaining-1)):speed
    const braking=Math.sqrt(11*t.remaining)+.12
    t.speed=lerp(t.speed,Math.min(braking,limit),1-Math.exp(-dt*7.5))
    let left=dt*t.speed
    // Short steps keep fast walking, ramps and thin railings consistent
    // across frame rates. Carry any leftover distance around each turn.
    while(way.length&&left>1e-6){
      const q=way[0],d=dist(p,q)
      if(d<.006){way.shift();continue}
      const step=Math.min(left,.058,d)
      stride((q.x-p.x)*step/d,(q.z-p.z)*step/d)
      left-=step
      const remain=dist(p,q)
      if(remain<.006)way.shift()
      if(d-remain<step*.05)t.stall+=step
      else t.stall=0
      if(t.stall>.27){cancel();ui.notice('Path blocked');return}
    }
    if(!way.length){
      cancel()
      if(guided&&!manualLook)landing=pose
      if(guided)ui.notice(name)
      return
    }
    t.remaining=dist(p,way[0])+way[0].after
    if(!guided){
      camera.updateMatrixWorld()
      screen.copy(t.marker).project(camera)
      ui.marker(screen)
    }else ui.progress(t.remaining)
  }
  // Leave room to hold a normal walk between the slow inner range and
  // the outer run. Ease into both ends of the run to absorb thumb jitter.
  let run=0
  function setStick(x,y){
    const reach=hypot(x,y),t=clamp((reach-.67)/.33)
    stick.set(x,y).divideScalar(Math.max(.58,reach))
    run=t*t*(3-2*t)
    return run
  }
  function step(dt){
    let active=false
    const forward=down(keys,'KeyW')+down(keys,'ArrowUp')-down(keys,'KeyS')-down(keys,'ArrowDown')-stick.y
    const side=down(keys,'KeyD')-down(keys,'KeyA')+stick.x
    const turn=down(keys,'ArrowLeft')-down(keys,'ArrowRight')
    if(turn)look(-turn*dt,0,1.71*prefs.sensitivity/100)
    if(seat&&(forward||side))stand()
    if(seat){
      if(seat.age===1)return !!turn
      const smooth=x=>x*x*(3-2*x)
      const before=smooth(seat.age)
      seat.age=prefs.reduce?1:Math.min(1,seat.age+dt/.82)
      const after=smooth(seat.age)
      p.lerpVectors(seat.from,seat.destination,after)
      // Add only this frame's turn so mouse look remains live.
      r.y+=seat.yaw*(after-before)
      r.x=clamp(r.x+seat.pitch*(after-before),-1.44,1.46)
      return true
    }
    const x=p.x,z=p.z
    const sprint=keys.has('ShiftLeft')||keys.has('ShiftRight')?1:run
    const speed=lerp(2.04,4.65,sprint)*prefs.speed/100
    // One shortlist covers all substeps, including a sprint on a long
    // frame. Ignore guests on the floor above or below a staircase.
    nearby.length=0
    if(prefs.people&&!prefs.alone)for(const q of people){
      if(Math.abs(q.x-x)<1.5&&Math.abs(q.z-z)<1.5&&Math.abs(q.y-(p.y-eye))<1)nearby.push(q)
    }
    if(trail&&(side||forward))cancel()
    if(trail){
      advance(dt,speed)
      active=true
    }else{
      const yaw=r.y,k=speed/Math.max(1,hypot(forward,side))
      const response=1-Math.exp(-dt*(side||forward?15:23))
      velocity.x=lerp(velocity.x,(side*cos(yaw)-forward*sin(yaw))*k,response)
      velocity.y=lerp(velocity.y,(-forward*cos(yaw)-side*sin(yaw))*k,response)
      const length=velocity.length()
      if(length>.004){
        stride(velocity.x*dt,velocity.y*dt)
        active=true
      }
      if(landing){
        if(steer(...landing,dt)<.001&&Math.abs(landing[1]-r.x)<.001)landing=null
        active=true
      }
    }
    if(active)footing=.52
    if(footing>0){
      const height=ground(p.x,p.z)+eye
      if(Math.abs(height-p.y)>.0002){
        p.y=lerp(p.y,height,1-Math.exp(-dt*19))
        active=true
      }
      footing-=dt
    }
    const rise=active?ground(p.x,p.z)-ground(x,z):0
    return head.update(p.x-x,p.z-z,dt,rise)||active||!!turn
  }
  return {step,head,view,travel,walkTo,look,keys,setStick,stop,cancel,sit,stand,get seated(){return !!seat},
    get walking(){return !!trail},get remaining(){return trail?.remaining||0}}
}
