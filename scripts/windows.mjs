// Move one actual upper floor along the camera axis. Changing the focal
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
    const house=building({width:8.4,depth:5,name:'The Pantiles',floors:4,style:'stucco',seed:48,bays:3})
    house.updateMatrixWorld()
    const windows=[]
    house.traverse(o=>{
      if(!o.material?.userData?.light?.startsWith('pane'))return
      const p=o.getWorldPosition(new T.Vector3())
      if(p.z>0&&p.y>7)windows.push(p)
    })
    const pane=windows.sort((a,b)=>b.y-a.y)[0]
    if(!pane)throw Error('Missing test window')
    const root=batch(house)
    // Drawing the glass before its surround is a valid Three.js sort order
    // for a row of many batched buildings close to the horizon.
    for(const o of root.children)if(o.material.userData.light?.startsWith('pane'))o.renderOrder=-1
    scene.add(root,new T.HemisphereLight(0xffffff,0xffffff,3))
    const size=112,target=new T.WebGLRenderTarget(size,size,{samples:4,depthBuffer:true})
    target.depthTexture=new T.DepthTexture(size,size,T.UnsignedIntType)
    await new Promise(r=>setTimeout(r,350))
    const rows=[]
    for(const distance of [18,32,48,55,60,64,81,90,96,110,120,125,135,145,155,159,167,175]){
      const low=new Uint8Array(size*size).fill(255),high=new Uint8Array(size*size)
      const pixels=new Uint8Array(size*size*4)
      for(let i=0;i<28;i++){
        renderer.setRenderTarget(target)
        const d=distance+.27157*i
        camera.position.set(pane.x,pane.y,pane.z+d)
        camera.aspect=1;camera.fov=360/Math.PI*Math.atan(.365/d)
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
      rows.push({distance,low:Math.min(...low),high:Math.max(...high),changingPercent:+(100*changing/low.length).toFixed(2)})
    }
    return rows
  })
  console.table(rows)
  assert(rows.every(row=>row.changingPercent<2),'Large luminance changes inside distant panes')
}finally{await browser.close();await server.close()}
