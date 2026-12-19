// Walk individual flights both ways and measure the *rendered* treads.
// A route via the street, over the stair rail or through a ceiling must
// never count as a successful climb. Run with node scripts/stairs.mjs.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {createServer} from 'vite'
const server=await createServer({optimizeDeps:{exclude:['three']},cacheDir:'node_modules/.vite-stairs',
  server:{host:'127.0.0.1',port:5289,hmr:false,open:false},logLevel:'error'})
const browser=await chromium.launch({channel:'chromium'})
try{
  await server.listen()
  const pg=await browser.newPage()
  await pg.route('**/stairs.html',r=>r.fulfill({body:'<!doctype html>',contentType:'text/html'}))
  await pg.goto(server.resolvedUrls.local[0]+'stairs.html')
  pg.on('console',msg=>{if(msg.text().startsWith('check '))console.log(msg.text())})
  const rows=await pg.evaluate(measure,!!process.env.DETAIL)
  console.table(rows)
  for(const [name,n] of Object.entries({'Bandstand wall':15,'Linden entrance':5,'Framptons lower':10,'Framptons upper':10,'Grey Lady':22,'Sussex WC':13,'Auction House':10,'Sussex terrace':5,'Sussex garden':3,'Pink Alley porch':4,'Pantiles House':3,'PRIVATE':5,'Corn Exchange':6})){
    assert(rows.find(r=>r.stair===name)?.treads>=n,name+' visible treads')
  }
  for(const r of rows){
    if(['Stair kerb','Cycle apron','Cycle corner','Wall recess','Victoria footway'].includes(r.stair)){
      assert.equal(r.treads,1,r.stair+' should cross exactly one kerb')
      assert(r.step<.1&&r.offset<.055,r.stair+' kerb height')
    }
    if(r.stair.startsWith('Broad steps'))assert.equal(r.treads,12,r.stair+' approach and two flights')
    if(r.stair==='Lower flight')assert.equal(r.treads,5)
    if(r.stair==='Upper flight')assert.equal(r.treads,4)
    if(r.stair==='Brick slope')assert(r.treads===0&&r.lift>.2&&r.slope<.13)
    if(r.stair==='Broad landing'||r.stair==='Iron door')assert.equal(r.treads,0,r.stair+' must stay clear')
    if(r.stair==='Grey Lady terrace')assert.equal(r.treads,0,'Continuous paving at the exit')
    if(r.stair==='Lower Walk end')assert(r.step<.02,'Keep the approach through the bollards flush')
    assert.equal(r.hit,0,r.stair+' blocked along the walk')
    assert.equal(r.gaps,0,r.stair+' has an unsupported tread')
    assert(r.head>=1.925,r.stair+' insufficient headroom')
    assert(r.step<.224&&r.slope<1.03,r.stair+' vertical jump')
    assert(r.offset<=.145,r.stair+' render differs from walking height')
  }
}finally{await browser.close();await server.close()}

