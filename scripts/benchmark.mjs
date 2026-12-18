// Compare changes at a locked drawing size. Rendering an equal fixed pan
// between readbacks measures completed GPU work without the display's
// refresh-rate cap. See profile.mjs for the interactive frame-rate test.
import {chromium} from 'playwright'
import {preview} from 'vite'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

import {resolve} from 'node:path'

const {REFERENCE,URL,OUT,LIGHT}=process.env
const frames=+(process.env.FRAMES||12)
const repeats=+(process.env.REPS||3)
const browser=await chromium.launch({channel:'chromium'})
const entries=[],errors=[]
async function setup(dir){
  const server=dir?await preview({build:{outDir:resolve(dir)},preview:{host:'127.0.0.1',port:5286+entries.length}}):null
  const pg=await browser.newPage({viewport:{width:+process.env.W||1440,height:+process.env.H||900}})
  pg.on('pageerror',e=>errors.push(e.message))
  pg.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,512))})
  await pg.addInitScript(q=>localStorage.setItem('pantiles-prefs-v2',JSON.stringify({quality:q})),process.env.QUALITY||'high')
  const t=Date.now()
  await pg.goto(server?.resolvedUrls.local[0]||URL)
  await pg.waitForFunction(()=>!!window.pantiles,null,{timeout:150000})
  const startup=Date.now()-t
  entries.push({server,pg,startup,dir:dir||URL})
  await pg.evaluate(prepare,{reps:repeats,n:frames,light:LIGHT})
}
async function prepare({reps,n,light}){
  const {renderer,view,draw,camera}=pantiles
  renderer.setAnimationLoop(null)
  if(light)await pantiles.setTime(light)
  renderer.info.autoReset=false
  const gl=renderer.getContext(),px=new Uint8Array(4)
  function sync(){
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
    if(gl.isContextLost())throw Error('Lost graphics context')
  }
  const cases=[
    ['Promenade',68.95,2.87,2.83,.145],['Upper Walk',18,-8.5,-.19,.06],
    ['Bandstand',-26.43,.1,4.02,.15],['Down the steps',23.52,-3.01,4.377,-.178],
    ['Coach & Horses',7.42,26,-1.52,.03],['Sussex Mews',4.7,68,-3.05,.06],
    ['Sussex bar',-20.55,67.93,2.85,-.085],['Sussex WC',-28.146,63.724,0,-.51],
    ['Framptons',103.19666,12.7064,.25883,-.051],['Duke of York',45.3992,13.55754,.9906,-.123],
    ['Odey’s',2.27975,-13.47324,-.615,-.126],['The Grey Lady',-75.4244,-12.6065,1.76,-.086],
    ['Pantiles Cameras',68.2,-15.1,-1.63,-.13],['Wine Rooms',19.29304,-18.77054,-2.5181,-.074]
  ]
  const samples=cases.map(([name])=>({name,ms:[],calls:0,triangles:0}))
  window.runPan=async r=>{
    // Alternate the direction of the full loop so neither end benefits
    // systematically from running before the GPU reaches temperature.
    for(let j=0;j<cases.length;j++){
      const id=r%2===1?cases.length-j-1:j
      const [,x,z,yaw,pitch]=cases[id]
      view(x,z,yaw,pitch)
      for(let f=0;f<3;f++)draw(true,true)
      sync()
      renderer.info.reset()
      const start=performance.now()
      for(let f=0;f<n;f++){
        camera.rotation.y+=.164/n
        draw(true,true)
      }
      sync()
      const ms=(performance.now()-start)/n
      if(r>=0){
        const sample=samples[id]
        sample.ms.push(ms)
        sample.calls=Math.round(renderer.info.render.calls/n)
        sample.triangles=Math.round(renderer.info.render.triangles/n)
      }
      await new Promise(r=>setTimeout(r,0))
    }
  }
  window.results=()=>{
    const metric=(list)=>list.reduce((a,x)=>a+x,0)/list.length
    const med=a=>a.slice().sort((a,b)=>a-b)[a.length>>1]
    for(const item of samples)item.median=+med(item.ms).toFixed(2)
    const ext=samples.slice(0,6),inside=samples.slice(6)
    const means=list=>Object.fromEntries(['median','calls','triangles'].map(k=>[k,+metric(list.map(r=>r[k])).toFixed(2)]))
    const extName=gl.getExtension('WEBGL_debug_renderer_info')
    return {device:extName?gl.getParameter(extName.UNMASKED_RENDERER_WEBGL):null,programs:renderer.info.programs.length,
      width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,light,reps,n,samples,
      outside:means(ext),inside:means(inside),all:means(samples)}
  }
}

try{
  if(REFERENCE)await setup(REFERENCE)
  await setup(URL?null:process.env.AFTER||'dist')
  // Alternate versions after each traversal. Neither build receives all
  // of the runs with an already warm shader cache or lower clock speeds.
  for(let r=-1;r<repeats;r++){
    for(const entry of r%2===0?entries:entries.slice().reverse()){
      await entry.pg.bringToFront()
      await entry.pg.evaluate(round=>window.runPan(round),r)
    }
  }
  const results=[]
  for(const {pg,startup,dir} of entries){
    const data=await pg.evaluate(()=>window.results())
    results.push({dir,startup,...data})
    console.log(dir,data.device,data.width+'×'+data.height,'startup',startup,'programs',data.programs)
    console.table(data.samples.map(({ms,...info})=>info))
    console.log('Outdoors',data.outside,'indoors',data.inside,'overall',data.all)
  }
  assert.deepEqual(errors,[])
  if(OUT)writeFileSync(OUT,JSON.stringify(REFERENCE?results:results[0],null,2))
}finally{
  await browser.close()
  for(const {server} of entries)server?.httpServer.close()
}
