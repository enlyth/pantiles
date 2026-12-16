// Verify a quiet view stops redrawing, animated props remain live, and
// keyboard input wakes the camera without needing to click the canvas.
import {strict as assert} from 'node:assert'
import {chromium} from 'playwright'
import {preview} from 'vite'

const server=process.env.URL?null:await preview({preview:{host:'127.0.0.1',port:5283}})
const browser=await chromium.launch({channel:'chromium'})
try{
  const pg=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'no-preference'})
  const errors=[]
  pg.on('pageerror',e=>errors.push(e.message))
  await pg.goto(process.env.URL||server.resolvedUrls.local[0])
  await pg.waitForFunction(()=>window.pantiles&&!document.querySelector('#loading'),null,{timeout:150000})
  const frame=()=>pg.evaluate(()=>pantiles.renderer.info.render.frame)
  for(const [label,pose,animated] of [
    ['Upper Walk trees',[68.95,2.87,2.83,.145],true],
    ['The Grey Lady stage',[-80.4244,-12.4929,1.76,-.086],false],
    ['Hearth and mirror',[-20.55,67.93,2.85,-.085],true],
    ['Sussex WC',[-23.535,63.727,3.14,.326],false],
    ['Framptons landing',[104.56975,6.12715,-2.11302,-.28],false]
  ]){
    await pg.evaluate(p=>pantiles.view(...p),pose)
    await pg.waitForTimeout(1650)
    const first=await frame()
    await pg.waitForTimeout(740)
    const draws=await frame()-first
    console.log(label,draws,'render passes')
    if(animated)assert(draws>=8,label+' should animate')
    else assert.equal(draws,0,label+' should be still')
    const heading=await pg.evaluate(()=>pantiles.camera.rotation.y)
    await pg.keyboard.down('ArrowRight')
    await pg.waitForFunction(a=>Math.abs(pantiles.camera.rotation.y-a)>.05,heading,{timeout:4000})
    await pg.keyboard.up('ArrowRight')
    assert(await frame()>first+draws)
  }
  assert.deepEqual(errors,[])
}finally{await browser.close();server?.httpServer.close()}