async function measure(detail){
  const T=await import('/node_modules/three/build/three.module.js')
  const {walkableWorld}=await import('/src/world.js')
  const {ground}=await import('/src/ground.js')
  const {shopPoint:m}=await import('/src/mottramFloor.js')
  const {bankPoint:b}=await import('/src/framptonsFloor.js')
  const {loungePoint:l}=await import('/src/loungeFloor.js')
  const {charlottePoint:c}=await import('/src/charlotteFloor.js')
  const {vintry,rear}=await import('/src/pinkSteps.js')
  const {terracePoint:d}=await import('/src/dukeFloor.js')
  const {model,route}=walkableWorld()
  const objects=[]
  model.updateMatrixWorld()
  model.traverseVisible(o=>{
    if(!o.isMesh)return
    objects.push({o,box:new T.Box3().setFromObject(o)})
  })
  const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0)
  // Look into the two exposed stone ends from the adjacent tread.
  // A second face at the same depth flickers when the camera moves.
  for(const [z,y] of [[.01,2.05],[.36,1.88]]){
    ray.set(new T.Vector3(-2.95,y,z),new T.Vector3(-1,0,0))
    ray.far=.051
    const ends=objects.filter(({box})=>ray.ray.intersectsBox(box)).map(({o})=>o)
    const faces=ray.intersectObjects(ends,false).filter(p=>Math.abs(p.point.x+3)<.0001)
    if(faces.length!==1)throw Error('Expected one stair end at z='+z+', found '+faces.length)
  }
  // Where the arcade steps drop away from the brick slope, the retaining
  // wall must still stop a sideways walk from either side.
  for(const sign of [-1,1]){
    const p={x:-3+sign*.6,z:1.25}
    route.move(p,-sign*1.2,0)
    if((p.x+3)*sign<.23)throw Error('Walked through the broad stair retaining wall')
  }
  // Measure the actual vehicle opening below the closed boom. Include
  // the post, retaining walls, terrain and both shutter guides.
  const {garageRamp:{west,east,back}}=await import('/src/grades.js')
  const centre=(west+east)/2
  const lane=new T.Box3(new T.Vector3(west,-2.1,68.95),new T.Vector3(east,0,back))
  const ramp=objects.filter(({box})=>box.intersectsBox(lane)).map(({o})=>o)
  function width(z){
    const p=new T.Vector3(centre,ground(centre,z)+.26,z)
    ray.far=2
    return [-1,1].reduce((total,sign)=>{
      ray.set(p,new T.Vector3(sign,0,0))
      return total+(ray.intersectObjects(ramp,false)[0]?.distance??ray.far)
    },0)
  }
  const opening=Math.min(...[69.15,69.7,70.4,71.6,72.8,73.9,back-.33].map(width))
  console.log('check Linden Park ramp, narrowest opening '+opening.toFixed(3)+' m')
  if(opening<3)throw Error('Narrow lower car park entrance')
  const flights=[
    ['Bandstand wall',[-26.88,10.92],[-26.88,5.91]],
    ['Stair kerb',[-26.88,13.65],[-26.88,10.86]],
    ['Cycle apron',[-22.4,13.5],[-17.1,13.5]],
    ['Cycle corner',[-19.74,17.22],[-19.74,14.55]],
    ['Wall recess',[-25.45,11.53],[-23.84,11.53]],
    ['Victoria footway',[-22.47,19.5],[-22.47,21.58]],
    ['Lower Walk end',[-17.82,18.77],[-14.42,18.77]],
    ['Linden entrance',[-83.51,3.28],[-83.51,.69]],
    ['Framptons lower',b(-5.101,-6.698),b(-2.048,-7.163)],
    ['Framptons turn',b(-2.048,-7.163),b(-2.048,-8.072)],
    ['Framptons upper',b(-2.048,-8.072),b(-5.126,-8.072)],
    ['Grey Lady',l(2.565,.18),l(2.565,-7.58)],
    ['Grey Lady terrace',l(2.565,.18),l(3.02,7.72)],
    ['Indigo Room',c(.36,-5.21),c(.36,-8.06)],
    ['Mottram china',m(-4.23,-3.62),m(-6.06,-3.62)],
    ['Mottram bow',m(-9.945,-3.36),m(-8.36,-3.36)],
    ['Duke side',d(0,1.26),d(0,-.69)],
    ['Taproom terrace',[1.767,19.27],[1.767,17.035]],
    ['Cellar Row landing',[13.445,17.592],[10.023,17.592]],
    ['Bandstand',[-37.593,5.912],[-35.771,5.912]],
    ['Sussex terrace',[-10.435,66.808],[-12.779,66.808]],
    ['Sussex ramp',[-10.435,66.316],[-12.419,66.316]],
    ['Sussex garden',[-31.206,69.841],[-31.206,67.82]],
    ['Sussex WC',[-28.09,63.692],[-23.151,63.692]],
    ['PRIVATE',[-7.9313,62.26545],[-10.2872,62.83542]],
    ['Corn Exchange',[-36.296,47.616],[-33.301,47.616]],
    ['Stable court',[7.793,71.69],[7.793,73.97]],
    ['Auction House',[-41.4,69.746],[-41.4,74.49]],
    ['Broad steps west',[-10.46,7.76],[-10.46,-.919]],
    ['Broad steps east',[-5.7,7.76],[-5.7,-.912]],
    ['Arcade join top',[-3.72,.03],[-2.28,.03]],
    ['Arcade join middle',[-3.72,.37],[-2.28,.37]],
    ['Arcade join foot',[-3.72,.74],[-2.28,.74]],
    ['Lower flight',[-9,7.76],[-9,4.89]],
    ['Upper flight',[-9,4.89],[-9,2.95]],
    ['Brick slope',[-9,2.95],[-9,.61]],
    ['Broad landing',[-11.17,4.89],[-5.13,4.89]],
    ['Iron door',[-14.04,11.04],[-11.45,7.56]],
    ['Bath Square',[77.054,.284],[77.723,-2.674]],
    ['Pink Alley porch',vintry.point(0,2.21),vintry.point(0,.474)],
    ['Pantiles House',rear.point(0,1.662),rear.point(0,.447)],
    ['Bath turn',[73.23,-1.338],[70.711,-1.338]],
    ...[.51,24.603,40.968,63.84].map(x=>['Arcade '+x,[x,1.69],[x,-.88]])
  ]
  const round=x=>+x.toFixed(3)
  return flights.map(([stair,a,b])=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)
    const n=Math.ceil(length/.027)
    let weakest=1,location,highError
    let hit=0,gaps=0,head=3,step=0,offset=0,slope=0,last,prev,treads=0
    const span=new T.Box3().setFromPoints([a,b].map(([x,z])=>new T.Vector3(x,ground(x,z),z)))
    span.expandByVector(new T.Vector3(.01,3,.01))
    const near=objects.filter(({box})=>span.intersectsBox(box))
    for(let i=0;i<=n;i++){
      const x=a[0]+dx*i/n,z=a[1]+dz*i/n,y=ground(x,z)
      ray.set(new T.Vector3(x,y+3,z),down)
      ray.far=3.55
      const clearance=route.clearance(x,z)
      if(weakest>clearance){weakest=clearance;location=[x,y,z].map(round)}
      const heights=[]
      for(const {o,box} of near){
        if(x<box.min.x||x>box.max.x||z<box.min.z||z>box.max.z)continue
        // Account for single-sided ceiling geometry in the head check.
        const side=o.material.side
        o.material.side=T.DoubleSide
        for(const p of ray.intersectObject(o,false))heights.push(p.point.y)
        o.material.side=side
      }
      const h=Math.max(...heights.filter(v=>v<=y+.31))
      if(!Number.isFinite(h))gaps++
      else{
        if(last!=null){
          const rise=Math.abs(h-last)
          if(rise>.063)treads++
          step=Math.max(step,rise)
        }
        last=h
        if(Math.abs(h-y)>offset)highError=[x,y,z,h].map(round)
        offset=Math.max(offset,Math.abs(h-y))
      }
      for(const v of heights)if(v>y+.31)head=Math.min(head,v-y)
      if(i)slope=Math.max(slope,Math.abs(prev-y)*n/length)
      prev=y
    }
    // Apply the game's sweep and slide without A*. This catches large
    // solid footprint colliders over visually correct flights.
    for(const [p,q] of [[a,b],[b,a]]){
      const actor={x:p[0],z:p[1]}
      for(let i=0;i<n;i++)route.move(actor,(q[0]-p[0])/n,(q[1]-p[1])/n)
      if(Math.hypot(q[0]-actor.x,q[1]-actor.z)>.013)hit++
    }
    if(detail&&(hit||head<1.925||offset>.115||slope>1.03))console.log('check '+stair+' clearance '+round(weakest)+' at '+location+' support '+highError)
    return {stair,treads,lift:round(ground(...b)-ground(...a)),hit,gaps,head:round(head),step:round(step),offset:round(offset),slope:round(slope)}
  })
}
