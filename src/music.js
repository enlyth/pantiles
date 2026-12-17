import {bandScore,quarter,swingBar,swingCycle} from './bandScore.js'

// A separate 3/4 set for the small stage upstairs at No. 72. Short
// answers from the piano leave a little silence at every fourth bar.
const waltz=[
  [36,51,55,58,62,[67,72,74,75]], [41,51,57,62,67,[74,72]],
  [34,53,57,60,62,[69,65,62]],    [43,53,59,62,68,[65]],
  [36,51,55,58,62,[67,72,74,79]], [41,51,57,60,62,[77,75,72]],
  [34,53,55,60,62,[74,70]],       [41,51,55,58,60,[]],
  [39,55,58,62,65,[67,70,74]],    [40,55,58,61,64,[76,73]],
  [38,53,57,60,64,[72,69,65]],    [43,53,59,62,70,[68,67]],
  [36,51,55,58,62,[67,72,74,75]], [41,51,57,62,67,[74,72,69]],
  [34,53,55,60,62,[70]],          [43,53,59,62,68,[]]
]

// Both stages use the same short sweep of brushes at different speeds.
function snare(ctx){
  const rate=24000
  const buffer=ctx.createBuffer(1,Math.round(.56*rate),rate)
  const samples=buffer.getChannelData(0)
  let slow=0,fast=0
  for(let i=0;i<samples.length;i++){
    const t=i/rate,a=Math.random()-.5
    slow+=(a-slow)*.19
    fast+=(a-fast)*.83
    const attack=.76*Math.exp(-48*t)
    samples[i]=(fast-slow)*(.32*Math.sin(Math.PI*i/samples.length)**2+attack)*Math.min(1,350*t)
  }
  return (out,when,rate,volume)=>{
    const noise=ctx.createBufferSource(),gain=ctx.createGain()
    noise.buffer=buffer
    noise.playbackRate.value=rate
    gain.gain.value=volume
    noise.connect(gain).connect(out)
    noise.start(when)
  }
}

// The outdoor melody sits an octave below the piano's top line. A soft
// scoop into each note and a little vibrato on the longer answers.
function tenor(ctx){
  const harmonics=[0,1,.62,.44,.29,.16,.12,.07,.03]
  const reed=ctx.createPeriodicWave(new Float32Array(harmonics.length),new Float32Array(harmonics))
  return (out,t,note,length,level)=>{
    const tone=ctx.createOscillator(),gain=ctx.createGain()
    tone.setPeriodicWave(reed)
    tone.frequency.value=220*2**((note-69)/12)
    tone.detune.setValueAtTime(-31,t)
    tone.detune.linearRampToValueAtTime(0,t+.066)
    for(let i=0;t+.21+i*.097<t+length;i++){
      tone.detune.linearRampToValueAtTime(i%2?-8:8,t+.21+i*.097)
    }
    gain.gain.setValueAtTime(0,t)
    gain.gain.linearRampToValueAtTime(level,t+.041)
    gain.gain.linearRampToValueAtTime(level*.68,t+length-.085)
    gain.gain.linearRampToValueAtTime(0,t+length)
    tone.connect(gain).connect(out)
    tone.start(t)
    tone.stop(t+length)
  }
}

// Yield to input and painting while the recordings download. A message
// task avoids nested timer delays on engines without scheduler.yield().
function nextTask(){
  if(globalThis.scheduler?.yield)return scheduler.yield()
  return new Promise(resolve=>{
    const {port1,port2}=new MessageChannel()
    port1.onmessage=()=>{port1.close();port2.close();resolve()}
    port2.postMessage(null)
  })
}

// A single low note for each instrument, transposed by the audio hardware.
// Higher partials die away first. A little stretch in the overtones and a
// sharp drop in string tension give the attacks their different colours.
async function voice(ctx,base,overtones,decay,bend,noise){
  const rate=24000
  const note=ctx.createBuffer(1,rate*3.8,rate),a=note.getChannelData(0)
  const pitch=2*Math.PI*440*2**((base-69)/12)
  let r=0,deadline=0
  for(let i=0;i<a.length;i++){
    if(i%256===0&&performance.now()>=deadline){
      await nextTask()
      deadline=performance.now()+2
    }
    const t=i/rate,f=pitch*(t+bend*(1-Math.exp(-44*t)))
    const v=Math.exp(-t/decay)
    r=.55*r+.45*(Math.random()-.5)
    let y=noise*r*Math.exp(-t*65)
    for(let j=0;j<overtones.length;j++){
      const k=j+1
      y+=overtones[j]*Math.sin(k*f*(1+.00036*j*j))*v**(1+j*.42)
    }
    a[i]=y*Math.min(1,t*230,(3.8-t)*10)
  }
  return (out,time,key,level,exact=false)=>{
    const source=out.context.createBufferSource(),gain=out.context.createGain()
    source.buffer=note
    source.playbackRate.value=2**((key-base+(Math.random()-.5)*.058)/12)
    gain.gain.value=level*(.92+.15*Math.random())
    source.connect(gain).connect(out)
    source.start(exact?time:time+.009*Math.random())
  }
}

