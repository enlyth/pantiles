// Move along the normal of actual upper windows and clocks. Changing the focal
// length keeps the sash in exactly the same pixels, isolating depth conflicts.
import {chromium} from 'playwright'
import {createServer} from 'vite'
import assert from 'node:assert/strict'
const server=await createServer({optimizeDeps:{exclude:['three']},server:{host:'127.0.0.1',port:5262,hmr:false,open:false},logLevel:'error'})
const browser=await chromium.launch({channel:'chromium',args:['--enable-unsafe-swiftshader']})
try{
  await server.listen()
  const pg=await browser.newPage()
  pg.on('pageerror',e=>console.error(e.message))
  pg.on('console',m=>console.log(m.type(),m.text().slice(0,200)))
  await pg.route('**/windows.html',r=>r.fulfill({contentType:'text/html',body:'<html><canvas id="scene"></canvas></html>'}))
  await pg.goto(server.resolvedUrls.local[0]+'windows.html')
  const rows=await pg.evaluate(async()=>{
    const {building}=await import('/src/architecture.js')
    const {batch}=await import('/src/batch.js')
    const {camera,renderer,scene}=await import('/src/render.js')
    const T=await import('/node_modules/three/build/three.module.js')
    const {church,nearbyCorner}=await import('/src/church.js')
    const {streetClock}=await import('/src/furniture.js')
    const {default:data}=await import('/data/geo/context.json')
    scene.add(new T.HemisphereLight(0xffffff,0xffffff,3))
    const size=112,target=new T.WebGLRenderTarget(size,size,{samples:4,depthBuffer:true})
    target.depthTexture=new T.DepthTexture(size,size,renderer.capabilities.reversedDepthBuffer?T.FloatType:T.UnsignedIntType)
    const rows=[]
    const terrace=building({width:8.4,depth:5,name:'The Pantiles',floors:4,style:'stucco',seed:48,bays:3})
    const duke=building({width:6.609,depth:13.1,name:'The Duke of York',floors:2,style:'stucco',seed:28})
    const corner=new T.Group()
    nearbyCorner(corner,data.find(r=>r.id===1553638822))
    const street=new T.Group()
    church(street)
    const clock=streetClock()
    clock.position.set(58.4,1.52,-5.123)
    const pane=(o,p)=>o.material.userData.light?.startsWith('pane')
    const image=(w,h)=>o=>o.material.map?.image?.width===w&&o.material.map.image.height===h
    // Select the actual panes in model space before merging or instancing.
    const subjects=[
      [terrace,[['Upper sash',(o,p)=>pane(o)&&p.z>0&&p.y>7]]],
      [duke,[['Pub dormer',(o,p)=>pane(o)&&p.y>7&&p.x>1]]],
      [corner,[['Nevill Street',(o,p)=>pane(o)&&p.y>8.8&&p.z<43.2]]],
      [street.children[0],[['Gable',(o,p)=>pane(o)&&p.x<120.12],['Tower dial',image(512,512)]]],
      [clock,[['Clock face',image(768,768),.34],['Clock scroll',image(768,116),.066]]]
    ]
    await new Promise(r=>setTimeout(r,350))
    for(const [house,checks] of subjects){
      house.updateMatrixWorld(true)
      const root=batch(house)
      // Give the glass the sort order that used to provoke z-fighting.
      for(const o of root.children)if(o.material.userData.light?.startsWith('pane'))o.renderOrder=-1
      scene.add(root)
      for(const [subject,select,crop=.365] of checks){
        const matches=[]
        house.traverse(o=>{
          if(!o.isMesh)return
          const p=o.getWorldPosition(new T.Vector3())
          if(select(o,p))matches.push({o,p})
        })
        if(!matches.length)throw Error('Missing test opening '+subject)
        const {o}=subject==='Upper sash'?matches.sort((a,b)=>b.p.y-a.p.y)[0]:matches[0]
        o.geometry.computeBoundingBox()
        const pane=o.localToWorld(o.geometry.boundingBox.getCenter(new T.Vector3()))
        const normal=new T.Vector3(0,0,1).transformDirection(o.matrixWorld)
        for(const distance of [18,32,48,55,60,64,81,90,96,110,120,125,135,145,155,159,167,175]){
          const low=new Uint8Array(size*size).fill(255),high=new Uint8Array(size*size)
          const pixels=new Uint8Array(size*size*4)
          for(let i=0;i<28;i++){
            renderer.setRenderTarget(target)
            const d=distance+.27157*i
            camera.position.copy(pane).addScaledVector(normal,d);camera.lookAt(pane)
            camera.aspect=1;camera.fov=360/Math.PI*Math.atan(crop/d)
            camera.updateProjectionMatrix()
            renderer.render(scene,camera)
            renderer.setRenderTarget(null)
            renderer.readRenderTargetPixels(target,0,0,size,size,pixels)
            for(let j=0;j<low.length;j++){
              const c=pixels[j*4+1]
              low[j]=Math.min(low[j],c);high[j]=Math.max(high[j],c)
            }
          }
          const changing=low.reduce((sum,v,i)=>sum+(high[i]-v>45),0)
          rows.push({subject,distance,low:Math.min(...low),high:Math.max(...high),changingPercent:+(100*changing/low.length).toFixed(2)})
        }
      }
      scene.remove(root)
    }
    target.dispose()
    return rows
  })
  console.table([...new Set(rows.map(row=>row.subject))].map(subject=>{
    const tests=rows.filter(row=>row.subject===subject)
    const worst=tests.reduce((a,b)=>a.changingPercent>b.changingPercent?a:b)
    return {subject,distances:tests.length,worst:worst.changingPercent,at:worst.distance,
      contrast:Math.min(...tests.map(t=>t.high-t.low))}
  }))
  assert(rows.every(row=>row.high-row.low>5),'Empty test image')
  assert(rows.every(row=>row.changingPercent<2),'Large luminance changes inside distant panes')
}finally{await browser.close();await server.close()}
