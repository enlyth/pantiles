import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
import {mkdirSync} from 'node:fs'
import {preview} from 'vite'
const server=process.env.URL?null:await preview({preview:{port:4193,host:'127.0.0.1'}})
const url=process.env.URL||server.resolvedUrls.local[0]
mkdirSync('screenshots',{recursive:true})
const browser=await chromium.launch({channel:'chromium',args:['--enable-unsafe-swiftshader']})
const errors=[]
async function setup(mobile=false){
  const pg=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1380,height:804},isMobile:mobile,hasTouch:mobile})
  pg.on('pageerror',e=>errors.push(e.message))
  pg.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  pg.on('response',r=>{if(!r.ok()&&r.status()!==304)errors.push([r.status(),r.url()])})
  await pg.goto(url)
  await pg.waitForFunction(()=>window.pantiles&&!document.querySelector('#loading'),null,{timeout:65000})
  return pg
}
const snap=(pg,file)=>pg.screenshot({path:'screenshots/'+file+'.jpg',quality:95})
const pos=pg=>pg.evaluate(()=>pantiles.camera.position.toArray())
const delta=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2])
try{
  const pg=await setup()
  await snap(pg,'entrance')
  const start=await pos(pg)
  const routes=await pg.evaluate(()=>{
    const {route,slide,ground,places,camera}=pantiles
    const from=camera.position
    const paths=[]
    for(const [name,x,z] of [...places,['West end',-82,3],['East end',99,17],['Pink Alley',64,23.2],['West lane',-66,14],['South passage',-8,12],['Spring',90,4],['Hotel',-36,-5],['Stage',-32.5,6.5]]){
      const way=route(from,{x,z})
      const end={x,z};slide(end)
      const p={x:from.x,z:from.z}
      let maxRise=0,stuck=false,len=0
      for(const q of way){
        let prev=1e6
        for(let i=0;i<5000;i++){
          const d=Math.hypot(p.x-q.x,p.z-q.z)
          if(d<.04)break
          if(d>=prev-.00001){stuck=true;break}
          const y=ground(p.x,p.z)
          p.x+=(q.x-p.x)*.057/d;p.z+=(q.z-p.z)*.057/d;slide(p)
          len+=.057
          maxRise=Math.max(maxRise,Math.abs(ground(p.x,p.z)-y))
          prev=d
        }
        if(stuck)break
      }
      paths.push({name,n:way.length,meters:Math.round(len),offBy:+Math.hypot(p.x-x,p.z-z).toFixed(2),rise:+maxRise.toFixed(2),stuck})
    }
    return paths
  })
  console.table(routes)
  await pg.keyboard.down('w');await pg.waitForTimeout(710);await pg.keyboard.up('w')
  const initial=await pos(pg)
  console.log('walk',start,initial)
  assert(delta(start,initial)>.15)
  await pg.waitForTimeout(430)
  const standing=await pos(pg)
  await pg.mouse.click(688,655)
  await pg.waitForTimeout(800)
  console.log('click',standing,await pos(pg))
  assert(delta(standing,await pos(pg))>.15)
  await pg.keyboard.press('m')
  await snap(pg,'map')
  await pg.locator('#places button').first().click()
  assert((await pos(pg))[0]<-20)
  await pg.mouse.move(330,380);await pg.mouse.down();await pg.mouse.move(540,480,{steps:5});await pg.mouse.up()
  const pitch=await pg.evaluate(()=>pantiles.camera.rotation.x)
  assert(pitch<.05)
  await pg.locator('#help').click()
  await pg.locator('#reset').click()
  assert(delta(start,await pos(pg))<.02)
  await pg.close()
  const phone=await setup(true)
  await snap(phone,'phone')
  await phone.locator('#map').tap()
  await snap(phone,'phone-map')
  await phone.locator('#places button').last().tap()
  assert((await pos(phone))[0]>80)
  const cd=await phone.context().newCDPSession(phone)
  const touch=async(type,x,y)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
  const a=await pos(phone)
  await touch('touchStart',76,738);await touch('touchMove',76,700)
  await phone.waitForTimeout(780)
  await touch('touchEnd')
  console.log('Touch walking',a,await pos(phone))
  assert(delta(a,await pos(phone))>.15)
  await touch('touchStart',230,440);await touch('touchMove',290,390);await touch('touchEnd')
  assert((await phone.evaluate(()=>pantiles.camera.rotation.x))>.15)
  await phone.close()
  assert.deepEqual(errors,[])
  assert(routes.every(r=>r.n>0&&!r.stuck&&r.rise<.16&&r.offBy<.6))
  console.log('Desktop, touch controls and routes passed.')
}finally{
  console.log(errors)
  await browser.close()
  server?.httpServer.close()
}
