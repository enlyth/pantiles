import {defaultQuality,getZoom,setZoom,resize} from './render.js'
import {mobile,smallScene} from './mobile.js'
import {clamp,hypot} from './core.js'

const $=id=>document.getElementById(id)
const defaults={speed:100,sensitivity:100,bob:100,volume:65,music:40,quality:defaultQuality,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,invert:false,people:true,alone:false}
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
      if(!['auto','high','fast','turbo','low'].includes(prefs.quality))prefs.quality=defaultQuality
    }
  }catch{}
  function updateQuality(){
    resize(prefs.quality)
    $('quality-note').hidden=mobile||smallScene===(prefs.quality==='low')
  }
  function dependencies(){
    $('bob').disabled=prefs.reduce
    $('people').disabled=prefs.alone
    $('people').checked=prefs.people&&!prefs.alone
    $('alone-note').hidden=!prefs.alone
  }
  function sync(){
    for(const [id,value] of Object.entries(prefs)){
      if(typeof value==='boolean')$(id).checked=value
      else $(id).value=value
      if(typeof value==='number')$(id+'-val').value=value+'%'
    }
    dependencies()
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
      dependencies()
      save();refresh()
    }
  }
  $('defaults').onclick=()=>{Object.assign(prefs,defaults);sync();save()}
  sync()
  return prefs
}

