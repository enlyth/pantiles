import {loadTiles} from './loadLighting.js'
import * as T from 'three'
import {probeGrid,columnFloats,columnsLimit} from './probeGrid.js'

// One local environment for each stretch of street, in metres. Each row
// holds a capture position, then the half extents of its parallax box.
export const probes=[
  [65.1,3.96,-1.71,13,3,8.2],
  [47.25,3.62,-.27,12,2.8,7.1],
  [33.4,3.872,-2.29,14,2.4,8.06],
  [17.38,4.2,-1.54,12,2.7,7.6],
  [-.72,4.2,-2.23,13,2.56,8.5],
  [-26.6,4.65,.35,14,2.6,10.6],
  [-46.71,5.19,1.48,16,2.7,10.6],
  [-67,4.8,1.19,16,2.35,10.1],
  [82.69,2.87,1.65,13,2.6,9.2],
  [94.53,1.95,13.16,10,2.38,6],
  [60.74,2.061,23.38,12,2.421,3.2],
  [36.8,2.34,16.73,12,2.2,6.88],
  [20.08,2.38,21.42,11,2.2,2.81],
  [6.06,2.21,20.96,12,2.13,3.74],
  [-19.74,2.54,17.65,15,2.46,7.6],
  [-52.79,2.62,14.51,17,2.58,6.28],
  [7.8,2.17,29,2.29,1.97,7.86],
  [10.424,2.354,40.66,2.65,2.19,7.21],
  [8.468,2.07,55.62,2.47,1.93,7.95],
  [4.71,2.38,68.06,10.7,2.02,7.12],
  [-6.74,2.37,66.78,9.13,2.31,7.51],
  [-14.399,1.582,66.784,4.11,1.964,3.95],
  [-25.85,1.49,72.86,10.2,1.93,2.52],
  [-40.5,1.81,60,6.3,2.84,13.68],
  [-38.6,1.78,45.67,7.24,2.61,7.68],
  [-61,1.16,43.95,14.1,2.25,7.23],
  [-80.09,2.45,20,7.3,2.55,18],
  [87.5,2.176,7.61,8.4,2.4,8.6],
  [-20.406,4.614,-11.553,2.46,2.15,5.61],
  [73.241,4.141,-10.24,2.233,2.326,6.8],
  [86.622,2.949,-8.214,2.281,1.76,5.84],
  [39.711,2.967,10.539,4.3,2.034,9.557],
  [84.679,1.44,19.572,2.136,2.106,7.89],
  [-37.996,1.421,66.392,4.72,2.275,6.523],
  [-54.314,2.936,75.817,13.664,2.217,6.743],
  [-81.13,3.904,-2.867,6.037,1.917,5.546],
  // Pub interiors. Measured relative to the finished timber floor.
  [-22.302,1.22,67.67,3.879,1.538,2.89],
  [-27.31,1.124,66.782,2.934,1.442,3.619],
  [-31.95,1.193,65.101,1.611,1.565,2.989],
  [-23.89,1.22,65.54,2.651,1.538,2.45],
  [52.559,1.486,32.165,2.356,2.169,7.963],
  [75.723,1.527,25.711,9.266,2.49,3.337],
  [86.188,1.288,27.886,4.436,2.312,3.892],
  [24.085,4.428,75.317,5.678,1.941,4.43],
  // No. 37 main aisle / till, raised china room and double bow showroom.
  [8.367,2.87,6.645,2.35,1.42,2.89],
  [11.712,2.87,7.524,2.41,1.42,3.15],
  [15.498,3.236,8.305,1.7,1.2,2.7],
  [19.256,2.966,7.431,2.28,1.44,3.05],
  [22.405,2.966,7.262,1.34,1.44,3.08],
  // No. 22 vestibule / sales counters / passport and printing desk.
  [67.521,3.085,-10.618,3.78,1.52,3.41],
  [67.93,3.085,-13.842,3.71,1.52,4.39],
  [68.413,3.085,-17.661,3.66,1.52,2.26],
  // Hattons, the Duke's public bar and snug, and the Fish Market.
  [23.124,3.58,-13.39,3.02,1.50,3.06],
  [23.083,3.58,-17.89,3.02,1.50,3.37],
  [46.917,2.685,10.111,3.16,1.482,4.58],
  [45.658,2.626,14.917,3.11,1.472,2.533],
  [33.734,2.572,12.169,3.234,1.594,4.018],
  // Under the arcade beside the café screens.
  [18.09,3.78,-8.637,9.26,1.745,2.36],
  // Mad Dog taproom. The bar and the book-lined snug are below the shops.
  [2.53,.94,8.81,1.99,1.34,1.86],
  [6.68,.94,14.19,3.81,1.34,2.05],
  [11.55,.94,13.88,2.06,1.34,2.29],
  // The Ragged Trousers and The Wine Rooms, each deeper than four bays.
  [9.916,3.7,-13.152,2.211,1.578,2.87],
  [9.03,3.7,-17.325,1.31,1.578,2.626],
  [9.82,3.7,-21.577,2.161,1.578,2.614],
  [17.739,3.68,-13.269,.902,1.58,2.901],
  [19.293,3.68,-18.204,.646,1.58,3.105],
  [19.143,3.68,-22.532,.728,1.58,3.166],
  // Cadena House, the fluted bar, Eden alcove and raised Indigo Room.
  [58.705,3.14,-10.802,2.325,1.59,2.08],
  [57.563,3.15,-12.537,1.82,1.57,2.667],
  [61.617,3.17,-12.187,1.68,1.61,1.92],
  [61.962,3.18,-15.091,1.491,1.61,1.92],
  [62.665,3.193,-18.823,1.533,1.534,1.68],
  [58.534,4.004,-18.35,2.01,1.184,2.06],
  // The former bank on the corner by the Nevill Street gates.
  [106.493,1.157,13.754,3.37,1.584,2.64],
  [103.18,1.157,10.064,2.42,1.584,2.96],
  [110.843,1.157,13.662,1.63,1.584,2.12],
  [107.525,1.157,11.355,3.25,1.584,2.76],
  // Upstairs stage, audience and the enclosed stair at The Grey Lady.
  [-76.559,7.741,-14.866,2.37,1.395,3.351],
  [-75.424,7.741,-12.607,2.02,1.395,4.1],
  [-73.035,5.763,-10.051,.85,1.695,3.2],
  // Sussex Arms front seats, WC landing and head of stair.
  [-19.87,1.19,65.08,1.29,1.5,1.59],
  [-23.68,-1.207,63.704,.788,1.435,.52],
  [-27.38,1.282,63.707,1.36,1.44,.53],
  // Framptons upper landing, turn and Odey's counter, banquette and snug.
  [104.934,4.923,6.608,1.26,1.477,1.12],
  [106.782,3.04,8.344,1.22,2.16,1.34],
  [2.582,3.847,-11.237,1.77,1.53,1.462],
  [1.005,3.847,-12.387,1.993,1.53,2.291],
  [3.9,3.847,-14.377,2.12,1.53,1.46],
]
export const columns=4
// One row per capture. Keep the list out of the fragment uniform budget
// on mobile GPUs as the number of rooms grows.
export const reflectionUniforms={
  streetViews:{value:null},
  reflectionBoxes:{value:null},
  reflectionDistricts:{value:null}
}

