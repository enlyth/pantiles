import './preload.js'
import {prepare,renderer,camera,draw,needsRedraw,resize,setTime as changeTime,getTime,getZoom,setZoom,adapt,stageLights} from './render.js'
import {belowReturn} from './pubFloor.js'
import {ground} from './ground.js'
import {updateSpring} from './furniture.js'
import {wind} from './wind.js'
import {pigeons} from './pigeons.js'
import {cat} from './cat.js'
import {musicians} from './musicians.js'
import {loadResidents,townLife} from './residents.js'
import {traffic} from './traffic.js'
import {updateRooms} from './upperRoom.js'
import {home,places,makePlan,locationName} from './walkMap.js'
import {soundscape} from './audio.js'
import {walker} from './walking.js'
import {interactions} from './actions.js'
import {preferences,gestures} from './gestures.js'
import {times,hearthLight} from './daylight.js'
import {tickHearth,hearthTime} from './pubFire.js'
import {PI} from './core.js'
import {mobile} from './mobile.js'
import {liveMode,validTime,validWeather} from './liveMode.js'
import {manualTimes,weatherPresets} from './live.js'
import {precipitation} from './precipitation.js'

const $=id=>document.getElementById(id)
const scene=$('scene'),panel=$('panel'),skies=$('skies')
const hideHint=()=>$('hint').classList.add('gone')
let walk,pointer,refreshMap,prefs,sound,flocks,breeze,tabby,vehicles,band,people,actions
const live=liveMode()
let outdoors,showers,revision=0
let dirty=true,suspended=false,noticeTimer,requested=live.selected,lastDistance=-1
const refresh=()=>{dirty=true}
function notice(text,duration=1750){
  $('notice').textContent=text;$('notice').hidden=false
  clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>$('notice').hidden=true,duration)
}
function progress(distance){
  const metres=Math.ceil(distance)
  if(metres===lastDistance)return
  $('remaining').textContent=metres+' m remaining'
  lastDistance=metres
}
const ui={
  refresh,notice,progress,
  use:(x,y)=>actions.use(x,y),
  interact(){hideHint();toggleSkies(false)},
  begin(name,metres){
    hideHint()
    if(!name)return
    $('route').hidden=false;$('walking').textContent=name
    lastDistance=-1;progress(metres)
  },
  clear(){$('target').hidden=$('route').hidden=true},
  marker(p){
    const marker=$('target')
    marker.hidden=p.z>1||p.z< -1||Math.abs(p.x)>1||Math.abs(p.y)>1
    marker.style.left=(1+p.x)*50+'%';marker.style.top=(1-p.y)*50+'%'
  }
}