export function gestures(walk,prefs,ui){
  const scene=$('scene'),stick=$('stick'),points=new Map()
  let stickID=null,pending=null,rawMotion=false,lastMotion=-Infinity
  const captured=()=>document.pointerLockElement===scene
  function indicator(){
    document.body.classList.toggle('captured',captured())
    $('aim').hidden=!captured()
  }
  function leave(){
    pending=null
    if(captured())document.exitPointerLock()
    indicator();reset()
  }
  function fallback(request){
    if(pending!==request)return
    pending=null
    if($('panel').open||captured()||document.hidden)return
    // Drag capture and pointer lock must never compete for the same press.
    // The button may already be up when the browser rejects the request.
    if(request.press)startDrag(request.press)
    ui.notice(scene.requestPointerLock?
      'Drag to look around · Click to retry mouse capture':'Drag to look around')
  }
  function capture(press){
    if(pending||captured())return
    scene.focus();ui.interact()
    const request=pending={press,legacy:false}
    // Prefer relative device motion. On Windows the adjusted path can
    // hit a screen edge and report the cursor warp as a large turn.
    function lock(raw){
      function failed(error){
        if(pending!==request)return
        if(raw&&error?.name==='NotSupportedError')lock(false)
        else fallback(request)
      }
      try{
        const result=raw?scene.requestPointerLock({unadjustedMovement:true}):scene.requestPointerLock()
        request.legacy=!result
        result?.catch(failed)
      }catch(error){failed(error)}
    }
    if(scene.requestPointerLock)lock(true)
    else fallback(request)
  }
  function aim(){
    if(ui.use(innerWidth/2,innerHeight/2))return
    if(!walk.walkTo(innerWidth/2,innerHeight/2)){
      if(walk.walking)walk.cancel()
      else ui.notice('Aim at the ground to walk')
    }
  }
  function resetStick(){
    walk.setStick(0,0);stickID=null
    stick.style.removeProperty('--run')
    stick.firstElementChild.style.transform=''
  }
  function reset(){
    points.clear();scene.style.cursor='';resetStick()
  }
  function moveStick(e){
    if(stickID!==e.pointerId)return
    const b=stick.getBoundingClientRect(),dx=e.clientX-b.x-b.width/2,dy=e.clientY-b.y-b.height/2
    const length=hypot(dx,dy),radius=b.width/2
    const reach=clamp((length-3)/(radius-3))
    const scale=reach/Math.max(1,length)
    const x=dx*scale,y=dy*scale,travel=radius-stick.firstElementChild.offsetWidth/2
    stick.firstElementChild.style.transform='translate('+x*travel+'px,'+y*travel+'px)'
    stick.style.setProperty('--run',walk.setStick(x,y))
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
  function startDrag(e){
    try{scene.setPointerCapture(e.pointerId)}catch{return}
    if(scene.hasPointerCapture(e.pointerId))
      points.set(e.pointerId,{x:e.clientX,y:e.clientY,total:0,t:performance.now()})
  }
  // If Safari magnifies the page, let it handle the next pinch until
  // the full viewport is visible again. Otherwise the camera eats it.
  const viewport=window.visualViewport
  function pageZoom(){
    const zoomed=viewport.scale>1.01
    if(zoomed)reset()
    document.body.classList.toggle('page-zoomed',zoomed)
  }
  if(mobile&&viewport){
    viewport.addEventListener('resize',pageZoom)
    pageZoom()
  }
  scene.onpointerdown=e=>{
    if(e.button!==0||document.body.classList.contains('page-zoomed'))return
    if(e.pointerType==='mouse'){
      e.preventDefault()
      if(captured())aim()
      else if(e.shiftKey){ui.interact();walk.walkTo(e.clientX,e.clientY)}
      else capture(e)
      return
    }
    startDrag(e)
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
      scene.style.cursor='grabbing';look(dx,dy,true)
    }else if(points.size===1)look(dx,dy,false)
    else if(d){setZoom(getZoom()*pinch()/d);ui.refresh()}
  }
  scene.onpointerup=e=>{
    const p=points.get(e.pointerId)
    if(p&&e.pointerType!=='mouse'&&p.total<6&&performance.now()-p.t<500&&
      !ui.use(e.clientX,e.clientY)&&!walk.walkTo(e.clientX,e.clientY))walk.cancel()
    release(e)
  }
  function release(e){
    if(pending?.press?.pointerId===e.pointerId)pending.press=null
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
  function lockedMove(e){
    if(!captured()||$('panel').open)return
    const {movementX:dx,movementY:dy,timeStamp}=e
    if(!dx&&!dy)return
    // Raw updates precede coalesced mousemoves. Use just one stream per
    // lock, falling back to mousemove until we see real relative motion.
    if(e.type==='pointerrawupdate'){
      if(e.pointerType!=='mouse')return
      rawMotion=true
    }else if(rawMotion)return
    if(performance.now()-timeStamp>150)return
    // A recenter after capture or a pause can arrive as a single
    // screen-sized delta. Don't limit continuous turns or queue a catch-up.
    const resumed=timeStamp-lastMotion>150
    lastMotion=timeStamp
    if(resumed&&Math.max(Math.abs(dx),Math.abs(dy))>256)return
    look(dx,dy,true)
  }
  document.addEventListener('mousemove',lockedMove)
  // A rejected raw request also fires an error event, sometimes after
  // the regular request has started. Only legacy requests need the event.
  document.addEventListener('pointerlockerror',()=>{if(pending?.legacy)fallback(pending)})
  document.addEventListener('pointerlockchange',()=>{
    const requested=pending
    pending=null;rawMotion=false;lastMotion=-Infinity;reset()
    if(captured()){
      if(!requested||$('panel').open||document.hidden){leave();return}
      document.addEventListener('pointerrawupdate',lockedMove)
      ui.notice('Mouse look · Esc for cursor')
    }else{
      document.removeEventListener('pointerrawupdate',lockedMove)
      walk.stop()
    }
    indicator()
  })
  stick.onpointerdown=e=>{
    if(stickID!==null||document.body.classList.contains('page-zoomed'))return
    stickID=e.pointerId;stick.setPointerCapture(stickID)
    ui.interact();walk.cancel();moveStick(e)
  }
  stick.onpointermove=moveStick
  stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{if(stickID===e.pointerId)resetStick()}
  return {capture,leave,captured,reset,aim}
}
