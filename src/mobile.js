// Decide once, before module-level textures and the first scene are created.
// Rotating a phone must not change the layout of an already loaded atlas.
export const mobile=typeof matchMedia==='function'&&!window.pantilesCapture&&
  matchMedia('(pointer:coarse), (hover:none) and (max-width:800px)').matches
export const mobileAssets=mobile&&!window.pantilesAssets

// Draw directly into the smaller backing store. Keep layout and UVs in the
// original coordinate system, including when more labels are added later.
export function artCanvas(w,h){
  const canvas=document.createElement('canvas')
  const small=mobile&&w*h>64*1024
  canvas.width=small?Math.ceil(w/2):w
  canvas.height=small?Math.ceil(h/2):h
  if(small)canvas.getContext('2d').scale(canvas.width/w,canvas.height/h)
  return canvas
}
