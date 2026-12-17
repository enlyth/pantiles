import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {ground} from './ground.js'
import {bandScore} from './bandScore.js'

const {sin,cos,PI,abs}=Math
const tau=2*PI,mix=T.MathUtils.lerp,clamp=T.MathUtils.clamp
const smooth=(lo,hi,x)=>T.MathUtils.smoothstep(x,lo,hi)
const gesture=(p,start,inPlace,leave,end)=>smooth(start,inPlace,p)*(1-smooth(leave,end,p))
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
export const stepLengths=[.594,.668,.642,.608,.577,.647]
export const stepPhase=(index,distance)=>distance/(2*stepLengths[index])+index*.381

// A leather strap, case, dial and two hands in a single draw. The watch
// follows the forearm even while its owner is looking elsewhere.
function watch(player,station){
  const parts=[],r=player.female?.032:.036
  function add(g,color){
    const rgb=new T.Color(color),n=g.attributes.position.count
    const tint=new T.BufferAttribute(new Float32Array(n*3),3)
    for(let i=0;i<n;i++)tint.setXYZ(i,rgb.r,rgb.g,rgb.b)
    g.setAttribute('color',tint)
    parts.push(g)
  }
  add(new T.CylinderGeometry(r,r,.019,14).scale(1.15,1,1),0x38241c)
  add(new T.CylinderGeometry(.019,.019,.008,18).rotateX(PI/2).translate(0,0,r),0xd9ad72)
  add(new T.CylinderGeometry(.016,.016,.002,18).rotateX(PI/2).translate(0,0,r+.0045),0x151d23)
  for(const a of [.81,-1.12]){
    add(new T.BoxGeometry(.0018,.014,.0014).translate(0,.006,r+.006).rotateZ(a),0xffe8c1)
  }
  const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({
    vertexColors:true,metalness:.32,roughness:.36
  }))
  mesh.name='Wristwatch'
  mesh.receiveShadow=true
  station.add(mesh)
  const X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),frame=new T.Matrix4()
  return palm=>{
    mesh.position.fromArray(player.point('L Hand'))
    Y.fromArray(player.point('L Forearm')).sub(mesh.position).normalize().negate()
    X.crossVectors(Y,Z.fromArray(palm).negate()).normalize()
    Z.crossVectors(X,Y)
    mesh.quaternion.setFromRotationMatrix(frame.makeBasis(X,Y,Z))
    mesh.position.addScaledVector(Y,-.037)
  }
}

// Phase zero is heel strike. For 60% of each stride the shoe travels
// backwards exactly as far as the body advances. Continue that velocity
// at both ends of the swing for a smooth push off and landing.
function foot(player,station,side,phase,step,walk,bend,shift,pivot){
  const swing=smooth(.6,1,phase)
  const forward=step*(.442-2*phase+2*swing)
  const lift=sin(PI*clamp((phase-.6)/.4,0,1))
  const toe=smooth(.374,.707,phase)*(1-smooth(.707,.938,phase))
  const heel=1-smooth(0,.103,phase)+smooth(.83,.975,phase)
  const pitch=walk*(.76*toe-.228*heel)
  const toeOut=mix(.165,.085,walk)*side
  const angle=walk*bend*forward
  const track=side*mix(.12,player.female?.063:.077,walk)
  // Inside the turn the planted foot takes a shorter path. During a
  // stationary pivot, lift the shoes alternately rather than sliding both.
  const shuffle=Math.max(0,pivot*side)+walk*(1-walk)*smooth(.13,.5,phase)*2.8
  const x=track*cos(angle)+.5*forward*angle+side*lift*.025*walk
  const z=mix(shift*side,forward,walk)-track*sin(angle)
  const yaw=station.rotation.y,c=cos(yaw),s=sin(yaw),p=station.position
  const slope=clamp(ground(p.x+c*x+s*z,p.z+c*z-s*x)-p.y,-.079,.079)
  // Rotate about the back of the heel on contact and the toe on push off.
  const lever=pitch<0?.061:player.female?-.171:-.191
  const dz=sin(pitch)*player.ankle+(cos(pitch)-1)*lever
  const rolling=cos(pitch)*player.ankle-sin(pitch)*lever
  // In flight the ankle follows one arc, independent of the foot
  // straightening and then flexing back for the next heel strike.
  const swingHeight=player.ankle+walk*(.017+.112*(1-smooth(.69,.969,phase)))
  const y=slope+.003+mix(rolling,swingHeight,gesture(phase,.6,.699,.952,1))+.048*shuffle
  return {p:[x+dz*sin(toeOut),y,z+dz*cos(toeOut)],yaw:toeOut+angle+.17*pivot*side,pitch}
}

