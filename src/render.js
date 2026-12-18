import * as T from 'three'
import {mobile,mobileAssets} from './mobile.js'
import {graphicsBudget} from './textures.js'
import {enablePredecode} from './images.js'
import {pavingUniforms} from './paving.js'
import {daylight} from './daylight.js'
import {batch} from './batch.js'
import {mountActions} from './actions.js'
import {upperRoom} from './upperRoom.js'
import {brickwork} from './brickwork.js'
import {distantView} from './distantView.js'
import {enclosure} from './venues.js'
import {finish} from './finish.js'
import {visibility} from './visibility.js'
import {reflections} from './pubMirror.js'
import {prepareTrees,treeStage} from './trees.js'
import {context,loadTerraces} from './context.js'
import {worldSteps} from './world.js'
import {navigation} from './ground.js'

function createRenderer(){
  // The HDR target already does multisampling, so a second multisampled
  // buffer on the canvas would only anti-alias a full-screen rectangle.
  const canvas=document.getElementById('scene')
  try{
    const context=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'high-performance'})
    // Reserve floating point precision for distant mouldings and sign faces.
    // On devices without clip control distribute precision logarithmically.
    const reversedDepthBuffer=!!context?.getExtension('EXT_clip_control')&&
      !!context.getExtension('EXT_color_buffer_float')&&
      context.getInternalformatParameter(context.RENDERBUFFER,context.DEPTH_COMPONENT32F,context.SAMPLES).includes(4)
    return new T.WebGLRenderer({canvas,context,antialias:false,powerPreference:'high-performance',reversedDepthBuffer,
      logarithmicDepthBuffer:!reversedDepthBuffer})
  }
  catch(error){
    const phase=document.getElementById('phase')
    if(phase)phase.textContent='WebGL 2 is unavailable. Enable hardware acceleration to explore the walk.'
    throw error
  }
}
export const renderer=createRenderer()
export const camera=new T.PerspectiveCamera(64,1,.113,310),scene=new T.Scene()
camera.rotation.order='YXZ'
const compact=matchMedia('(max-width:800px), (pointer:coarse)').matches
const fast=()=>quality==='fast'||quality==='turbo'
const composite=renderer.extensions.has('EXT_color_buffer_float') ? finish(renderer,camera,fast) : scene=>renderer.render(scene,camera)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.02
let distanceLayer,staticScene,lighting,filterScene,reflect,budget
const economy=()=>mobile||quality==='low'||quality==='auto'&&(compact||navigator.deviceMemory<=4)
export async function setTime(time){
  await lighting.set(time)
  if(lighting.current===time)draw()
  return lighting.current
}
export const getTime=()=>lighting.current
// Give the browser a turn to paint between synchronous sections of the
// town. Timers also let preparation finish in an inactive tab.
const paint=()=>new Promise(resolve=>setTimeout(resolve,16))
async function buildScene(ready){
  const trees=prepareTrees()
  const bake=!!window.pantilesCapture
  const terraces=bake?null:loadTerraces().catch(error=>{
    console.warn('Regenerating terraces locally',error)
    return null
  })
  const steps=worldSteps({terraces:bake})
  let step=steps.next(),percent=5
  while(!step.done){
    ready('Building the promenade',percent,step.value)
    await paint()
    if(step.value===treeStage)await trees
    step=steps.next()
    percent+=4
  }
  ready('Mapping the walk',38,'Paths, steps and doorways')
  await paint()
  const model=step.value,route=navigation()
  ready('Preparing the buildings',41,'Grouping surfaces for drawing')
  await paint()
  const outer=await terraces
  if(!bake&&!outer)model.add(context({details:false}))
  staticScene=batch(model)
  const props=mountActions(model,scene)
  if(outer)staticScene.add(...outer)
  for(const {material} of staticScene.children){
    brickwork(material)
    if(material.userData.sash)upperRoom(material)
  }
  scene.add(staticScene)
  filterScene=visibility(staticScene,{props,fast,economy,adaptive:()=>quality==='auto',trim:!window.pantilesCapture,
    multi:!mobile&&!window.pantilesCapture&&renderer.extensions.has('WEBGL_multi_draw')})
  reflect=reflections(renderer,scene,staticScene,filterScene)
  return route
}
export async function prepare(ready,initial='day',populate){
  enablePredecode(!economy()&&!window.pantilesCapture)
  // Percentages weight completed work, not elapsed time or network bytes.
  // Lighting downloads run concurrently with geometry and image decoding.
  const pending=new Set(['sky','indirect light','window reflections'])
  let waiting=false
  function lightProgress(){
    ready('Setting the light',69-3*pending.size,pending.size?
      'Loading '+[...pending].join(', '):'Applying lighting and reflections')
  }
  const illumination=daylight(renderer,scene,economy(),initial,name=>{
    pending.delete(name)
    if(waiting)lightProgress()
  })
  const route=await buildScene(ready)
  const deadline=performance.now()+25000
  const maps=new Set()
  for(const {material:m} of staticScene.children){
    for(const t of [m.map,m.normalMap,m.roughnessMap,m.emissiveMap,pavingUniforms.wearMap.value]){
      if(t&&!t.isCanvasTexture&&!t.isDataTexture)maps.add(t)
    }
  }
  const total=maps.size
  let previous=-1
  while(maps.size){
    for(const t of maps)if(t.image)maps.delete(t)
    if(previous!==maps.size){
      previous=maps.size
      const count=total-maps.size
      ready('Loading textures',48+Math.floor(11*count/total),count+' of '+total+' images ready')
    }
    if(!maps.size||performance.now()>deadline)break
    await new Promise(r=>setTimeout(r,40))
  }
  waiting=true
  lightProgress()
  await paint()
  if(!mobileAssets){
    budget=graphicsBudget(staticScene)
    budget(economy())
  }
  lighting=await illumination
  waiting=false
  // Moving meshes stay out of static batches but share the town's
  // indirect lighting and the initial shader compilation pass.
  await populate?.(scene,route)
  lighting.attach(scene)
  if(!window.pantilesCapture){
    ready('Preparing the first walk',71,'Drawing shadows across the promenade')
    await paint()
    await warmScene(ready)
    ready('Opening The Pantiles',98,'Drawing your first view')
    await paint()
  }
  return route
}

