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
          route.move(p,(q.x-p.x)*.057/d,(q.z-p.z)*.057/d)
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
  await pg.keyboard.down('Shift')
  await pg.mouse.click(688,655)
  await pg.keyboard.up('Shift')
  await pg.waitForTimeout(800)
  console.log('click',standing,await pos(pg))
  assert(delta(standing,await pos(pg))>.15)
  await pg.keyboard.press('m')
  await snap(pg,'map')
  assert(await pg.locator('#panel').evaluate(el=>el.scrollHeight<=el.clientHeight+1))
  assert.equal(await pg.locator('#places button').count(),19)
  await pg.locator('#places button').first().click()
  assert((await pos(pg))[0]<-20)
  await pg.mouse.click(330,380)
  await pg.waitForFunction(()=>pantiles.captured)
  await pg.mouse.move(540,480,{steps:5})
  const pitch=await pg.evaluate(()=>pantiles.camera.rotation.x)
  assert(pitch<.05)
  await pg.keyboard.press('Escape')
  await pg.waitForFunction(()=>!pantiles.captured)
  await pg.keyboard.press('Space')
  await pg.waitForFunction(()=>pantiles.captured)
  await pg.keyboard.press('h')
  await pg.waitForFunction(()=>!pantiles.captured&&document.querySelector('#panel').open)
  await snap(pg,'settings')
  await pg.locator('#reset').click()
  assert(delta(start,await pos(pg))<.02)
  await pg.mouse.wheel(0,-120)
  await pg.waitForFunction(()=>pantiles.camera.fov<60)
  await pg.keyboard.press('r')
  assert(Math.abs(await pg.evaluate(()=>pantiles.camera.fov)-64)<.01)
  // Hold Shift+W against a shopfront, then keep pushing after contact.
  await pg.evaluate(()=>pantiles.view(18,-8.5,Math.PI/2,.02))
  await pg.keyboard.down('Shift');await pg.keyboard.down('w')
  await pg.waitForFunction(()=>pantiles.camera.position.z< -9.75,null,{timeout:8000})
  await pg.waitForTimeout(700)
  await pg.keyboard.up('w');await pg.keyboard.up('Shift')
  const wall=await pos(pg)
  console.log('Shopfront stop',wall)
  assert(wall[2]>-9.92&&wall[2]<-9.78)
  // Enter the shops and both pub doorways by keyboard, including the steps.
  for(const [pose,arrived] of [
    [[23.16,-8.62,1.5797,0],'Hattons'],
    [[66.924,-5.902,1.44478,0],'Pantiles Cameras'],
    [[8.646,1.918,-1.62121,0],'Trevor Mottram'],
    [[-15.7,66.8,Math.PI,0],'Sussex Arms bar'],
    [[-31.206,69.9,Math.PI/2,0],'The parlour']
  ]){
    await pg.evaluate(args=>pantiles.view(...args),pose)
    await pg.keyboard.down('w')
    try{
      await pg.waitForFunction(label=>document.querySelector('#where').textContent===label,arrived,{timeout:8000})
      await pg.waitForFunction(()=>{const {x,z}=pantiles.camera.position;return x>63?z< -10.03:x>20?z< -12.1:x>4?z>5.21:x< -30?z<68.1:x< -18.73},null,{timeout:8000})
    }finally{await pg.keyboard.up('w')}
    console.log(arrived,await pos(pg))
  }
  await pg.keyboard.press('h');await pg.click('#reset')
  assert(delta(start,await pos(pg))<.02)
  const motion=async()=>{
    await pg.keyboard.down('w')
    const poses=await pg.evaluate(async()=>{
      const records=[]
      for(let i=0;i<35;i++){
        await new Promise(requestAnimationFrame)
        records.push(pantiles.motion.vertical)
      }
      return records
    })
    await pg.keyboard.up('w')
    await pg.waitForTimeout(810)
    assert.equal(await pg.evaluate(()=>pantiles.motion.vertical),0)
    return Math.max(...poses)-Math.min(...poses)
  }
  const bob=await motion()
  console.log('Stride, peak to peak',bob)
  assert(bob>.025&&bob<.088)
  await pg.keyboard.press('h');await pg.check('#reduce')
  await pg.click('#close')
  assert.equal(await motion(),0)
  await pg.keyboard.press('h');await pg.click('#defaults');await pg.click('#reset')
  await pg.keyboard.press('m')
  await pg.click('#walk-mode')
  await pg.getByText('Sussex Arms',{exact:true}).click()
  await pg.waitForFunction(()=>pantiles.walking&&pantiles.remaining>100)
  await pg.keyboard.press('Escape')
  assert(!await pg.evaluate(()=>pantiles.walking))
  await pg.keyboard.press('l')
  await pg.waitForFunction(()=>pantiles.getTime()==='afternoon')
  await pg.click('#light')
  await pg.click('[data-time=dusk]')
  await pg.waitForFunction(()=>pantiles.getTime()==='dusk')
  await pg.keyboard.press('l')
  await pg.waitForFunction(()=>pantiles.getTime()==='night'&&document.body.dataset.time==='night')
  await snap(pg,'night')
  await pg.keyboard.press('l')
  await pg.waitForFunction(()=>pantiles.getTime()==='overcast'&&document.body.dataset.time==='overcast')
  await pg.keyboard.press('l')
  await pg.waitForFunction(()=>pantiles.getTime()==='day')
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
  const fov=await phone.evaluate(()=>pantiles.camera.fov)
  const pinch=(type,d)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:d?
    [{x:202-d,y:416,id:5},{x:202+d,y:416,id:6}]:[]})
  await pinch('touchStart',36)
  await pinch('touchMove',54)
  await pinch('touchEnd',0)
  await phone.waitForFunction(f=>pantiles.camera.fov<f*.85,fov)
  assert(!await phone.evaluate(()=>pantiles.walking))
  await phone.locator('#light').tap()
  await phone.locator('[data-time=overcast]').tap()
  await phone.waitForFunction(()=>pantiles.getTime()==='overcast')
  await phone.close()
  assert.deepEqual(errors,[])
  assert(routes.every(r=>r.n>0&&!r.stuck&&r.rise<.16&&r.offBy<.6))
  console.log('Desktop, touch controls and routes passed.')
}finally{
  console.log(errors)
  await browser.close()
  server?.httpServer.close()
}
