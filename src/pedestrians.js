import * as T from 'three'
import {ground} from './ground.js'
import {movingVisibility} from './visibility.js'
import {CastGroup} from './performer.js'
import {walkerPose,stepPhase} from './walkerPose.js'
import {onWalk} from './population.js'

const {min,max,abs,hypot,sin,cos,atan2,exp}=Math
const {clamp,lerp,smoothstep}=T.MathUtils
const angle=a=>atan2(sin(a),cos(a))
const heading=(a,b)=>atan2(b.x-a.x,b.z-a.z)
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)

// Each stop is [x, z, action, seconds, gaze x, gaze z]. Outbound and
// return legs use different parts of the pavement wherever possible.
const rounds=[
  // Eggs Eleven, Bath Square, the spring and the shop windows opposite.
  [[59.3,3.98],[64.8,5.05,'window',6.8,65,7.3],[73.2,5.2],[80,5.48],
    [84.9,3.5],[89.22,4.75,'check',4.3,93,4.1],[84.6,3.46],[79.8,5.44],
    [74.1,6.4],[67,4.95],[55.86,3.86,'window',8.1,56.4,6.4]],
  // Under the colonnade, from Pantiles Cameras to Pantiles Bride.
  [[62.55,-5.1],[67.9,-5.62,'window',7.3,68,-7.3],[58.2,-6.8],
    [51.5,-7.7,'window',8.4,51,-9.7],[34.8,-8.74,'window',9.2,34.2,-10.6],[53,-7.74]],
  // Lower Walk, turning back after Trevor Mottram.
  [[36.4,2.76],[22,2.21],[13.87,2.12,'window',9.4,14.4,4.2],[19.06,2.43],
    [27.84,3.21],[35.18,3.5],[41.12,2.72,'check',3.9,43,3.4]],
  // A listener on the east side of the bandstand, then the arcade.
  [[-20.1,-3.1],[-27.9,1.91,'listen',16,-32.5,6.9],[-20,-4.89],[-11,-7.3],
    [4.2,-8],[14.56,-8.65,'window',6.4,15,-10.4],[5.57,-8.36],[-6.12,-7.73,'window',7.8,-6,-9.5]],
  // Polar Dance, The Pantiles News and a view of the quartet.
  [[-38,2.2],[-32.8,1.54,'listen',13,-32.5,6.9],[-45.3,6.3,'window',6.8,-45.55,9.35],
    [-57,3.1],[-64,-5.27,'window',9.6,-63,-7],[-52.5,-5.3],[-42,2.9]],
  // Fish Market to the jewellery and gallery windows along Market Street.
  [[26,6],[26.8,12.34],[26.61,19.82],[42.2,22,'window',8.4,43,23.8],
    [34.44,21.38,'window',6.2,34,23.6],[27.55,19.53],[24.7,8.76],[27.72,3.85,'check',4.7,28,1]]
]

// The same A* grid as guided walks, including any new scenery. Keep the
// short routes cached and trim grid snaps just before an exact stop.
function itinerary(stops,route){
  const path=[]
  for(let i=0;i<stops.length;i++){
    const [u,v]=stops[i]
    const [x,z,gesture,seconds,lookX,lookZ]=stops[(i+1)%stops.length]
    const way=route({x:u,z:v},{x,z})
    const end=way.pop()??{x,z}
    while(way.length&&distance(way.at(-1),end)<.17)way.pop()
    path.push(...way,{...end,gesture,seconds,lookX,lookZ})
  }
  return path
}

// The sun's shadow map is static. Follow both planted ankles over the
// crossfall, fading each heel shadow as the foot lifts during the stride.
const shape=new T.CircleGeometry(1,18).rotateX(-Math.PI/2)
const rgba=new Float32Array(4*shape.attributes.position.count)
rgba[3]=.64
shape.setAttribute('color',new T.BufferAttribute(rgba,4))
const shade=new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false})
function contact(station,player){
  const mesh=new T.InstancedMesh(shape,shade,3),patch=new T.Object3D()
  mesh.frustumCulled=false
  station.add(mesh)
  return ()=>{
    const {x,y,z}=station.position,a=station.rotation.y,s=sin(a),c=cos(a)
    const h=(u,v)=>ground(x+c*u+s*v,z+c*v-s*u)-y
    patch.rotation.set((h(0,-.17)-h(0,.17))/.34,0,(h(.17,0)-h(-.17,0))/.34)
    function stamp(i,u,v,w,d){
      patch.position.set(u,h(u,v)+.007,v)
      patch.scale.set(w,1,d)
      patch.updateMatrix()
      mesh.setMatrixAt(i,patch.matrix)
    }
    stamp(0,0,0,.38,.46)
    for(let i=0;i<2;i++){
      const [u,v,w]=player.point(i?'R Foot':'L Foot')
      const weight=1-smoothstep(v-player.ankle-h(u,w),.008,.105)
      stamp(i+1,u,w+.052,.118*weight,.202*weight)
    }
    mesh.instanceMatrix.needsUpdate=true
  }
}

