import {prepare,renderer,camera,draw,resize,setTime as changeTime,getTime,getZoom,setZoom,adapt} from './render.js'
import {ground,slide,navigation} from './ground.js'
import {updateSpring} from './furniture.js'
import {updateTrees} from './trees.js'
import {home,places,makePlan,locationName} from './walkMap.js'
import {walker} from './walking.js'
import {preferences,gestures} from './gestures.js'
import {times} from './daylight.js'
import {PI} from './core.js'

const $=id=>document.getElementById(id)
const scene=$('scene'),panel=$('panel'),skies=$('skies')
const hideHint=()=>$('hint').classList.add('gone')
let walk,resetGestures,refreshMap,prefs
let dirty=true,noticeTimer,requested='day',lastDistance=-1
const refresh=()=>{dirty=true}
function notice(text){
  $('notice').textContent=text;$('notice').hidden=false
  clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>$('notice').hidden=true,1750)
}
function progress(distance){
  const metres=Math.ceil(distance)
  if(metres===lastDistance)return
  $('remaining').textContent=metres+' m remaining'
  lastDistance=metres
}
const ui={
  refresh,notice,progress,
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

function stop(){walk.stop();resetGestures()}
function toggleSkies(on){
  if(skies.hidden===!on)return
  skies.hidden=!on
  $('light').setAttribute('aria-expanded',String(on))
}
async function setTime(mode){
  if(!Object.hasOwn(times,mode))return getTime()
  requested=mode
  $('light').classList.add('busy')
  try{
    const actual=await changeTime(mode)
    if(requested===mode){
      for(const b of skies.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.time===actual))
      $('light').title=times[actual].title+' · Change light (L)'
      document.body.dataset.time=actual
      refresh()
    }
    return actual
  }finally{if(requested===mode)$('light').classList.remove('busy')}
}
function chooseTime(mode){
  hideHint();toggleSkies(false);scene.focus()
  setTime(mode).then(actual=>{
    if(actual===mode&&requested===mode)notice(times[mode].title)
  }).catch(e=>{console.error(e);notice('Could not load the sky')})
}
function show(which){
  if(panel.open&&!$(which).hidden){panel.close();return}
  stop();document.exitPointerLock?.();toggleSkies(false);hideHint()
  const guide=which==='guide'
  $('guide').hidden=!guide;$('controls').hidden=guide
  panel.setAttribute('aria-labelledby',guide?'map-title':'controls-title')
  if(guide)refreshMap()
  if(!panel.open)panel.showModal()
  panel.scrollTop=0;$('close').focus({preventScroll:true})
}
function travel(dest,name,walking,way){
  panel.close()
  stop();hideHint();setZoom(1);refresh()
  if(!walk.travel(dest,name,walking,way))notice('Choose a point on the walk')
  scene.focus()
}
function fullscreen(){
  if(document.fullscreenElement)document.exitFullscreen()
  else document.documentElement.requestFullscreen?.().catch(()=>notice('Fullscreen unavailable'))
}
function focusMouse(){
  if(document.pointerLockElement)document.exitPointerLock()
  else if(scene.requestPointerLock)scene.requestPointerLock()?.catch(()=>notice('Drag to look around'))
  else notice('Drag to look around')
}
function controls(){
  $('help').onclick=()=>show('controls');$('map').onclick=()=>show('guide')
  $('close').onclick=()=>panel.close()
  $('screen').onclick=fullscreen
  if(!document.fullscreenEnabled)$('screen').hidden=true
  $('reset').onclick=()=>travel(home)
  $('cancel').onclick=()=>{walk.cancel();scene.focus()}
  $('light').onclick=()=>toggleSkies(skies.hidden)
  for(const b of skies.querySelectorAll('button'))b.onclick=()=>chooseTime(b.dataset.time)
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
      if(skies.hidden)walk.cancel()
      else toggleSkies(false)
      return
    }
    if(!e.repeat){
      if(code==='KeyU'){toggleSkies(false);document.body.classList.toggle('quiet');scene.focus()}
      if(code==='KeyL'){
        const choices=Object.keys(times)
        chooseTime(choices[(choices.indexOf(requested)+1)%choices.length])
      }
      if(code==='KeyR'){camera.rotation.x=.055;setZoom(1);ui.interact();refresh()}
    }
    if(code==='Space'&&e.target.tagName!=='BUTTON'){
      e.preventDefault()
      if(!e.repeat){ui.interact();focusMouse()}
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
  addEventListener('resize',()=>{resize();refresh()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else refresh()})
}
let last=0,lastWind=0
function tick(t){
  const span=(t-last)*.001
  last=t
  if(document.hidden||panel.open)return
  const active=walk.step(Math.min(.083,span))
  adapt(span,active||dirty)
  if(!active&&!dirty&&(prefs.reduce||t-lastWind<65))return
  lastWind=t
  const {x,z}=camera.position
  if(!prefs.reduce){
    updateTrees(t*.001)
    if(x>71&&z<14)updateSpring(t*.001)
  }
  if(active||dirty){
    const label=locationName(x,z)
    if($('where').textContent!==label)$('where').textContent=label
    $('needle').setAttribute('transform','rotate('+((camera.rotation.y+PI/2-Math.atan2(4,5))*180/PI)+')')
  }
  draw();dirty=false
}
async function start(){
  prefs=preferences(refresh)
  camera.position.set(home[0],ground(home[0],home[1])+1.63,home[1])
  camera.rotation.set(home[3],home[2]-PI/2,0,'YXZ')
  await prepare(t=>$('phase').textContent=t)
  const route=navigation()
  walk=walker(camera,route,prefs,ui)
  resetGestures=gestures(walk,prefs,ui)
  refreshMap=makePlan(camera,route,travel)
  controls()
  walk.view(...home)
  tick(performance.now())
  window.pantiles={view:walk.view,renderer,camera,draw,slide,ground,route,places,walkTo:walk.walkTo,travel,setTime,getTime,
    get walking(){return walk.walking},get remaining(){return walk.remaining}}
  $('loading').style.opacity=0
  setTimeout(()=>$('loading').remove(),520)
  setTimeout(hideHint,11000)
  renderer.setAnimationLoop(tick)
}
start().catch(e=>{$('phase').innerText=e.message;console.error(e)})
