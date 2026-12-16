import {firefox,webkit} from 'playwright'
import {preview} from 'vite'
import {mkdirSync} from 'node:fs'
mkdirSync('screenshots',{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:4198}})
const url=process.env.URL||server.resolvedUrls.local[0]
try{
 for (const browserType of [webkit,firefox]){
  const browser=await browserType.launch({headless:true})
  const name=browserType.name()
  try{
   const pg=await browser.newPage({viewport:{width:1152,height:762}})
   pg.on('pageerror',e=>console.error(name,e))
   pg.on('console',m=>console.log(name,m.type(),m.text().slice(0,400)))
   await pg.goto(url)
   await pg.waitForFunction(()=>window.pantiles||document.getElementById('phase')?.innerText.includes('error'),null,{timeout:26000})
   await pg.waitForTimeout(800)
   await pg.screenshot({path:'screenshots/'+name+'.jpg',quality:95})
   console.log(name,await pg.evaluate(()=>pantiles.camera.position.toArray()))
   await pg.keyboard.down('w')
   await pg.waitForTimeout(1000)
   await pg.keyboard.up('w')
   console.log(name,await pg.evaluate(()=>pantiles.camera.position.toArray()))
  }catch(e){console.error(name,e);process.exitCode=1}finally{await browser.close()}
 }
}finally{server.httpServer.close()}
