// Measure the longest frame while changing light. Then change the sky
// several times without waiting for the previous reflection sheet.
import {preview} from 'vite'
import {chromium,firefox,webkit} from 'playwright'
import {strict as assert} from 'node:assert'
import {resolve} from 'node:path'

const {URL,ENGINE='chromium',REFERENCE,AFTER='dist',FALLBACK}=process.env
const browser=await ({chromium,firefox,webkit})[ENGINE].launch(ENGINE==='chromium'?{channel:'chromium'}:{})
try{
  for(const dir of [REFERENCE,URL||AFTER].filter(Boolean)){
    const server=dir===URL?null:await preview({build:{outDir:resolve(dir)},preview:{host:'127.0.0.1',port:5282}})
    const pg=await browser.newPage({viewport:{width:1280,height:768},reducedMotion:'reduce'})
    let workers=0
    const errors=[]
    pg.on('worker',()=>workers++)
    pg.on('pageerror',e=>errors.push(e.message))
    pg.on('console',m=>{
      if(m.type()==='error'||m.text().includes('Using the main thread'))errors.push(m.text().slice(0,240))
    })
    try{
      await pg.addInitScript(off=>{
        if(off)window.Worker=undefined
        localStorage.setItem('pantiles-prefs-v2',JSON.stringify({quality:'high',reduce:true}))
      },!!FALLBACK)
      await pg.goto(server?.resolvedUrls.local[0]||dir)
      await pg.waitForFunction(()=>window.pantiles&&!document.querySelector('#loading'),null,{timeout:100000})
      const result=await pg.evaluate(async()=>{
        const {renderer,view,setTime,getTime,draw,camera}=pantiles,gl=renderer.getContext()
        renderer.setAnimationLoop(null)
        view(68.95,2.87,2.83,.145)
        const rows=[]
        for(const light of ['afternoon','dusk','night','day','rain','clear']){
          for(let i=0;i<6;i++){draw(true,true);await new Promise(requestAnimationFrame)}
          const start=performance.now(),intervals=[]
          let last=start,done=false
          const weather=light==='rain'||light==='clear'
          const update=(weather?pantiles.setWeather(light):setTime(light)).then(()=>done=true)
          do{
            await new Promise(requestAnimationFrame)
            const now=performance.now()
            intervals.push(now-last)
            last=now
            camera.rotation.y+=.003
            draw(true,true)
            if(now-start>25000)throw Error('Sky failed to load')
          }while(!done)
          await update
          if((weather?pantiles.getWeather():getTime())!==light||gl.isContextLost())throw Error('Lost lighting')
          rows.push({light,elapsed:Math.round(last-start),frames:intervals.length,longest:Math.round(Math.max(...intervals))})
        }
        // The last request must win, including when it is the current sky.
        for(const sequence of [['night','afternoon','dusk','day'],['dusk','afternoon','dusk','night']]){
          const requests=[]
          for(const mode of sequence){
            requests.push(setTime(mode))
            await new Promise(r=>setTimeout(r,24))
          }
          await Promise.all(requests)
          if(getTime()!==sequence.at(-1)||gl.isContextLost())throw Error('Rapid changes lost the last sky')
        }
        return rows
      })
      console.log(dir,ENGINE,workers,'workers')
      console.table(result)
      assert.deepEqual(errors.slice(0,5),[])
      if(FALLBACK)assert.equal(workers,0)
      if(!FALLBACK&&ENGINE==='chromium'&&dir!==REFERENCE)assert(workers>=7)
    }finally{await pg.close();await server?.close()}
  }
}finally{await browser.close()}
