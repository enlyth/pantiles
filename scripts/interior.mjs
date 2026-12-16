// Check public rooms, doors, counter aisles, the snug and stairs at three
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
    const {shopPoint}=await import('/src/mottramFloor.js')
    const {cameraPoint}=await import('/src/camerasFloor.js')
    const camera=new PerspectiveCamera(64,1.675,.113,310)
    camera.rotation.order='YXZ'
    const {hattonsPoint}=await import('/src/hattonsFloor.js')
    const groups=[
      ['Hattons',[[0,1.641],[0,-1.58],[.094,-5.075],[-2.226,-7.135],
        [1.493,-7.311],[2.098,-6.873],[-.643,-5.172],[1.647,-2.842]].map(p=>hattonsPoint(...p)),
        p=>p.z> -8.46||p.z< -18.52||p.x<20||p.x>26.3],
      ['Sussex Arms',[[-16,66.8],[-20.55,67.93],[-27.31,68.62],[-27.6,65.3],
        [-29.1,66.61],[-31.137,66.841],[-31.206,69.8],[-23.709,67.976]],
        p=>p.z>70.3||p.x> -15||p.x< -33.7||p.z<62],
      ['Trevor Mottram',[[.065,1.2],[0,-1.25],[0,-4.54],[-3.18,-3.89],[-7.05,-4.27],
        [-10.63,-3.37],[-14.07,-3.45],[-6.77,-3.31]].map(p=>shopPoint(...p)),
        p=>p.z<2||p.z>11.6||p.x<4.4||p.x>24.1],
      ['Pantiles Cameras',[[0,1.32],[0,-3.36],[-1.158,-5.095],[1.153,-6.14],
        [1.28,-10.341],[0,-11.316],[2.744,-8.927],[-2.744,-3.851]].map(p=>cameraPoint(...p)),
        p=>p.z> -5.6||p.z< -20.8||p.x<63||p.x>73]
    ]
    return groups.map(([label,poses,outside])=>{
      let runs=0,blocked=0,off=0,body=1,head=1,rise=0,escapes=0
      const ui={clear(){},refresh(){},begin(){},notice(n){if(/blocked/i.test(n))blocked++},progress(){}}
      for(const speed of [60,100,175])for(const fps of [12,36,120]){
        const walk=walker(camera,route,{speed,bob:100,sensitivity:100,reduce:false},ui)
        for(const a of poses)for(const b of poses){
          if(a===b)continue
          const p=camera.position
          walk.view(a[0],a[1],Math.PI,0)
          route.slide(p)
          if(!walk.travel([b[0],b[1],0,0],label,true))blocked++
          for(let i=0;walk.walking&&i<fps*70;i++){
            const y=p.y
            walk.step(1/fps)
            body=Math.min(body,route.clearance(p.x,p.z))
            rise=Math.max(rise,Math.abs(p.y-y))
            if(outside(p))escapes++
            walk.head.draw(()=>head=Math.min(head,route.clearance(p.x,p.z)))
          }
          if(walk.walking)blocked++
          off=Math.max(off,Math.hypot(b[0]-p.x,b[1]-p.z))
          runs++
        }
      }
      return {label,runs,blocked,escapes,off,body,head,rise}
    })
  })
  for(const r of result){
    console.log(r)
    assert.equal(r.runs,504)
    assert.equal(r.blocked+r.escapes,0)
    assert(r.off<.11&&r.body>=.235&&r.head>=.2&&r.rise<.18)
  }
}finally{await browser.close();await server.close()}
