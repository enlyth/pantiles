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
    const {raggedPoint}=await import('/src/raggedFloor.js')
    const {winePoint}=await import('/src/wineFloor.js')
    const {loungePoint}=await import('/src/loungeFloor.js')
    const {bankPoint}=await import('/src/framptonsFloor.js')
    const {odeyPoint}=await import('/src/odeyFloor.js')
    const groups=[
      ['Odey’s',[[-.542,1.951],[-.542,-.714],[-.394,-2.013],[-.694,-3.563],[.981,-4.361],
        [1.972,-4.79],[-2.036,-2.56],[-1.713,-1.59]].map(p=>odeyPoint(...p)),
        p=>p.z> -7.35||p.z< -16.35||p.x< -1.78||p.x>6.42],
      ['Framptons stairs',[[-4.167,-3.302],[-5.185,-5.19],[-5.186,-6.682],[-4.121,-6.733],
        [-2.019,-7.153],[-2.079,-8.087],[-3.46,-8.047],[-5.183,-8.125]].map(p=>bankPoint(...p)),
        p=>p.x<101.2||p.x>108||p.z<5.53||p.z>12.64],
      ['The Grey Lady',[[2.565,1.37],[2.565,-.631],[2.56,-3.69],[2.55,-7.52],[1.218,-7.52],
        [.219,-6.31],[-.864,-8.594],[.236,-2.538]].map(p=>loungePoint(...p)),
        p=>p.x< -79.35||p.x> -71.95||p.z> -4.36||p.z< -19.47],
      ['Framptons',[[108.82925,19.34779],[109.309,17.90979],[109.08774,16.20307],[103.19666,12.7064],[103.31451,11.37621],[104.09294,10.15281],[108.74367,15.7268],[110.78462,13.61495]],
        p=>p.z>19.68||p.z<4.99||p.x<99.44||p.x>114.38],
      ['Charlotte’s',[[58.023,-5.42],[58.644,-10.321],[60.051,-12.038],[58.498,-12.686],[59.306,-12.888],[59.695,-17.425],[59.761,-16.399],[61.967,-17.393]],
        p=>p.z> -5.27||p.z< -21.95||p.x<53.61||p.x>64.8],
      ['The Ragged Trousers',[[0,1.56],[0,-1.252],[-.799,-3.644],[-.88,-6.132],[-.37,-7.353],[-.955,-9.183],[-.643,-10.979],[1.121,-13.032]].map(p=>raggedPoint(...p)),
        p=>p.z> -8.42||p.z< -24.21||p.x<7.56||p.x>12.39],
      ['The Wine Rooms',[[-.88,1.58],[-.863,-1.37],[-.775,-2.822],[.271,-4.947],[.933,-8.417],[.938,-9.422],[.716,-11.899],[.447,-13.791]].map(p=>winePoint(...p)),
        p=>p.z> -8.53||p.z< -25.8||p.x<16.7||p.x>20.01],
      ['Duke of York',[[43.59091,4.43197],[44.29732,5.31162],[45.66339,13.59859],[47.08809,9.80871],[46.91541,11.57305],[45.96476,14.67606],[46.43363,13.63342],[41.83574,13.47171]],
        // Both outside approaches are closer via the terrace. Trips with an indoor endpoint must use the doors.
        (p,a,b)=>p.z<4.03||p.z>18.12||p.x>50.31||p.x<((a[0]<44&&b[0]<44)?39.56:41.57)],
      ['Sankey’s',[[34.52778,6.90169],[34.50247,8.62594],[34.50111,9.65461],[34.07229,12.48459],[32.74989,11.98793],[34.17838,14.17372],[32.60701,11.90155],[34.0699,15.12333]],
        p=>p.z<6.7||p.z>16.72||p.x<31||p.x>38.21],
      ['Mad Dog Taproom',[[2.022,16.616],[3.84,14.84],[4.78,14.8],[6.44,14.41],[9.875,14.207],[12.211,14.078],[3.408,10.874],[2.61,9.932]],
        p=>p.z<6.97||p.z>16.83||p.x<.47||p.x>13.74],
      ['Hattons',[[0,1.641],[0,-1.58],[.094,-5.075],[-2.226,-7.135],
        [1.493,-7.311],[2.098,-6.873],[-.643,-5.172],[1.647,-2.842]].map(p=>hattonsPoint(...p)),
        p=>p.z> -8.46||p.z< -18.52||p.x<20||p.x>26.3],
      ['Sussex WC',[[-19.63,65.93],[-20.55,67.93],[-27.31,68.62],[-27.994,65.94],
        [-28.146,63.724],[-26.9,63.722],[-25.556,63.73],[-23.212,63.73]],
        p=>p.z>70.3||p.x> -18.35||p.x< -30.5||p.z<62.9],
      ['Sussex Arms',[[-16,66.8],[-20.55,67.93],[-27.31,68.62],[-28.11,65.3],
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
            if(outside(p,a,b))escapes++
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
