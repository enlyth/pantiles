// Measure from navigation to a completed first frame. Use independent
// browser contexts so the second build cannot reuse the first one's HTTP
// cache. Like benchmark.mjs, alternate their order in successive rounds.
import {preview} from 'vite'
import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {strict as assert} from 'node:assert'
import {writeFileSync} from 'node:fs'

const {REFERENCE,AFTER,OUT,URL}=process.env
const browser=await chromium.launch({channel:'chromium'})
const apps=[],errors=[],measurements=[]
try{
  for(const dir of [REFERENCE,URL||AFTER||'dist'].filter(Boolean)){
    const server=dir===URL?null:await preview({build:{outDir:resolve(dir)},preview:{host:'127.0.0.1',port:5296+apps.length}})
    apps.push({dir,server,href:server?.resolvedUrls.local[0]||URL})
  }
  for(let i=0;i<Number(process.env.REPS||3);i++){
    for(const app of i%2?apps.slice().reverse():apps){
      const pg=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
      // Worker downloads do not appear in window.performance. Count
      // bytes at the browser context so these include both light grids
      // and the reflection atlas even after the workers have shut down.
      const sizes=[]
      pg.context().on('requestfinished',request=>{
        if(/^https?:/.test(request.url()))sizes.push(request.sizes().then(s=>s.responseBodySize+s.responseHeadersSize))
      })
      pg.on('pageerror',e=>errors.push(e.message))
      pg.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,512))})
      await pg.addInitScript(()=>{
        localStorage.setItem('pantiles-prefs-v2',JSON.stringify({quality:'high',reduce:true}))
        const since=()=>Math.round(performance.now())
        const stages=window.stages={}
        const observer=new MutationObserver(()=>{
          const phase=document.querySelector('#phase')?.textContent
          if(phase==='Building the promenade')stages.begin??=since()
          if(phase==='Setting the light'){
            stages.maps??=since()
            observer.disconnect()
          }
        })
        observer.observe(document,{subtree:true,childList:true})
        const info=console.info
        console.info=(...args)=>{
          if(args[0]==='Static scene')stages.model=since()
          info(...args)
        }
        const gl=WebGL2RenderingContext.prototype,first=gl.linkProgram
        gl.linkProgram=function(p){
          stages.shader=since()
          gl.linkProgram=first
          first.call(this,p)
        }
      })
      await pg.goto(app.href)
      await pg.waitForFunction(()=>!!window.pantiles,null,{timeout:150000})
      const data=await pg.evaluate(()=>{
        const {renderer}=pantiles,gl=renderer.getContext()
        renderer.setAnimationLoop(null)
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
        if(gl.isContextLost())throw Error('Lost graphics context during startup')
        const finish=Math.round(performance.now())
        const {begin,model,maps,shader}=window.stages
        return {load:begin,model:model-begin,maps:maps-model,light:shader-maps,
          draw:finish-shader,total:finish,
          programs:renderer.info.programs.length}
      })
      const bytes=(await Promise.all(sizes)).reduce((a,b)=>a+b,0)
      if(bytes)data.mb=+(bytes/1e6).toFixed(1)
      measurements.push({i,dir:app.dir,...data})
      console.log(app.dir,i,JSON.stringify(data))
      await pg.close()
    }
  }
  for(const {dir} of apps){
    const rows=measurements.filter(m=>m.dir===dir)
    const times=rows.map(r=>r.total).sort((a,b)=>a-b)
    console.log(dir,'median time to first frame',times[times.length>>1],'ms')
  }
  if(OUT)writeFileSync(OUT,JSON.stringify(measurements,null,2))
  assert.deepEqual(errors,[])
}finally{
  for(const {server} of apps)server?.httpServer.close()
  await browser.close()
}
