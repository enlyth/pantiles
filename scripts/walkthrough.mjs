import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
import {mkdirSync} from 'node:fs'
const browser=await chromium.launch({channel:'chromium',args:['--enable-unsafe-swiftshader']})
const url=process.env.URL||'http://127.0.0.1:5190'
const folder=process.env.OUT||'screenshots/walk'
const target=process.env.TO||'Inside Sussex Arms'
mkdirSync(folder,{recursive:true})
try{
  const pg=await browser.newPage({viewport:{width:+process.env.W||1100,height:+process.env.H||685}})
  const errors=[]
  pg.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  pg.on('pageerror',e=>errors.push(e.message))
  await pg.goto(url)
  await pg.waitForFunction(()=>window.pantiles&&!document.querySelector('#loading'),null,{timeout:80000})
  const save=name=>pg.screenshot({path:folder+'/'+name+'.jpg',quality:94})
  await pg.keyboard.press('h')
  await save('controls')
  await pg.keyboard.press('Escape')
  if(process.env.LIGHT)await pg.evaluate(t=>pantiles.setTime(t),process.env.LIGHT)
  await pg.click('#map')
  if(process.env.FROM){
    await pg.locator('#places').getByText(process.env.FROM,{exact:true}).click()
    await pg.click('#map')
  }
  await pg.click('#walk-mode')
  const destination=pg.locator('#places').getByText(target,{exact:true})
  await destination.hover()
  await save('route')
  await destination.click()
  if(process.env.FAST)await pg.keyboard.down('Shift')
  await pg.waitForFunction(()=>pantiles.walking)
  const start=Date.now()
  let i=0,last=Infinity
  const stride=+process.env.STRIDE||5
  while(Date.now()-start<170000){
    const {x,y,z,yaw,pitch,left,label,on}=await pg.evaluate(()=>{
      const {camera,walking,remaining}=pantiles
      const {x,y,z}=camera.position,r=camera.rotation
      return {x,y,z,yaw:r.y+Math.PI/2,pitch:r.x,left:remaining,label:document.getElementById('where').textContent,on:walking}
    })
    if(!on)break
    if(last-left>stride){
      const file=String(i++).padStart(2,'0')
      console.log(file,[x,y,z,yaw,pitch,left].map(v=>v.toFixed(2)).join(' '),label)
      if(!process.env.NOSAVE)await save(file)
      last=left
    }
    await pg.waitForTimeout(90)
  }
  if(process.env.FAST)await pg.keyboard.up('Shift')
  await pg.waitForTimeout(1850)
  await save('arrived')
  const result=await pg.evaluate(target=>{
    const {camera,walking,places}=pantiles
    const [,x,z,yaw,pitch]=places.find(p=>p[0]===target),p=camera.position,r=camera.rotation
    const delta=r.y+Math.PI/2-yaw
    return {walking,distance:Math.hypot(p.x-x,p.z-z),yaw:Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta))),pitch:Math.abs(pitch-r.x)}
  },target)
  console.log(result,errors)
  assert(!result.walking&&result.distance<.23&&result.yaw<.02&&result.pitch<.01)
  assert.deepEqual(errors,[])
}finally{await browser.close()}
