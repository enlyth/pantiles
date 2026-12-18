import * as T from 'three'
import {random,PI,sin,cos,clamp,lerp,hypot} from './core.js'
import {pigeonRig} from './pigeonRig.js'
import {ground} from './ground.js'
import {liveAction} from './actions.js'
import {voices} from './propSound.js'

// Open stretches between the café tables and steps. A bird can forage a
// little way from its patch, or take a longer flight along the same walk.
const patches=[
  {x:63.25,z:3.6,left:55,right:70,near:2.1,far:4.91,count:4},
  {x:17,z:2.57,left:10,right:23,near:1.92,far:3.26,count:2},
  {x:-31,z:1.8,left:-38,right:-25,near:.1,far:3.5,count:3},
  {x:-51,z:3.85,left:-60,right:-43,near:2.1,far:5.68,count:3}
]
const full=2*PI
const angle=(from,to)=>Math.atan2(sin(to-from),cos(to-from))

const ease=t=>t*t*(3-2*t)
const feedStop=['Feed the pigeons',19.8,2.57,Math.PI,-.49,'Lower Walk']

function scatter(ctx,to){
  const {noise,tone}=voices(ctx,to)
  noise(0,1500,.19,.12)
  for(let i=0;i<15;i++)noise(.53+i*.012,2800,.045,.057)
  for(const t of [.98,1.18,1.6]){
    tone(t,390,320,.28,.04)
    tone(t,780,640,.27,.012)
  }
}

// A single instanced handful per flock. Each grain follows a short arc to
// the actual paving height; the birds approach from their own side.
function feeding(root,flock,target){
  const {patch, birds}=flock
  const point=new T.Vector3(patch.x,ground(patch.x,patch.z)+.045,patch.z)
  const grain=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshStandardMaterial({color:0xffdb86}),52)
  grain.visible=false;grain.frustumCulled=false
  root.add(grain)
  const origin=new T.Vector3(),kernel=new T.Object3D(),rng=random(864)
  const landing=Array.from({length:grain.count},()=>{
    const a=rng()*full,r=.12+rng()*.62
    const x=point.x+cos(a)*r,z=point.z+sin(a)*r*.7
    return {end:new T.Vector3(x,ground(x,z)+.012,z),duration:.52+rng()*.22}
  })
  let time,nextCall
  liveAction({map:feedStop,point,radius:.76,reach:4.2,label:'Scatter birdseed',
    use({camera,play,reduce}){
      camera.localToWorld(origin.set(.09,-.12,-.35))
      time=reduce?.8:0
      nextCall=.44
      grain.visible=true
      play(scatter)
    },
    update(dt,{reduce,camera}){
      time+=dt
      if(time>=9){grain.visible=false;return false}
      if(time<1||time>6){
        for(const [i,{end,duration}] of landing.entries()){
          const u=reduce?1:Math.min(1,time/duration)
          kernel.position.lerpVectors(origin,end,u)
          kernel.position.y+=4.905*duration*duration*u*(1-u)
          kernel.scale.set(.018,.01,.009).multiplyScalar(clamp(7+i*.046-time))
          kernel.rotation.y=i*2.4
          kernel.updateMatrix();grain.setMatrixAt(i,kernel.matrix)
        }
        grain.instanceMatrix.needsUpdate=true
      }
      if(reduce||time<nextCall)return true
      nextCall=time+.45
      for(const b of birds){
        if(b.flight||b.cooldown>0)continue
        const d=hypot(point.x-b.x,point.z-b.z)
        if(d<.74){b.tx=b.x;b.tz=b.z;b.rest=1;b.feed=Math.min(b.feed,.23);continue}
        if(hypot(point.x-b.tx,point.z-b.tz)>.74)target(flock,b,camera.position,null,true)
      }
      return true
    }
  })
}