async function loadDistricts(){
  if(reflectionUniforms.reflectionBoxes.value)return
  const response=await fetch(T.DefaultLoadingManager.resolveURL('./lighting/districts.bin'))
  if(!response.ok)throw Error('Missing reflection districts')
  const data=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const {width,depth}=probeGrid,size=width*depth
  if(data.byteLength!==size+4*columnFloats*columnsLimit)throw Error('Invalid reflection grid')
  const map=new T.DataTexture(new Uint8Array(data,0,size),width,depth,T.RedFormat)
  // Columns 0 and 1 hold the parallax boxes, 2 and 3 the vertical
  // thresholds and probe IDs. Share the sampler across all time presets.
  const rows=new Float32Array(columnsLimit*16)
  probes.forEach(([x,y,z,u,v,w],i)=>rows.set([x,y,z,0,u,v,w,0],16*i))
  const profiles=new Float32Array(data,size)
  for(let i=0;i<columnsLimit;i++)rows.set(profiles.subarray(i*columnFloats,(i+1)*columnFloats),16*i+8)
  const boxes=new T.DataTexture(rows,4,columnsLimit,T.RGBAFormat,T.FloatType)
  map.needsUpdate=boxes.needsUpdate=true
  reflectionUniforms.reflectionDistricts.value=map
  reflectionUniforms.reflectionBoxes.value=boxes
}

