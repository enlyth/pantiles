import {DefaultLoadingManager} from 'three'
import {clamp,lerp,ramp,random} from './core.js'
import {diagonal,wallSteps,lindenSteps,terraceEdge} from './grades.js'
import {enclosure,venueAt,venues} from './venues.js'
import {pubInterior,onWcStair,wcFlight} from './pubFloor.js'
import {streetTrees} from './trees.js'
import {pressure,windTime} from './gust.js'
import {instruments,trio} from './music.js'
import {propSound} from './propSound.js'
import {hattonsInterior} from './hattonsFloor.js'
import {cameraInterior} from './camerasFloor.js'
import {mottramInterior} from './mottramFloor.js'
import {pavingUniforms} from './paving.js'
import {sheltered} from './shelter.js'
import {crowd,performanceOn} from './population.js'

const $=id=>document.getElementById(id)
const sussex=venues.find(room=>room.inside===pubInterior)
const randomBetween=(a,b)=>lerp(a,b,Math.random())
const choose=(count,last)=>{
  if(last<0)return Math.floor(Math.random()*count)
  const n=Math.floor(Math.random()*(count-1))
  return n>=last?n+1:n
}

// Four families of sole impacts. The fifth row in the sound bank is a
// light water layer used only on exposed paving after rain.
function surface(x,z,venue){
  const dx=Math.abs(x+32.52),dz=Math.abs(z-6.91)
  if(x>=-32.83&&x<=-30.4&&z>68.28&&z<=69.66)return 0
  if(venue)return typeof venue.floor==='function'?venue.floor(x,z):(venue.floor??3)
  if(dx<=3.9&&dz<=2.65&&dx+dz<=5.55)return 3
  if(x>=lindenSteps.left&&x<lindenSteps.right&&z>=lindenSteps.head&&z<=lindenSteps.foot)return 0
  if(x>=wallSteps.left&&x<=wallSteps.right&&z>=wallSteps.head&&z<=wallSteps.foot)return 0
  if(x< -12&&z>-.4&&z<terraceEdge(x)&&z<diagonal(x))return 2
  if(z<1.4||x>71&&z<19||x< -40.4&&z>70||x>=-18.4&&x< -10.95&&z>=63.07&&z<=70.53)return 0
  return 1
}

function gain(ctx,to,value){
  const g=ctx.createGain()
  g.gain.value=value
  g.connect(to)
  return g
}

function filter(ctx,to,hz){
  const f=ctx.createBiquadFilter()
  f.frequency.value=hz
  f.Q.value=-1
  f.connect(to)
  return f
}

function stereo(ctx,to,level=0){
  const pan=ctx.createStereoPanner()
  pan.connect(to)
  const input=gain(ctx,pan,level)
  return {input,disconnect(){input.disconnect();pan.disconnect()},set(volume,balance,t,fade=.087){
    input.gain.setTargetAtTime(volume,t,fade)
    pan.pan.setTargetAtTime(balance,t,fade)
  }}
}

// Short, asymmetric reflections of the footfall and music from the shop
// fronts. A diffuse tail dies out quickly on the open walk.
function reflections(ctx,to){
  const f=filter(ctx,to,4250),ir=ctx.createConvolver()
  const rate=ctx.sampleRate,n=Math.round(rate*.36)
  const buffer=ctx.createBuffer(2,n,rate)
  const rng=random(738)
  for(let side=0;side<2;side++){
    const channel=buffer.getChannelData(side)
    for(let i=610;i<n;i++)channel[i]=.039*(rng()-.5)*Math.exp(-5*i/n)
    for(const [time,strength] of [[.018,.49],[.037,-.29],[.069,.17]]){
      channel[Math.round(rate*(time+rng()*.009))]+=strength
    }
  }
  ir.normalize=false
  ir.buffer=buffer
  ir.connect(f)
  return ir
}

