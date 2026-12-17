import * as T from 'three'
import {rooms} from './lightVolumes.js'

// A coarse map only chooses the room. Keep the exact oriented walls,
// ceilings, stairs and diagonal doorways in metres for the final blend.
// Each row shares an axis and a light volume across one or two boxes.
// Boxes are [x,z,half width,half depth,ceiling,optional floor].
// An optional clipping plane [nx,nz,d] cuts off the first box.
const amber=[.607,.328],straight=[1,0],north=[.99996,-.008902]
const zones=[
  ['lounge',[.665,.419],[.999742,-.022721],[-80.6477,-12.6779,3.505,6.498,8.864,6.012],[-78.029,-10.347,.928,4.141,8.864]],
  ['bank',[.691,.408],[.84847,.52926],[106.932,12.032,5.951,4.5,3.06],[105.384,7.740,2.1065,1.433,6.01],[-.2257,-.9742,.2257*109.35+.9742*17.923]],
  ['taproom',amber,straight,[-24.4,66.80,6.09,3.948,3.59],[-31.903,65.17,1.95,3.16,3.59]],
  ['clock',[.691,.408],[.99207,.12568],[59.207,-14.766,4.838,6.42,5.34]],
  ['cameras',[.91,.81],[.99207,.12568],[67.862,-13.3,3.923,6.065,4.73]],
  ['odey',[.765,.569],[.997956,-.063899],[3.0132,-12.8789,4.509,2.923,5.41]],
  ['north',[.754,.52],north,[9.943,-17.249,2.303,6.98,5.38]],
  ['north',[.81,.592],north,[18.366,-18.066,1.565,7.72,5.36]],
  ['hattons',[.718,.465],north,[23.0966,-16.3873,3.15,6.,5.34]],
  ['market',amber,[.9986,.05296],[46.653,11.326,3.305,6.55,3.99],null,[.669,.744,-.669*44.248-.744*5.22]],
  ['market',[.74,.52],[.9993,.03729],[34.597,12.472,3.352,4.1,4.09]],
  ['mottram',[.81,.61],[.99873,.050394],[14.274,7.61,9.66,3.5,4.38]],
  ['snug',amber,straight,[2.435,8.67,1.976,1.703,1.985],[3.615,10.42,.785,.86,1.985]],
  ['cellar',amber,straight,[8.228,13.915,5.51,2.58,1.99],[3.615,11.34,.785,.86,1.985],[.7071,-.7071,12.019*.7071]]
]

const scale=8,left=-88,back=-28,width=208*scale,height=104*scale
export function roomZones(){
  const ids=new Uint8Array(width*height)
  const data=new Float32Array(8*4*(zones.length+1))
  zones.forEach(([name,tint,[c,s],a,b,clip=[0,0,100]],index)=>{
    const id=index+1,{origin,size,slot}=rooms[name]
    const second=b||a
    data.set([...origin,tint[0], ...size,tint[1], ...slot,0,
      c,s,a[4],a[5]??-100, ...a.slice(0,4), ...second.slice(0,4),
      second[4],second[5]??-100,b?1:0,0, ...clip,0],id*32)
    // Leave a margin for wall blending. A cell inside the next room
    // takes precedence over the blending margin of the previous one.
    for(const box of b?[a,b]:[a]){
      const [x,z,w,d]=box
      const dx=Math.abs(c*w)+Math.abs(s*d)+.2,dz=Math.abs(s*w)+Math.abs(c*d)+.2
      for(let j=Math.floor((z-back-dz)*scale);j<(z-back+dz)*scale;j++){
        for(let i=Math.floor((x-left-dx)*scale);i<(x-left+dx)*scale;i++){
          const u=left+(i+.5)/scale-x,v=back+(j+.5)/scale-z
          const inset=Math.min(w-Math.abs(u*c+v*s),d-Math.abs(v*c-u*s))
          const k=i+j*width
          if(inset>=-.16&&(!ids[k]||inset>0))ids[k]=id
        }
      }
    }
  })
  const map=new T.DataTexture(ids,width,height,T.RedFormat)
  const table=new T.DataTexture(data,8,zones.length+1,T.RGBAFormat,T.FloatType)
  map.needsUpdate=table.needsUpdate=true
  return {roomMap:{value:map},roomTable:{value:table}}
}

export const zoneShader=`
uniform highp sampler2D roomMap,roomTable;
int roomIndex(vec3 p){
  vec2 st=(p.xz-vec2(${left},${back}))/vec2(${width/scale},${height/scale});
  return int(textureLod(roomMap,st,0.).r*255.+.5);
}
vec4 roomRow(int id,int col){
  return texelFetch(roomTable,ivec2(col,id),0);
}
float boxInset(vec3 p,vec2 axis,vec4 box,vec2 levels){
  vec2 v=p.xz-box.xy;
  vec2 d=box.zw-abs(vec2(dot(v,axis),dot(v,vec2(-axis.y,axis.x))));
  return min(min(d.x,d.y),min(levels.x-p.y,p.y-levels.y));
}
float roomInset(vec3 p,int id){
  vec4 axis=roomRow(id,3);
  vec4 levels=roomRow(id,6);
  float a=boxInset(p,axis.xy,roomRow(id,4),axis.zw);
  a=min(a,dot(vec3(p.xz,1.),roomRow(id,7).xyz));
  float b=boxInset(p,axis.xy,roomRow(id,5),levels.xy);
  return max(a,b-100.*(1.-levels.z));
}
`
