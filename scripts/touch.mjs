// Run against the production build. Require a gesture for Web Audio and
// keep the real mix connected to a silent analyser throughout the test.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {preview} from 'vite'
import {mkdirSync} from 'node:fs'

mkdirSync('screenshots',{recursive:true})
const server=await preview({preview:{port:5298,host:'127.0.0.1'}})
const browser=await chromium.launch({channel:'chromium',args:['--enable-unsafe-swiftshader','--autoplay-policy=user-gesture-required']})
try{
  const pg=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const errors=[]
  pg.on('pageerror',e=>errors.push(e.message))
  await pg.addInitScript(()=>{
    const connect=AudioNode.prototype.connect
    AudioNode.prototype.connect=function(to){
      if(to!==this.context.destination)return connect.apply(this,arguments)
      const analyser=window.meter=this.context.createAnalyser()
      const mute=this.context.createGain()
      mute.gain.value=0
      connect.call(this,analyser)
      connect.call(analyser,mute)
      connect.call(mute,to)
      return to
    }
  })
  const load=async()=>{
    await pg.goto(server.resolvedUrls.local[0])
    await pg.waitForFunction(()=>window.pantiles&&!document.querySelector('#loading'),null,{timeout:90000})
  }
  const heard=()=>pg.waitForFunction(()=>{
    if(window.meter?.context.state!=='running')return false
    const data=new Float32Array(meter.fftSize)
    meter.getFloatTimeDomainData(data)
    return data.some(v=>Math.abs(v)>.0001)
  })
  const snap=name=>pg.screenshot({path:'screenshots/touch-'+name+'.jpg',quality:92})
  // Allow browser magnification on the first visit, as on iPhone Safari.
  await pg.route(server.resolvedUrls.local[0],async route=>{
    const response=await route.fetch()
    const body=(await response.text()).replace('maximum-scale=1,user-scalable=no','maximum-scale=4,user-scalable=yes')
    await route.fulfill({response,body})
  },{times:1})
  await load()
  await snap('start')
  assert.equal(await pg.getAttribute('#sound','aria-label'),'Start sound')
  // Land outside the painted circle but inside the enlarged touch target.
  const speaker=await pg.locator('#sound').boundingBox()
  const sx=speaker.x+speaker.width/2+21,sy=speaker.y+speaker.height/2-21
  assert.equal(await pg.locator('#tools').evaluate(el=>getComputedStyle(el).touchAction),'none')
  await pg.touchscreen.tap(sx,sy)
  await heard()
  assert.equal(await pg.inputValue('#volume'),'65')
  assert.equal(await pg.getAttribute('#sound','aria-pressed'),'false')
  await pg.tap('#sound')
  await pg.waitForFunction(()=>meter.context.state==='suspended')
  assert.equal(await pg.inputValue('#volume'),'0')
  await pg.tap('#sound')
  await heard()
  console.log('First speaker tap plays audio. Mute and resume preserve volume.')
  await pg.tap('#screen')
  await pg.waitForFunction(()=>!!document.fullscreenElement)
  await pg.waitForSelector('#screen[aria-pressed=true]')
  await pg.tap('#screen')
  await pg.waitForFunction(()=>!document.fullscreenElement)
  await pg.waitForSelector('#screen[aria-pressed=false]')
  console.log('Native fullscreen entered and exited.')
  // Model a browser which has no API for fullscreen on arbitrary elements.
  await pg.evaluate(()=>{
    for(const key of ['fullscreenEnabled','webkitFullscreenEnabled'])
      Object.defineProperty(document,key,{value:false})
    Object.defineProperty(navigator,'standalone',{value:false})
  })
  await pg.tap('#screen')
  await pg.waitForSelector('body.immersive')
  assert(await pg.isHidden('#map')&&await pg.isVisible('#stick'))
  await snap('compact')
  await pg.tap('#screen')
  assert(await pg.isVisible('#map'))
  console.log('Fallback restores the toolbar and leaves the joystick accessible.')
  const cd=await pg.context().newCDPSession(pg)
  const fov=await pg.evaluate(()=>pantiles.camera.fov)
  await cd.send('Emulation.setPageScaleFactor',{pageScaleFactor:1.4})
  const scene=pg.locator('#scene')
  await pg.waitForSelector('body.page-zoomed')
  assert.equal(await scene.evaluate(el=>getComputedStyle(el).touchAction),'manipulation')
  await cd.send('Emulation.setPageScaleFactor',{pageScaleFactor:1})
  await pg.waitForSelector('body.page-zoomed',{state:'detached'})
  assert.equal(await scene.evaluate(el=>getComputedStyle(el).touchAction),'none')
  assert.equal(await pg.evaluate(()=>pantiles.camera.fov),fov)
  console.log('Browser zoom releases the camera and restoring page scale returns control.')
  const {x,y,width,height}=await pg.locator('#stick').boundingBox()
  const touch=(type,dx=0,dy=0)=>cd.send('Input.dispatchTouchEvent',{type,
    touchPoints:['touchEnd','touchCancel'].includes(type)?[]:[{x:x+width/2+dx,y:y+height/2+dy}]})
  const amount=()=>pg.locator('#stick').evaluate(el=>Number(el.style.getPropertyValue('--run')))
  await touch('touchStart')
  await touch('touchMove',0,-33)
  assert.equal(await amount(),0)
  await touch('touchMove',0,-44)
  assert(Math.abs(await amount()-.5)<.05)
  await touch('touchMove',40,-40)
  assert.equal(await amount(),1)
  await snap('run')
  await touch('touchCancel')
  assert.equal(await amount(),0)
  console.log('Walk, intermediate pace, diagonal sprint and cancellation passed.')
  await pg.tap('#sound')
  await load()
  await pg.tap('#help')
  assert.equal(await pg.evaluate(()=>!!window.meter),false,'Respect saved mute')
  await pg.tap('#close')
  await pg.tap('#sound')
  await heard()
  await load()
  await pg.tap('#help')
  await heard()
  console.log('Saved mute and first ordinary tap passed.')
  assert.deepEqual(errors,[])
}finally{await browser.close();await server.close()}
