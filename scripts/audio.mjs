// Web Audio integration test. Inspect the real mix in the browser graph,
// without sending sound to the computer's speakers. Build first.
// RECORD=1 writes short reference captures to screenshots for listening.
import assert from 'node:assert/strict'
import {chromium,firefox,webkit} from 'playwright'
import {preview} from 'vite'
import {mkdirSync,writeFileSync} from 'node:fs'

const engine=process.env.ENGINE||'chromium'
const record=!!process.env.RECORD
const server=process.env.URL?null:await preview({preview:{host:'127.0.0.1',port:4273}})
const url=process.env.URL||server.resolvedUrls.local[0]
const browser=await ({chromium,firefox,webkit})[engine].launch(engine==='chromium'?
  {channel:'chromium',args:['--enable-unsafe-swiftshader','--autoplay-policy=user-gesture-required']}:{})

function listen(){
  const probe=window.probe={events:[],voices:[],cars:[],rain:[],samples:[],peak:0,total:0,n:0}
  const sound=OscillatorNode.prototype.start
  OscillatorNode.prototype.start=function(){
    if(this.type==='custom')probe.events.push({kind:'reed',frequency:this.frequency.value})
    return sound.apply(this,arguments)
  }
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(time,begin,length){
    const street=this.buffer?.duration>140
    if(this.loop&&this.buffer?.numberOfChannels===2){
      const layer={gain:this.channel.gain,ended:false}
      probe.rain.push(layer)
      this.addEventListener('ended',()=>{layer.ended=true})
    }
    const kind=street?(this.loop?this.loopStart>145?'car':'voices':'street'):this.loop?'bed':this.buffer?.duration<5?'note':begin>16.4?'bird':length===.32?'pedestrian':'step'
    if(kind==='car')probe.cars.push(this.channel.gain)
    if(kind==='voices'){
      // Check every 125 ms of each decoded layer, including the loop seam.
      const samples=this.buffer.getChannelData(0),rate=this.buffer.sampleRate
      const first=Math.round(rate*this.loopStart),end=Math.round(rate*this.loopEnd)
      let min=Infinity
      for(let i=first;i<end;i+=rate/8){
        let energy=0
        for(let j=0;j<rate/8;j++)energy+=samples[first+(i+j-first)%(end-first)]**2
        min=Math.min(min,Math.sqrt(energy*8/rate))
      }
      probe.voices.push({gain:this.channel.gain,start:this.loopStart,end:this.loopEnd,begin,min,
        seam:Math.abs(samples[first]-samples[end-1])})
    }
    probe.events.push({kind,begin,duration:this.buffer?.duration,rate:this.playbackRate.value,time:this.context.currentTime})
    return start.apply(this,arguments)
  }
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(target){
    if(this instanceof AudioBufferSourceNode&&this.loop)this.channel=target
    if(target!==this.context.destination)return connect.apply(this,arguments)
    const ctx=probe.ctx=this.context
    const recorder=ctx.createScriptProcessor(2048,2,2)
    connect.call(recorder,target)
    recorder.onaudioprocess=event=>{
      const l=event.inputBuffer.getChannelData(0),r=event.inputBuffer.getChannelData(1)
      const mono=new Int16Array(l.length)
      for(let i=0;i<l.length;i++){
        const s=(l[i]+r[i])*.5
        mono[i]=s*32767
        probe.total+=s*s;probe.peak=Math.max(probe.peak,Math.abs(l[i]),Math.abs(r[i]))
      }
      probe.n+=mono.length
      probe.samples.push(mono)
    }
    connect.call(this,recorder)
    return target
  }
}

