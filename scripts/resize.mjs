// Hold the sky request open so the first resize always happens during startup.
import {chromium,firefox,webkit} from 'playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'

const {ENGINE='chromium',URL}=process.env
const server=URL?null:await preview({preview:{host:'127.0.0.1',port:5296}})
const browser=await ({chromium,firefox,webkit})[ENGINE].launch(ENGINE==='chromium'?{channel:'chromium'}:{})
try{
  const page=await browser.newPage({viewport:{width:1259,height:1276}})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  const sky=page.waitForRequest('**/textures/sky.hdr')
  const gate=Promise.withResolvers()
  await page.route('**/textures/sky.hdr',async route=>{
    await gate.promise
    await route.continue()
  })
  await page.goto(URL||server.resolvedUrls.local[0],{waitUntil:'domcontentloaded'})
  await sky
  await page.setViewportSize({width:970,height:800})
  await page.setViewportSize({width:2518,height:1276})
  gate.resolve()
  await page.waitForFunction(()=>window.pantiles&&!document.querySelector('#loading'),null,{timeout:90000})

  async function check(stage){
    const state=await page.evaluate(async()=>{
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
      const {camera,renderer}=pantiles
      const {clientWidth:w,clientHeight:h,width,height}=renderer.domElement
      const matrix=camera.projectionMatrix.elements
      return {w,h,width,height,aspect:camera.aspect,projection:matrix[5]/matrix[0],fov:camera.fov}
    })
    console.log(ENGINE,stage,state)
    const {w,h,width,height,aspect,projection}=state
    assert(Math.abs(aspect-w/h)<1e-6,'Stale camera aspect at '+stage)
    assert(Math.abs(projection-w/h)<1e-6,'Stale projection at '+stage)
    assert(Math.abs(width*h-height*w)<=Math.max(w,h),'Stretched buffer at '+stage)
    return state
  }
  await check('startup')
  await page.keyboard.press('Equal')
  const zoomed=await check('zoom')
  assert(zoomed.fov<64)
  for(const [width,height] of [[790,980],[1300,768],[930,620],[2518,1276]]){
    await page.setViewportSize({width,height})
    const state=await check('resize')
    if(width===2518)assert.equal(state.fov,zoomed.fov)
  }
  await page.locator('#scene').evaluate(canvas=>canvas.style.width='90vw')
  await check('canvas layout')
  assert.deepEqual(errors,[])
}finally{
  await browser.close()
  server?.httpServer.close()
}
