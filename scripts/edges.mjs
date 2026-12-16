// Detect views through the scenery to the base plane below the precinct.
// Changing only its material must not affect the image from any of these
// street positions. This also works with red flowers or purple shop signs.
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const marker={
  name:'mark-backdrop',enforce:'pre',
  transform(code,id){
    if(!id.endsWith('/src/ground.js'))return
    const original='patch(-225,225,-140,155,()=>-4.1,road,4)'
    if(!code.includes(original))throw Error('Cannot locate the base plane in ground.js')
    return code.replace(original,original.replace('road','window.basePlane=new T.MeshBasicMaterial({fog:false,toneMapped:false})'))
  }
}
const server=await createServer({plugins:[marker],cacheDir:'node_modules/.vite-edges',
  server:{host:'127.0.0.1',port:5264,hmr:false,open:false},logLevel:'error'})
const browser=await chromium.launch({channel:'chromium',args:['--enable-unsafe-swiftshader']})
try{
  await server.listen()
  const pg=await browser.newPage({viewport:{width:576,height:336}})
  pg.on('pageerror',e=>console.error(e))
  pg.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,250))})
  await pg.goto(server.resolvedUrls.local[0])
  await pg.waitForFunction(()=>window.pantiles&&window.basePlane,null,{timeout:90000})
  const {shot,...report}=await pg.evaluate(measure,{
    extra:Number(process.env.EXTRA||0),cull:!process.env.FULL,poses:JSON.parse(process.env.POSES||'[]')})
  console.log('Perimeter views',report.views,'control pixels',report.control,'exposed views',report.issues.length)
  mkdirSync('screenshots',{recursive:true})
  if(shot)writeFileSync('screenshots/edge.png',Buffer.from(shot.split(',')[1],'base64'))
  writeFileSync('screenshots/edges.json',JSON.stringify(report,null,2))
  assert(report.control>1000,'The base plane should be visible well outside the walking area')
  if(report.issues.length)console.log(report.issues.slice(0,8))
  assert.equal(report.issues.length,0)
}finally{await browser.close();await server.close()}

async function measure({extra,cull,poses}){
  const {renderer,route,view,draw}=pantiles
  renderer.setAnimationLoop(null)
  const g=renderer.getContext(),w=g.drawingBufferWidth,h=g.drawingBufferHeight
  const a=new Uint8Array(w*h*4),b=new Uint8Array(a.length)
  const read=(color,array)=>{
    window.basePlane.color.set(color)
    draw(cull)
    g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,array)
  }
  let point
  function changed(pose){
    view(...pose)
    read(0x001000,a)
    read(0xff00ff,b)
    let n=0
    for(let k=0;k<a.length;k+=4)if(b[k]>a[k]+18&&b[k+2]>a[k+2]+18){
      if(!n++){
        // Trace the first marked pixel back to the base of the model.
        const c=pantiles.camera,p=c.position
        const dir=p.clone().set(2*((k/4)%w+.5)/w-1,2*(Math.floor(k/4/w)+.5)/h-1,0).unproject(c).sub(p)
        const t=(-4.1-p.y)/dir.y
        point=[p.x+t*dir.x,p.z+t*dir.z].map(v=>+v.toFixed(2))
      }
    }
    return n
  }
  const control=changed([150,-89,1.3,-1.19,12])
  const issues=[]
  let peak=0,views=0,shot
  function check(x,z,yaw,pitch=-.23){
    if(!route.inside(x,z)||route.clearance(x,z)<.235)return
    const pose=[x,z,yaw,pitch],n=changed(pose)
    views++
    if(n>0){
      if(n>peak){peak=n;shot=renderer.domElement.toDataURL()}
      issues.push({pixels:n,pose,point})
    }
  }
  for(const pose of poses)check(...pose)
  // Known sightlines from the raised landings and lanes, including the
  // diagonal across the Duke of York terrace towards Market Street.
  for(const p of [[5.528995,69.538185,2.941662,-.124796],[7.418672,73.10435,2.38917,.04266],
    [-78.19,8.06,3.42,-.07],[-70.66,3.63,3.77,-.11],
    [42.82,18.03,.11,.04],[-41.58,75.57,-1.39,-.34],[-44.1,77.35,-.19,-.19],
    [24.3,76.1,-.15,.04],[-2.69,13.48,.38,.04],[106.97,20.89,.22,.04],[106.93,25.97,-.34,-.18],
    [-43.12,77.63,-1.09,.04],[52.74,35.66,-1.48,.04],[51.15,24.23,-.43,-.219],[49.67,19.56,-3.05,-.219],
    [69.28,26.39,-.43,-.219],[18.362,76.24,3.77,-.54],
    [-80.978576,37.392248,2.25846,-.305015],[-70.502399,5.876953,5.804609,-.584201],
    [4.809533,68.099159,5.242328,-.584138],[-76.499172,58.365558,2.181983,-.358581]])check(...p)
  const stations=[
    [46.55,20.67],[49,21.36],[53.81,22.03],[51.82,25.41],[53.04,27.2],[52.24,30.12],
    [53.4,32.62],[52.74,35.66],[55.02,34.98],[58.74,23.19],[64,23.725],[71.47,24.65],
    [78.375,26.853],[82.1,28.33],[84.112,23.91],[85.49,15.344],[105.41,20.547],
    [103.2,19.1],[91.4,1.41],[73,-13.2],[87.2,-11.7],[-20.65,-12.86],[-82,3],
    [-79.88,30.3],[-78.1,43.31],[-78,70.1],[-57,76.2],[-48.4,76.25],[-41.4,72.3],
    [-41.56,58.71],[-37.91,69.834],[-31.206,69.8],[-35.973,64.03],[-13.91,72.82],[6.3,66.41],
    [7.89,74.27],[24.865,76.331],[21.27,77.24],[8.74,51.33],[10.21,39.46],
    [9.11,34.92],[1.46,13.36],[6.14,17.42],[-32.5,6.5],[-43.32,16.02],[28.3,2.6]]
  for(const [x,z] of stations)for(let j=0;j<5;j++)check(x,z,j*Math.PI*.4)
  let seed=45176
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const end=views+extra
  while(views<end)check(random()*196-86,random()*95-15,random()*Math.PI*2,random()*.76-.68)
  issues.sort((a,b)=>b.pixels-a.pixels)
  return {control,views,issues,shot}
}