// Decode once at the recording rate, independently of the device's
// output rate. The portable build resolves the same URL to an embedded blob.
async function recording(decoder,name){
  const file=await fetch(DefaultLoadingManager.resolveURL('./sounds/'+name+'.mp3'),{priority:'low'})
  if(!file.ok)throw Error('Sound bank unavailable')
  return decoder.decodeAudioData(await file.arrayBuffer())
}
async function loadBank(name='pantiles'){
  const decoder=new OfflineAudioContext(name==='rain'?2:1,1,24000)
  const [buffer,notes]=await Promise.all([recording(decoder,name),name==='pantiles'?instruments(decoder):null])
  const marker=buffer.getChannelData(0).findIndex(v=>v>.26)
  const end={street:152.7,pantiles:81.5,rain:76.5}
  if(marker<0||marker>4800||buffer.duration<end[name])throw Error('Incomplete sound bank')
  return {buffer,offset:marker/buffer.sampleRate-.0496,notes}
}

function ambience(ctx,bank,to,start,length){
  const channel=stereo(ctx,to)
  const source=ctx.createBufferSource()
  source.buffer=bank.buffer
  source.loop=true
  source.loopStart=start+bank.offset
  source.loopEnd=source.loopStart+length
  source.playbackRate.value=randomBetween(.985,1.015)
  source.connect(channel.input)
  source.start(0,source.loopStart+Math.random()*length)
  return {...channel,source}
}

// Listen across the roof edge in both directions. From the open walk the
// runoff is on the covered side. In a passage the patter comes from the exit.
const bearings=Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/6),Math.sin(i*Math.PI/6)])
function rainSounds(ctx,to){
  let bank,loading=false,retry=0,layers
  const air=filter(ctx,to,11600)
  return (t,x,z,pan,inside,downstairs,w)=>{
    const fall=w?.snow?0:w?.fall??0
    if(!fall){
      if(layers){
        for(const layer of layers){
          layer.set(0,0,t,.14)
          layer.source.onended=layer.disconnect
          layer.source.stop(t+1)
        }
        layers=null
      }
      return
    }
    if(!bank){
      if(!loading&&t>=retry){
        loading=true
        loadBank('rain').then(data=>{bank=data}).catch(error=>{
          retry=ctx.currentTime+60
          console.warn('Rain ambience unavailable',error)
        }).finally(()=>{loading=false})
      }
      return
    }
    if(!layers)layers=[
      ambience(ctx,bank,air,1,21.73),ambience(ctx,bank,air,24,16.31),
      ambience(ctx,bank,air,41,10.17),ambience(ctx,bank,air,52,10.59),
      ambience(ctx,bank,to,64,12.41)
    ]
    const [street,leaves,runoff,roof,room]=layers
    const covered=sheltered(x,z)
    let edge=0,bearing=0,trees=0,treePan=0
    for(const [dx,dz] of bearings){
      for(const d of [.55,1.55,3.2,5.5]){
        if(sheltered(x+d*dx,z+d*dz)===covered)continue
        const weight=1-d/6
        edge+=weight
        bearing+=weight*pan(x+4*dx,z+4*dz)
        break
      }
    }
    bearing/=Math.max(edge,1)
    edge=Math.min(1,edge/4)
    for(const [,u,v,,,width] of streetTrees){
      const near=ramp(Math.hypot(x-u,z-v),width*.5+5,1)
      trees+=near
      treePan+=near*pan(u,v)
    }
    const gust=pressure(x,z,windTime.value)
    const level=Math.sqrt(fall)*(.84+.16*fall)*(1-.79*downstairs)
    const open=covered?.28+.42*edge:1
    const direct=level*(1-.86*inside)
    air.frequency.setTargetAtTime((3100+8800*open)*.12**inside,t,.15)
    street.set(.33*direct*open*(.94+.16*gust),covered?.46*bearing:0,t,.18)
    leaves.set(.19*direct*open*Math.min(1,trees)*(.83+.42*gust),.65*treePan/Math.max(1,trees),t,.21)
    runoff.set(.155*direct*edge*(.55+.45*fall),.88*bearing,t,.14)
    roof.set(direct*(covered?.24:.09*edge),covered?0:.54*bearing,t,.17)
    room.set(.132*level*inside,0,t,.24)
  }
}