// Compiling alone leaves images, vertex arrays and driver pipelines
// until the first time an object is visible. Submit one tiny frame with
// the same depth, sample count and colour format as the live view.
async function warmScene(ready){
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  const target=hdr?new T.WebGLRenderTarget(4,4,{
    type:T.HalfFloatType,samples:economy()||fast()?0:4,
    depthTexture:new T.DepthTexture(4,4,renderer.capabilities.reversedDepthBuffer?T.FloatType:T.UnsignedIntType)
  }):null
  const culled=[],hidden=[]
  const previous=renderer.getRenderTarget()
  filterScene.reveal()
  try{
    if(!mobile)scene.traverse(o=>{
      if(o.isMesh&&o.frustumCulled){culled.push(o);o.frustumCulled=false}
    })
    lighting.renderShadows()
    renderer.setRenderTarget(target)
    ready('Preparing the first walk',76,'Compiling shaders')
    await paint()
    const compiled=renderer.compileAsync(scene,camera)
    const programs=renderer.info.programs
    let reported=0
    const timer=setInterval(()=>{
      const count=programs.filter(p=>p.isReady?.()).length
      if(count>reported){
        reported=count
        ready('Preparing the first walk',76+Math.floor(18*count/programs.length),
          count+' of '+programs.length+' shaders ready')
      }
    },100)
    try{await compiled}finally{clearInterval(timer)}
    // Keep parallel shader compilation, but don't force all the hidden
    // shop interiors and their artwork onto a phone's GPU at startup.
    if(mobile)return
    ready('Preparing the first walk',95,'Preparing materials and textures')
    await paint()
    // Include the moving cast in this tiny colour pass. Cars, pigeons and
    // drifting leaves may otherwise need their first upload during a turn.
    scene.traverse(o=>{
      if(!o.visible){hidden.push(o);o.visible=true}
    })
    renderer.render(scene,camera)
  }finally{
    for(const o of hidden)o.visible=false
    for(const o of culled)o.frustumCulled=true
    renderer.setRenderTarget(previous)
    target?.dispose()
  }
  // Give queued driver work time to finish behind the loading screen.
  // Poll without blocking input or waiting for an animation frame in a
  // background tab.
  const gl=renderer.getContext(),fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  if(!fence)return
  gl.flush()
  try{
    while(!gl.isContextLost()&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED){
      await new Promise(resolve=>setTimeout(resolve,8))
    }
  }finally{gl.deleteSync(fence)}
}
let quality='auto',scale=1,zoom=1
let elapsed=0,frames=0,warmup=18
export const getZoom=()=>zoom
export function setZoom(value){
  zoom=T.MathUtils.clamp(value,.74,2.75)
  const base=camera.aspect<.9?77:64
  camera.fov=2*Math.atan(Math.tan(base*Math.PI/360)/zoom)*180/Math.PI
  camera.updateProjectionMatrix()
}
const viewport=new T.Vector2()
export function resize(mode=quality){
  if(mode!==quality)scale=1
  quality=mode
  budget?.(economy())
  lighting?.shadows(economy())
  const {clientWidth:w,clientHeight:h}=renderer.domElement
  if(!w||!h)return
  const full=mode==='high'||fast()
  const max=full?5200000:mode==='low'?1380000:3200000
  const cap=full?2:mode==='low'?.93:compact?1.25:1.6
  const ratio=scale*Math.min(devicePixelRatio,cap,Math.sqrt(max/(w*h)))
  // Window and ResizeObserver notifications can describe the same layout.
  // Setting the canvas size again would clear its drawing buffer.
  renderer.getSize(viewport)
  if(viewport.x===w&&viewport.y===h&&renderer.getPixelRatio()===ratio&&camera.aspect===w/h)return
  camera.aspect=w/h
  setZoom(zoom)
  renderer.setDrawingBufferSize(w,h,ratio)
  elapsed=frames=0;warmup=18
}
// Adjust only after sustained motion. Idle frames, loading and jumps must
// not push the viewer towards a lower resolution.
export function adapt(dt,active){
  if(quality!=='auto')return
  if(!active||dt>.125){frames=elapsed=0;return}
  if(warmup>0){warmup--;return}
  frames++;elapsed+=dt
  if(elapsed<1.6)return
  const fps=frames/elapsed,old=scale
  if(fps<29)scale=Math.max(.65,scale-.16)
  else if(fps>54)scale=Math.min(1,scale+.08)
  elapsed=frames=0
  if(Math.abs(old-scale)>.02)resize()
}
let moving=true
export function needsRedraw(){return moving||lighting.adjusting}
export function draw(occlusion=true,temporal=false){
  // The sun needs the whole precinct, even at a corner where the eye
  // sees only one room. Keep the first colour frame on the same visibility
  // rules as the next, including after changing light or graphics quality.
  if(renderer.shadowMap.needsUpdate){
    distanceLayer?.reset()
    temporal=false
    filterScene.reveal()
    lighting.renderShadows()
  }
  const mirror=reflect(camera,economy())
  const cached=quality==='turbo'&&renderer.extensions.has('EXT_color_buffer_float')&&
    occlusion&&!mirror&&enclosure(camera.position.x,camera.position.z)<.15
  if(cached){
    distanceLayer??=distantView(renderer,scene,staticScene,camera,filterScene)
    distanceLayer.render()
  }else{
    distanceLayer?.reset(quality!=='turbo')
    filterScene(camera,occlusion)
  }
  moving=mirror||filterScene.animated(camera.position)
  try{composite(scene,lighting.expose(camera.position),economy(),temporal)}
  finally{if(cached)distanceLayer.end()}
}
resize()
