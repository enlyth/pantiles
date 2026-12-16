// Compare settled, moving and cut frames at the same final pose. In each
// case the reference is a fresh render with identical animation and exposure.
import {chromium} from 'playwright'
import {preview} from 'vite'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const server=process.env.URL?null:await preview({preview:{host:'127.0.0.1',port:5207}})
const browser=await chromium.launch({channel:'chromium'})
const dest='screenshots/'+(process.env.OUT||'motion')
try{
  const pg=await browser.newPage({viewport:{width:1280,height:760}})
  const errors=[]
  pg.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  pg.on('pageerror',e=>errors.push(e.message))
  await pg.goto(process.env.URL||server.resolvedUrls.local[0])
  await pg.waitForFunction(()=>window.pantiles,null,{timeout:90000})
  if(process.env.LOW){
    await pg.keyboard.press('h')
    await pg.locator('#quality').selectOption('low')
    await pg.click('#close')
  }
  const data=await pg.evaluate(measure,!!process.env.SAVE)
  const rows=[]
  mkdirSync(dest,{recursive:true})
  for(const {images,...row} of data){
    rows.push(row)
    for(const [key,uri] of Object.entries(images))writeFileSync(dest+'/'+row.name+'-'+key+'.png',Buffer.from(uri.split(',')[1],'base64'))
  }
  console.table(rows)
  writeFileSync(dest+'/stats.json',JSON.stringify(rows))
  assert.deepEqual(errors,[])
  for(const {cut,settled} of rows)assert(cut<.01&&settled<.01)
}finally{
  await browser.close()
  server?.httpServer.close()
}
function measure(save){
  const {camera,renderer,draw,view}=pantiles
  renderer.setAnimationLoop(null)
  const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,n=w*h
  const frame=new Uint8Array(n*4),ref=new Uint8Array(n*4)
  const read=a=>gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a)
  // Lock the eye adaptation for comparisons after translating the view.
  Object.defineProperty(renderer,'toneMappingExposure',{get:()=>1,set:()=>{}})
  const rows=[]
  for(const [name,x,z,yaw,pitch,dx,dz,r] of [
    ['turn',68.95,2.87,2.83,.145,0,0,.008],['arcade',18,-8.5,-.19,.06,.054,0,0],
    ['trees',-26.43,.1,4.02,.19,.04,0,.00065],['cookware',8.44,4.98,-1.707,-.069,.02,0,.01],
    ['lens',67.53,-10.84,1.445,-.06,.042,0,0],['gables',24.485,76.844,.607,.237,0,0,.002],
    ['glass',23.2,-8.669,1.3,.047,.066,0,.01],['passage',7.42,26,-1.52,.03,.017,.063,0]
  ]){
    const images={}
    function snapshot(stage){
      if(save)images[stage]=renderer.domElement.toDataURL()
    }
    function difference(){
      read(frame)
      let err=0,max=0,over=0
      for(let i=0;i<n*4;i+=4){
        const l=Math.abs(.24*(frame[i]-ref[i])+.68*(frame[i+1]-ref[i+1])+.08*(frame[i+2]-ref[i+2]))
        err+=l
        max=Math.max(max,l)
        if(l>30)over++
      }
      return {mean:+(err/n).toFixed(3),max:Math.round(max),over30:Math.round(over/n*1e6)}
    }
    view(x,z,yaw,pitch)
    draw(true,false);draw(true,false)
    read(ref);snapshot('ref')
    const origin=camera.position.clone(),angle=camera.rotation.y
    for(let i=10;i>=0;i--){
      camera.position.x=origin.x-i*dx
      camera.position.z=origin.z-i*dz
      camera.rotation.y=angle-i*r
      draw(true,true)
    }
    snapshot('move')
    const moving=difference()
    for(let i=0;i<9;i++)draw(true,true)
    const settled=difference().mean
    view(-15.7,66.826,3.144,-.084);draw(true,true)
    view(x,z,yaw,pitch);draw(true,true)
    const cut=difference().mean
    rows.push({name,...moving,settled,cut,images})
  }
  return rows
}
