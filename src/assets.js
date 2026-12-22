import {DefaultLoadingManager} from 'three'
import assetUrls from 'virtual:site-assets'
// Only the portable build supplies an in-memory asset table.
if(typeof window!=='undefined'&&window.pantilesAssets){
  DefaultLoadingManager.setURLModifier(url=>{
    const entry=window.pantilesAssets[url]
    if(!entry)return url
    if(typeof entry==='string')return entry
    const [type,id]=entry,source=document.getElementById(id)
    if(!source)throw Error('Offline asset missing '+url)
    let bytes
    if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(source.textContent)
    else{
      const raw=atob(source.textContent)
      bytes=new Uint8Array(raw.length)
      for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
    }
    source.remove()
    return window.pantilesAssets[url]=URL.createObjectURL(new Blob([bytes],{type}))
  })
}else{
  DefaultLoadingManager.setURLModifier(url=>assetUrls[url]??url)
}

const early=new Map()
async function download(path,options){
  const response=await fetch(DefaultLoadingManager.resolveURL(path),options)
  if(!response.ok)throw Error('Missing asset '+path)
  return response.arrayBuffer()
}
// Modules that await a mesh run one after another. Request all of their
// files up front so a slow connection pays for a single round trip.
export function preload(path){
  const pending=download(path,{priority:'high'})
  pending.catch(()=>{}) // The module that needs it asks again.
  early.set(path,pending)
}
// The hosted build compresses some files that are plain in public/, so
// look at the gzip signature instead of trusting the name.
export async function loadBytes(path){
  const pending=early.get(path)
  early.delete(path)
  const data=await (pending?.catch(()=>download(path))??download(path))
  const [a,b]=new Uint8Array(data,0,Math.min(2,data.byteLength))
  if(a!==0x1f||b!==0x8b)return data
  return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
