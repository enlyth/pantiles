import {smallScene} from './mobile.js'
import {originalImage} from './images.js'

// Keep the full source for switching back to the high-detail setting. For
// slower hardware, upload one lower mip as the base level once per image.
// Leave signs and small illustrations legible, especially on narrow screens.
export function graphicsBudget(world){
  const targets=new Map()
  for(const o of world.children){
    for(const key of ['map','normalMap','roughnessMap','emissiveMap']){
      const map=o.material[key],image=map?.image
      if(!image||map.isDataTexture||targets.has(map))continue
      const size=image.width*image.height
      if(map.isCanvasTexture?smallScene||size<=64*1024:size<768*512)continue
      targets.set(map,originalImage(image))
    }
  }
  let low=false
  return enabled=>{
    if(low===enabled)return
    low=enabled
    for(const [map,source] of targets){
      let image=source
      if(enabled){
        image=document.createElement('canvas')
        image.width=Math.ceil(source.width/2)
        image.height=Math.ceil(source.height/2)
        const ctx=image.getContext('2d')
        ctx.imageSmoothingQuality='high'
        ctx.drawImage(source,0,0,image.width,image.height)
      }
      map.dispose()
      map.image=image
      map.needsUpdate=true
    }
  }
}