try{
  const pg=await browser.newPage({viewport:{width:896,height:574},reducedMotion:'no-preference'})
  const errors=[]
  pg.on('pageerror',e=>errors.push(e.message))
  pg.on('console',m=>{
    if(m.type()==='error'||/(Sound|Street ambience|Rain ambience) unavailable/.test(m.text())){console.log(m.text());errors.push(m.text())}
  })
  await pg.addInitScript(listen)
  await pg.goto(url)
  await pg.waitForFunction(()=>window.pantiles&&!document.querySelector('#loading'),null,{timeout:75000})
  assert.equal(await pg.evaluate(()=>!!probe.ctx),false)
  const pose=(x,z,a=0)=>pg.evaluate(args=>pantiles.view(...args),[x,z,a,.032])
  const wait=t=>pg.waitForTimeout(t)
  const press=k=>pg.keyboard.press(k)
  // Wait for the walker, even when renderer startup or a slow software GPU
  // stretches a few animation frames. The simulation caps its frame step.
  const until=(fn,args)=>pg.waitForFunction(fn,args,{timeout:15000})
  const move=async distance=>{
    const from=await pg.evaluate(()=>pantiles.camera.position.toArray())
    const travelled=([x,,z])=>Math.hypot(pantiles.camera.position.x-x,pantiles.camera.position.z-z)
    await pg.keyboard.down('w')
    await until(([x,,z,d])=>Math.hypot(pantiles.camera.position.x-x,pantiles.camera.position.z-z)>=d,[...from,distance])
    await pg.keyboard.up('w');await wait(300)
    return pg.evaluate(travelled,from)
  }
  const capture=async(label,reset=true)=>{
    const r=await pg.evaluate(({reset,record})=>{
      const {events,samples,peak,total,n,ctx}=probe
      const summary={peak:+peak.toFixed(3),rms:+Math.sqrt(total/Math.max(n,1)).toFixed(5),
        sampleRate:ctx?.sampleRate,events,state:ctx?.state,pcm:record?samples.map(a=>btoa(String.fromCharCode(...new Uint8Array(a.buffer)))):[]}
      if(reset)Object.assign(probe,{events:[],samples:[],peak:0,total:0,n:0})
      return summary
    },{reset,record})
    if(record&&r.pcm.length){
      mkdirSync('screenshots',{recursive:true})
      const bytes=Buffer.concat(r.pcm.map(v=>Buffer.from(v,'base64')))
      const h=Buffer.alloc(44)
      h.write('RIFF');h.writeUInt32LE(bytes.length+36,4);h.write('WAVEfmt ',8)
      h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22)
      h.writeUInt32LE(r.sampleRate,24);h.writeUInt32LE(r.sampleRate*2,28)
      h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(bytes.length,40)
      writeFileSync('screenshots/audio-'+label+'.wav',Buffer.concat([h,bytes]))
    }
    const groups=k=>r.events.filter(e=>e.kind===k)
    const steps=groups('step').map(e=>+e.begin.toFixed(2))
    console.log(engine,label,r.state,r.rms,r.peak,'steps',steps.join(','),'notes',groups('note').length)
    assert(r.peak<.94,'clipping')
    return {...r,steps,groups}
  }
  await pose(18,-8.5,-.19)
  await move(4.1)
  await until(()=>probe.voices.length===3)
  const layers=await pg.evaluate(()=>probe.voices.map(({gain,...rest})=>rest))
  assert.equal(new Set(layers.map(v=>Math.round(v.end-v.start))).size,3)
  for(const layer of layers){
    assert(layer.end-layer.start>35&&layer.begin>=layer.start&&layer.begin<layer.end)
    assert(layer.min>.008&&layer.seam<.16,JSON.stringify(layer))
  }
  const stone=await capture('stone')
  assert.equal(stone.state,'running')
  assert.equal(stone.groups('bed').length,4)
  assert(stone.rms>.001&&stone.steps.length>=2)
  assert(stone.steps.every(n=>n>=.45&&n<3.65))
  // Approach from the east. A flock shares a single wingbeat recording.
  await pose(63.25,3.6,Math.PI)
  await until(()=>probe.events.some(e=>e.kind==='street'&&e.begin>141))
  await wait(400)
  const flock=await capture('flock')
  assert.equal(flock.groups('street').filter(e=>e.begin>141).length,1)
  await pose(14.52,-8.5,Math.PI/2)
  await pg.keyboard.down('w')
  await until(()=>pantiles.camera.position.z< -9.72);await wait(350)
  await capture('approach')
  await wait(950);await pg.keyboard.up('w')
  const still=await capture('wall')
  assert.equal(still.steps.length,0)
  await press('v');await until(()=>probe.ctx.state==='suspended')
  assert.equal(await pg.locator('#sound').getAttribute('aria-pressed'),'true')
  await pg.click('#sound');await until(()=>probe.ctx.state==='running')
  await pg.evaluate(()=>window.dispatchEvent(new Event('blur')))
  await until(()=>probe.ctx.state==='suspended')
  await pg.evaluate(()=>window.dispatchEvent(new Event('focus')))
  await until(()=>probe.ctx.state==='running')
  await capture('resume')
  await pose(90,4)
  await wait(record?3800:900)
  const water=await capture('spring')
  assert(water.rms>still.rms*1.25)
  await pose(109,24,-.44)
  await pg.waitForFunction(()=>probe.cars.some(g=>g.value>.04),null,{timeout:35000})
  await capture('traffic')
  await press('h')
  await until(()=>probe.cars.every(g=>g.value<.002))
  await pg.check('#reduce');await pg.click('#close')
  await pose(68.95,2.87,2.83)
  const normalDistance=await move(3.88)
  const bricks=await capture('brick')
  assert(bricks.steps.length>=2&&bricks.steps.every(n=>n>3.6&&n<6.89))
  assert.equal(await pg.evaluate(()=>pantiles.motion.vertical),0)
  await pose(68.95,2.87,2.83)
  await pg.keyboard.down('Shift')
  const fastDistance=await move(6.32)
  await pg.keyboard.up('Shift')
  const fast=await capture('sprint')
  assert(fast.steps.length>=3&&fastDistance/fast.steps.length>normalDistance/bricks.steps.length)
  await pose(68.95,2.87,2.83)
  assert.equal(await pg.evaluate(()=>probe.rain.length),0)
  await pg.evaluate(()=>pantiles.setWeather('rain'))
  await move(3.2)
  const rain=await capture('wet')
  assert(rain.steps.some(n=>n>13.25)&&rain.steps.some(n=>n<6.85))
  // Reduced motion is on. The rain should still follow the openings in the
  // passage, and switch to the quieter interior recording inside the pub.
  await until(()=>probe.rain.length===5&&probe.rain[0].gain.value>.22&&probe.rain[1].gain.value>.025)
  await pose(7.66,29.31,-Math.PI/2)
  await until(()=>probe.rain[3].gain.value>.15&&probe.rain[0].gain.value<.19)
  await wait(record?3100:250)
  await capture('rain-tunnel')
  await pose(10.13,41.33,-Math.PI/2)
  await until(()=>probe.rain[0].gain.value>.22&&probe.rain[3].gain.value<.1)
  await wait(record?3900:250)
  await capture('rain-open')
  await pose(-20.55,67.93)
  await until(()=>probe.rain[4].gain.value>.085&&probe.rain[0].gain.value<.05)
  await wait(record?3100:250)
  await capture('rain-pub')
  await pg.evaluate(()=>pantiles.setWeather('snow'))
  await until(()=>probe.rain.every(r=>r.ended))
  assert.equal(await pg.evaluate(()=>probe.rain.length),5)
  await pg.evaluate(()=>pantiles.setWeather('clear'))
  await pose(-39.9,1,Math.PI);await move(2.93)
  const gravel=await capture('gravel')
  assert(gravel.steps.length>=2&&gravel.steps.every(n=>n>6.85&&n<10.05))
  // Cross the open apron in front of the saxophone and microphone.
  await pose(-32.52,5.18);await move(2.04)
  await wait(record?12100:2100)
  // Arriving mid-chorus can put the tenor in a written four-bar rest.
  await pg.waitForFunction(()=>probe.events.some(e=>e.kind==='reed'),null,{timeout:18500})
  const stage=await capture('stage')
  assert(stage.steps.length&&stage.steps.every(n=>n>10.05&&n<13.25))
  assert(stage.groups('note').some(e=>Math.abs(e.duration-.56)<.001),'Brushes should play at the bandstand')
  assert(stage.groups('reed').length>0,'Tenor sax should play at the bandstand')
  await pose(-27.1,68.1)
  const levels=()=>pg.evaluate(()=>probe.voices.map(v=>v.gain.value))
  await wait(850)
  for(let i=0;i<(record?36:6);i++){
    const [pub,cafe,room]=await levels()
    assert(pub>.08&&cafe<.01&&room>.06,'Unbroken pub conversation and room tone')
    await wait(500)
  }
  const pub=await capture('pub')
  assert(pub.groups('note').length>0)
  // Allow the hearth and music filters to settle after the turn under
  // the bar. Compare a whole measure so rests do not dominate the test.
  await pose(-23.535,63.727,Math.PI)
  await wait(850)
  await capture('turn')
  await wait(3300)
  const lower=await capture('wc')
  assert(lower.groups('note').length>0)
  assert(lower.rms<pub.rms*.55,'The walls should damp sound on the WC landing')
  await pose(-75.4244,-12.6065,1.76)
  await wait(record?11100:2200)
  const lounge=await capture('lounge')
  assert.equal(lounge.groups('reed').length,0,'The outdoor sax should stay at the bandstand')
  assert(lounge.groups('note').some(e=>Math.abs(e.duration-.56)<.001),'Brushes should play on the upper stage')
  assert(lounge.rms>lower.rms*1.45,'Music should be audible at the stage')
  await press('h')
  await pg.locator('#music').focus()
  await press('Home');await wait(180)
  assert.equal(await pg.locator('#music').inputValue(),'0')
  assert.equal(await pg.evaluate(()=>JSON.parse(localStorage.getItem('pantiles-prefs-v2')).music),0)
  await capture('settings')
  await wait(3800)
  assert.equal((await capture('quiet')).groups('note').length,0)
  await pg.click('#close')
  // Leave while voices are still playing on the Grey Lady's upper floor.
  await pose(23.20,-15.46)
  await wait(1250)
  const [bar,cafe,background]=await levels()
  assert(bar<.01&&cafe>.08&&background>.06)
  await pose(90,4)
  // Wait on the actual envelope, since software audio can run slower
  // than wall time during a map jump on the software renderer.
  await until(()=>probe.voices.every(v=>v.gain.value<.003))
  await pose(68.95,2.87,2.83)
  await pg.evaluate(()=>pantiles.travel([-26.43,.1,4.02,.15],'Bandstand',true))
  await until(()=>probe.events.filter(e=>e.kind==='step').length>=2)
  assert(await pg.evaluate(()=>pantiles.walking))
  assert((await capture('guided')).steps.length>0)
  await press('Escape')
  assert.deepEqual(errors,[])
}finally{
  await browser.close()
  server?.httpServer.close()
}
