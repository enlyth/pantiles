// Run against a production build with controlled UTC instants and weather.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {preview} from 'vite'
import {conditions,liveScene,solarPosition,townTime} from '../src/live.js'
import {clockHands,updateClocks} from '../src/liveClock.js'
import {setShopHours,shopLight} from '../src/shopHours.js'
import {occupied,onWalk,countGuests,performanceOn,crowd} from '../src/population.js'

const at=Date.parse
assert.equal(townTime(at('2026-03-29T00:59Z')).hour,0)
assert.equal(townTime(at('2026-03-29T01:00Z')).hour,2)
assert.equal(townTime(at('2026-10-25T01:00Z')).hour,1)
assert.equal(townTime(at('2026-06-20T23:00Z')).weekday,0)
for(const [time,h,a] of [['2026-06-21T12:00Z',62.31,179.61],['2026-12-21T12:00Z',15.44,180.71],['2026-03-20T06:08Z',.13,90.38]]){
  const {sun,altitude,azimuth}=solarPosition(at(time))
  assert(Math.abs(altitude-h)<.05&&Math.abs(azimuth-a)<.05)
  assert(Math.abs(Math.hypot(...sun)-1)<1e-6)
  if(h>1)assert(sun[0]<0&&sun[2]>0)
  else assert(sun[0]>0&&sun[2]>0)
}
const hour={rotation:{}},minute={rotation:{}}
clockHands(hour,minute)
updateClocks(13,30)
assert(Math.abs(minute.rotation.z+Math.PI)<1e-12)
assert.equal(hour.rotation.z,-Math.PI/4)
updateClocks(0,0)
assert.equal(Math.abs(minute.rotation.z)+Math.abs(hour.rotation.z),0)
for(const [h,weekday,shop,pub,band] of [[3,1,false,false,false],[13,1,true,true,true],
  [17,0,false,true,true],[20,5,false,true,true],[23.5,5,false,true,false],[null,1,true,true,true]]){
  setShopHours(h,weekday)
  countGuests(h,weekday,[])
  assert.equal(shopLight('shop').value===1,shop)
  assert.equal(shopLight('pub').value===1,pub)
  assert.equal(performanceOn(),band)
  assert.equal(performanceOn({alone:true}),false)
  assert.equal(crowd('terrace0',{alone:true}),0)
}
assert(occupied('grey0',20,5)&&!occupied('grey0',9,5))
assert(occupied('coffee0',9,1)&&!occupied('coffee0',20,1))
for(let i=0;i<6;i++)assert(onWalk(i,12,5)&&!onWalk(i,3,5))
let now=at('2026-06-21T12:00Z'),code=0,calls=0
const report=()=>({time:now/1000,temperature_2m:code===73?-1.1:13.3,weather_code:code,precipitation:code>=51?.65:0,
  wind_speed_10m:13,wind_direction_10m:210,cloud_cover:code===0?4:100})
assert.equal(conditions(report(),now+7200000),null)
assert.equal(conditions({...report(),temperature_2m:null},now),null)
assert.equal(liveScene(now,conditions(report(),now)).phase,'day')
console.log('Solar position, survey orientation, BST and weather validation passed.')