// Aim for a tangent past the nearest person in the way. Prefer the
// side already clear of them, with a consistent passing side head-on.
function passing(p,yaw,people,route){
  let nearest=2.3,steer=yaw
  for(const q of people){
    if(q===p)continue
    const d=distance(p,q)
    if(d>nearest)continue
    const delta=angle(heading(p,q)-yaw)
    const arc=Math.asin(min(1,.86/max(.01,d)))
    if(abs(delta)>=arc)continue
    const side=delta>.03?-1:1
    const pass=yaw+delta+side*arc
    const reach=min(d,.86)
    nearest=d
    steer=route.clearance(p.x+sin(pass)*reach,p.z+cos(pass)*reach)>.36?pass:yaw+delta-side*arc
  }
  return steer
}

function walker(parent,route,addPerson,stops,i,onStep){
  const station=new CastGroup()
  station.name='Promenade '+(i+1)
  parent.add(station)
  const player=addPerson(station,'walker'+i)
  const pose=walkerPose(player,station,i),shadow=contact(station,player)
  const path=itinerary(stops,route)
  const p=station.position,[x,z]=stops[0]
  p.set(x,ground(x,z),z)
  const speed=[1.08,1.22,1.29,1.17,.98,1.14][i]
  let yaw=heading(p,path[0]),clock=i*3.91,travel=0,pace=0,turn=0,look=0
  let index=0,pause=0,duration=0,stall=0,best=Infinity
  const desired={x,z}
  let slide=0,side=0,avoid=[],strideSpeed=0,facing=yaw
  function step(dt,people,motion){
    clock+=dt
    let target=avoid[0]??path[index],gap=distance(p,target)
    const next=()=>{
      if(avoid.length)avoid.shift()
      else index=(index+1)%path.length
      stall=0;best=Infinity
      target=avoid[0]??path[index]
      gap=distance(p,target)
    }
    // If someone is already at the window, stop a little short instead
    // of circling them. Skip a blocked corner and aim for the next one.
    const occupied=gap<1.5&&people.some(q=>q!==p&&distance(q,target)<.88)
    if(pause>0){
      pause=max(0,pause-dt)
      if(!pause)next()
    }else if(occupied||gap<(target.gesture?.12:.36)){
      if(target.gesture){
        duration=target.seconds*(1+.09*sin(clock*.4+i))
        pause=duration
      }else next()
    }
    const want=pause?atan2(target.lookX-p.x,target.lookZ-p.z):heading(p,target)
    const steer=pause?want:passing(p,want,people,route)
    const error=angle(steer-yaw)
    const rotate=clamp(error*(1-exp(-dt*5)),-dt*2.38,dt*2.38)
    yaw=angle(yaw+rotate)
    const brake=target.gesture?smoothstep(gap,.045,.66):1
    const forward=1-smoothstep(abs(error),.32,1.27)
    const limit=pause?0:speed*brake*forward
    pace=lerp(pace,limit,1-exp(-dt*(limit<pace?8:4.3)))
    // A visitor can move twice as fast as the shoppers and pass from
    // behind. Leave room for that line of travel even during a stop.
    const visitor=people[0],{u,v,speed:approach}=motion
    const x=p.x-visitor.x,z=p.z-visitor.z
    const along=x*u+z*v,across=x*v-z*u
    const closing=approach-pace*(sin(yaw)*u+cos(yaw)*v)
    let yieldSpeed=0
    if(approach>.38&&closing>.18&&along>-.18&&along<min(4,.66+closing*1.18)&&abs(across)<.96){
      if(!side){
        side=across<-.025?-1:1
        const test=side*(.82-abs(across))
        if(route.clearance(p.x+test*v,p.z-test*u)<.41&&abs(across)<.23)side*=-1
      }
      yieldSpeed=side*clamp((.83-side*across)*closing/max(.46,along-.7),0,1.21)
    }else side=0
    slide=lerp(slide,yieldSpeed,1-exp(-dt*9))
    let dx=sin(yaw)*pace+slide*v,dz=cos(yaw)*pace-slide*u
    const scale=dt/max(1,hypot(dx,dz)/1.34)
    dx*=scale;dz*=scale
    desired.x=p.x;desired.z=p.z
    route.move(desired,dx,dz)
    for(const q of people){
      if(q===p)continue
      const d=distance(desired,q)
      if(d<.67&&d<distance(p,q)){
        desired.x=p.x;desired.z=p.z
        pace=0
        break
      }
    }
    const stride=distance(p,desired)
    // Let the hips follow the sidestep, keeping the head on the route.
    strideSpeed=stride/dt
    const sidestep=strideSpeed>.14?clamp(angle(heading(p,desired)-yaw),-.95,.95):0
    const pivot=clamp(angle(yaw+sidestep-facing),-dt*2.85,dt*2.85)
    facing=angle(facing+pivot)
    turn=lerp(turn,pivot/dt,1-exp(-dt*9))
    const before=Math.floor(2*stepPhase(i,travel))
    travel+=stride
    p.set(desired.x,ground(desired.x,desired.z),desired.z)
    if(strideSpeed>.5&&Math.floor(2*stepPhase(i,travel))>before&&p.distanceTo(visitor)<5){
      onStep?.(i,p,strideSpeed)
    }
    if(!pause){
      if(gap<best-.04){best=gap;stall=0}
      else stall+=dt
      if(stall>1.8){
        if(gap<1.7)next()
        else{
          // A sidestep can leave someone behind a bollard. Rejoin the
          // cached path via a short local detour without moving the feet.
          avoid=route(p,path[index]).slice(0,-1)
          stall=0;best=Infinity
        }
      }
    }
    const glance=.21*sin(clock*.97)+.14*cos(clock*.56)
    const interest=pause?glance*.8:clamp(.68*angle(want-facing)+glance,-.72,.72)
    look=lerp(look,interest,1-exp(-dt*4))
  }
  function draw(reduced){
    station.rotation.y=facing
    const gesture=pause?path[index].gesture:stall>.23?'yield':'walk'
    pose({time:clock,distance:travel,speed:reduced?0:strideSpeed,look,
      gesture:reduced?'walk':gesture,progress:pause?1-pause/duration:0,turn:reduced?0:turn})
    shadow()
  }
  draw(true)
  return {station,p,step,draw}
}

