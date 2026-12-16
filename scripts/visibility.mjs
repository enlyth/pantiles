// Compare the same frames, including MSAA and post-processing, with the
// conservative visibility test enabled and disabled. Freeze all animation.
import {chromium} from 'playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const server=process.env.URL?null:await preview({preview:{host:'127.0.0.1',port:4195}})
const url=process.env.URL||server.resolvedUrls.local[0]
const browser=await chromium.launch({channel:'chromium',args:['--enable-unsafe-swiftshader']})
try{
  const pg=await browser.newPage({viewport:{width:880,height:522}})
  pg.on('pageerror',e=>console.error(e.message))
  pg.on('console',m=>console.log(m.text().slice(0,150)))
  await pg.goto(url)
  await pg.waitForFunction(()=>window.pantiles,null,{timeout:90000})
  const result=await pg.evaluate(async({n,mode,seed,extra,indoors})=>{
    const {camera,renderer,view,draw,places,route}=pantiles
    renderer.setAnimationLoop(null)
    if(mode)await pantiles.setTime(mode)
    renderer.setDrawingBufferSize(584,346,1)
    const g=renderer.getContext(),w=g.drawingBufferWidth,h=g.drawingBufferHeight
    const a=new Uint8Array(w*h*4),b=new Uint8Array(a.length)
    const read=arr=>g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,arr)
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const poses=[[68.95,2.87,2.83,.145],...places.map(p=>p.slice(1))]
    for(const [,x,z] of places){
      for(const angle of [0,Math.PI/2,Math.PI,Math.PI*1.5])poses.push([x,z,angle,.1])
    }
    const dirs=places.filter((v,i)=>document.querySelectorAll('#places button')[i].dataset.preview)
    while(poses.length<n){
      let x=random()*193-86,z=random()*95-15
      if(indoors){
        const [,a,b]=dirs[Math.floor(random()*dirs.length)]
        x=a+(random()-.5)*8
        z=b+(random()-.5)*13
      }
      if(!route.inside(x,z))continue
      poses.push([x,z,random()*6.283,indoors?1.74*random()-.89:.87*random()-.23])
    }
    poses.push(...extra)
    let total=0,peak=0,reference,img,index=-1
    const issues=[]
    for(const [i,pose] of poses.entries()){
      view(...pose)
      draw(false);read(a)
      draw(true);read(b)
      let changed=0
      for(let j=0;j<a.length;j+=4){
        if(Math.abs(a[j]-b[j])+Math.abs(a[j+1]-b[j+1])+Math.abs(a[j+2]-b[j+2])>15)changed++
      }
      total+=changed
      if(changed>peak){
        peak=changed;index=i
        img=renderer.domElement.toDataURL()
        draw(false)
        reference=renderer.domElement.toDataURL()
      }
      if(changed)issues.push({i,changed,pose})
      if(i%80===79)console.log((i+1)+' views, '+total+' pixels changed')
    }
    return {views:poses.length,total,peak,index,issues,reference,img}
  },{mode:process.env.LIGHT,n:Number(process.env.COUNT||250),seed:Number(process.env.SEED||1435),
    extra:JSON.parse(process.env.POSES||'[]'),indoors:!!process.env.INDOORS})
  const {reference,img,...report}=result
  mkdirSync('screenshots',{recursive:true})
  if(img){
    for(const [name,src] of Object.entries({reference,img})){
      writeFileSync('screenshots/visibility-'+name+'.png',Buffer.from(src.split(',')[1],'base64'))
    }
  }
  writeFileSync('screenshots/visibility.json',JSON.stringify(report,null,2))
  console.log(report.views,'views,',report.total,'different pixels, peak',report.peak,'in view',report.index)
  assert.equal(report.total,0)
}finally{
  await browser.close()
  server?.httpServer.close()
}
