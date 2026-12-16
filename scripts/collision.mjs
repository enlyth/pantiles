// Exercise the actual FPS controller at the fastest setting, alternating
// long and short frames. Sample *reachable* starts beside each kind of wall.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {createServer} from 'vite'
const server=await createServer({optimizeDeps:{exclude:['three']},cacheDir:'node_modules/.vite-hit',
  server:{host:'127.0.0.1',port:5231,hmr:false,open:false},logLevel:'error'})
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
    let minimum=Infinity,bad=[],tooFast=0,overlap=0,runs=0
    const camera=new PerspectiveCamera(64,1,.113,310),prefs={bob:145,speed:175,sensitivity:100}
    const ui={refresh(){},clear(){},notice(){},begin(){},progress(){},marker(){}}
    const walk=walker(camera,route,prefs,ui),p=camera.position
    let seed=1
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
    for(let a=0;a<270000;a++){
      const x=(Math.floor(rand()*1004)-438)*.2,z=(Math.floor(rand()*504)-89)*.2
      if(!route.inside(x,z)||route.clearance(x,z)>.78)continue
      for(let i=0;i<8;i++){
        const heading=i*Math.PI/4+rand()*.4
        walk.view(x,z,heading,.06)
        walk.keys.add('KeyW');walk.keys.add('ShiftLeft')
        for(let j=0;j<11;j++){
          const dx=p.x,dz=p.z,dt=j%3?.083:.017
          walk.step(dt)
          const d=Math.hypot(p.x-dx,p.z-dz),clearance=route.clearance(p.x,p.z)
          minimum=Math.min(minimum,clearance)
          if(clearance<.235-1e-7||d>dt*4.65*1.75+.000001){
            if(clearance<.235-1e-7)overlap++
            else tooFast++
            if(bad.length<5)bad.push({x,z,heading,j,d,clearance})
            break
          }
          if(d<.00001)break
        }
        runs++
      }
    }
    return {runs,minimum,tooFast,overlap,bad}
  })
  console.log(result)
  assert(result.runs>100000)
  assert.deepEqual(result.bad,[])
}finally{await browser.close();await server.close()}
