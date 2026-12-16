// With all animation frozen, simulate a steady subpixel pan. Track abrupt
// second differences in display luminance, plus spatial contrast so a blur
// cannot silently pass as a temporal improvement. Use LOW=1 for Performance.
import {chromium} from 'playwright'
import {preview} from 'vite'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const server=process.env.URL?null:await preview({preview:{host:'127.0.0.1',port:5208}})
const browser=await chromium.launch({channel:'chromium'})
try{
  const pg=await browser.newPage({viewport:{width:1116,height:670}})
  const errors=[]
  pg.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,600))})
  pg.on('pageerror',e=>errors.push(e.message))
  await pg.goto(process.env.URL||server.resolvedUrls.local[0])
  await pg.waitForFunction(()=>window.pantiles,null,{timeout:90000})
  if(process.env.LOW){
    await pg.keyboard.press('h')
    await pg.locator('#quality').selectOption('low')
    await pg.click('#close')
  }
  const rows=await pg.evaluate(measure,{step:Number(process.env.STEP||.21),count:Number(process.env.FRAMES||20)})
  assert.deepEqual(errors,[])
  mkdirSync('screenshots',{recursive:true})
  writeFileSync('screenshots/'+(process.env.OUT||'shimmer')+'.json',JSON.stringify(rows))
  console.table(rows)
  assert(rows.every(a=>a.detail>1&&a.mean>0&&a.static<1))
}finally{
  await browser.close()
  server?.httpServer.close()
}
function measure({step,count}){
  const {camera,renderer,draw,view}=pantiles
  renderer.setAnimationLoop(null)
  const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,n=w*h
  const buf=new Uint8Array(n*4),luma=Array.from({length:3},()=>new Float32Array(n))
  const round=x=>+x.toFixed(3)
  const rows=[]
  for(const [viewName,x,z,yaw,pitch] of [
    ['upper windows',68.95,2.87,2.83,.145],['colonnade',18,-8.5,-.19,.06],
    ['gables',24.485,76.844,.607,.237],['limes',-26.43,.1,4.02,.19],
    ['market',53.31,23.22,-1.61,.14],['sashes',47,.23,3.05,.29],
    ['cookware',8.44,4.98,-1.707,-.069],['lenses',67.53,-10.84,1.445,-.06],
    ['railings',-57,76.2,1.85,.106],['mortar',10.19,39.19,-1.504,.183],
    ['Duke gable',47.226,.253,-1.624,.887],['Duke west',38.05,.383,-.461,.57],
    ['Mad Dog list',3.26,17.2,.831,-.267]
  ]){
    view(x,z,yaw,pitch)
    const stride=step*2*Math.tan(camera.fov*Math.PI/360)/h
    const y=camera.rotation.y
    let rough=0,severe=0,sum=0,detail=0,motion=0,still=0,M=0
    for(let f=0;f<count+12;f++){
      camera.rotation.y=y+Math.min(f,count+3)*stride
      draw(true,true)
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,buf)
      const a=luma[f%3],b=luma[(f+2)%3],c=luma[(f+1)%3]
      for(let i=0;i<n;i++)a[i]=(.24*buf[4*i]+.68*buf[4*i+1]+.08*buf[4*i+2])
      if(f<4)continue
      if(f>=count+4){
        if(f===count+11)for(let i=0;i<n;i++)still+=Math.abs(a[i]-b[i])
        continue
      }
      for(let i=w+2;i<n-w-2;i++){
        const d=Math.abs(a[i]-2*b[i]+c[i])
        const dx=Math.abs(a[i+1]-a[i-1]),dy=Math.abs(a[i+w]-a[i-w])
        detail+=dx+dy
        motion+=Math.abs(a[i]-b[i])
        sum+=d;rough+=d*d
        if(d>38)severe++
        M++
      }
    }
    rows.push({view:viewName,mean:round(motion/M),detail:round(detail/(2*M)),jerk:round(sum/M),
      rms:round(Math.sqrt(rough/M)),flashes:Math.round(severe/M*1e6),static:round(still/n)})
  }
  return rows
}