export function pigeons(parent,route,onFlush){
  const rng=random(1717),root=new T.Group()
  root.name='Rock doves';parent.add(root)
  const between=(lo,hi)=>lerp(lo,hi,rng())
  const clear=(x,z)=>route.clearance(x,z)>.36
  const room=(birds,x,z,b)=>birds.every(o=>o===b||
    hypot(o.x-x,o.z-z)>.53&&hypot(o.tx-x,o.tz-z)>.53)
  const flocks=patches.map(patch=>{
    const birds=[]
    for(let i=0;i<patch.count;i++){
      const r=between(.82,1.17),t=full*i/patch.count+.57
      const x=patch.x+r*cos(t),z=patch.z+.7*r*sin(t)
      if(!clear(x,z))continue
      const shade=between(.53,1.08)
      birds.push({x,z,tx:x,tz:z,yaw:between(-PI,PI),age:between(0,10),size:between(.91,1.06),
        tint:new T.Color(shade,shade,shade*between(.88,1.08)),phase:0,walk:0,lift:0,flap:0,
        flight:0,peck:0,rest:between(.3,2.2),cooldown:0,speed:0,pace:between(.26,.43),
        look:0,glance:0,alert:0,feed:between(.22,1.4),crouch:0,bank:0,glide:0})
    }
    return {patch,birds,quiet:0}
  })
  for(const {birds} of flocks)for(const b of birds)b.rig=pigeonRig(root,b)
  // The rig visibility sweep below owns only the birds, not the grains.
  for(const flock of flocks)feeding(parent,flock,target)
  const view=new T.Frustum(),projection=new T.Matrix4(),area=new T.Sphere()
  // Reserve the landing point before moving. Check the whole line of
  // travel against the walker's spatial index, including on take-off.
  function target(flock,b,eye,threat,seed=false){
    const escape=!!threat
    const {patch:p,birds}=flock
    const home=Math.atan2(p.z-b.z,p.x-b.x)
    const away=escape?Math.atan2(b.z-threat.z,b.x-threat.x):0
    for(let i=0;i<22;i++){
      const bearing=escape?away+between(-1,1)*(i<6?.55:i<15?1.96:PI):
        hypot(b.x-p.x,b.z-p.z)>1.45?home+between(-.7,.7):b.yaw+between(-1.85,1.85)
      const len=escape?between(3.8,6.7):between(.38,1.12)
      // Approach the closest edge first. If another bird has reserved
      // that spot, try other parts of the handful instead.
      const edge=home+PI+i*2.4
      const x=clamp(seed?p.x+.54*cos(edge):b.x+len*cos(bearing),p.left,p.right)
      const z=clamp(seed?p.z+.54*sin(edge):b.z+len*sin(bearing),p.near,p.far)
      const distance=hypot(x-b.x,z-b.z)
      const fly=escape||seed&&distance>2
      if(distance<(escape?2.3:.25)||hypot(x-eye.x,z-eye.z)<(escape?3:1.85))continue
      if(escape&&threat!==eye&&hypot(x-threat.x,z-threat.z)<2.5)continue
      if(!room(birds,x,z,b))continue
      let free=true
      for(let d=distance;d>0;d-=.28){
        const u=lerp(b.x,x,d/distance),v=lerp(b.z,z,d/distance)
        if(!clear(u,v)||!fly&&birds.some(o=>o!==b&&hypot(o.x-u,o.z-v)<.35)){
          free=false;break
        }
      }
      if(!free)continue
      b.tx=x;b.tz=z;b.rest=0
      if(fly){
        b.sx=b.x;b.sz=b.z;b.duration=.48+distance*.132
        b.height=between(.81,1.36);b.flight=b.duration+between(.08,.23)
        b.flap=between(-.23,.23);b.bank=between(-.19,.19)
        b.speed=0;b.cooldown=b.flight+1.24
      }
      return true
    }
    return false
  }
  function move(flock,b,eye,dt){
    b.age+=dt;b.cooldown-=dt
    const dx=b.tx-b.x,dz=b.tz-b.z,distance=hypot(dx,dz)
    const turn=angle(b.yaw,Math.atan2(dz,dx))
    b.alert-=dt
    if(b.alert<=0){
      b.glance=between(-.77,.77)
      b.alert=between(.29,1.82)
    }
    b.look+=((b.flight?0:b.glance)-b.look)*(1-Math.exp(-dt*16))
    b.crouch*=Math.exp(-dt*13)
    if(b.flight>0){
      b.flight=Math.max(0,b.flight-dt)
      b.yaw+=clamp(turn,-16*dt,16*dt)
      const t=clamp(1-b.flight/b.duration)
      const progress=t-.085*sin(t*full)
      b.x=lerp(b.sx,b.tx,progress);b.z=lerp(b.sz,b.tz,progress)
      b.peck*=Math.exp(-dt*29)
      b.walk*=Math.exp(-dt*19)
      b.crouch=clamp(1-Math.abs(b.flight-b.duration)*11)+ease(clamp((t-.93)/.07))
      // Push off sharply, coast, then flare and set the feet down.
      b.glide=ease(clamp((t-.3)*6))*ease(clamp((.73-t)*6))
      b.lift=b.height*sin(PI*t)*(1.22-.46*t)+.012*sin(b.flap)*sin(PI*t)
      if(t>0)b.flap+=dt*full*(5.55-1.7*(b.size-1))*(1-.72*b.glide)
      if(!b.flight){
        b.lift=0;b.crouch=1;b.walk=0;b.peck=0
        b.rest=between(.61,1.74);b.feed=b.rest+.25
      }
    }else if(distance>.002){
      b.yaw+=clamp(turn,-4*dt,4*dt)
      const speed=b.pace*clamp(1.4-Math.abs(turn))*clamp(Math.sqrt(distance/.068))
      b.speed=lerp(b.speed,speed,1-Math.exp(-dt*13))
      const step=Math.min(distance,b.speed*dt)
      b.x+=dx*step/distance;b.z+=dz*step/distance
      b.phase+=step/(.153*b.size)
      b.walk=lerp(b.walk,clamp(b.speed/.18),1-Math.exp(-dt*17))
      if(distance-step<=.002){
        b.speed=0;b.rest=between(.65,3.1);b.feed=between(.13,1.05)
      }
    }else{
      b.walk*=Math.exp(-16*dt)
      b.rest-=dt;b.feed-=dt
      // A quick dip, momentary contact and slower recovery. Leave some
      // pauses entirely for looking around instead of pecking on a beat.
      const u=-b.feed
      b.peck=ease(clamp(u/.15))*ease(clamp((.39-u)/.19))
      if(u>.39)b.feed=between(.12,1.46)
      if(b.rest<=0&&!b.peck&&!target(flock,b,eye))b.rest=.72
    }
  }
  function tick(dt,camera,time,reduced,cat,walkers){
    const eye=camera.position
    tick.near=false
    camera.updateMatrixWorld()
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    view.setFromProjectionMatrix(projection,camera.coordinateSystem,camera.reversedDepth)
    let visible=false
    for(const rig of root.children)rig.visible=false
    for(const flock of flocks){
      const {patch:p,birds}=flock
      if(time==='night'||hypot(p.x-eye.x,p.z-eye.z)>32)continue
      flock.quiet-=dt
      if(!reduced){
        for(const b of birds){
          if(b.cooldown>0)continue
          const threat=hypot(b.x-eye.x,b.z-eye.z)<1.93?eye:
            cat&&hypot(b.x-cat.x,b.z-cat.z)<.8?cat:
              walkers?.find(p=>hypot(b.x-p.x,b.z-p.z)<1.12)
          if(!threat)continue
          for(const o of birds){
            if(o.cooldown>0||hypot(o.x-b.x,o.z-b.z)>2.4)continue
            if(!target(flock,o,eye,threat)){o.cooldown=.35;continue}
            if(flock.quiet<=0){
              onFlush?.(b.x,b.z)
              flock.quiet=.9
            }
          }
        }
      }
      for(const b of birds){
        if(!reduced){
          // Integrate small steps even on a slow frame or a distant view.
          const steps=Math.ceil(dt*90)
          for(let i=0;i<steps;i++)move(flock,b,eye,dt/steps)
        }else if(b.flight){
          b.x=b.tx;b.z=b.tz;b.lift=0;b.flight=0;b.rest=1;b.cooldown=.65;b.crouch=0
        }
        // Include the spread wingtips and camera sway, which is applied
        // after the simulation. Hidden birds don't keep the GPU awake.
        area.center.set(b.x,ground(b.x,b.z)+b.lift+.15,b.z)
        area.radius=b.flight?.6:.34
        if(!view.intersectsSphere(area))continue
        visible=true
        if(b.flight||hypot(eye.x-b.x,eye.z-b.z)<13)tick.near=true
        b.rig.root.visible=true
        b.rig.pose()
      }
    }
    return visible&&!reduced
  }
  return tick
}
