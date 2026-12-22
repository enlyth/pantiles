import * as T from 'three'

// Keep overhead cover separate from the solid outlines on the walking map.
// Some roofs are built before their parent is placed in the street.
const roofs=[]
export const shelterMap={value:null}
const scale=8,left=-96,back=-32,width=256,depth=128
export const shelterUV=`(xz-vec2(${left}.,${back}.))/vec2(${width}.,${depth}.)`
export function sheltered(x,z){
  const mask=shelterMap.value?.image
  return mask&&mask.data[Math.floor((z-back)*scale)*mask.width+Math.floor((x-left)*scale)]>127
}
export function resetRoofs(){roofs.length=0}
export function cover(parent,points){
  roofs.push({parent,points})
  return points
}
export function coverRect(parent,l,r,b,f){
  cover(parent,[[l,b],[r,b],[r,f],[l,f]])
}

export function buildShelter(footprints){
  const canvas=document.createElement('canvas')
  const w=canvas.width=width*scale,h=canvas.height=depth*scale
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.setTransform(scale,0,0,scale,-left*scale,-back*scale)
  ctx.lineWidth=.24 // Seal sub-pixel gaps where adjoining roof panels meet.
  ctx.lineJoin='round'
  function fill(points){
    ctx.beginPath()
    for(const [x,z] of points)ctx.lineTo(x,z)
    ctx.closePath();ctx.fill();ctx.stroke()
  }
  footprints.forEach(fill)
  const v=new T.Vector3()
  for(const {parent,points} of roofs){
    parent.updateWorldMatrix(true,false)
    fill(points.map(([x,z])=>{
      v.set(x,0,z).applyMatrix4(parent.matrixWorld)
      return [v.x,v.z]
    }))
  }
  resetRoofs()
  const rgba=ctx.getImageData(0,0,w,h).data,alpha=new Uint8Array(w*h)
  for(let i=0;i<alpha.length;i++)alpha[i]=rgba[4*i+3]
  const map=new T.DataTexture(alpha,w,h,T.RedFormat)
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  shelterMap.value?.dispose()
  shelterMap.value=map
}