// Independent conversations continue as the listener turns, changes rooms
// or walks away. The third layer sits across the room from the nearest table.
function streetSounds(ctx,master,send,bank,camera,outsideBus,getCars,prefs){
  const tables=[
    {x:61.38,z:-3.47,cafe:true,at:'terrace0'},{x:55.45,z:-4.24,at:venueAt(58,-11)},
    {x:46.26,z:-5.22,cafe:true,at:'terrace0'},{x:41.8,z:12.8,at:venueAt(46,12)},
    {x:23.2,z:-10.4,cafe:true,at:'terrace2'},{x:10.1,z:-9.9,at:venueAt(10,-16)},
    {x:-17.2,z:66.8,at:sussex},{x:-31.5,z:69.3,at:sussex}
  ]
  const doors=new Map([[cameraInterior,[67.28,-8.7]],[mottramInterior,[8.55,4.1]]])
  const live=new Set()
  function cue(site,start,length,level,rate,spread){
    const channel=stereo(ctx,master)
    const source=ctx.createBufferSource()
    source.buffer=bank.buffer
    source.playbackRate.value=rate
    source.connect(channel.input)
    channel.input.connect(send)
    const event={site,channel,level,spread}
    live.add(event)
    source.onended=()=>{live.delete(event);channel.disconnect()}
    source.start(0,start+bank.offset,length)
  }
  let previousX,previousZ,previousRoom,doorAt=0,wingsAt=0
  const roomTone=filter(ctx,master,2800)
  function loop(start,length,to=roomTone){
    return ambience(ctx,bank,to,start,length)
  }
  const pub=loop(1,51.13),cafe=loop(54,43.57),background=loop(99,37.89)
  const tyres=new Map(),panel=$('panel')
  function passingCars(t,pan,x,z,wet){
    const cars=getCars?.()
    if(!cars)return
    // The buildings screen passing tyres from the walks. Keep the
    // existing distant road bed audible between individual vehicles.
    // The simulation pauses under the map and controls. Fade away a
    // pass mid-flight rather than looping tyres at a fixed position.
    const edge=panel.open?0:Math.max(ramp(x,89,108),ramp(x,-68,-86),ramp(z,53,75))
    for(const [i,car] of cars.entries()){
      const {x:u,z:v,speed,dx,dz}=car
      const d=Math.hypot(u-x,v-z)
      let sound=tyres.get(car)
      if(!speed||!edge||d>33){
        if(sound){
          sound.set(0,0,t,.12)
          sound.source.stop(t+.7)
          sound.source.onended=sound.disconnect
          tyres.delete(car)
        }
        continue
      }
      if(!sound){
        sound=loop(145.5+4*(i%2),3,outsideBus)
        tyres.set(car,sound)
      }
      const closing=((x-u)*dx+(z-v)*dz)*speed/Math.max(1,d)
      const pitch=(.77+.024*speed)*(1+closing/343)
      sound.source.playbackRate.setTargetAtTime(pitch,t,.085)
      const level=edge*ramp(d,33,16)/(1+.012*d*d)
      sound.set(level*(wet?.36:.27),pan(u,v)*.87,t,.074)
    }
  }
  function update(t,pan,inside,downstairs,weather){
    const {x,z}=camera.position,room=inside>.48?venueAt(x,z):null
    const wet=pavingUniforms.rain.value>.35
    passingCars(t,pan,x,z,wet)
    const day=weather!=='night'&&weather!=='dusk'
    const door=doors.get(room?.inside)
    // A single chime when walking across a threshold, never on map jumps.
    if(door&&day&&t>doorAt&&room!==previousRoom&&Math.hypot(x-previousX,z-previousZ)<1.2){
      cue({x:door[0],z:door[1],door:true},138+2*Math.floor(Math.random()*2),1.9,.12,randomBetween(.84,.95),.6)
      doorAt=t+6
    }
    previousRoom=room;previousX=x;previousZ=z
    // Blend nearby terraces, with the strongest table in each group
    // setting the bearing. Indoors the room takes over as we cross the door.
    let bar=0,coffee=0,barPan=0,coffeePan=0
    const outside=(1-inside)*(wet?.43:.8)
    for(const table of tables){
      if(table.cafe&&!day)continue
      const d=Math.hypot(x-table.x,z-table.z)
      const amount=.085*outside*ramp(d,13,2)*crowd(table.at,prefs)
      if(table.cafe){
        if(amount>coffee){coffee=amount;coffeePan=pan(table.x,table.z)}
      }else if(amount>bar){bar=amount;barPan=pan(table.x,table.z)}
    }
    let roomPan=0
    // Test presence before sampling transmission. Some floor heights
    // are undefined outside the venue, especially after map jumps.
    const near=inside>0?venueAt(x,z,0):null
    if(near&&(near.group==='pub'||near.inside===hattonsInterior&&day)){
      const [,u,v]=near.place
      const level=.15*inside*(near.transmission?.(x,z)??1)*(1-.91*downstairs)*crowd(near,prefs)
      roomPan=pan(u-2,v+1)
      if(near.group==='pub'){bar+=level;barPan=pan(u+2,v-1)}
      else{coffee+=level;coffeePan=pan(u+2,v-1)}
    }
    roomTone.frequency.setTargetAtTime(1950+inside*2300,t,.22)
    pub.set(bar,.63*barPan,t,.23)
    cafe.set(coffee,.63*coffeePan,t,.23)
    background.set(.77*Math.max(bar,coffee),.47*(inside?roomPan:bar>coffee?barPan:coffeePan),t,.29)
    for(const {site,channel,level,spread} of live){
      const {x:u,z:v}=site,d=Math.hypot(x-u,z-v)
      const amount=site.door?ramp(d,7,1):ramp(d,10,2)*(1-.95*inside)
      channel.set(amount*level,spread*pan(u,v),t,site.wings?.018:.065)
    }
  }
  update.flutter=(x,z)=>{
    if(ctx.currentTime<wingsAt||Math.hypot(camera.position.x-x,camera.position.z-z)>=10)return false
    cue({x,z,wings:true},142,2.55,.13,randomBetween(.95,1.12),.8)
    // Leave a little quiet after the recording even if another bird takes off.
    wingsAt=ctx.currentTime+3.5
    return true
  }
  return update
}