// Store differently lit sets of panoramic captures on disk. Only
// the current set is resident on the GPU. Mip levels stay inside each view.
export async function loadGlass(mode,signal){
  if(window.pantilesCapture)return null
  const [data]=await Promise.all([loadTiles(mode,columns,probes.length,signal),loadDistricts()])
  if(!data||signal?.aborted)return null
  const {pixels,w,h}=data
  const tex=new T.DataArrayTexture(pixels,w,h,probes.length)
  tex.format=T.RGBAFormat;tex.type=T.UnsignedByteType
  tex.generateMipmaps=true;tex.wrapS=T.RepeatWrapping
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
  tex.needsUpdate=true
  return tex
}
export const reflectShader=`
uniform highp sampler2DArray streetViews;
uniform highp sampler2D reflectionBoxes;
uniform highp sampler2D reflectionDistricts;
int district(vec3 p){
  vec2 grid=(p.xz-vec2(${probeGrid.left},${probeGrid.back}))*${probeGrid.scale}.;
  int column=int(textureLod(reflectionDistricts,grid/vec2(textureSize(reflectionDistricts,0)),0.).r*255.+.5);
  vec3 heights=texelFetch(reflectionBoxes,ivec2(2,column),0).xyz;
  vec4 ids=texelFetch(reflectionBoxes,ivec2(3,column),0);
  return int(ids[int(dot(step(heights,vec3(p.y)),vec3(1.)))]);
}
vec3 probeReflection(int id,vec3 p,vec3 n,float roughness){
  // Intersect the reflected ray with the opposite row. Re-project from
  // the capture position so nearby reflections slide across the glass.
  vec3 center=texelFetch(reflectionBoxes,ivec2(0,id),0).xyz;
  vec3 extent=texelFetch(reflectionBoxes,ivec2(1,id),0).xyz;
  float floorY=center.y-extent.y;
  if(id<36||(id>39&&id<44)||id==57)extent.y=max(13.,extent.y);
  vec3 rel=clamp(p-center,-extent+.025,extent-.025);
  vec3 dir=reflect(normalize(p-cameraPosition),n);
  vec3 side=extent-rel*sign(dir);
  vec3 distanceToPlane=side/max(abs(dir),vec3(.00001));
  float floorDist=(p.y-floorY)/max(.00001,-dir.y);
  float t=min(min(distanceToPlane.x,distanceToPlane.z),distanceToPlane.y);
  if(dir.y<0.)t=min(t,max(.18,floorDist));
  float fade=smoothstep(.2,4.,t);
  vec3 d=normalize(mix(dir,normalize(rel+dir*t),fade*.88));
  vec2 uv=vec2(atan(d.z,d.x)*.159154943,asin(clamp(d.y,-1.,1.))*.318309886)+.5;
  // A fourth-root transfer curve retains the HDR highlights in an ordinary WebP.
  vec3 c=textureLod(streetViews,vec3(uv,float(id)),clamp(roughness*10.8-.69,.05,7.5)).rgb;
  return c*c*c*c*16.;
}
vec3 streetReflection(vec3 p,vec3 n,float roughness){
  return probeReflection(district(p),p,n,roughness);
}
// Wet paving runs continuously across probe boundaries. Interpolate the
// captures on a shared world grid, still tracing rays at the actual pixel.
vec3 pavingReflection(vec3 p,vec3 n,float roughness){
  const float spacing=3.;
  vec2 cell=p.xz/spacing;
  vec2 f=smoothstep(0.,1.,fract(cell));
  vec3 base=p;
  base.xz=floor(cell)*spacing;
  vec3 dx=vec3(spacing,0.,0.),dz=dx.zyx;
  int a=district(base),b=district(base+dx),c=district(base+dz),d=district(base+dx+dz);
  vec3 A=probeReflection(a,p,n,roughness);
  if(a==b&&a==c&&a==d)return A;
  vec3 B=b==a?A:probeReflection(b,p,n,roughness);
  vec3 C=c==a?A:c==b?B:probeReflection(c,p,n,roughness);
  vec3 D=d==a?A:d==b?B:d==c?C:probeReflection(d,p,n,roughness);
  return mix(mix(A,B,f.x),mix(C,D,f.x),f.y);
}
`
