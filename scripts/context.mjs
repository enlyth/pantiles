// Suspend an idle tab, force the graphics device to restart and verify
// both the first automatic redraw and a fresh set of street/room pixels.
import {chromium,firefox,webkit} from 'playwright'
import {preview} from 'vite'
import {strict as assert} from 'node:assert'

const {URL,ENGINE='chromium',QUALITY='high',LIGHT='day'}=process.env
const server=URL?null:await preview({preview:{host:'127.0.0.1',port:5295}})
const browser=await ({chromium,firefox,webkit})[ENGINE].launch(ENGINE==='chromium'?{channel:'chromium'}:{})
try{
  const pg=await browser.newPage({viewport:{width:896,height:536}})
  const errors=[]
  pg.on('pageerror',err=>errors.push(err.message))
  pg.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,240))})
  await pg.addInitScript(quality=>{
    localStorage.setItem('pantiles-prefs-v2',JSON.stringify({quality,reduce:true}))
  },QUALITY)
  await pg.goto(URL||server.resolvedUrls.local[0])
  await pg.waitForFunction(()=>window.pantiles&&!document.querySelector('#loading'),null,{timeout:85000})
  const results=await pg.evaluate(async light=>{
    const {renderer,view,draw,camera}=pantiles,canvas=renderer.domElement
    const gl=renderer.getContext(),extension=gl.getExtension('WEBGL_lose_context')
    if(!extension)throw Error('No context reset extension')
    if(light!==pantiles.getTime())await pantiles.setTime(light)
    Object.defineProperty(renderer,'toneMappingExposure',{get:()=>1,set:()=>{}})
    // A reduced-motion band takes a still pose at the current beat when
    // it enters the view. Compare the same beat on both sides of the reset.
    const beatTime=performance.now()
    performance.now=()=>beatTime
    const poses=[[18,-8.5,-.19,.06],[-20.55,67.93,2.85,-.085],[68.95,2.87,2.83,.145],
      [-26.43,.1,4.02,.15],[-28.146,63.724,0,-.51]]
    async function photograph(pose){
      view(...pose)
      // Allow the real frame loop to update camera-dependent visibility
      // (especially seated guests) before comparing the same two views.
      await new Promise(resolve=>requestAnimationFrame(resolve))
      draw()
      const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,pixels=new Uint8Array(w*h*4)
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      if(!pixels.length||gl.isContextLost())throw Error('Frame unavailable')
      return pixels
    }
    const before=[]
    for(const pose of poses)before.push(await photograph(pose))
    const position=camera.position.clone()
    const event=name=>new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('Did not receive '+name)),25000)
      canvas.addEventListener(name,()=>{clearTimeout(timer);resolve()},{once:true})
    })
    let done=event('webglcontextlost')
    extension.loseContext()
    await done
    await new Promise(r=>setTimeout(r,250))
    done=event('webglcontextrestored')
    extension.restoreContext()
    await done
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
    const automatic=renderer.info.render.frame>0,drift=position.distanceTo(camera.position)
    const mismatches=[]
    for(const [i,pose] of poses.entries()){
      const a=before[i],b=await photograph(pose)
      let n=0
      for(let j=0;j<b.length;j+=4){
        if(Math.abs(a[j]-b[j])+Math.abs(a[j+1]-b[j+1])+Math.abs(a[j+2]-b[j+2])>15)n++
      }
      mismatches.push(n)
    }
    return {automatic,drift,mismatches}
  },LIGHT)
  console.log(ENGINE,QUALITY,LIGHT,results)
  assert.deepEqual(errors.slice(0,4),[])
  assert.equal(results.automatic,true,'Idle camera did not redraw on restore')
  assert(results.drift<1e-4,'Position changed on restore')
  assert(results.mismatches.every(n=>n===0),'Restored graphics differ from original')
}finally{
  await browser.close()
  server?.httpServer.close()
}