function mix(ctx,master,bank,camera,prefs,streetBank,getCars){
  const surroundings=gain(ctx,master,1)
  const rain=rainSounds(ctx,surroundings)
  const exterior=gain(ctx,surroundings,1),outside=filter(ctx,exterior,11500)
  const reverb=reflections(ctx,master)
  const send=gain(ctx,reverb,.11)
  let street
  streetBank.then(data=>{if(data)street=streetSounds(ctx,surroundings,send,data,camera,outside,getCars,prefs)})
  const shoes=gain(ctx,surroundings,1)
  shoes.connect(send)
  const feet=[-.095,.095].map(p=>{
    const pan=ctx.createStereoPanner()
    pan.pan.value=p;pan.connect(shoes)
    return pan
  })
  const last=new Int8Array(5).fill(-1)
  function play(to,start,duration,level=1,rate=1,loop=false){
    const s=ctx.createBufferSource()
    s.buffer=bank.buffer
    s.playbackRate.value=rate
    s.connect(level===1?to:gain(ctx,to,level))
    const begin=start+bank.offset
    if(loop){
      s.loop=true
      s.loopStart=begin;s.loopEnd=begin+duration
      s.start(0,begin)
    }else s.start(0,begin,duration)
    return s
  }
  function bed(to,start,duration){
    const channel=stereo(ctx,to)
    play(channel.input,start,duration,1,1,true)
    return channel
  }
  const leaves=bed(outside,33,11.81),road=bed(outside,46,15.27)
  const spring=bed(outside,62,8.57),fire=bed(master,71,10.43)
  const bird=stereo(ctx,outside)
  const music=stereo(ctx,master),tone=filter(ctx,music.input,4400)
  music.input.connect(gain(ctx,reverb,.28))
  const score=trio(ctx,tone,bank.notes)
  let birdAt=ctx.currentTime+randomBetween(1.4,3.8),birdIndex=-1,perch
  let lastUpdate=-1,environment
  function spatial(t){
    const weather=environment?.phase??'day'
    const {x,z}=camera.position,yaw=camera.rotation.y
    const pan=(u,v)=>clamp(((u-x)*Math.cos(yaw)-(v-z)*Math.sin(yaw))/Math.max(3,Math.hypot(u-x,v-z)),-1,1)
    const inside=enclosure(x,z)
    // The WC flight turns back beneath the bar. The two corners cut
    // off the direct sound even though the hearth is close in plan.
    const downstairs=onWcStair(x,z)?ramp(x+18.4,wcFlight.top-.19,wcFlight.top+2.95):0
    rain(t,x,z,pan,inside,downstairs,environment?.weather)
    exterior.gain.setTargetAtTime((1-inside*.852)*(1-.73*downstairs),t,.07)
    outside.frequency.setTargetAtTime(11800*.049**inside,t,.09)
    const covered=x>4.5&&x<13&&z>23&&z<62||z< -4||x>81&&z>13&&x<88
    street?.(t,pan,inside,downstairs,weather)
    const breeze=.91+.21*Math.sin(.39*t)+.15*Math.cos(.63*t)
    const canopy=ramp(Math.abs(z-2),26,3)
    leaves.set((.028+.056*canopy)*breeze*(weather==='night'?.49:weather==='dusk'?.63:1),.23*pan(x,1)+.15*Math.cos(.173*t),t)
    const west=x< -64,south=z>45
    const near=Math.max(ramp(x,72,100),ramp(x,-62,-84),ramp(z,50,77))
    const direction=west?pan(-90,z):south?pan(x,81):pan(109,13)
    road.set((.067+.119*near)*(weather==='night'?.35:weather==='dusk'?.68:1),.42*direction,t)
    const d=Math.hypot(x-93.43,z-3.67)
    spring.set(.294*ramp(d,15,2)**2,.78*pan(93.43,3.67),t)
    fire.set(.22*pubInterior(x,z)*(1-.89*downstairs)*ramp(Math.hypot(x+29.7,z-68.7),9,1),.66*pan(-29.7,68.7),t)
    if(weather!=='night'&&t>birdAt&&inside<.15){
      const trees=streetTrees.filter(([,u,v])=>Math.hypot(u-x,v-z)<36)
      perch=trees[Math.floor(Math.random()*trees.length)]
      if(perch){
        birdIndex=choose(5,birdIndex)
        play(bird.input,16.5+3.2*birdIndex,3.16,randomBetween(.73,1),randomBetween(.97,1.035))
      }
      birdAt=t+randomBetween(10,26)*(weather==='dusk'?1.75:1)
    }
    if(perch){
      const [,u,v]=perch
      bird.set(weather==='night'?0:.074*ramp(Math.hypot(u-x,v-z),47,4),.8*pan(u,v),t)
    }
    // Music belongs to a place. It recedes as the listener walks away.
    const distance=Math.hypot(x+32.52,z-6.91)
    const stage=performanceOn(prefs)?ramp(distance,27,3):0
    const porch=.14*ramp(Math.hypot(x+17.2,z-66.8),8,1)
    const garden=.1*ramp(Math.hypot(x+31.5,z-69.3),6,1)
    const pub=crowd(sussex,prefs)?(pubInterior(x,z)*.67+Math.max(porch,garden))*(1-.81*downstairs):0
    let strength=Math.max((1-inside)*stage**1.55,pub)
    let source=stage>0?'bandstand':'pub'
    let bearing=stage?pan(-32.52,6.91):pan(-20.6,65)
    for(const room of venues){
      if(!room.music)continue
      const [u,v,volume]=room.music
      const presence=room.inside(x,z)
      if(!presence||!crowd(room,prefs))continue
      const through=room.transmission?.(x,z)??1
      const level=presence*volume*through*(.48+.52*ramp(Math.hypot(x-u,z-v),12,2))
      if(level<=strength)continue
      strength=level
      source=room.place[0]
      bearing=pan(u,v)
    }
    // Keep the whole listening area at concert level. Blend back to
    // the distant mix along the walk, without changing venue selection.
    const band=source==='bandstand'
    const proximity=band?ramp(distance,20,8):0
    const audience=proximity*proximity*(3-2*proximity)
    const level=band?lerp(.86*strength,2.05*(1-inside),audience):.68*strength
    // Make space for the quartet without pumping on individual notes.
    // Turning down the music restores the normal street and footstep mix.
    const background=1-.48*audience*(1-inside)*ramp(prefs.music,0,40)
    surroundings.gain.setTargetAtTime(background,t,.22)
    send.gain.setTargetAtTime(background*(inside>.3?.24+.14*downstairs:covered?.37:.12),t,.09)
    const amount=strength*prefs.music*.01
    music.set(level*prefs.music*.01,.53*bearing,t,.14)
    tone.frequency.setTargetAtTime((560+5450*strength)*(1-.44*downstairs),t,.12)
    score(amount>.003?source:'')
  }
  function footfall(contact){
    const {x,z}=camera.position,inside=enclosure(x,z)
    const venue=inside>.44?venueAt(x,z,.44):null
    const type=surface(x,z,venue),speed=Math.abs(contact)
    const step=(kind,level,rate)=>{
      const index=last[kind]=choose(8,last[kind])
      play(feet[+(contact>0)],.5+(kind*8+index)*.4,.37,level,rate)
    }
    const run=ramp(speed,2.13,4.65)
    const level=(.34+.13*run)*randomBetween(.87,1.03)*ramp(speed,.075,1.18)
    const mat=venue?.mat?.(x,z)
    step(type,level*(mat?.42:type===2?.8:1),randomBetween(.924,1.05)+run*.064)
    if(pavingUniforms.rain.value>.35&&inside<.22&&type!==3&&!sheltered(x,z)){
      step(4,level*randomBetween(.066,.273),randomBetween(.82,1.03))
    }
  }
  const update=(contact,mode,force=false)=>{
    const t=ctx.currentTime
    environment=mode||environment
    if(t-lastUpdate>.055||force){lastUpdate=t;spatial(t)}
    if(contact)footfall(contact)
  }
  // Set the gain immediately so the initial wingbeat survives slow frames.
  update.flutter=(x,z)=>{if(street?.flutter(x,z))update(0,null,true)}
  // Each passing shoe is a short one-shot on the outdoor bus. A much
  // shorter range than the player's own footfalls keeps the walk quiet.
  update.passingStep=(i,p,speed)=>{
    const dx=p.x-camera.position.x,dz=p.z-camera.position.z
    const distance=Math.hypot(dx,dz)
    if(distance>=4.6||enclosure(camera.position.x,camera.position.z)>.48)return
    const yaw=camera.rotation.y,pan=ctx.createStereoPanner()
    pan.pan.value=.84*(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(1,distance)
    pan.connect(outside)
    const kind=surface(p.x,p.z),sample=last[kind]=choose(8,last[kind])
    const level=.105*ramp(distance,4.6,.6)**2*ramp(speed,.37,1.05)
    const source=play(pan,.5+(kind*8+sample)*.4,.32,level,(i%2?.927:1.062)*randomBetween(.97,1.04))
    source.onended=()=>pan.disconnect()
  }
  update.silence=()=>score('')
  return update
}

export function soundscape(camera,prefs,notice,getCars){
  const button=$('sound'),volume=$('volume')
  let context,master,bank,streetBank,update,pauseTimer,previous=prefs.volume||65
  let blurred=false,offline=false
  const silent=()=>!prefs.volume||blurred||document.hidden||offline
  function unavailable(error){
    if(!offline)console.warn('Sound unavailable',error)
    offline=true
    button.hidden=true;volume.disabled=$('music').disabled=true
    context?.close().catch(()=>{})
  }
  if(!window.AudioContext||!window.OfflineAudioContext){
    unavailable('No Web Audio support')
    return ()=>{}
  }
  function prepare(){
    bank??=loadBank().catch(unavailable)
    streetBank??=loadBank('street').catch(error=>console.warn('Street ambience unavailable',error))
  }
  // A non-zero saved volume is only a preference until the browser
  // unlocks playback. Reflect interruptions and late resumes as well.
  function indicator(){
    const ready=prefs.volume&&context?.state==='running'
    const label=ready?'Mute sound':prefs.volume?'Start sound':'Unmute sound'
    button.setAttribute('aria-pressed',String(!ready))
    button.setAttribute('aria-label',label)
    button.title=label+' (V)'
  }
  function apply(){
    indicator()
    clearTimeout(pauseTimer)
    if(!context||offline)return
    const off=silent()
    if(!off&&context.state!=='running')context.resume().catch(()=>{})
    master.gain.setTargetAtTime(off?0:prefs.volume*.01,context.currentTime,off?.019:.057)
    if(off){
      update?.silence()
      pauseTimer=setTimeout(()=>{if(silent())context.suspend().catch(()=>{})},132)
    }
    else update?.(0,null,true)
  }
  function unlock(){
    if(silent())return
    if(!context){
      try{
        context=new AudioContext({latencyHint:'interactive'})
        context.addEventListener('statechange',indicator)
        master=gain(context,context.destination,0)
        prepare()
        bank.then(data=>{
          if(!data||offline)return
          update=mix(context,master,data,camera,prefs,streetBank,getCars)
          apply()
        }).catch(unavailable)
      }catch(error){unavailable(error)}
    }
    if(context?.state!=='running'||!update)apply()
  }
  function levels(){
    if(prefs.volume)previous=prefs.volume
    apply()
  }
  function toggle(){
    if(prefs.volume&&context?.state!=='running'){
      unlock()
      return
    }
    volume.value=prefs.volume?0:previous
    volume.dispatchEvent(new Event('input',{bubbles:true}))
    notice(prefs.volume?'Sound on':'Sound off')
  }
  button.onclick=e=>{
    if(e.isTrusted&&!document.hidden)blurred=false
    toggle()
  }
  for(const id of ['volume','music'])$(id).addEventListener('input',()=>{levels();unlock()})
  $('defaults').addEventListener('click',()=>{levels();unlock()})
  addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target===button&&/^(Space|Enter)$/.test(e.code))return
    if(e.code==='KeyV'&&!/^(SELECT|INPUT)$/.test(e.target.tagName))toggle()
    else unlock()
  })
  // Touch activation can arrive on release. Retry on the eventual click
  // as well, keeping the speaker's own gesture exclusively for toggle().
  for(const name of ['pointerdown','pointerup','touchend','click'])addEventListener(name,e=>{
    if(button.contains(e.target))return
    if(blurred&&e.isTrusted&&!document.hidden){
      blurred=false
      apply()
    }
    unlock()
  },{capture:true,passive:true})
  for(const name of ['blur','pagehide'])addEventListener(name,()=>{blurred=true;apply()})
  for(const name of ['focus','pageshow'])addEventListener(name,()=>{blurred=false;apply()})
  document.addEventListener('visibilitychange',apply)
  if(prefs.volume)prepare()
  levels()
  const tick=(contact,mode)=>{
    if(!silent()&&context?.state==='running')update?.(contact,mode)
  }
  tick.flutter=(x,z)=>{
    if(!silent()&&context?.state==='running')update?.flutter(x,z)
  }
  tick.effect=(cue,point)=>{
    if(silent())return
    unlock()
    if(!context||offline)return
    const {x,z}=camera.position,yaw=camera.rotation.y
    const dx=point.x-x,dz=point.z-z,d=Math.hypot(dx,dz)
    if(d>6)return
    const pan=context.createStereoPanner()
    pan.pan.value=.85*(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(1,d)
    pan.connect(master)
    const to=gain(context,pan,Math.min(1,2/Math.max(.1,d)))
    if(typeof cue==='function')cue(context,to)
    else propSound(context,to,cue)
  }
  tick.passingStep=(i,p,speed)=>{
    if(!silent()&&context?.state==='running')update?.passingStep(i,p,speed)
  }
  return tick
}
