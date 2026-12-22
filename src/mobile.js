// Decide once, before module-level textures and the first scene are created.
// Rotating a phone must not change the layout of an already loaded atlas.
export const mobile=typeof matchMedia==='function'&&!window.pantilesCapture&&
  matchMedia('(pointer:coarse), (hover:none) and (max-width:800px)').matches
// Asset resolution is fixed for the visit. A quality switch still updates
// visibility, shading and drawing resolution immediately.
export function savedQuality(){
  try{return JSON.parse(localStorage.getItem('pantiles-prefs-v2'))?.quality}
  catch{return undefined}
}
export const compactScreen=typeof matchMedia==='function'&&matchMedia('(max-width:800px), (pointer:coarse)').matches
// Whether a rendering choice uses half-size textures and lighter shading.
export const economical=quality=>mobile||quality==='low'||
  quality==='auto'&&(compactScreen||navigator.deviceMemory<=4)
export const smallScene=typeof window!=='undefined'&&!window.pantilesCapture&&(mobile||savedQuality()==='low')
export const mobileAssets=mobile&&!window.pantilesAssets
export const smallLighting=smallScene&&!window.pantilesAssets

// Draw directly into the smaller backing store. Keep layout and UVs in the
// original coordinate system, including when more labels are added later.
// Set readBack where pixels are read on the CPU. A canvas on the graphics
// card would stall until the device has caught up.
export function artCanvas(w,h,readBack=false){
  const canvas=document.createElement('canvas')
  const small=smallScene&&w*h>64*1024
  canvas.width=small?Math.ceil(w/2):w
  canvas.height=small?Math.ceil(h/2):h
  if(readBack)canvas.getContext('2d',{willReadFrequently:true})
  if(small)canvas.getContext('2d').scale(canvas.width/w,canvas.height/h)
  return canvas
}
