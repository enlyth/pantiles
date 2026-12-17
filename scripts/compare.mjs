// Before a rendering change, save a copy of dist. After rebuilding,
// run REFERENCE=/path/to/saved/dist node scripts/compare.mjs.
// Compare GPU readbacks directly, without JPEG or colour conversions.
import {preview} from 'vite'
import {chromium,firefox,webkit} from 'playwright'
import {strict as assert} from 'node:assert'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'

const width=Number(process.env.W||890),height=Number(process.env.H||520)
const light=process.env.LIGHT||'day',n=Number(process.env.COUNT||88)
// With CHECK_BATCHING, use the same build twice. The first page
// behaves like a driver without WEBGL_multi_draw support.
const checkBatching=!!process.env.CHECK_BATCHING
const checkTextures=!!process.env.CHECK_TEXTURES
const checkWorkers=!!process.env.CHECK_WORKERS
const quality=process.env.QUALITY||'high',initial=process.env.QUALITY_FROM||quality
const before=checkBatching||checkTextures||checkWorkers?(process.env.AFTER||'dist'):process.env.REFERENCE
if(!before)throw Error('Set REFERENCE to the reference build directory')
const engine=process.env.ENGINE||'chromium'
const browser=await ({chromium,firefox,webkit})[engine].launch(engine==='chromium'?{channel:'chromium'}:{})
const reference=[],errors=[],issues=[]
let poses,changed=0,max=0,delta=0,bufferWidth,bufferHeight
try{
  for(const [i,dir] of [before,process.env.AFTER||'dist'].entries()){
    const server=await preview({build:{outDir:resolve(dir)},preview:{host:'127.0.0.1',port:5261+i}})
    const pg=await browser.newPage({viewport:{width,height}})
    try{
      pg.on('pageerror',err=>errors.push(err.message))
      pg.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,500))})
      await pg.addInitScript(quality=>localStorage.setItem('pantiles-prefs-v2',
        JSON.stringify({quality,reduce:true})),i?initial:quality)
      let workers=0
      pg.on('worker',()=>workers++)
      if(checkWorkers&&!i)await pg.addInitScript(()=>{window.Worker=undefined})
      if(checkTextures)await pg.addInitScript(use=>{
        const create=window.createImageBitmap?.bind(window)
        window.decoded=0
        window.createImageBitmap=use&&create?async(...args)=>{
          const image=await create(...args)
          window.decoded++
          return image
        }:undefined
      },!!i)
      if(checkBatching&&!i)await pg.addInitScript(()=>{
        const proto=WebGL2RenderingContext.prototype,extension=proto.getExtension
        proto.getExtension=function(name){
          return name==='WEBGL_multi_draw'?null:extension.call(this,name)
        }
      })
      await pg.route('**/__frame/*',async route=>{
        const req=route.request(),id=Number(req.url().split('/').at(-1)),bytes=req.postDataBuffer()
        assert.equal(bytes.length,bufferWidth*bufferHeight*4)
        if(!i)reference.push(bytes)
        else{
          const first=reference[id]
          let count=0,peak=0,x,y
          if(!first.equals(bytes))for(let j=0;j<bytes.length;j+=4){
            const error=Math.abs(bytes[j]-first[j])+Math.abs(bytes[j+1]-first[j+1])+Math.abs(bytes[j+2]-first[j+2])
            delta+=error
            if(error>15)count++
            if(error>peak){peak=error;x=j/4%bufferWidth;y=bufferHeight-1-Math.floor(j/4/bufferWidth)}
          }
          if(count)issues.push({id,count,peak,x,y,pose:poses[id]})
          max=Math.max(max,peak)
          changed+=count
          reference[id]=null
        }
        await route.fulfill({status:204})
      })
      await pg.goto(server.resolvedUrls.local[0])
      await pg.waitForFunction(()=>window.pantiles,null,{timeout:150000})
      if(i&&initial!==quality)await pg.evaluate(quality=>{
        const control=document.getElementById('quality')
        control.value=quality
        control.dispatchEvent(new Event('input'))
        if(control.value!==quality)throw Error('Unknown rendering quality '+quality)
      },quality)
      const size=await pg.evaluate(()=>{
        const gl=pantiles.renderer.getContext()
        return [gl.drawingBufferWidth,gl.drawingBufferHeight]
      })
      if(i)assert.deepEqual(size,[bufferWidth,bufferHeight])
      else [bufferWidth,bufferHeight]=size
      if(checkWorkers)assert.equal(!!workers,!!i,'Compare both the background and inline decoders')
      if(checkTextures&&i){
        const decoded=await pg.evaluate(()=>window.decoded)
        if(initial==='low')assert.equal(decoded,0,'Do not allocate full-size bitmaps in Performance mode')
        else assert(decoded>10,'Test the bitmap path as well as the fallback')
      }
      if(checkBatching){
        const enabled=await pg.evaluate(()=>pantiles.renderer.extensions.has('WEBGL_multi_draw'))
        assert.equal(enabled,!!i,'Both multi-draw and fallback are required for this comparison')
      }
      poses=await pg.evaluate(async({light,n,poses})=>{
        const {view,draw,places,route,renderer}=pantiles
        renderer.setAnimationLoop(null)
        if(light!==pantiles.getTime())await pantiles.setTime(light)
        Object.defineProperty(renderer,'toneMappingExposure',{get:()=>1,set:()=>{}})
        if(!poses){
          poses=[[68.95,2.87,2.83,.145],[18,-8.5,-.19,.06],[-26.43,.1,4.02,.15],
            [-28.146,63.724,0,-.51],[-31.624,64.715,1.763,-.991],[7.42,26,-1.52,.03],
            [104.57,6.127,-2.113,-.28],[-29.515,68.013,3.74,.032],
            [-23.535,63.727,3.14,.326],[105.90582,6.8969,2.97433,.011],
            ...places.map(p=>p.slice(1))]
          let seed=31017
          const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
          while(poses.length<n){
            const x=-86+199*random(),z=-21+99*random()
            if(route.inside(x,z))poses.push([x,z,random()*6.283,random()*1.34-.67])
          }
        }
        const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,frame=new Uint8Array(w*h*4)
        for(const [j,pose] of poses.entries()){
          view(...pose)
          draw()
          gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,frame)
          if(gl.isContextLost())throw Error('Lost graphics context at view '+j)
          await fetch('./__frame/'+j,{method:'POST',body:frame})
        }
        return poses
      },{light,n,poses})
    }finally{await pg.close();server.httpServer.close()}
    console.log('Captured',poses.length,light,'views from',dir)
  }
}finally{await browser.close()}
assert.deepEqual(errors,[])
const pixels=bufferWidth*bufferHeight*poses.length
const summary={views:poses.length,pixels,changed,max,meanChannelError:delta/pixels/3}
console.log(summary,issues.slice(0,3))
mkdirSync('screenshots',{recursive:true})
writeFileSync('screenshots/comparison.json',JSON.stringify({...summary,issues},null,2))
assert.equal(changed,0)
