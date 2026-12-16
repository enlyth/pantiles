// Run from a fresh browser. Compare the first and second turns, then the
// first and second trips through Coach and Horses Passage. Include GPU
// completion so shader compilation and texture uploads cannot hide in a queue.
import {chromium} from 'playwright'
import {preview} from 'vite'
import {resolve} from 'node:path'
import {writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'

const {DIST='dist',URL,OUT,QUALITY='high'}=process.env
const server=URL?null:await preview({build:{outDir:resolve(DIST)},preview:{host:'127.0.0.1',port:5298}})
const browser=await chromium.launch({channel:'chromium'})
try{
  const pg=await browser.newPage({viewport:{width:1280,height:768}})
  const errors=[]
  pg.on('pageerror',e=>errors.push(e.message))
  pg.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,230))})
  await pg.addInitScript(quality=>{
    localStorage.setItem('pantiles-prefs-v2',JSON.stringify({quality,reduce:true}))
  },QUALITY)
  await pg.goto(URL||server.resolvedUrls.local[0])
  await pg.waitForFunction(()=>!!window.pantiles,null,{timeout:120000})
  const result=await pg.evaluate(async()=>{
    const {renderer,camera,route,view,draw}=pantiles
    renderer.setAnimationLoop(null)
    const gl=renderer.getContext(),pixel=new Uint8Array(4)
    const finish=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    finish()
    const start=Math.round(performance.now())
    const counts=()=>[renderer.info.programs.length,renderer.info.memory.textures,renderer.info.memory.geometries]
    const initial=counts()
    const turn=Array.from({length:96},(_,i)=>[68.95,2.87,2.83+2*Math.PI*i/96,.145])
    const street=[],passage=[]
    let from={x:68.95,z:2.87}
    for(const to of [{x:7.35,z:19.16},{x:6.292,z:66.132},{x:-20.55,z:67.93}]){
      const path=route(from,to)
      if(!path.length)throw Error('Missing route')
      for(const p of path){
        const dx=p.x-from.x,dz=p.z-from.z,n=Math.ceil(Math.hypot(dx,dz)/.7)
        for(let i=0;i<n;i++){
          const x=from.x+dx*i/n,z=from.z+dz*i/n
          const views=z<19?street:passage
          views.push([x,z,Math.atan2(-dz,dx),.043])
        }
        from=p
      }
    }
    const rows=[],frames=[]
    for(const [kind,poses] of Object.entries({turn,street,passage})){
      for(const pass of [1,2]){
        const times=[],before=counts()
        let prior=before
        for(const [i,pose] of poses.entries()){
          const at=performance.now()
          view(...pose)
          draw(true,true)
          finish()
          if(gl.isContextLost())throw Error('Graphics context lost')
          const ms=+(performance.now()-at).toFixed(2),after=counts()
          times.push(ms)
          frames.push({kind,pass,i,ms,pose,added:after.map((n,k)=>n-prior[k])})
          prior=after
        }
        times.sort((a,b)=>a-b)
        const [shaders,textures,geometry]=prior.map((n,k)=>n-before[k])
        rows.push({kind,pass,frames:times.length,median:times[times.length>>1],p95:times[Math.floor(times.length*.95)],
          max:times.at(-1),over50:times.filter(t=>t>50).length,shaders,textures,geometry})
        await new Promise(r=>setTimeout(r,10))
      }
    }
    return {start,initial,rows,frames}
  })
  console.log('Startup ms and initial programs, textures, geometry',result.start,result.initial)
  console.table(result.rows)
  if(OUT)writeFileSync(OUT,JSON.stringify(result))
  assert.deepEqual(errors,[])
}finally{await browser.close();await server?.close()}
