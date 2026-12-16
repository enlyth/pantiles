// Rebuild the static scene in an isolated tab. Intercept the binary snapshot
// locally so neither a public file writer nor a running app is needed.
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {writeFileSync} from 'node:fs'
const out=process.argv[2]||'/tmp/pantiles.bin'
const server=await createServer({server:{host:'127.0.0.1',port:5243,hmr:false,open:false},logLevel:'error'})
const browser=await chromium.launch({channel:'chromium'})
try{
  await server.listen()
  const pg=await browser.newPage()
  pg.on('console',m=>console.log(m.text().slice(0,250)))
  pg.on('pageerror',e=>console.error(e.message))
  await pg.route('**/capture.html',r=>r.fulfill({contentType:'text/html',body:'<html lang="en"></html>'}))
  await pg.route('**/snapshot.bin',r=>{
    writeFileSync(out,r.request().postDataBuffer())
    return r.fulfill({body:'ok'})
  })
  await pg.goto(server.resolvedUrls.local[0]+'capture.html')
  await pg.evaluate(async()=>{await (await import('/scripts/lighting/snapshot.js')).snapshot()})
}finally{await browser.close();await server.close()}
