import {chromium} from 'playwright'
const browser=await chromium.launch({channel:'chromium',args:['--enable-unsafe-swiftshader']})
try{
  const pg=await browser.newPage({viewport:{width:+process.env.W||1440,height:+process.env.H||900}})
  pg.on('pageerror',e=>console.error(e.message))
  pg.on('console',m=>console.log(m.type(),m.text().slice(0,350)))
  const start=Date.now()
  await pg.goto(process.env.URL||'http://127.0.0.1:5190')
  await pg.waitForFunction(()=>window.pantiles,null,{timeout:90000})
  console.log('startup',Date.now()-start)
  if(process.env.LIGHT)await pg.evaluate(t=>pantiles.setTime(t),process.env.LIGHT)
  console.table(await pg.evaluate(async()=>{
    const {renderer,view,draw}=window.pantiles
    renderer.setAnimationLoop(null)
    renderer.info.autoReset=false
    const rows=[]
    for(const p of [[68.95,2.87,2.83,.145],[68.95,2.87,2.83,.145],[18,-8.5,-.19,.06],[-26.43,.1,4.02,.15],[7.42,26,-1.52,.03],[4.7,68,-3.05,.06],
      [-20.55,67.93,2.85,-.085],[8.44,4.98,-1.707,-.069],[15.14,7.45,-1.2,-.098],
      [67.53,-10.84,1.445,-.06],[68.2,-15.1,-1.63,-.13]]){
      const frames=[]
      view(...p)
      for(let i=0;i<55;i++){
        const time=await new Promise(requestAnimationFrame)
        if(i>=4)frames.push(time)
        renderer.info.reset()
        pantiles.camera.rotation.y+=.004
        draw(true,true)
      }
      const ms=frames.slice(1).map((t,i)=>t-frames[i]).sort((a,b)=>a-b)
      const {calls,triangles}=renderer.info.render
      rows.push({x:p[0],z:p[1],calls,triangles,avgFPS:Math.round(1000*ms.length/(frames.at(-1)-frames[0])),msMedian:ms[25].toFixed(1),ms95:ms[47].toFixed(1)})
    }
    return rows
  }))
}finally{await browser.close()}