export async function instruments(ctx){
  const bass=await voice(ctx,38,[.54,.30,.15,.09,.07,.05,.04],.37,.0015,.25)
  const keys=await voice(ctx,58,[.61,.13,.092,.074,.026,.06],.83,.00009,.037)
  const lead=await voice(ctx,69,[.53,.26,.115,.074,.051,.012],.62,.00035,.122)
  return {bass,keys,lead}
}

export function trio(ctx,destination,{bass,keys,lead}){
  function player(bar){
    const out=ctx.createGain()
    out.connect(destination)
    return {out,bar,next:0}
  }
  const players=new Map()
  const styles={
    pub:[8,78,-2,1],
    'The Grey Lady':[0,118,0,.72],
    'Odey’s':[2,76,2,.12],
    'Inside Duke of York':[12,81,-3,.68],
    'Sankey’s':[6,73,2,0],
    'Framptons':[10,85,-4,.37],
    'Charlotte’s':[16,75,3,.38],
    'The Wine Rooms':[8,68,-2,.23],
    'The Ragged Trousers':[4,84,-1,.35],
    'Mad Dog Taproom':[20,89,-5,.39]
  }
  let playing,brush,sax
  let stage
  function bandstand(now){
    if(ctx.state!=='running')return
    const {beat,notes}=bandScore()
    // Express the visual clock at the audio output, compensating for
    // queued samples when the browser reports presentation timestamps.
    const stamp=ctx.getOutputTimestamp?.()
    const latency=stamp?.performanceTime?
      now-stamp.contextTime-(performance.now()-stamp.performanceTime)/1000:ctx.outputLatency
    const present=beat+Math.max(0,Math.min(.25,latency||0))/quarter
    if(!stage){
      playing?.out.gain.setTargetAtTime(0,now,.022)
      playing=null
      stage=player(0)
      stage.next=present
    }
    // Schedule a short horizon instead of starting a new bar every
    // time a listener comes close. Never replay a missed measure.
    const {out,next}=stage
    const end=present+.48/quarter
    for(const n of notes){
      if(n.beat<next||n.beat>=end||n.beat<present-.09)continue
      const at=now+Math.max(.005,(n.beat-present)*quarter)
      if(n.part==='brush'){
        brush??=snare(ctx)
        brush(out,at,n.rate,n.level)
      }else if(n.part==='sax'){
        sax??=tenor(ctx)
        sax(out,at,n.note,n.duration*quarter,n.level)
      }else (n.part==='keys'?keys:bass)(out,at,n.note,n.level,true)
    }
    stage.next=Math.max(next,end)
  }
  return venue=>{
    const now=ctx.currentTime
    if(venue==='bandstand')return bandstand(now)
    if(stage){
      stage.out.gain.setTargetAtTime(0,now,.022)
      stage=null
    }
    if(!venue)return
    // A map jump can put us across town mid-bar. Keep queued notes at
    // their original venue, and let each arrangement keep its place.
    const [opening,bpm,shift,melody]=styles[venue]??styles.pub
    if(!players.has(venue))players.set(venue,player(opening))
    const current=players.get(venue)
    if(current!==playing){
      playing?.out.gain.setTargetAtTime(0,now,.022)
      current.out.gain.setTargetAtTime(1,now,.036)
      playing=current
    }
    const {out,bar,next}=current
    if(next>now+.48)return
    const beat=60/bpm
    const upstairs=venue==='The Grey Lady'
    const t=Math.max(next,now+.015)
    current.next=t+(upstairs?3:4)*beat
    current.bar=(bar+1)%(upstairs?waltz.length*2:swingCycle)
    if(upstairs){
      const [low,a,b,c,d,tune]=waltz[bar%waltz.length]
      brush??=snare(ctx)
      brush(out,t+.016,.91,.092)
      brush(out,t+beat*1.018,1.14,.161)
      if(bar%4!==3)brush(out,t+beat*2.04,.87,.094)
      bass(out,t,low,.266)
      const offset=bar%4===2?.095:.89
      const chord=[a,b,c,d]
      chord.forEach((note,i)=>keys(out,t+beat*offset+i*.019,note,.085))
      if(bar%4!==3)keys(out,t+beat*2.025,c,.067)
      if(bar<16||bar%8>3){
        const rhythm=bar%2?[.06,1.62,2.03]:[.016,.66,1.1,2.04]
        tune.forEach((note,i)=>lead(out,t+beat*rhythm[i],note,melody*(.155-.014*i)))
      }else if(bar%4!==3){
        keys(out,t+beat*1.67,b+12,.083)
        keys(out,t+beat*2.61,a+12,.074)
      }
      return
    }
    for(const n of swingBar(bar,beat,shift,melody,false)){
      const play=n.part==='keys'?keys:n.part==='bass'?bass:lead
      play(out,t+n.beat*beat,n.note,n.level)
    }
  }
}
