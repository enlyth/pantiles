import {chromium} from 'playwright'
const browser=await chromium.launch({channel:'chromium',args:['--enable-unsafe-swiftshader']})
try{
  const pg=await browser.newPage({viewport:{width:+process.env.W||1440,height:+process.env.H||900}})
  const errors=[]
  pg.on('pageerror',e=>errors.push(e.message))
  pg.on('console',m=>{
    if(m.type()==='error')errors.push(m.text().slice(0,800))
    if(!m.text().includes('INVALID_OPERATION'))console.log(m.type(),m.text().slice(0,500))
  })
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
      [-80.4244,-12.4929,1.76,-.086],[103.19666,12.7064,.25883,-.051],[58.644,-10.321,2.161,-.13],
      [-20.55,67.93,2.85,-.085],[8.44,4.98,-1.707,-.069],[15.14,7.45,-1.2,-.098],
      [45.3992,13.55754,.9906,-.123],[33.99642,10.46836,5.44818,-.177],[5.03,13.3,-.38,-.11],
      [19.29304,-18.77054,-2.5181,-.074],[9.07045,-16.39444,.4769,-.073],[67.53,-10.84,1.445,-.06],[68.2,-15.1,-1.63,-.13]]){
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
  if(errors.length)throw Error(errors[0])
}finally{await browser.close()}
