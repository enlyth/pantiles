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
  const probe=window.probe={events:[],samples:[],peak:0,total:0,n:0}
  const sound=OscillatorNode.prototype.start
  OscillatorNode.prototype.start=function(){
    if(this.type==='custom')probe.events.push({kind:'reed',frequency:this.frequency.value})
    return sound.apply(this,arguments)
  }
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(time,begin,length){
    const kind=this.loop?'bed':this.buffer?.duration<5?'note':begin>16.4?'bird':'step'
    probe.events.push({kind,begin,duration:this.buffer?.duration,rate:this.playbackRate.value,time:this.context.currentTime})
    return start.apply(this,arguments)
  }
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(target){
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
  const pg=await browser.newPage({viewport:{width:896,height:574}})
  const errors=[]
  pg.on('pageerror',e=>errors.push(e.message))
  pg.on('console',m=>{
    if(m.type()==='error'||/Sound unavailable/.test(m.text())){console.log(m.text());errors.push(m.text())}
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
  const stone=await capture('stone')
  assert.equal(stone.state,'running')
  assert.equal(stone.groups('bed').length,4)
  assert(stone.rms>.001&&stone.steps.length>=2)
  assert(stone.steps.every(n=>n>=.45&&n<3.65))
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
  await press('h');await pg.check('#reduce');await pg.click('#close')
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
  await pg.evaluate(()=>pantiles.setTime('overcast'))
  await move(3.2)
  const rain=await capture('wet')
  assert(rain.steps.some(n=>n>13.25)&&rain.steps.some(n=>n<6.85))
  await pg.evaluate(()=>pantiles.setTime('day'))
  await pose(-39.9,1,Math.PI);await move(2.93)
  const gravel=await capture('gravel')
  assert(gravel.steps.length>=2&&gravel.steps.every(n=>n>6.85&&n<10.05))
  // Cross the open apron in front of the saxophone and microphone.
  await pose(-32.52,5.18);await move(2.04)
  await wait(record?12100:2100)
  const stage=await capture('stage')
  assert(stage.steps.length&&stage.steps.every(n=>n>10.05&&n<13.25))
  assert(stage.groups('note').some(e=>Math.abs(e.duration-.56)<.001),'Brushes should play at the bandstand')
  assert(stage.groups('reed').length>0,'Tenor sax should play at the bandstand')
  await pose(-27.1,68.1)
  await wait(record?6500:1100)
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
  await pose(-80.4244,-12.4929,1.76)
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
