import {DefaultLoadingManager,ImageLoader} from 'three'
import LightWorker from './lightWorker.js?worker&inline'
import {fields,tiles} from './lightData.js'
import {rooms} from './lightVolumes.js'

// Resolve against the page, including the portable file's blob table.
// The worker itself may be running from a blob with no relative URLs.
const resolve=name=>new URL(DefaultLoadingManager.resolveURL('./lighting/'+name),document.baseURI).href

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

export async function loadFields(){
  const names=['irradiance',...Object.keys(rooms)]
  const urls=Object.fromEntries(names.map(n=>[n,resolve(n+'.bin')]))
  return await background({urls})??fields(urls)
}

export async function loadTiles(mode,columns,count,signal){
  const url=resolve('glass-'+mode+'.webp')
  if(window.OffscreenCanvas&&window.createImageBitmap){
    const data=await background({url,columns,count},signal)
    if(signal?.aborted)return
    if(data)return data
  }
  const image=await new ImageLoader().loadAsync(url)
  if(!signal?.aborted)return tiles(image,document.createElement('canvas'),columns,count)
}