mkdirSync('screenshots',{recursive:true})
const server=await preview({preview:{port:5297,host:'127.0.0.1'}})
const browser=await chromium.launch({channel:'chromium',args:['--enable-unsafe-swiftshader']})
try{
  const phone=process.env.PHONE
  const pg=await browser.newPage({timezoneId:'America/Los_Angeles',viewport:phone?
    {width:390,height:844}:{width:1040,height:660},hasTouch:!!phone,isMobile:!!phone})
  const errors=[],maps=[]
  pg.on('console',m=>{if(m.type()==='error'){console.log(m.text());errors.push(m.text())}})
  pg.on('pageerror',e=>{console.log(e);errors.push(e.message)})
  pg.on('request',r=>{if(r.url().includes('/glass-'))maps.push(r.url())})
  await pg.route('https://api.open-meteo.com/**',async r=>{
    calls++
    assert(r.request().url().includes('latitude=51.12603&longitude=0.25776'))
    await r.fulfill({json:{current:code===null?{}:report()}})
  })
  await pg.clock.setFixedTime(new Date(now))
  await pg.goto(server.resolvedUrls.local[0])
  const ready=()=>pg.waitForFunction(()=>window.pantiles&&!document.querySelector('#loading'),null,{timeout:90000})
  await ready()
  const snap=async(name,pose)=>{
    if(pose)await pg.evaluate(pose=>pantiles.view(...pose),pose)
    await pg.waitForTimeout(350)
    await pg.screenshot({path:'screenshots/live-'+(phone?'phone-':'')+name+'.jpg',quality:92})
  }
  const change=async(time,weather,phase)=>{
    now=at(time);code=weather
    await pg.clock.setFixedTime(new Date(now))
    await pg.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
    await pg.waitForFunction(([phase,now])=>pantiles.live?.phase===phase&&pantiles.live.weather?.time===now,[phase,now])
    console.log(time,phase,await pg.innerText('#live-badge'))
  }
  const street=[68.95,2.87,2.83,.145]
  const toggleAlone=async()=>{
    if(await pg.isHidden('#skies'))await pg.click('#light')
    if(phone)await pg.tap('label.alone')
    else await pg.click('label.alone')
  }
  const checkCast=async(guests,band)=>{
    const visible=await pg.evaluate(async()=>{
      const {renderer,view}=pantiles,render=renderer.render
      let cast
      renderer.render=function(scene,...args){
        const stage=scene.getObjectByName('Bandstand quartet')
        if(stage)cast=[scene.getObjectByName('Customers and pedestrians').visible,stage.visible]
        return render.call(this,scene,...args)
      }
      try{
        view(-32.52,0,-Math.PI/2,-.016)
        await new Promise(requestAnimationFrame)
        await new Promise(requestAnimationFrame)
        return cast
      }finally{renderer.render=render}
    })
    assert.deepEqual(visible,[guests,band])
  }
  assert.equal(calls,0)
  await pg.click('#light')
  await pg.click('#skies [data-time=live]')
  await pg.waitForFunction(()=>pantiles.getTime()==='live'&&pantiles.getWeather()==='clear')
  assert.equal(calls,0)
  await pg.click('#skies [data-weather=live]')
  await pg.waitForFunction(()=>pantiles.getTime()==='live'&&pantiles.live?.weather?.label==='Clear')
  assert.equal(await pg.locator('#skies [aria-pressed=true]').count(),2)
  assert(await pg.evaluate(()=>document.querySelector('#skies').scrollWidth<=document.querySelector('#skies').clientWidth))
  assert.equal(await pg.innerText('#local-time'),'13:00 BST')
  await snap('day',street)
  await checkCast(true,true)
  await toggleAlone()
  await checkCast(false,false)
  await snap('alone')
  await pg.click('#map')
  await pg.click('#categories [data-kind=activity]')
  const solo=pg.locator('[data-activity="Request a sax solo"]')
  assert.equal(await solo.count(),1)
  assert(await solo.isHidden())
  await pg.click('#close')
  await toggleAlone()
  await checkCast(true,true)
  await pg.click('#map')
  assert(await solo.isVisible())
  await pg.click('#close')
  await snap('clock',[61.24,-2.32,2.72,.55])
  const count=maps.length
  await pg.clock.setFixedTime(new Date(now+60000))
  await pg.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
  await pg.waitForFunction(()=>document.getElementById('local-time').textContent.includes('13:01'))
  assert.equal(calls,1)
  assert.equal(maps.length,count)
  await change('2026-06-21T13:00Z',63,'overcast')
  assert(await pg.evaluate(()=>pantiles.live.weather.fall>0&&!pantiles.live.weather.snow))
  await snap('rain',street)
  await snap('rain-sky',[99,17,2.53,.60])
  // Inspect the actual texture bound to the drops, including both exits,
  // the short diagonal roof and the open-air stretch between tunnels.
  const cover=await pg.evaluate(async()=>{
    const {renderer,view}=pantiles,render=renderer.render
    let result
    renderer.render=function(scene,...args){
      const drops=scene.getObjectByName('Local precipitation')
      if(drops?.visible&&!result){
        const {data,width,height}=drops.material.uniforms.roof.value.image
        const sheltered=([x,z])=>data[Math.floor((z+32)*height/128)*width+Math.floor((x+96)*width/256)]>127
        const dry=[[7.4,23.8],[7.4,33.5],[10,48.1],[8,51],[8,61.3],[-32,7],
          [-20.55,67.93],[-31,65],[-23.21,63.73],[-15,66.8],[18,-25.5],[-75.4,-12.6],[4.78,14.8]]
        const wet=[[7.4,22],[7.4,34],[10,41],[10,47.7],[8,63],[-35.97,64.03],[90.6,11.55]]
        result={leaks:dry.filter(p=>!sheltered(p)),blocked:wet.filter(sheltered)}
      }
      return render.call(this,scene,...args)
    }
    try{
      view(7.66,29.31,-Math.PI/2,-.23)
      await new Promise(requestAnimationFrame)
      await new Promise(requestAnimationFrame)
      return result
    }finally{renderer.render=render}
  })
  assert.deepEqual(cover,{leaks:[],blocked:[]})
  await snap('passage')
  await snap('open',[10.13,41.33,-Math.PI/2,-.25])
  await snap('sussex',[-20.55,67.93,2.85,-.085])
  await pg.evaluate(pose=>pantiles.view(...pose),street)
  await change('2026-06-21T18:55Z',0,'afternoon')
  await snap('evening')
  await change('2026-06-21T20:25Z',0,'dusk')
  await snap('dusk')
  await change('2026-06-22T02:15Z',73,'night')
  assert(await pg.evaluate(()=>pantiles.live.weather.snow))
  await snap('night')
  await toggleAlone()
  await pg.reload()
  await ready()
  assert(await pg.isChecked('#alone'))
  assert.equal(await pg.evaluate(()=>pantiles.getTime()),'live')
  assert.equal(calls,5)
  code=null
  await pg.clock.setFixedTime(new Date(now+7200000))
  await pg.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
  await pg.waitForFunction(()=>document.getElementById('conditions').textContent==='Unavailable')
  const last=calls
  await pg.evaluate(()=>Promise.all([pantiles.setTime('night'),pantiles.setTime('live'),pantiles.setTime('day')]))
  assert.deepEqual(await pg.evaluate(()=>[pantiles.getTime(),pantiles.getWeather(),pantiles.live?.phase]),['day','live','day'])
  await pg.evaluate(()=>pantiles.setWeather('rain'))
  await pg.waitForFunction(()=>pantiles.getTime()==='day'&&!pantiles.live)
  assert.equal(await pg.evaluate(()=>document.body.dataset.time),'overcast')
  assert.equal(await pg.evaluate(()=>localStorage.getItem('pantiles-live')),null)
  assert.equal(await pg.getAttribute('#skies [data-time=day]','aria-pressed'),'true')
  assert.equal(calls,last)
  for(const time of ['day','afternoon','dusk','night']){
    await pg.evaluate(time=>pantiles.setTime(time),time)
    await checkCast(false,false)
  }
  await toggleAlone()
  await checkCast(true,true)
  assert.equal(await pg.evaluate(()=>pantiles.getWeather()),'rain')
  await pg.click('#light')
  await snap('pink',[90.6,11.55,2.99,-.347])
  await pg.reload()
  await ready()
  assert.deepEqual(await pg.evaluate(()=>[pantiles.getTime(),pantiles.getWeather()]),['night','rain'])
  await pg.keyboard.press('l')
  await pg.waitForFunction(()=>pantiles.getTime()==='day'&&pantiles.getWeather()==='rain')
  for(const weather of ['cloudy','snow','fog','clear']){
    await pg.evaluate(w=>pantiles.setWeather(w),weather)
    assert.deepEqual(await pg.evaluate(()=>[pantiles.getTime(),pantiles.getWeather()]),['day',weather])
  }
  assert.equal(calls,last)
  console.log('Explore alone, shelter, mixed modes and reload passed.')
  assert.deepEqual(errors,[])
  console.log('Weather, time transitions, caching, offline fallback and manual modes passed.')
}finally{await browser.close();await server.close()}
