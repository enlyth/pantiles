import {DefaultLoadingManager,ImageLoader} from 'three'
import LightWorker from './lightWorker.js?worker&inline'
import {fields,tiles} from './lightData.js'
import {rooms} from './lightVolumes.js'
import {smallLighting} from './mobile.js'
import './assets.js'

// Resolve against the page, including the portable file's blob table.
// The worker itself may be running from a blob with no relative URLs.
const resolve=(name,small=false)=>new URL(DefaultLoadingManager.resolveURL(
  (small?'./mobile/lighting/':'./lighting/')+name),document.baseURI).href

// A short-lived worker releases its decode buffers between changes of
// light. The transferred arrays stay resident for graphics recovery.
async function background(request,signal){
  if(!window.Worker||window.pantilesCapture)return
  let worker,abort
  try{
    worker=new LightWorker()
    return await new Promise((resolve,reject)=>{
      worker.onmessage=({data})=>data.error?reject(Error(data.error)):resolve(data)
      worker.onerror=event=>{event.preventDefault();reject(event.message)}
      worker.onmessageerror=reject
      abort=()=>resolve(null)
      signal?.addEventListener('abort',abort,{once:true})
      worker.postMessage(request)
    })
  }catch(error){
    console.warn('Using the main thread for lighting',error)
  }finally{
    if(abort)signal?.removeEventListener('abort',abort)
    worker?.terminate()
  }
}

// Unpack in the background while the page is still loading its meshes.
let early
export function prefetchFields(){
  if('DecompressionStream' in window)early=requestFields()
  early?.catch(()=>{})
}
export function loadFields(){
  const request=early
  early=undefined
  return request?.catch(requestFields)??requestFields()
}
async function requestFields(){
  const urls={irradiance:resolve('irradiance.bin')}
  if(smallLighting)urls.atlas=resolve('rooms.bin',true)
  else for(const name of Object.keys(rooms))urls[name]=resolve(name+'.bin')
  return await background({urls})??fields(urls)
}

export async function loadTiles(mode,columns,count,signal){
  const url=resolve('glass-'+mode+'.webp',smallLighting)
  if(window.OffscreenCanvas&&window.createImageBitmap){
    const data=await background({url,columns,count},signal)
    if(signal?.aborted)return
    if(data)return data
  }
  const image=await new ImageLoader().loadAsync(url)
  if(!signal?.aborted)return tiles(image,document.createElement('canvas'),columns,count)
}
