import * as T from 'three'

const {PI,sin,cos}=Math
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const mix=(x,y,t)=>x+(y-x)*t
function ease(a,b,x){
  const t=clamp((x-a)/(b-a))
  return t*t*(3-2*t)
}

// Black lacquer, ferrule and a fan of sprung wires. The local origin
// is the grip, and +Z runs along the shaft to the centre of the fan.
const reach=.251
function brush(station){
  const mesh=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,6),
    new T.MeshStandardMaterial({metalness:.32,roughness:.36}),18)
  const rod=new T.Object3D(),up=new T.Vector3(0,1,0)
  let i=0
  function segment(a,b,r,tint){
    const start=new T.Vector3(...a),end=new T.Vector3(...b)
    rod.position.lerpVectors(start,end,.5)
    rod.scale.set(r,start.distanceTo(end),r)
    rod.quaternion.setFromUnitVectors(up,end.sub(start).normalize())
    rod.updateMatrix()
    mesh.setMatrixAt(i,rod.matrix)
    mesh.setColorAt(i++,new T.Color(tint))
  }
  segment([0,0,-.08],[0,0,.107],.0084,0x292326)
  segment([0,0,-.087],[0,0,-.073],.009,0xb99f77)
  segment([0,0,.098],[0,0,.125],.0078,0xd9caba)
  for(let j=-7;j<=7;j++)segment([0,0,.12],[j*.006,0,reach-.00029*j*j],.00114,0xd5cebb)
  mesh.receiveShadow=true
  station.add(mesh)
  return mesh
}

// Matched grip. The two hands work in separate halves of the tilted
// snare. Sweep along the skin for the actual duration of each brush note.
function stroke(player,stick,side,beat,notes){
  let age=Infinity,span=1
  for(const n of notes){
    if(n.part!=='brush')continue
    const left=n.beat%1>.4||Math.abs(n.beat%4)===1
    if(left!==(side===1))continue
    if(Math.abs(beat-n.beat)<Math.abs(age)){age=beat-n.beat;span=n.duration}
  }
  const pre=ease(-.47,-.19,age)*ease(0,-.19,age)
  const contact=ease(-.18,0,age)*ease(span,span-.18,age)
  const rebound=ease(span-.18,span,age)*ease(span+.34,span,age)
  const pulse=sin(beat*PI+side*.51)
  const lift=(1-contact)*(.052+.013*pulse+.073*pre+.036*rebound)
  const angle=beat*PI*.5+side*.7
  const arc=angle+contact*.75*sin(clamp(age/span)*PI)
  const dx=side*(.061+.029*cos(arc)),dz=.073*sin(arc)
  // The struck surface is .078 above the centre of the drum. Use a
  // wrist hinge for most of the lift, so the elbow can stay relaxed.
  const pitch=.295-2.4*lift+.032*sin(arc)
  const yaw=side===1?-.39+.16*sin(arc):.89-.19*sin(arc)
  const X=sin(yaw)*cos(pitch),Y=-sin(pitch),Z=cos(yaw)*cos(pitch)
  const x=.397+dx*cos(.09)-.078*sin(.09)-X*reach
  const y=.325+.626+dx*sin(.09)+.078*cos(.09)+lift-Y*reach
  const z=-.079+dz-Z*reach
  stick.rotation.set(pitch,yaw,.09,'YXZ')
  stick.position.set(x,y,z)
  player.arm(side,[x-X*.085+side*.018,y-Y*.085+.029,z-Z*.085],
    [X,Y,Z],[-side*.56,-1,0],[.48,1.03,.97,.93,.87],
    [.205+side*.55,1.005,-.64])
}

export function drums(player,station){
  const left=brush(station),right=brush(station)
  return ({beat,notes})=>{
    const groove=beat*PI,sway=sin(groove*.25+.8)
    const nod=cos(groove*2-.53)
    const ankle=player.ankle+.371
    player.pose({
      hips:[.205,.928,-.617],yaw:.12,
      body:[.215+.024*cos(groove-.32),.112+.065*sway,-.018*sway],
      head:[.22+.061*nod+.086*sin(groove*.25),-.16+.29*sin(groove*.125+.42),.04*sway],
      feet:[[.51,ankle+.005*(1+cos(groove)),-.414],[0,ankle-.006*cos(groove),-.23]],
      knees:[[.64,.867,-.24],[-.02,.872,-.16]],footYaw:[.68,.025]
    })
    stroke(player,left,1,beat,notes)
    stroke(player,right,-1,beat,notes)
  }
}

