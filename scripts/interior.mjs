// Check both pub doors, the aisle, snug, bar, hearth and rear annexe at three
// walking speeds and three frame rates, including an 83 ms frame at a doorway.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {createServer} from 'vite'
const server=await createServer({optimizeDeps:{exclude:['three']},cacheDir:'node_modules/.vite-pub',
  server:{host:'127.0.0.1',port:5232,hmr:false,open:false},logLevel:'error'})
const browser=await chromium.launch({channel:'chromium'})
try{
  await server.listen()
  const pg=await browser.newPage()
  await pg.route('**/measure.html',r=>r.fulfill({body:'<html lang="en"></html>',contentType:'text/html'}))
  await pg.goto(server.resolvedUrls.local[0]+'measure.html')
  const result=await pg.evaluate(async()=>{
    const {walkableWorld}=await import('/src/world.js')
    const {walker}=await import('/src/walking.js')
    const {PerspectiveCamera}=await import('/node_modules/three/build/three.module.js')
    const {route}=walkableWorld()
    const poses=[[-16,66.8],[-20.55,67.93],[-27.31,68.62],[-27.6,65.3],
      [-29.1,66.61],[-31.137,66.841],[-31.206,69.8],[-23.709,67.976]]
    const camera=new PerspectiveCamera(64,1.675,.113,310)
    camera.rotation.order='YXZ'
    let runs=0,blocked=0,off=0,body=1,head=1,rise=0,escapes=0
    const ui={clear(){},refresh(){},begin(){},notice(n){if(/blocked/i.test(n))blocked++},progress(){}}
    for(const speed of [60,100,175])for(const fps of [12,36,120]){
      const walk=walker(camera,route,{speed,bob:100,sensitivity:100,reduce:false},ui)
      for(const a of poses)for(const b of poses){
        if(a===b)continue
        const p=camera.position
        walk.view(a[0],a[1],Math.PI,0)
        route.slide(p)
        if(!walk.travel([b[0],b[1],0,0],'Sussex Arms',true))blocked++
        for(let i=0;walk.walking&&i<fps*70;i++){
          const y=p.y
          walk.step(1/fps)
          body=Math.min(body,route.clearance(p.x,p.z))
          rise=Math.max(rise,Math.abs(p.y-y))
          if(p.z>70.3||p.x> -15||p.x< -33.7||p.z<62)escapes++
          walk.head.draw(()=>head=Math.min(head,route.clearance(p.x,p.z)))
        }
        if(walk.walking)blocked++
        off=Math.max(off,Math.hypot(b[0]-p.x,b[1]-p.z))
        runs++
      }
    }
    return {runs,blocked,escapes,off,body,head,rise}
  })
  console.log('Inside Sussex Arms',result)
  assert.equal(result.runs,504)
  assert.equal(result.blocked+result.escapes,0)
  assert(result.off<.11&&result.body>=.235&&result.head>=.2&&result.rise<.18)
}finally{await browser.close();await server.close()}