export function pedestrians(parent,route,addPerson,onStep,cat){
  const walkers=rounds.map((stops,i)=>walker(parent,route,addPerson,stops,i,onStep))
  const positions=[],out=[]
  const visitor=new T.Vector3(),people=[visitor]
  tick.setLivePopulation=(hour,weekday)=>{
    positions.length=out.length=0
    people.length=1
    for(const [i,w] of walkers.entries()){
      if(!onWalk(i,hour,weekday)){w.station.visible=false;continue}
      out.push(w)
      positions.push(w.p)
      people.push(w.p)
    }
    if(cat)people.push(cat)
  }
  const motion={u:0,v:0,speed:0}
  const sight=movingVisibility(),bounds=new T.Box3()
  function tick(dt,camera,time,reduced,range=Infinity){
    const dx=camera.position.x-visitor.x,dz=camera.position.z-visitor.z,d=hypot(dx,dz)
    motion.speed=d<7*dt&&dt>0?d/dt:0
    if(motion.speed>.38){motion.u=dx/d;motion.v=dz/d}
    visitor.copy(camera.position)
    // Keep social interactions and stop timings running out of view.
    // Only skin and animate visible people, including through the arcade.
    if(!reduced&&dt>0){
      const steps=Math.ceil(dt/.05)
      for(let j=0;j<steps;j++)for(const w of out)w.step(dt/steps,people,motion)
    }
    const canSee=sight(camera)
    tick.near=false
    let active=false
    for(const w of out){
      const {x,y,z}=w.p
      bounds.min.set(x-.63,y-.13,z-.63)
      bounds.max.set(x+.63,y+2.08,z+.63)
      w.station.visible=!window.pantilesCapture&&w.p.distanceToSquared(visitor)<(68*range)**2&&canSee(bounds)
      if(!w.station.visible)continue
      w.draw(reduced)
      if(!reduced){
        active=true
        if(w.p.distanceTo(visitor)<23)tick.near=true
      }
    }
    return active
  }
  tick.positions=positions
  return tick
}