// Same key spacing as the house keyboard. The player sits at -Z, so
// ascending pitches move towards -X. A0 is MIDI 21 and C8 is 108.
const keyboard=[]
for(let i=0;i<52;i++){
  const x=(25.5-i)*.02323
  keyboard.push({x,black:false})
  if(i<51&&![1,4].includes(i%7))keyboard.push({x:x-.0116,black:true})
}
function keyboardAction(station){
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),
    new T.MeshStandardMaterial({roughness:.29,metalness:.12}),keyboard.length)
  const key=new T.Object3D(),depth=new Float32Array(keyboard.length)
  function set(i,amount){
    const {x,black}=keyboard[i]
    const half=black?.043:.0745
    key.scale.set(black?.014:.02236,black?.028:.034,2*half)
    key.rotation.x=-(black?.077:.057)*amount
    key.position.set(x,(black?.876:.854)+half*sin(key.rotation.x),
      .2695-half*cos(key.rotation.x))
    key.updateMatrix()
    mesh.setMatrixAt(i,key.matrix)
    depth[i]=amount
  }
  for(let i=0;i<keyboard.length;i++){
    set(i,0)
    mesh.setColorAt(i,new T.Color(keyboard[i].black?0x15151b:0xf1ecdb))
  }
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.receiveShadow=true
  station.add(mesh)
  const pressure=new Float32Array(keyboard.length)
  return (beat,notes)=>{
    pressure.fill(0)
    for(const n of notes){
      if(n.part!=='keys')continue
      const age=beat-n.beat
      const amount=ease(-.085,0,age)*ease(n.duration+.102,n.duration,age)
      pressure[n.note-21]=Math.max(pressure[n.note-21],amount)
    }
    let moved=false
    for(let i=0;i<keyboard.length;i++){
      if(depth[i]===pressure[i])continue
      set(i,pressure[i])
      moved=true
    }
    if(moved)mesh.instanceMatrix.needsUpdate=true
    return pressure
  }
}

// The score rolls each chord in performance order, sometimes playing
// the top note before the middle. Assign fingers in pitch order instead.
function voicing(beat,notes){
  let start=-Infinity,last,next
  for(const n of notes){
    if(n.part!=='keys')continue
    if(n.beat-start>.13){
      if(next)break
      start=n.beat
      if(start>beat)next=[]
      else last=[]
    }
    const chord=next??last
    chord.push(n)
  }
  function chord(group){
    const start=group[0].beat
    group.sort((a,b)=>a.note-b.note)
    const lower=group.slice(0,Math.max(1,Math.floor(group.length/2))),upper=group.slice(lower.length)
    if(!upper.length)upper.push(group[0])
    return {start,lower,upper}
  }
  if(!last&&!next)return
  const prev=chord(last??next),ahead=next?chord(next):prev
  return {prev,ahead,travel:ease(-.61,-.13,beat-ahead.start)}
}

function playHand(player,side,phrase,beat,pressure){
  const {prev,ahead,travel}=phrase
  const left=side===1,from=left?prev.lower:prev.upper,to=left?ahead.lower:ahead.upper
  const current=travel<.5?from:to
  const curl=[.16,.2,.17,.16,.19]
  let down=0
  for(let i=0;i<current.length;i++){
    const n=current[i],force=pressure[n.note-21]
    const inner=left?i===1:i===0
    const finger=current.length===1?2:inner?1:4
    const bend=finger===4?.35:finger===1?.27:.25
    curl[finger]+=(bend-(inner&&keyboard[n.note-21].black?.068:0))*force
    down=Math.max(down,force)
  }
  const centre=group=>(keyboard[group[0].note-21].x+keyboard[group.at(-1).note-21].x)*.5
    -(group.length===1?0:.014*side)
  const x=mix(centre(from),centre(to),travel)
  const wrist=side*Math.max(.034,side*x+.012)
  const turn=clamp((x-wrist)/.146,-.41,.41)
  const accent=cos(2*PI*beat+.42*side)
  const float=(1-down)*(.028+.009*accent+.019*sin(travel*PI))
  // Roll the hand over a raised black key without lifting the finger
  // holding the neighbouring white note. Reach deeper for a short pinky.
  const sharp=n=>Number(keyboard[n.note-21].black)
  const first=mix(sharp(from[0]),sharp(to[0]),travel)
  const last=mix(sharp(from.at(-1)),sharp(to.at(-1)),travel)
  const roll=.239*(first-last),black=Math.max(first,last)
  const depth=.034+.024*black+.018*(left?first:last)-float*.38
  player.arm(side,[wrist-.064*roll,.932+float+.007*(first+last),depth],
    [turn,-.086+.046*(1-down),1],[roll,-1,0],curl,
    [side*.29,.79,-.21])
}

export function keys(player,station){
  const action=keyboardAction(station)
  return ({beat,notes})=>{
    const pressure=action(beat,notes),phrase=voicing(beat,notes)
    const swing=sin(beat*PI*.25-.5),pulse=cos(beat*PI-.4)
    const glance=ease(.41,.96,sin(beat*PI*.125+.2))
    player.pose({
      hips:[0,.613,-.343],yaw:0,
      body:[.132+.028*pulse+.027*glance,.07*swing,-.035*swing],
      head:[.476-.26*glance+.051*pulse,.166*sin(beat*.89)+.079*swing,-.022*pulse],
      feet:[[.155,player.ankle,-.101],[.003,player.ankle+.038+.006*pulse,-.15]],
      knees:[[.13,.542,.092],[-.102,.55,.083]],footYaw:[.102,.067]
    })
    if(phrase){
      playHand(player,1,phrase,beat,pressure)
      playHand(player,-1,phrase,beat,pressure)
    }
  }
}
