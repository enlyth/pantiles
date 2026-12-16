// Original, quiet trio arrangement. Each row is a bass note, a close
// four-note keyboard voicing and the tune on selected off-beats. Blank
// phrases and longer rests leave room for the street to come through.
const bars=[
  [41,52,57,60,67,[69,72,74,72]], [38,53,60,64,69,[67,65]],
  [43,53,58,62,69,[62,65,69]],    [36,52,58,62,69,[67]],
  [41,52,57,60,67,[64,67,69]],    [45,55,60,64,71,[72,76,74]],
  [46,57,62,65,72,[72,69]],       [36,52,58,62,67,[]],
  [41,52,57,60,67,[69,72,74,72]], [38,53,60,64,69,[76,74]],
  [43,53,58,62,69,[77,74,72]],    [36,52,58,62,69,[69,67]],
  [45,55,60,64,71,[64,67,71]],    [38,54,60,63,69,[69,66]],
  [43,53,58,62,69,[65,62]],       [36,52,58,62,69,[]]
]

// A single low note for each instrument, transposed by the audio hardware.
// Higher partials die away first. A little stretch in the overtones and a
// sharp drop in string tension give the attacks their different colours.
function voice(ctx,base,overtones,decay,bend,noise){
  const rate=24000
  const note=ctx.createBuffer(1,rate*3.8,rate),a=note.getChannelData(0)
  const pitch=2*Math.PI*440*2**((base-69)/12)
  let r=0
  for(let i=0;i<a.length;i++){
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
  return (out,time,key,level)=>{
    const source=out.context.createBufferSource(),gain=out.context.createGain()
    source.buffer=note
    source.playbackRate.value=2**((key-base+(Math.random()-.5)*.058)/12)
    gain.gain.value=level*(.92+.15*Math.random())
    source.connect(gain).connect(out)
    source.start(time+.009*Math.random())
  }
}

export function instruments(ctx){
  const bass=voice(ctx,38,[.54,.30,.15,.09,.07,.05,.04],.37,.0015,.25)
  const keys=voice(ctx,58,[.61,.13,.092,.074,.026,.06],.83,.00009,.037)
  const lead=voice(ctx,69,[.53,.26,.115,.074,.051,.012],.62,.00035,.122)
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
    bandstand:[0,86,0,1],pub:[8,78,-2,1],
    'Inside Duke of York':[12,81,-3,.68],
    'Sankey’s':[6,73,2,0],
    'Framptons':[10,85,-4,.37],
    'Charlotte’s':[16,75,3,.38],
    'The Wine Rooms':[8,68,-2,.23],
    'The Ragged Trousers':[4,84,-1,.35],
    'Mad Dog Taproom':[20,89,-5,.39]
  }
  let playing
  return venue=>{
    const now=ctx.currentTime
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
    const [low,a,b,c,d,tune]=bars[bar%bars.length]
    const t=Math.max(next,now+.015)
    bass(out,t,low+shift,.295)
    if(bar%4!==3)bass(out,t+beat*2,low+shift+(low>39?-5:7),.222)
    const comp=(notes,start,s)=>notes.forEach((n,i)=>keys(out,start+i*.015,n+shift,s))
    comp([a,b,c,d],t+beat*(bar%4===1?.57:.042),.101)
    if(bar%4!==3)comp([b,d,c],t+beat*(bar%3?2.52:2.03),.061)
    // In the second chorus the trio trades a few phrases with the keys.
    if(melody&&(bar<16||bar%8>=4)){
      const rhythm=bar%2?[.07,1.56,2.06]:[.54,1,2,2.58]
      tune.forEach((n,i)=>lead(out,t+beat*rhythm[i],n+shift,melody*(.166-.019*i)))
    }
    current.next=t+4*beat
    current.bar=(bar+1)%32
  }
}
