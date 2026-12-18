// Timed, display-paced walks with the full simulation, audio and post-processing.
// Keep the per-frame log so a single stall is traceable to a position, camera
// heading, drawing resolution and any newly compiled programs.
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {mkdirSync,writeFileSync} from 'node:fs'
import {dirname} from 'node:path'
import assert from 'node:assert/strict'

const {W=2560,H=1440,QUALITY='auto',LIGHT='dusk',OUT='screenshots/walk-fps.json',REPS=1,CASES}=process.env
const server=await createServer({
  cacheDir:'node_modules/.vite-audit',logLevel:'error',
  server:{host:'127.0.0.1',port:5294,hmr:false,open:false},
  plugins:[{name:'walk-fps',enforce:'pre',transform(code,id){
    if(!id.endsWith('/src/main.js'))return
    // Drive the real tick once per animation callback, including controls,
    // visibility, head movement and audio. Leave the application API alone.
    const loop='renderer.setAnimationLoop(tick)'
    assert(code.includes(loop),'Could not find the animation loop')
    return code.replace(loop,'window.drive={tick,walk,prefs}')
  }}]
})
const args=['--mute-audio']
const uncapped=process.env.UNCAPPED==='1'
if(uncapped)args.push('--disable-frame-rate-limit','--disable-gpu-vsync')
const browser=await chromium.launch({channel:'chromium',args})
const errors=[]
try{
  await server.listen()
  const page=await browser.newPage({viewport:{width:+W,height:+H},reducedMotion:'no-preference'})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
  await page.addInitScript(quality=>localStorage.setItem('pantiles-prefs-v2',JSON.stringify({quality})),QUALITY)
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForFunction(()=>window.drive||document.querySelector('#phase')?.textContent.includes('Could not'),null,{timeout:150000})
  assert.deepEqual(errors,[])
  await page.evaluate(async mode=>{if(pantiles.getTime()!==mode)await pantiles.setTime(mode)},LIGHT)
  await page.waitForTimeout(800)
  await page.keyboard.press('Shift') // unlock Web Audio without sending sound to the speakers
  const data=await page.evaluate(run,{reps:+REPS,cases:CASES?.split(',')})
  data.meta.uncapped=uncapped
  assert.equal(data.meta.light,LIGHT)
  assert.equal(data.meta.quality,QUALITY)
  assert(data.results.length,'No matching scenarios')
  mkdirSync(dirname(OUT),{recursive:true})
  writeFileSync(OUT,JSON.stringify({...data,errors}))
  console.log(data.meta,OUT)
  console.table(data.results.map(x=>x.summary))
  assert.deepEqual(errors,[])
}finally{await browser.close();await server.close()}

async function run({reps,cases}){
  const {renderer,camera,view,getTime}=pantiles,{tick,walk,prefs}=window.drive
  const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
  const device=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown'
  const {info}=renderer
  info.autoReset=false
  const next=()=>new Promise(requestAnimationFrame)
  const px=new Uint8Array(4)
  // Four continuous routes at sprint speed and four full turns at keyboard speed.
  const scenarios=[
    ['Nevill',[99,17,2.53,.115],[68.95,2.87,2.83,.145],5300],
    ['Promenade',[68.95,2.87,2.83,.145],null,3700],
    ['Colonnade',[31.8,-8.55,3.035,.045],[2.6,-8.46,3.18,.04],4800],
    ['Bandstand',[-26.43,.1,4.02,.15],null,3700],
    ['Sussex',[-5.29,69.36,3.126,.14],[-24,67.9,2.9,.02],4200],
    ['Bar',[-20.55,67.93,2.85,-.085],null,3700],
    ['Upper Walk',[18,-8.5,-.19,.06],null,3700],
    ['Lower Walk',[39.51,1.83,3.05,.08],[7.35,19.16,-1.5,.07],5100]
  ]
  const results=[],meta={device,light:getTime(),quality:prefs.quality,width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,reps}
  const round=v=>Math.round(100*v)/100
  for(let rep=1;rep<=reps;rep++)for(const [name,start,dest,duration] of scenarios){
    if(cases&&!cases.includes(name))continue
    view(...start)
    if(dest){
      if(!walk.travel(dest,name,true))throw Error('No route for '+name)
      walk.keys.add('ShiftLeft')
    }else walk.keys.add('ArrowLeft')
    // Drain the jump to the start point outside the measurement window.
    // Do not prime the rest of the route or synchronise on individual frames.
    tick(await next())
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
    const frames=[],first=await next(),programs=info.programs.length
    let clock=first
    while(clock-first<duration){
      info.reset()
      const begin=performance.now()
      tick(clock)
      const cpu=performance.now()-begin
      const {x,z}=camera.position
      const frame={cpu,x,z,yaw:camera.rotation.y,calls:info.render.calls,tri:info.render.triangles,
        programs:info.programs.length,width:gl.drawingBufferWidth}
      const stamp=await next()
      frame.ms=stamp-clock
      frames.push(frame)
      clock=stamp
    }
    if(gl.isContextLost())throw Error('Context lost')
    const mean=k=>frames.reduce((s,f)=>s+f[k],0)/frames.length
    const ms=frames.map(f=>f.ms).sort((a,b)=>a-b)
    const p=q=>round(ms[Math.ceil(q*ms.length)-1])
    const summary={name,rep,fps:round(1000*frames.length/(clock-first)),p95:p(.95),p99:p(.99),max:p(1),
      over25:ms.filter(t=>t>25).length,cpu:round(mean('cpu')),calls:Math.round(mean('calls')),
      triK:Math.round(mean('tri')/1000),newPrograms:info.programs.length-programs}
    results.push({summary,frames})
  }
  return {meta,results}
}
