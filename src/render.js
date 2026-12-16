import * as T from 'three'
import {graphicsBudget} from './textures.js'
import {pavingUniforms} from './paving.js'
import {daylight} from './daylight.js'
import {batch} from './batch.js'
import {upperRoom} from './upperRoom.js'
import {brickwork} from './brickwork.js'
import {finish} from './finish.js'
import {visibility} from './visibility.js'
import {reflections} from './pubMirror.js'
import {walkableWorld} from './world.js'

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
const composite=renderer.extensions.has('EXT_color_buffer_float') ? finish(renderer,camera) : scene=>renderer.render(scene,camera)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.02
let staticScene,lighting,filterScene,reflect,budget
const economy=()=>quality==='low'||quality==='auto'&&(compact||navigator.deviceMemory<=4)
export async function setTime(time){
  await lighting.set(time)
  draw()
  return lighting.current
}
export const getTime=()=>lighting.current
export async function prepare(ready,initial='day'){
  const illumination=daylight(renderer,scene,economy(),initial)
  ready('Building the promenade')
  await new Promise(r=>setTimeout(r,45))
  const {model,route}=walkableWorld()
  staticScene=batch(model)
  for(const {material} of staticScene.children){
    brickwork(material)
    if(material.userData.sash)upperRoom(material)
  }
  scene.add(staticScene)
  filterScene=visibility(staticScene,{trim:!window.pantilesCapture,
    multi:!window.pantilesCapture&&renderer.extensions.has('WEBGL_multi_draw')})
  reflect=reflections(renderer,scene,staticScene,filterScene)
  const deadline=performance.now()+25000
  const maps=new Set()
  for(const o of staticScene.children)for(const t of [o.material.map,o.material.normalMap,o.material.roughnessMap,pavingUniforms.wearMap.value])if(t&&!t.image)maps.add(t)
  while([...maps].some(t=>!t.image)){
    await new Promise(r=>setTimeout(r,40))
    if(performance.now()>deadline)break
  }
  ready('Setting the light')
  await new Promise(r=>setTimeout(r,45))
  budget=graphicsBudget(staticScene)
  budget(economy())
  lighting=await illumination
  lighting.attach(staticScene)
  return route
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
export function resize(mode=quality){
  if(mode!==quality)scale=1
  quality=mode
  budget?.(economy())
  lighting?.shadows(economy())
  const w=innerWidth,h=Math.max(1,innerHeight)
  camera.aspect=w/h
  setZoom(zoom)
  const max=mode==='high'?5200000:mode==='low'?1380000:3200000
  const cap=mode==='high'?2:mode==='low'?.93:compact?1.25:1.6
  const ratio=scale*Math.min(devicePixelRatio,cap,Math.sqrt(max/(w*h)))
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
  const mirror=reflect(camera,economy())
  // Shadows are cached across the precinct. Rebuild from all casters, even
  // at a corner where the eye and the sun see entirely different blocks.
  if(renderer.shadowMap.needsUpdate)filterScene.reveal()
  else filterScene(camera,occlusion)
  moving=mirror||filterScene.animated(camera.position)
  composite(scene,lighting.expose(camera.position),economy(),temporal)
}
resize()