function stop(){walk.stop();pointer.leave()}
function toggleSkies(on){
  if(skies.hidden===!on)return
  skies.hidden=!on
  $('light').setAttribute('aria-expanded',String(on))
}
function displayTime(){
  const {time,weather}=live.selected
  for(const b of skies.querySelectorAll('button')){
    b.setAttribute('aria-pressed',String(b.dataset.time===time||b.dataset.weather===weather))
  }
  document.body.dataset.time=getTime()
  document.body.dataset.weather=weather
  const light=time==='live'?'Live · '+$('local-time').textContent:times[time].title
  const sky=weather==='live'?'Live · '+$('conditions').textContent:weatherPresets[weather].label
  $('light').title=light+' · '+sky+' (L)'
  refresh()
}
async function setEnvironment(choice){
  const id=++revision,now=Date.now()
  requested=choice
  const next=live.sample(now,choice)
  if(next.phase!==getTime())$('light').classList.add('busy')
  try{
    await changeTime(next.phase,next)
    if(id!==revision)return
    outdoors=next
    live.select(choice)
    live.schedule(now,people)
    displayTime()
    // The first report may have arrived while the HDR was loading.
    if(choice.weather==='live'&&live.weather!==next.weather)return setEnvironment(choice)
  }catch(error){
    if(id===revision){
      requested=live.selected
      live.select(requested)
    }
    throw error
  }finally{if(id===revision)$('light').classList.remove('busy')}
}
async function setTime(time){
  if(validTime(time))await setEnvironment({...requested,time})
  return live.selected.time
}
async function setWeather(weather){
  if(validWeather(weather))await setEnvironment({...requested,weather})
  return live.selected.weather
}
function syncTime(){
  const now=Date.now()
  if(live.enabled&&requested===live.selected){
    setEnvironment(requested).catch(()=>{
      live.schedule(now,people)
      notice('Could not refresh the sky')
      refresh()
    })
  }else{
    live.clocks(now)
    refresh()
  }
}
function chooseTime(mode){
  hideHint();toggleSkies(false);scene.focus()
  setTime(mode).then(actual=>{
    if(actual===mode&&requested.time===mode)notice(times[mode].title)
  }).catch(e=>{console.error(e);notice('Could not load the sky')})
}
function show(which){
  if(panel.open&&!$(which).hidden){panel.close();return}
  stop();toggleSkies(false);hideHint()
  const guide=which==='guide'
  $('guide').hidden=!guide;$('controls').hidden=guide
  panel.setAttribute('aria-labelledby',guide?'map-title':'controls-title')
  if(guide)refreshMap()
  if(!panel.open)panel.showModal()
  panel.scrollTop=0;$('close').focus({preventScroll:true})
}
function travel(dest,name,walking,way){
  panel.close()
  $('notice').hidden=true
  stop();hideHint();setZoom(1);refresh()
  if(!walk.travel(dest,name,walking,way))notice('Choose a point on the walk')
  scene.focus()
}
// Some mobile browsers expose fullscreen only for video. Keep the
// movement controls and a way back when the browser owns the toolbars.
function screenControl(){
  const button=$('screen'),root=document.documentElement
  const native=()=>document.fullscreenElement||document.webkitFullscreenElement
  const compact=()=>document.body.classList.contains('immersive')
  function sync(){
    const active=!!native()||compact()
    const label=compact()?'Show controls':active?'Exit fullscreen':'Fullscreen'
    button.setAttribute('aria-pressed',String(active))
    button.setAttribute('aria-label',label)
    button.title=label+' (F)'
  }
  function fallback(){
    if(native())return
    if(!mobile){notice('Fullscreen unavailable');return}
    document.body.classList.add('immersive')
    sync()
    const installed=navigator.standalone||matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches
    const apple='standalone' in navigator
    if(!installed)notice(apple?
      'To hide browser bars, choose Share → Add to Home Screen and open The Pantiles as a web app.':
      'Browser bars stay visible here. Tap the top-right button to restore controls.',5000)
  }
  async function toggle(){
    ui.interact()
    if(compact()){
      document.body.classList.remove('immersive')
      $('notice').hidden=true
      sync()
      return
    }
    if(native()){
      try{await (document.exitFullscreen||document.webkitExitFullscreen).call(document)}
      catch{notice('Could not exit fullscreen')}
      return
    }
    try{
      if(root.requestFullscreen&&document.fullscreenEnabled!==false)
        await root.requestFullscreen({navigationUI:'hide'})
      else if(root.webkitRequestFullscreen&&document.webkitFullscreenEnabled!==false)
        await root.webkitRequestFullscreen()
      else fallback()
    }catch{fallback()}
  }
  for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,sync)
  document.addEventListener('webkitfullscreenerror',fallback)
  button.onclick=toggle
  return toggle
}
function controls(){
  $('help').onclick=()=>show('controls');$('map').onclick=()=>show('guide')
  $('close').onclick=()=>panel.close()
  const fullscreen=screenControl()
  $('reset').onclick=()=>travel(home)
  $('cancel').onclick=()=>{walk.cancel();scene.focus()}
  $('light').onclick=()=>toggleSkies(skies.hidden)
  for(const b of skies.querySelectorAll('button'))b.onclick=()=>{
    hideHint()
    const task=b.dataset.time?setTime(b.dataset.time):setWeather(b.dataset.weather)
    task.catch(e=>{console.error(e);notice('Could not load the sky')})
  }
  addEventListener('pointerdown',e=>{
    if(!skies.hidden&&!skies.contains(e.target)&&!$('light').contains(e.target))toggleSkies(false)
  },true)
  panel.addEventListener('close',()=>{scene.focus();refresh()})
  panel.addEventListener('click',e=>{
    if(e.target!==panel)return
    const b=panel.getBoundingClientRect()
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()
  })
  addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return
    const code=e.code
    if(!e.repeat&&!/^(SELECT|INPUT)$/.test(e.target.tagName)){
      if(code==='KeyH'||code==='KeyM'){e.preventDefault();show(code==='KeyH'?'controls':'guide');return}
      if(code==='KeyF')fullscreen()
    }
    if(panel.open)return
    if(code==='Escape'){
      if(document.body.classList.contains('immersive')){fullscreen();return}
      if(skies.hidden){pointer.leave();walk.cancel()}
      else toggleSkies(false)
      return
    }
    if(!e.repeat){
      if(code==='KeyU'){toggleSkies(false);document.body.classList.toggle('quiet');scene.focus()}
      if(code==='KeyL'){
        chooseTime(manualTimes[(manualTimes.indexOf(requested.time)+1)%manualTimes.length])
      }
      if(code==='KeyE'){ui.interact();pointer.aim()}
      if(code==='KeyR'){camera.rotation.x=.055;setZoom(1);ui.interact();refresh()}
    }
    if(code==='Space'&&!/^(BUTTON|INPUT)$/.test(e.target.tagName)){
      e.preventDefault()
      if(!e.repeat){if(pointer.captured())pointer.leave();else pointer.capture()}
    }
    if(['Equal','NumpadAdd','Minus','NumpadSubtract'].includes(code)){
      e.preventDefault();ui.interact()
      setZoom(getZoom()*(code==='Equal'||code==='NumpadAdd'?1.12:1/1.12))
      refresh()
    }
    if(/^(Key[AWSD]|Arrow|Shift)/.test(code)){
      e.preventDefault();ui.interact()
      walk.keys.add(code)
    }
  })
  addEventListener('keyup',e=>walk.keys.delete(e.code))
  addEventListener('blur',stop)
  // Preparation can span several resizes. Fit the first frame to the
  // current canvas, then follow layout and device pixel ratio changes.
  const fit=()=>{resize();refresh()}
  fit()
  new ResizeObserver(fit).observe(scene)
  addEventListener('resize',fit)
  scene.addEventListener('webglcontextlost',event=>{
    event.preventDefault()
    suspended=true
    stop()
    notice('Graphics paused · waiting for the browser')
  })
  scene.addEventListener('webglcontextrestored',()=>{
    // Three restores the device. The old shadow map and colour
    // history are empty and a parked camera needs a fresh frame.
    suspended=false
    renderer.shadowMap.needsUpdate=true
    refresh()
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else refresh()})
}
let last=0,lastAnimation=0,settled=0
const drawWalk=()=>draw(true,true)
function tick(t){
  const span=(t-last)*.001
  last=t
  if(document.hidden||suspended)return
  if(panel.open){lastAnimation=t;sound(0,outdoors);return}
  const active=walk.step(Math.min(.083,span))
  if(actions.tick(Math.min(.1,span)))dirty=true
  const time=getTime()
  sound(walk.head.footfall,outdoors)
  adapt(span,active||dirty)
  const {x,z}=camera.position
  const nearFire=x> -39&&x< -12&&z>59&&z<75&&!belowReturn(x,z)
  // Keep nearby movement on the display clock even with a stationary eye.
  const idle=!active&&!dirty
  const raining=outdoors?.weather?.fall&&!prefs.reduce
  const near=raining||flocks.near||tabby.near||vehicles.near||band.near||people?.near
  if(idle&&(prefs.reduce||!near&&t-lastAnimation<65))return
  const dt=Math.min(.1,(t-lastAnimation)*.001)
  lastAnimation=t
  const catVisible=tabby(dt,camera,time,prefs.reduce,prefs.alone?null:people?.positions)
  // Scale detail distances with the lens. Zooming in must bring back
  // distant actors even when the high-frame-rate preset is selected.
  const castRange=prefs.quality==='fast'||prefs.quality==='turbo'?Math.max(1,getZoom()):Infinity
  const residents=people?.(dt,camera,time,prefs,castRange)
  const birds=flocks(dt,camera,time,prefs.reduce,tabby.position,people?.positions)
  const leaves=breeze(dt,camera,time,prefs.reduce,outdoors?.weather?.wind)
  const falling=showers(dt,camera,outdoors,prefs.reduce)
  const rooms=updateRooms(dt,camera,time,prefs.reduce||prefs.alone,outdoors?.hour)
  const cars=vehicles(dt,camera,time,prefs.reduce)
  const playing=band(camera,prefs.reduce,castRange)
  // Clear the last moving object before parking a quiet view.
  if(!idle||birds||catVisible||leaves||falling||rooms||cars||playing||residents)settled=0
  else if(settled<6)settled++
  else if(!nearFire&&!needsRedraw())return
  if(!prefs.reduce){
    if(x>71&&z<14)updateSpring(t*.001)
    if(nearFire){
      tickHearth(t*.001)
      hearthLight(hearthTime.value)
    }
  }
  if(active||dirty){
    const label=locationName(x,z)
    if($('where').textContent!==label)$('where').textContent=label
    $('needle').setAttribute('transform','rotate('+((camera.rotation.y+PI/2-Math.atan2(4,5))*180/PI)+')')
  }
  walk.head.draw(drawWalk);dirty=false
}
function loading(phase,percent,detail){
  const track=$('load-track')
  if($('phase').textContent!==phase)$('phase').textContent=phase
  $('load-detail').textContent=detail
  $('percent').textContent=percent+'%'
  track.setAttribute('aria-valuenow',percent)
  track.style.setProperty('--fraction',percent/100)
}
async function start(){
  prefs=preferences(refresh)
  sound=soundscape(camera,prefs,ui.notice,()=>vehicles?.cars)
  camera.position.set(home[0],ground(home[0],home[1])+1.63,home[1])
  camera.rotation.set(home[3],home[2]-PI/2,0,'YXZ')
  const models=!window.pantilesCapture&&loadResidents().catch(e=>console.warn('Could not load the residents',e))
  outdoors=live.sample(Date.now(),requested)
  const route=await prepare(loading,outdoors.phase,async(town,paths)=>{
    live.clocks(Date.now(),town)
    showers=precipitation(town)
    breeze=wind(town)
    tabby=cat(town,paths)
    vehicles=traffic(town)
    band=await musicians(town,prefs,stageLights)
    flocks=pigeons(town,paths,(x,z)=>sound.flutter?.(x,z))
    const addPerson=await models
    if(addPerson)people=townLife(town,paths,addPerson,sound.passingStep,tabby.position)
    live.schedule(Date.now(),people)
  },outdoors)
  walk=walker(camera,route,prefs,ui,people?.bodies)
  actions=interactions(camera,prefs,sound,ui,walk)
  pointer=gestures(walk,prefs,ui)
  refreshMap=makePlan(camera,route,travel,actions)
  controls()
  displayTime()
  live.start(syncTime)
  walk.view(...home)
  // Desktop prewarms the entire cast. On phones let tick cull the people
  // and animals before the first draw, just as it does on subsequent frames.
  if(!mobile)draw(true,true)
  tick(performance.now())
  loading('Ready to explore',100,'Looking into The Pantiles from Nevill Street')
  window.pantiles={view:walk.view,renderer,camera,draw,slide:route.slide,ground,route,places,walkTo:walk.walkTo,travel,setTime,getTime:()=>live.selected.time,
    setWeather,getWeather:()=>live.selected.weather,
    get live(){return live.enabled?outdoors:null},
    get motion(){return {...walk.head.motion}},get captured(){return pointer.captured()},get walking(){return walk.walking},get remaining(){return walk.remaining}}
  const overlay=$('loading')
  requestAnimationFrame(()=>overlay.style.opacity=0)
  setTimeout(()=>overlay.remove(),520)
  setTimeout(hideHint,11000)
  renderer.setAnimationLoop(tick)
}
start().catch(e=>{
  $('phase').textContent='Could not start the walk'
  $('load-detail').textContent=e.message
  console.error(e)
})
