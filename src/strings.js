import * as T from 'three'

const {sin,cos,PI,exp}=Math
const {lerp,smoothstep}=T.MathUtils
const cycle=PI*2,quarter=60/86
const bridge=.678,nut=1.795,length=nut-bridge
const stringX=(s,y)=>s*lerp(.027,.015,(y-bridge)/length)
const stringZ=y=>lerp(.227,.111,(y-bridge)/length)
const board=y=>.254+.027/cos(.097)-y*Math.tan(.097)+.0017

// Scale length is measured along the string. Prefer stopped notes
// on the A, D and G strings to open strings for a short, damped sound.
function stop(note){
  const open=note>43?43:note>38?38:note>33?33:28
  const steps=note-open
  const y=bridge+length*2**(-steps/12)
  const finger=steps<=2?1:steps===3?2:4
  return {s:(open-28)/5-1.5,y,finger}
}

// One dynamic mesh for the four speaking lengths. Both the string and
// the fingertips use the same anchor points on the moving instrument.
function strings(instrument){
  const sides=5,sections=18
  const p=new T.BufferAttribute(new Float32Array(4*(sections+1)*sides*3),3)
  const normals=[],index=[]
  for(let i=0;i<4;i++)for(let j=0;j<=sections;j++)for(let k=0;k<sides;k++){
    const a=k*cycle/sides
    normals.push(cos(a),.103*sin(a),.995*sin(a))
    if(!j)continue
    const here=normals.length/3-1,next=here-k+(k+1)%sides
    index.push(here-sides,here,next,next,next-sides,here-sides)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',p.setUsage(T.DynamicDrawUsage))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setIndex(index)
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:0xe5dfd2,metalness:.55,roughness:.3}))
  mesh.rotation.x=-.065
  mesh.frustumCulled=false
  instrument.add(mesh)
  return (stopY,string,pressure,pull,frequency,t)=>{
    let vertex=0
    for(let i=0;i<4;i++){
      const s=i-1.5,r=.00182-i*.00024
      const contact=pressure*Math.max(0,1-Math.abs(string-s))
      const bend=contact*(board(stopY)-stringZ(stopY))
      const vibration=.0036*exp(-6*t)*cos(cycle*frequency*t)
      for(let j=0;j<=sections;j++){
        const u=j/(sections-1)
        const y=j===sections?nut:lerp(bridge,stopY,u)
        const z=stringZ(y)+(j===sections?0:bend*u)
        const wave=u<.31?u/.31:(1-u)/.69
        const x=stringX(s,y)+(j===sections?0:contact*(sin(PI*u)*vibration-.009*pull*wave))
        for(let k=0;k<sides;k++){
          const a=k*cycle/sides
          p.setXYZ(vertex++,x+r*cos(a),y,z+r*sin(a))
        }
      }
    }
    p.needsUpdate=true
  }
}

export function bass(player,station){
  const instrument=station.getObjectByName('Upright')
  const play=strings(instrument)
  const frame=new T.Matrix4(),tilt=new T.Matrix4().makeRotationX(-.065)
  const point=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(frame).toArray()
  const axis=(x,y,z)=>new T.Vector3(x,y,z).transformDirection(frame).toArray()
  const feet=[[.003,player.ankle,-.344],[-.408,player.ankle,-.264]]
  return ({beat,notes})=>{
    let last,next
    for(const event of notes){
      if(event.part!=='bass')continue
      if(event.beat<=beat)last=event
      else{next=event;break}
    }
    if(!last&&!next)return
    const elapsed=last?beat-last.beat:5,until=next?next.beat-beat:5
    const a=stop((last??next).note),b=stop((next??last).note)
    // Start the shift just before the next attack, unloading the pads
    // while the thumb glides along the back of the neck.
    const shift=1-smoothstep(until,.106,.42)
    const release=sin(PI*shift)
    const string=lerp(a.s,b.s,shift)
    const t=elapsed*quarter
    const vibrato=.0023*sin(cycle*4.73*t)*smoothstep(elapsed,.15,.38)*(1-shift)
    const y=lerp(a.y,b.y,shift)+vibrato
    const pull=1-smoothstep(until,0,.105)
    const pluck=smoothstep(elapsed,0,.085)*(1-smoothstep(elapsed,.085,.55))
    const attack=exp(-elapsed*4.3)+(1-smoothstep(until,0,.21))
    const reach=(1-smoothstep(until,.14,.46))*smoothstep(until,.01,.19)
    play(y,string,1-release,pull,440*2**(((last??next).note-69)/12),t)

    const sway=sin(PI*beat*.5+.4),pulse=cos(cycle*beat-.48),breath=sin(beat*1.13)
    const nod=.5+.5*cos(PI*beat-.42)
    const listen=smoothstep(until,1.72,2.4)*smoothstep(elapsed,.3,.85)
    instrument.rotation.set(.007*sway,-.09+.022*breath,-.034+.011*sway,'YXZ')
    instrument.updateMatrix()
    frame.multiplyMatrices(instrument.matrix,tilt)
    player.pose({
      hips:[-.205+.016*sway,player.hip-.038-.007*nod-.003*pulse,-.306+.006*breath],
      yaw:.304,
      body:[.205+.014*breath+.019*attack,.047+.034*sway,-.035+.026*sway],
      head:[.098+.087*nod-.203*listen,.14+.154*breath-.86*listen,.042*sway-.044*nod],
      feet,footYaw:[.5,-.063],
      knees:[[.108,.48,.05],[-.423,.48,.13]]
    })

    const curl=(i)=>lerp(i===a.finger?1.07:.77,i===b.finger?1.07:.77,shift)-.08*release
    const finger=lerp(a.finger,b.finger,shift)
    // The middle finger has a longer reach than the first and fourth.
    const offset=f=>f===2?.101:.092
    const left=point(stringX(string,y)+lerp(offset(a.finger),offset(b.finger),shift),
      y+.021*(finger-2.36),board(y)-.027+.012*release)
    player.arm(1,left,axis(-.55,.13,.83),axis(-.83,-.065,-.55),
      [.28,curl(1),curl(2),.76+.05*curl(4),curl(4)], [.55,1.32,-.1])
    player.thumb(1,axis(-.63,.08,-.76))

    // Alternate index and middle finger. The unused fingers stay soft.
    // A short lateral pull is followed by a longer recoil and reset.
    const alternate=lerp(Math.abs(((last??next).beat/2)%2),Math.abs(((next??last).beat/2)%2),shift)
    const contact=.991+.011*breath+.008*alternate
    const z=stringZ(contact)+(board(y)-stringZ(y))*(contact-bridge)/(y-bridge)
    const load=pull+(1-smoothstep(elapsed,0,.09))
    const right=point(stringX(string,contact)-.12+.007*alternate-.031*pluck-.009*load,
      contact+.071+.024*pluck+.017*reach+.031*alternate,z+.061-.002*alternate+.029*pluck+.012*reach)
    const hook=.35+.15*load+.44*pluck
    player.arm(-1,right,axis(1,-.68-.21*pluck,-.021),axis(-.123,-.332,-.941),
      [.22,lerp(hook,.36,alternate),lerp(1.04,hook,alternate),.98,1.09],[-.493,1.08,.095])
    player.thumb(-1,axis(.27-.26*string,.19,-.85))
  }
}
