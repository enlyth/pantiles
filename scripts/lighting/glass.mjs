import {chromium} from 'playwright'
import {createServer} from 'vite'
import {mkdirSync,writeFileSync} from 'node:fs'
const folder=process.argv[2]||'public/lighting'
mkdirSync(folder,{recursive:true})
const server=await createServer({server:{host:'127.0.0.1',port:5248,hmr:false,open:false},logLevel:'error'})
const browser=await chromium.launch({channel:'chromium',args:['--enable-unsafe-swiftshader']})
try{
  await server.listen()
  const pg=await browser.newPage({viewport:{width:1280,height:720}})
  pg.on('console',m=>console.log(m.text().slice(0,500)))
  pg.on('pageerror',e=>console.error(e.message))
  await pg.route('**/glass.html',r=>r.fulfill({contentType:'text/html',body:'<html lang="en"><canvas id="scene"></canvas></html>'}))
  const modes=process.argv.length>3?process.argv.slice(3):['day','afternoon','dusk','night','overcast']
  for(const mode of modes){
    await pg.route('**/'+mode+'.webp',r=>{
      writeFileSync(folder+'/glass-'+mode+'.webp',r.request().postDataBuffer())
      return r.fulfill({body:'ok'})
    })
  }
  await pg.goto(server.resolvedUrls.local[0]+'glass.html')
  await pg.evaluate(async m=>{await (await import('/scripts/lighting/glass.js')).capture(m)},modes)
}finally{await browser.close();await server.close()}
