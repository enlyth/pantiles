import {getZoom,setZoom,resize} from './render.js'
import {mobile,smallScene} from './mobile.js'
import {clamp,hypot} from './core.js'

const $=id=>document.getElementById(id)
const defaults={speed:100,sensitivity:100,bob:100,volume:65,music:40,quality:'auto',reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,invert:false,people:true}
export function preferences(refresh){
  const prefs={...defaults}
  try{
    const saved=JSON.parse(localStorage.getItem('pantiles-prefs-v2'))
    if(saved){
      for(const key of Object.keys(defaults))if(typeof saved[key]===typeof defaults[key])prefs[key]=saved[key]
      prefs.bob=clamp(prefs.bob,0,145)
      for(const k of ['volume','music'])prefs[k]=clamp(prefs[k],0,100)
      prefs.speed=clamp(prefs.speed,55,175)
      prefs.sensitivity=clamp(prefs.sensitivity,35,190)
      if(!['auto','high','low'].includes(prefs.quality))prefs.quality='auto'
    }
  }catch{}
  function updateQuality(){
    resize(prefs.quality)
    $('quality-note').hidden=mobile||smallScene===(prefs.quality==='low')
  }
  function sync(){
    for(const [id,value] of Object.entries(prefs)){
      if(typeof value==='boolean')$(id).checked=value
      else $(id).value=value
      if(typeof value==='number')$(id+'-val').value=value+'%'
    }
    $('bob').disabled=prefs.reduce
    updateQuality();refresh()
  }
  function save(){
    try{localStorage.setItem('pantiles-prefs-v2',JSON.stringify(prefs))}catch{}
  }
  for(const [id,value] of Object.entries(defaults)){
    const el=$(id)
    el.oninput=()=>{
      if(typeof value==='number'){
        prefs[id]=el.valueAsNumber
        $(id+'-val').value=prefs[id]+'%'
      }else if(typeof value==='boolean')prefs[id]=el.checked
      else{
        prefs[id]=el.value
        updateQuality()
      }
      $('bob').disabled=prefs.reduce
      save();refresh()
    }
  }
  $('defaults').onclick=()=>{Object.assign(prefs,defaults);sync();save()}
  sync()
  return prefs
}

export function gestures(walk,prefs,ui){
  const scene=$('scene'),stick=$('stick'),points=new Map()
  let stickID=null,pending=false
  const captured=()=>document.pointerLockElement===scene
  function indicator(){
    document.body.classList.toggle('captured',captured())
    $('aim').hidden=!captured()
  }
  function leave(){
    pending=false
    if(captured())document.exitPointerLock()
    indicator();reset()
  }
  function fallback(){
    if(!pending)return
    pending=false
    if(!$('panel').open&&!captured())ui.notice(scene.requestPointerLock?
      'Drag to look around · Click to retry mouse capture':'Drag to look around')
  }
  function capture(){
    if(pending||captured())return
    scene.focus();ui.interact()
    pending=true
    if(!scene.requestPointerLock){fallback();return}
    try{scene.requestPointerLock()?.catch(fallback)}catch{fallback()}
  }
  function aim(){
    if(!walk.walkTo(innerWidth/2,innerHeight/2)){
      if(walk.walking)walk.cancel()
      else ui.notice('Aim at the ground to walk')
    }
  }
  function resetStick(){
    walk.stick.set(0,0);stickID=null
    stick.firstElementChild.style.transform=''
  }
  function reset(){
    points.clear();scene.style.cursor='';resetStick()
  }
  function moveStick(e){
    if(stickID!==e.pointerId)return
    const b=stick.getBoundingClientRect(),dx=e.clientX-b.x-b.width/2,dy=e.clientY-b.y-b.height/2
    const length=hypot(dx,dy)
    const amount=clamp((length-3)/34)/Math.max(1,length)
    walk.stick.set(dx*amount,dy*amount)
    stick.firstElementChild.style.transform='translate('+walk.stick.x*32+'px,'+walk.stick.y*32+'px)'
  }
  function look(dx,dy,locked){
    const base=locked?.0021:Math.min(.005,2.18/innerHeight)
    const reverse=prefs.invert?-1:1
    walk.look(dx,dy,base*prefs.sensitivity/100*reverse/getZoom())
  }
  function pinch(){
    const [a,b]=points.values()
    return Math.max(8,hypot(a.x-b.x,a.y-b.y))
  }
  scene.onpointerdown=e=>{
    if(e.button!==0)return
    if(e.pointerType==='mouse'){
      e.preventDefault()
      if(captured()){aim();return}
      if(e.shiftKey){ui.interact();walk.walkTo(e.clientX,e.clientY);return}
    }
    // Keep the press available for dragging if the browser refuses lock.
    // A successful lock releases pointer capture and clears the drag.
    scene.setPointerCapture(e.pointerId)
    points.set(e.pointerId,{x:e.clientX,y:e.clientY,total:0,t:performance.now()})
    if(e.pointerType==='mouse'){capture();return}
    if(points.size>1)for(const p of points.values())p.total=999
    scene.style.cursor='grabbing';ui.interact()
  }
  scene.onpointermove=e=>{
    const p=points.get(e.pointerId)
    if(!p||captured())return
    const d=points.size===2?pinch():0
    const dx=e.clientX-p.x,dy=e.clientY-p.y
    p.total+=hypot(dx,dy);p.x=e.clientX;p.y=e.clientY
    if(e.pointerType==='mouse'){
      if(!pending){scene.style.cursor='grabbing';look(dx,dy,true)}
    }else if(points.size===1)look(dx,dy,false)
    else if(d){setZoom(getZoom()*pinch()/d);ui.refresh()}
  }
  scene.onpointerup=e=>{
    const p=points.get(e.pointerId)
    if(p&&e.pointerType!=='mouse'&&p.total<6&&performance.now()-p.t<500&&!walk.walkTo(e.clientX,e.clientY))walk.cancel()
    release(e)
  }
  function release(e){
    points.delete(e.pointerId)
    if(!points.size)scene.style.cursor=''
  }
  scene.onpointercancel=scene.onlostpointercapture=release
  scene.addEventListener('wheel',e=>{
    e.preventDefault();ui.interact()
    const delta=e.deltaY*(e.deltaMode===1?20:e.deltaMode===2?120:1)
    setZoom(getZoom()*Math.exp(-clamp(delta,-120,120)*(e.ctrlKey?.009:.0015)))
    ui.refresh()
  },{passive:false})
  scene.oncontextmenu=e=>e.preventDefault()
  document.addEventListener('mousemove',e=>{
    if(captured()&&!$('panel').open&&(e.movementX||e.movementY))look(e.movementX,e.movementY,true)
  })
  document.addEventListener('pointerlockerror',fallback)
  document.addEventListener('pointerlockchange',()=>{
    const requested=pending
    pending=false;reset()
    if(captured()){
      if(!requested||$('panel').open||document.hidden){leave();return}
      ui.notice('Mouse look · Esc for cursor')
    }else walk.stop()
    indicator()
  })
  stick.onpointerdown=e=>{
    if(stickID!==null)return
    stickID=e.pointerId;stick.setPointerCapture(stickID)
    ui.interact();walk.cancel();moveStick(e)
  }
  stick.onpointermove=moveStick
  stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{if(stickID===e.pointerId)resetStick()}
  return {capture,leave,captured,reset,aim}
}
