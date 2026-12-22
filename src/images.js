import {FileLoader,ImageLoader,Texture} from 'three'
import {economical,savedQuality} from './mobile.js'

const images=new ImageLoader()
const files=new FileLoader().setResponseType('blob')
const originals=new WeakMap()
// Some materials request images at module scope, so settle this before
// they load. A module waiting for a mesh can hold up prepare() for longer.
const predecode=typeof window!=='undefined'&&!window.pantilesCapture&&
  typeof createImageBitmap==='function'&&!economical(savedQuality())

// Resampling the flipped upload instead of the source gives different
// results on foliage and brickwork in Performance mode.
export const originalImage=image=>originals.get(image)??image

export function loadTexture(url){
  const texture=new Texture()
  const ready=image=>{
    texture.image=image
    texture.needsUpdate=true
  }
  const fallback=()=>images.load(url,ready)
  if(!predecode)fallback()
  else files.load(url,decode,undefined,fallback)
  return texture

  async function decode(blob){
    const local=URL.createObjectURL(blob)
    try{
      // Feed the decoder compressed bytes so it can run off the main
      // thread. The original image uses the same download, ready for
      // later resizing or a graphics context reset.
      const upload=createImageBitmap(blob,{imageOrientation:'flipY',premultiplyAlpha:'none'})
        .catch(()=>null)
      const image=await images.loadAsync(local)
      const bitmap=await upload
      if(!bitmap){ready(image);return}
      originals.set(bitmap,image)
      texture.onUpdate=()=>{
        if(texture.image===bitmap)texture.image=image
        texture.onUpdate=null
        bitmap.close()
      }
      ready(bitmap)
    }catch{fallback()}
    finally{URL.revokeObjectURL(local)}
  }
}
