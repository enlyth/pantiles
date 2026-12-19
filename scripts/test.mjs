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
  pg.on('console',m=>{if(m.type()==='error'||/^Regenerating (skyline|avenue|terraces)/.test(m.text()))errors.push(m.text())})
  const models=[]
  pg.on('response',r=>{
    if(!r.ok()&&r.status()!==304)errors.push([r.status(),r.url()])
    const path=new URL(r.url()).pathname
    if(path.includes('/band/')&&path.endsWith('.bin'))models.push(path)
  })
  await pg.addInitScript(()=>{
    const steps=window.loadSteps=[]
    const observer=new MutationObserver(()=>{
      const bar=document.querySelector('#load-track')
      if(!bar)return
      const n=Number(bar.getAttribute('aria-valuenow'))
      if(steps.at(-1)!==n)steps.push(n)
      if(n===100){
        window.loadVersion=document.querySelector('#load-version')?.textContent
        observer.disconnect()
      }
    })
    observer.observe(document,{subtree:true,childList:true,attributeFilter:['aria-valuenow']})
  })
  await pg.goto(url)
  await pg.waitForFunction(()=>window.pantiles&&!document.querySelector('#loading'),null,{timeout:65000})
  assert(models.some(path=>path.includes('/band/walker0'))&&
    models.every(path=>path.includes('/mobile/band/')===mobile),'Use device-appropriate cast assets')
  const steps=await pg.evaluate(()=>loadSteps)
  assert(steps.length>=10&&steps[0]===0&&steps.at(-1)===100,'Missing loading stages')
  assert(steps.every((n,i)=>!i||n>steps[i-1]),'Loading percentage went backwards')
  assert.match(await pg.evaluate(()=>window.loadVersion),/^(v\d+(\.\d+)?|local-[a-z0-9]+)$/)
  assert.equal(await pg.locator('#quality').inputValue(),'turbo')
  assert.equal(await pg.evaluate(()=>pantiles.getTime()),'day')
  assert.equal(await pg.locator('#skies [data-time][aria-pressed=true]').getAttribute('data-time'),'day')
  assert(await pg.evaluate(()=>{
    const {camera,places}=pantiles,[,x,z]=places[26]
    const direction=camera.getWorldDirection(camera.position.clone())
    return Math.hypot(camera.position.x-x,camera.position.z-z)<.02&&direction.x<-.65&&direction.z<-.3
  }),'Start at pin 27 looking into The Pantiles')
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
    for(const [name,x,z] of [...places,['West end',-82,3],['Lower Walk clock approach',68.95,2.87],['Pink Alley',64,23.2],['West lane',-66,14],['South passage',-8,12],['Spring',90,4],['Hotel',-36,-5],['Stage',-32.5,6.5]]){
      if(x===from.x&&z===from.z)continue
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
  assert.equal(await pg.locator('#places button').count(),29)
  for(const kind of ['shop','pub','street','all']){
    await pg.click('#categories [data-kind='+kind+']')
    const count=await pg.locator('#places button:visible').count()
    assert(count>0)
    assert.equal(await pg.locator('#plan .pin:visible').count(),count)
    if(kind!=='all')assert.equal(await pg.locator('#places button[data-kind='+kind+']').count(),count)
    const spacing=await pg.locator('#plan .pin:visible').evaluateAll(pins=>{
      const points=pins.map(p=>p.transform.baseVal[0].matrix)
      return Math.min(...points.flatMap((a,i)=>points.slice(i+1).map(b=>Math.hypot(a.e-b.e,a.f-b.f))))
    })
    assert(spacing>10.2,kind+' map pin spacing '+spacing)
    if(kind==='pub'||kind==='shop'){
      const photos=pg.locator('#places img:visible')
      assert.equal(await photos.count(),count)
      await photos.evaluateAll(pics=>Promise.all(pics.map(p=>p.decode())))
      await snap(pg,kind+'-map')
    }
  }
  await pg.locator('#places').getByText('Polar Dance',{exact:true}).click()
  const [bearX,,bearZ]=await pos(pg)
  assert(Math.hypot(bearX+44.62,bearZ-5.75)<.08)
  await snap(pg,'polar-dance')
  await pg.keyboard.press('m')
  await pg.locator('#places button').first().click()
  assert((await pos(pg))[0]<-20)
  await pg.evaluate(()=>{
    const scene=document.getElementById('scene')
    window.dragCaptures=0
    scene.setPointerCapture=id=>{
      dragCaptures++
      return Element.prototype.setPointerCapture.call(scene,id)
    }
  })
  await pg.mouse.click(330,380)
  await pg.waitForFunction(()=>pantiles.captured)
  assert.equal(await pg.evaluate(()=>window.dragCaptures),0,'No drag capture before pointer lock')
  await pg.evaluate(()=>delete document.getElementById('scene').setPointerCapture)
  await pg.mouse.move(540,480,{steps:5})
  // A locked move can be coalesced until the next rendered frame.
  await pg.waitForFunction(()=>pantiles.camera.rotation.x<.05,null,{timeout:3000})
  assert(await pg.evaluate(()=>document.pointerLockElement===document.getElementById('scene')))
  // Sprint with small mouse deltas across multiple full revolutions.
  // Check every frame so an intermittent lock followed by a catch-up fails.
  await pg.keyboard.down('Shift');await pg.keyboard.down('w')
  try{
    await pg.evaluate(async()=>{
      const {camera}=pantiles,scene=document.getElementById('scene')
      // The relative inputs below must be the only deltas for this exact
      // angle comparison. Chromium can deliver a pending native move after
      // pointer lock on Windows, even after mouse.move() resolves.
      const isolate=e=>{if(e.isTrusted)e.stopImmediatePropagation()}
      const events=['pointerrawupdate','mousemove']
      for(const type of events)window.addEventListener(type,isolate,true)
      const sample=movementX=>new PointerEvent('pointerrawupdate',{pointerType:'mouse',bubbles:true,movementX})
      const move=dx=>scene.dispatchEvent(sample(dx))
      const next=()=>new Promise(requestAnimationFrame)
      await next()
      let expected=camera.rotation.y
      const check=()=>{
        if(!pantiles.captured||Math.abs(camera.rotation.y-expected)>1e-7)throw Error('Unexpected turn during sprint')
      }
      for(let frame=0;frame<100;frame++){
        for(let i=0;i<16;i++)move(4)
        expected-=64*.0021
        if(frame%10===9)scene.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,movementX:640}))
        await next()
        check()
      }
      const stale=sample(-60)
      await new Promise(resolve=>setTimeout(resolve,200))
      scene.dispatchEvent(stale)
      move(-1024)
      check()
      move(-3)
      expected+=3*.0021
      await next()
      check()
      for(const type of events)window.removeEventListener(type,isolate,true)
    })
  }finally{await pg.keyboard.up('w');await pg.keyboard.up('Shift')}
  await pg.keyboard.press('Escape')
  await pg.waitForFunction(()=>!pantiles.captured)
  // A denied lock (e.g. just after Esc) must never turn ordinary cursor
  // movement into bounded mouse look. Repeated drags can turn a full circle.
  await pg.evaluate(()=>{
    document.getElementById('scene').requestPointerLock=()=>Promise.reject(new DOMException('Denied','NotAllowedError'))
  })
  await pg.mouse.click(330,380)
  const yaw=()=>pg.evaluate(()=>pantiles.camera.rotation.y)
  const facing=await yaw()
  await pg.mouse.move(1100,380)
  assert.equal(await yaw(),facing)
  assert(await pg.evaluate(()=>!pantiles.captured&&document.getElementById('aim').hidden&&!document.body.classList.contains('captured')))
  for(let i=0;i<3;i++){
    await pg.mouse.move(100,380)
    await pg.mouse.down()
    await pg.mouse.move(1250,380,{steps:4})
    await pg.mouse.up()
  }
  assert(facing-await yaw()>Math.PI*2)
  // On platforms without raw input the first rejection may also send
  // pointerlockerror while the second request is in flight.
  await pg.evaluate(()=>{
    const scene=document.getElementById('scene')
    window.lockAttempts=[]
    scene.requestPointerLock=options=>{
      lockAttempts.push(!!options?.unadjustedMovement)
      if(options?.unadjustedMovement)return Promise.reject(new DOMException('Unsupported','NotSupportedError'))
      return Promise.resolve().then(()=>{
        document.dispatchEvent(new Event('pointerlockerror'))
        return Element.prototype.requestPointerLock.call(scene)
      })
    }
  })
  await pg.keyboard.press('Space')
  await pg.waitForFunction(()=>pantiles.captured)
  assert.deepEqual(await pg.evaluate(()=>window.lockAttempts),[true,false])
  await pg.evaluate(()=>{
    const before=pantiles.camera.rotation.y
    document.dispatchEvent(new MouseEvent('mousemove',{movementX:5}))
    if(Math.abs(pantiles.camera.rotation.y-before+5*.0021)>1e-7)throw Error('Mouse fallback after recapture')
  })
  await pg.evaluate(()=>delete document.getElementById('scene').requestPointerLock)
  await pg.keyboard.press('h')
  await pg.waitForFunction(()=>!pantiles.captured&&document.querySelector('#panel').open)
  await snap(pg,'settings')
  // Both faster paths must use exactly the same drawing buffer as High.
  // Cover small movements and jumps between outdoor and indoor views.
  let highSize
  for(const mode of ['high','fast','turbo','high']){
    await pg.selectOption('#quality',mode)
    const size=await pg.evaluate(()=>{
      const {renderer,view,draw}=pantiles
      for(const [x,z,h] of [[99,17,2.53],[-20.55,67.93,2.85],[32,-8.5,3]]){
        view(x,z,h);draw()
        view(x-.1,z,h+.01);draw()
      }
      const gl=renderer.getContext()
      return [gl.drawingBufferWidth,gl.drawingBufferHeight,gl.getError()]
    })
    highSize??=size
    assert(size[0]>0&&size[1]>0&&size[2]===0)
    assert.deepEqual(size,highSize)
    if(mode==='turbo')await pg.evaluate(()=>{
      // Freeze the simulation in this task. Walking sideways while turning
      // must reveal the same surfaces as arriving at the final pose directly.
      const {renderer,view,draw}=pantiles
      const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
      const a=new Uint8Array(w*h*4),b=new Uint8Array(a.length)
      const read=buffer=>gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,buffer)
      for(const [x,z,yaw,pitch] of [[99,17,2.53,.115],[31.8,-8.55,3.035,.045],[68.95,2.87,2.83,.145]]){
        view(x-.22,z+.17,yaw-.025,pitch);draw()
        view(x,z,yaw,pitch);draw();read(a)
        // Force a full pass, then restore ordinary visibility at the same eye.
        draw(false);draw();read(b)
        let changed=0
        for(let i=0;i<a.length;i+=4){
          if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>90)changed++
        }
        if(changed>w*h*.0001)throw Error('Turbo motion changed '+changed+' pixels at '+[x,z])
      }
    })
  }
  await pg.selectOption('#quality','low')
  assert(await pg.locator('#quality-note').isVisible())
  await pg.selectOption('#quality','auto')
  assert(await pg.locator('#quality-note').isHidden())
  await pg.locator('#reset').click()
  assert(delta(start,await pos(pg))<.02)
  await pg.mouse.wheel(0,-120)
  await pg.waitForFunction(()=>pantiles.camera.fov<60)
  await pg.keyboard.press('r')
  assert(Math.abs(await pg.evaluate(()=>pantiles.camera.fov)-64)<.01)
  // Hold Shift+W against the closed café at No. 42, then keep pushing after contact.
  await pg.evaluate(()=>pantiles.view(14.52,-8.5,Math.PI/2,.02))
  await pg.keyboard.down('Shift');await pg.keyboard.down('w')
  await pg.waitForFunction(()=>pantiles.camera.position.z< -9.75,null,{timeout:8000})
  await pg.waitForTimeout(700)
  await pg.keyboard.up('w');await pg.keyboard.up('Shift')
  const wall=await pos(pg)
  console.log('Shopfront stop',wall)
  assert(wall[2]>-9.92&&wall[2]<-9.78)
  // Cross each threshold using the same held W key as a player. Measure
  // forward progress along the door normal as well as the location label.
  for(const [pose,arrived,distance] of [
    [[-72.898,-4.764,1.59352,.28],'The Grey Lady',8.46],
    [[109.593,18.971,1.79854,0],'Framptons',2.32],
    [[58.023,-5.42,1.444,0],'Charlotte’s',4.51],
    [[23.16,-8.62,1.5797,0],'Hattons',3.48],
    [[66.924,-5.902,1.44478,0],'Pantiles Cameras',4.16],
    [[8.646,1.918,-1.62121,0],'Trevor Mottram',3.31],
    [[-15.7,66.8,Math.PI,0],'Sussex Arms bar',3.07],
    [[-31.206,69.9,Math.PI/2,0],'The parlour',1.81],
    [[43.59091,4.43197,5.40868,0],'Duke of York bar',2.06],
    [[41.83574,13.47171,-.02339,0],'Duke of York bar',2.34],
    [[34.52778,6.90169,4.63638,0],'Sankey’s',2.61],
    [[10.019,-8.71,1.5797,0],'The Ragged Trousers',2.97],
    [[17.569,-8.76,1.5797,0],'The Wine Rooms',2.99],
    [[2.74,-8.656,1.63474,0],'Odey’s',3.03],
    [[2.022,16.616,.785,0],'Mad Dog Taproom',2.61]
  ]){
    await pg.evaluate(args=>pantiles.view(...args),pose)
    await pg.keyboard.down('w')
    try{
      await pg.waitForFunction(({pose:[a,b,yaw],arrived,distance})=>{
        const {x,z}=pantiles.camera.position
        return document.querySelector('#where').textContent===arrived&&
          (x-a)*Math.cos(yaw)+(b-z)*Math.sin(yaw)>distance
      },{pose,arrived,distance},{timeout:16000})
    }finally{await pg.keyboard.up('w')}
    console.log(arrived,await pos(pg))
    if(arrived==='The Grey Lady'){
      const top=await pos(pg)
      assert(top[1]>7.57&&top[1]<7.98,'full height of the first-floor landing')
      await pg.keyboard.down('s')
      try{
        await pg.waitForFunction(()=>pantiles.camera.position.z> -5.8,null,{timeout:16000})
      }finally{await pg.keyboard.up('s')}
      assert((await pos(pg))[1]<4.02,'walk back to the colonnade')
    }
  }
  await pg.keyboard.press('h');await pg.click('#reset')
  assert(delta(start,await pos(pg))<.02)
  const motion=async()=>{
    await pg.keyboard.down('w')
    const poses=await pg.evaluate(async()=>{
      // At high refresh rates 35 frames can cover less than half a stride.
      const records=[],start=performance.now()
      while(records.length<35||performance.now()-start<550){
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
  await pg.keyboard.press('h');await pg.click('#defaults')
  assert.equal(await pg.locator('#quality').inputValue(),'turbo')
  assert.equal(await pg.evaluate(()=>JSON.parse(localStorage.getItem('pantiles-prefs-v2')).quality),'turbo')
  await pg.click('#reset')
  await pg.keyboard.press('m')
  await pg.click('#walk-mode')
  await pg.locator('#places').getByText('Sussex Arms',{exact:true}).click()
  await pg.waitForFunction(()=>pantiles.walking&&pantiles.remaining>100)
  await pg.keyboard.press('Escape')
  assert(!await pg.evaluate(()=>pantiles.walking))
  await pg.keyboard.press('l')
  await pg.waitForFunction(()=>pantiles.getTime()==='afternoon')
  await pg.click('#light')
  await pg.click('#skies [data-time=dusk]')
  await pg.waitForFunction(()=>pantiles.getTime()==='dusk')
  await pg.keyboard.press('l')
  await pg.waitForFunction(()=>pantiles.getTime()==='night'&&document.body.dataset.time==='night')
  await snap(pg,'night')
  await pg.keyboard.press('l')
  await pg.waitForFunction(()=>pantiles.getTime()==='day'&&document.body.dataset.time==='day')
  await pg.click('#light')
  await pg.click('#skies [data-weather=rain]')
  await pg.waitForFunction(()=>pantiles.getWeather()==='rain'&&document.body.dataset.time==='overcast')
  await pg.click('#skies [data-weather=clear]')
  await pg.waitForFunction(()=>pantiles.getWeather()==='clear')
  await pg.click('#light')
  await pg.waitForFunction(()=>pantiles.getTime()==='day')
  // Each activity must be reachable from the map, facing a usable target.
  // Printing and posting share one card, even after moving across town.
  await pg.keyboard.press('m')
  await pg.click('#jump-mode')
  await pg.click('#categories [data-kind=activity]')
  const activities=await pg.locator('#activities button').evaluateAll(bs=>bs.map(b=>b.dataset.activity))
  assert(activities.length>=27&&new Set(activities).size===activities.length)
  assert.equal(await pg.locator('#plan .pin:visible').count(),activities.length)
  const activity=name=>pg.locator('#activities [data-activity="'+name+'"]')
  await snap(pg,'activities')
  for(const [i,label] of ['Toss a coin','Print a postcard','Post your photo','Ring the last-orders bell'].entries()){
    if(i)await pg.keyboard.press('m')
    await activity(['Toss a coin','Print a postcard','Post a postcard','Ring the bell'][i]).click()
    await pg.waitForSelector('#action.focused')
    assert.equal(await pg.locator('#action span').textContent(),label)
    if(i===1)await pg.click('#action')
    else await pg.keyboard.press('e')
    await pg.waitForSelector('#action',{state:'hidden',timeout:1500})
    assert(!await pg.evaluate(()=>pantiles.walking))
    await pg.waitForSelector('#action.focused',{timeout:6000})
    if(i===2)assert.equal(await pg.locator('#action span').textContent(),'Post a postcard')
  }
  await pg.keyboard.press('m')
  assert.equal(await pg.locator('#activities .tried').count(),4)
  // Check the actual activity recorded after aiming, including displays
  // that share a counter and benches that turn the view around.
  for(const name of activities){
    if(await activity(name).evaluate(b=>b.classList.contains('tried')))continue
    await activity(name).click()
    await pg.waitForSelector('#action.focused',{timeout:4000})
    const height=(await pos(pg))[1]
    await pg.keyboard.press('e')
    if(name==='Take a seat'){
      await pg.waitForFunction(y=>pantiles.camera.position.y<y-.34,height)
      assert.equal(await pg.locator('#action span').textContent(),'Stand up')
      await pg.keyboard.down('w')
      try{
        await pg.waitForFunction(y=>Math.abs(pantiles.camera.position.y-y)<.06,height)
      }finally{await pg.keyboard.up('w')}
    }
    await pg.keyboard.press('m')
    assert(await activity(name).evaluate(b=>b.classList.contains('tried')),name)
  }
  assert.equal(await pg.locator('#plan .pin.tried').count(),activities.length)
  await pg.keyboard.press('m')
  await pg.evaluate(()=>pantiles.view(...pantiles.places[0].slice(1)))
  await pg.waitForSelector('#action',{state:'hidden'})
  await pg.close()
  const phone=await setup(true)
  const startup=await phone.evaluate(()=>{
    const renderer=pantiles.renderer
    return {...renderer.info.memory,lost:renderer.getContext().isContextLost()}
  })
  assert(!startup.lost)
  // Daylight needs the town's shadow casters (~2900 geometries) but only
  // nearby characters. Uploading the full cast used to take 650 textures.
  assert(startup.geometries>2000&&startup.geometries<3500&&startup.textures<480,
    `Excess mobile startup uploads: ${startup.geometries} geometries, ${startup.textures} textures`)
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
  await phone.locator('[data-weather=rain]').tap()
  await phone.waitForFunction(()=>pantiles.getWeather()==='rain'&&pantiles.getTime()==='day')
  await phone.evaluate(()=>pantiles.setWeather('clear'))
  assert(await phone.evaluate(()=>pantiles.renderer.info.memory.geometries>2000&&
    !pantiles.renderer.getContext().isContextLost()),'Restore full shadow casters in daylight')
  await phone.tap('#map')
  await phone.tap('#categories [data-kind=activity]')
  await phone.locator('#activities [data-activity="Toss a coin"]').tap()
  await phone.tap('#action')
  await phone.waitForSelector('#action',{state:'hidden',timeout:1500})
  assert(!await phone.evaluate(()=>pantiles.walking))
  await phone.waitForSelector('#action',{timeout:6000})
  await phone.close()
  assert.deepEqual(errors,[])
  assert(routes.every(r=>r.n>0&&!r.stuck&&r.rise<.16&&r.offBy<.6))
  console.log('Desktop, touch controls and routes passed.')
}finally{
  console.log(errors)
  await browser.close()
  server?.httpServer.close()
}
