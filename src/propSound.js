// Start each hit at a different offset in a shared noise bed. A single
// pour can schedule 18 bursts without allocating and filling 18 buffers.
const beds=new WeakMap()
function noiseBed(ctx){
  if(!beds.has(ctx)){
    const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
    const data=buffer.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
    beds.set(ctx,buffer)
  }
  return beds.get(ctx)
}

export function voices(ctx,to){
  const now=ctx.currentTime
  function voice(source,node,after,duration,level){
    const amp=ctx.createGain(),t=now+after
    amp.gain.setValueAtTime(0,t)
    amp.gain.linearRampToValueAtTime(level,t+.004)
    amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
    node.connect(amp);amp.connect(to)
    if(source.buffer)source.start(t,Math.random()*Math.max(0,source.buffer.duration-duration))
    else source.start(t)
    source.stop(t+duration)
  }
  function tone(after,hz,end,duration,level){
    const o=ctx.createOscillator()
    o.frequency.setValueAtTime(hz,now+after)
    o.frequency.exponentialRampToValueAtTime(end,now+after+duration)
    voice(o,o,after,duration,level)
  }
  function noise(after,hz,duration,level){
    const source=ctx.createBufferSource(),band=ctx.createBiquadFilter()
    source.buffer=noiseBed(ctx)
    band.type='bandpass';band.frequency.value=hz
    source.connect(band)
    voice(source,band,after,duration,level)
  }
  return {tone,noise}
}
export function propSound(ctx,to,cue){
  const {tone,noise}=voices(ctx,to)
  if(cue==='splash'){
    noise(0,3400,.31,.19)
    tone(.012,380,1040,.16,.095)
    for(let i=0;i<5;i++)tone(.08+.047*i,770+i*103,1840,.073,.025)
  }else if(cue==='shutter'){
    for(const t of [0,.083]){
      noise(t,2500,.072,.34)
      tone(t,610,153,.049,.08)
    }
  }else if(cue==='print'){
    for(let i=0;i<7;i++){
      tone(i*.14,380,550,.156,.021)
      noise(i*.14,1540,.17,.063)
    }
  }else if(cue==='paper'){
    noise(0,4300,.24,.097);noise(.055,1840,.21,.074)
  }else if(cue==='post'){
    noise(0,1370,.13,.25);tone(0,208,112,.14,.071)
    noise(.32,630,.18,.14)
  }
}