export function walkerPose(player,station,index){
  const female=player.female
  const step=stepLengths[index]
  const bias=index%3===1?-1:1,seed=index*2.397
  const shift=bias*(.04+.018*sin(seed))
  const strap=[0,2,5].includes(index)?watch(player,station):null
  let lastTime=0,lastWalk=0
  return ({time,distance,speed,look=0,gesture:action,progress=0,turn=0})=>{
    // A blocked route can arrest travel in one frame. Give the trailing
    // leg time to gather under the hip, even on that abrupt stop.
    const dt=time-lastTime
    let walk=smooth(.025,.79,speed)
    if(dt>0&&dt<.2)walk=clamp(walk,lastWalk-dt*4.6,lastWalk+dt*5)
    lastWalk=walk
    lastTime=time
    const phase=stepPhase(index,distance)%1
    const wave=phase*tau
    const sway=sin(wave-.16)
    const stride=cos(wave-.08)
    const t=time+seed
    const rest=1-walk
    const bend=clamp(turn/Math.max(.55,speed),-1.64,1.64)
    const pivot=rest*smooth(.15,1.5,abs(turn))*sin(t*8.1)
    const feet=[foot(player,station,1,phase,step,walk,bend,shift,pivot),
      foot(player,station,-1,(phase+.5)%1,step,walk,bend,shift,pivot)]
    const left=feet[0].p,right=feet[1].p
    // Ease onto the supporting hip. The pelvis leads each step and
    // the rib cage twists the other way to balance the swinging arms.
    const weight=rest*(bias*.021+.017*sin(.93*t))+walk*.032*sway
    const hipsYaw=-.094*walk*stride-.061*bias*rest
    const bob=.021*walk*cos(wave*2-.25)
    let height=player.hip-mix(.006,.025,walk)-bob
    const leg=player.hip-player.ankle-.003
    for(const [i,{p}] of feet.entries()){
      const across=i?-.088:.088
      const reach=leg*leg-(p[0]-weight-across)**2-(p[2]+across*sin(hipsYaw))**2
      height=Math.min(height,p[1]+Math.sqrt(Math.max(0,reach)))
    }
    const check=action==='check'?gesture(progress,.035,.245,.715,.952)*rest:0
    const browse=action==='window'?gesture(progress,0,.16,.82,1)*rest:0
    const listen=action==='listen'?gesture(progress,0,.09,.91,1)*rest:0
    const consider=browse*gesture(progress,.128+.04*bias,.312+.04*bias,.572,.718+.075*bias)
    const inspect=index===1||index===2||index===4?consider:0
    const think=consider-inspect
    const groove=listen*gesture(progress,.14,.29,.7,.86)
    // The quartet keeps playing while the map is open. Pick up its
    // actual beat when a listener arrives, independent of their gait.
    const beat=listen?bandScore().beat*tau:0
    const nod=listen*(.033*cos(beat+.34)+.023*cos(.5*beat+seed))
    const scan=.067*sin(.87*t)+.054*sin(1.7*t+.74)
    const yaw=.092*stride*walk+.22*look+.054*bias*rest+.054*listen*sin(.25*beat)
    player.pose({
      hips:[weight,height,0],yaw:hipsYaw,
      body:[.032+.04*walk+.009*sin(2*t)+.07*browse+.086*check+.096*inspect,yaw-hipsYaw,
        -.026*sway*walk-.046*bend*walk+.028*sin(.5*beat+seed)*listen],
      head:[.031+.024*sin(1.21*t)+.015*walk*cos(2*wave)+nod+.098*browse+.62*check-.112*listen,
        mix(look+scan+.132*bend,.035,check)-yaw,.03*sin(t*.84)+bias*inspect*.128],
      feet:[left,right],footYaw:feet.map(f=>f.yaw),footPitch:feet.map(f=>f.pitch),
      knees:[[.124,.46,.62],[-.124,.46,.62]]
    })
    player.face(time*86/60,0,0,.19*listen+.08*browse)

    for(const side of [1,-1]){
      const shoulder=player.point(side===1?'L UpperArm':'R UpperArm')
      const sweep=-side*walk*cos(wave-.19)*(.92+.16*sin(seed+.7))
      const reach=female?.486:.544
      const angle=.135+sweep*.349+.029*sin(t*1.47+side)
      const across=side*(.043+.015*sweep)
      let wrist=[shoulder[0]+across,shoulder[1]-reach*cos(angle),shoulder[2]+reach*sin(angle)]
      let hand=[-side*.075,-1,.16+angle]
      let palm=[-side,.038,.19]
      let elbow=[shoulder[0]+.134*side,height+.21,-.38]
      const flex=.25+.064*sweep+.043*sin(t*1.92)+listen*.062*sin(beat)
      let curl=[.13,flex*.72,flex,flex+.071,flex+.121]
      if(side===1&&check){
        wrist=blend(wrist,[.012,height+.322,.32],check)
        wrist[2]+=.053*sin(check*PI)
        hand=blend(hand,[-.9,.083,.34],check)
        palm=blend(palm,[0,-.83,.56],check)
        // Lift the knuckles forward before rolling the dial into view.
        hand[2]+=.74*sin(check*PI)
        palm[2]-=.47*sin(check*PI)
        elbow=blend(elbow,[.35,height+.112,.13],check)
        curl=blend(curl,[.15,.23,.34,.43,.49],check)
      }
      if(side===-1&&think){
        const chin=player.point('MJaw')
        wrist=blend(wrist,[chin[0]-.073,chin[1]-.202,chin[2]+.107],think)
        wrist[2]+=.124*sin(think*PI)
        hand=blend(hand,[.33,.74,.14],think)
        hand[2]+=.68*sin(think*PI)
        palm=blend(palm,[.64,0,-.76],think)
        elbow=blend(elbow,[-.225,height+.154,.211],think)
        curl=blend(curl,[.24,.49,.65,.75,.78],think)
      }
      // Rest a thumb near the pocket or quietly mark time to the band.
      if(side===bias&&(inspect||groove)){
        const tuck=inspect+.68*groove
        wrist=blend(wrist,[side*.196,height+.142,.107],tuck)
        wrist[0]+=side*.041*sin(PI*tuck)
        hand=blend(hand,[-side*.21,-1,.22],tuck)
        elbow=blend(elbow,[side*.435,height+.193,-.156],tuck)
      }else if(groove){
        wrist[1]+=.014*groove*sin(beat)
        hand[2]+=.164*groove*cos(beat)
      }
      player.arm(side,wrist,hand,palm,curl,elbow)
      if(side===1)strap?.(palm)
    }
  }
}
