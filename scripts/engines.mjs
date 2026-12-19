import assert from 'node:assert/strict'
import {firefox,webkit} from 'playwright'
import {preview} from 'vite'
import {mkdirSync} from 'node:fs'
mkdirSync('screenshots',{recursive:true})
const server=process.env.URL?null:await preview({preview:{host:'127.0.0.1',port:4198}})
const url=process.env.URL||server.resolvedUrls.local[0]
try{
 for (const browserType of [webkit,firefox]){
  const browser=await browserType.launch({headless:true})
  const name=browserType.name()
  try{
   const pg=await browser.newPage({viewport:{width:1152,height:762}})
   const errors=[]
   pg.on('pageerror',e=>errors.push(e.message))
   pg.on('console',m=>{
     if(m.type()==='error')errors.push(m.text().slice(0,450))
     else if(m.type()==='info')console.log(name,m.text().slice(0,130))
   })
   await pg.goto(url)
   await pg.waitForFunction(()=>window.pantiles||document.getElementById('phase')?.innerText.includes('error'),null,{timeout:85000})
   await pg.waitForTimeout(800)
   await pg.screenshot({path:'screenshots/'+name+'.jpg',quality:95})
   const pose=()=>pg.evaluate(()=>pantiles.camera.position.toArray())
   const start=await pose()
   await pg.keyboard.down('w')
   await pg.waitForTimeout(1000)
   await pg.keyboard.up('w')
   const end=await pose()
   console.log(name,'walk',start,end)
   assert(Math.hypot(start[0]-end[0],start[2]-end[2])>.15)
   await pg.click('#light')
   for(const time of ['rain','dusk','night']){
     const key=time==='rain'?'weather':'time'
     await pg.click('#skies [data-'+key+'='+time+']')
     await pg.waitForFunction(t=>t==='rain'?pantiles.getWeather()===t:pantiles.getTime()===t,time,{timeout:45000})
     await pg.screenshot({path:'screenshots/'+name+'-'+time+'.jpg',quality:90})
   }
   assert.deepEqual(errors,[])
  }catch(e){console.error(name,e);process.exitCode=1}finally{await browser.close()}
 }
}finally{server?.httpServer.close()}
