import * as T from 'three'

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
  [4.45,.94,13.55,1.61,1.34,2.21],
  [6.44,.94,14.01,1.35,1.34,1.94],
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
  [-81.559,7.741,-14.752,2.37,1.395,3.351],
  [-80.424,7.741,-12.493,2.02,1.395,4.1],
  [-78.035,5.698,-9.937,.85,1.695,3.2],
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
const rows=new Float32Array(probes.length*8)
probes.forEach(([x,y,z,u,v,w],i)=>rows.set([x,y,z,0,u,v,w,0],8*i))
const frames=new T.DataTexture(rows,2,probes.length,T.RGBAFormat,T.FloatType)
frames.needsUpdate=true
export const reflectionUniforms={
  streetViews:{value:null},
  reflectionBoxes:{value:frames}
}

// Store differently lit sets of panoramic captures on disk. Only
// the current set is resident on the GPU. Mip levels stay inside each view.
export async function loadGlass(mode){
  if(window.pantilesCapture)return null
  const img=await new T.ImageLoader().loadAsync('./lighting/glass-'+mode+'.webp')
  const w=img.width/columns,h=w/2,size=w*h*4
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  const pixels=new Uint8Array(size*probes.length)
  for(let i=0;i<probes.length;i++){
    ctx.drawImage(img,-(i%columns)*w,-Math.floor(i/columns)*h)
    pixels.set(ctx.getImageData(0,0,w,h).data,i*size)
  }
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
int district(vec3 p){
  float x=p.x,z=p.z;
  if(x>2.8&&x<13.8&&z>11.34&&z<16.46&&x-z> -11.88&&p.y<1.98)
    return x<5.34?58:(x<8.5?59:60);
  if(x>20.12&&x<26.1&&z<-10.51&&z>-22.3&&p.y<5.32)return z<-15.62?53:52;
  if(x>42.91&&x<50.3&&z>4.61&&z<18.05&&p.y<3.99){
    vec2 d=p.xz-vec2(46.653,11.326);
    if(abs(dot(d,vec2(.9986,.05296)))<3.13&&abs(dot(d,vec2(-.05296,.9986)))<6.36)
      return z>13.25?55:54;
  }
  if(x>31.09&&x<38.10&&z>8.25&&z<16.7&&p.y<4.09){
    vec2 d=p.xz-vec2(34.597,12.472);
    if(abs(dot(d,vec2(.9993,.03729)))<3.17&&abs(dot(d,vec2(-.03729,.9993)))<3.91)return 56;
  }
  if(x>7.56&&x<12.3&&p.y<5.38&&z<-10.41&&z>-24.25)return z<-19.66?63:(z<-15.41?62:61);
  if(x>16.75&&x<19.94&&p.y<5.35&&z<-10.47&&z>-25.76)return z<-20.37?66:(z<-15.41?65:64);
  if(x>8.1&&x<29.61&&p.y<5.22&&z<-6.911)return 57;
  if(x>4.35&&x<24.23&&p.y<4.38&&z>3.7&&z<11.74){
    vec2 d=p.xz-vec2(8.55,3.8154);
    float u=dot(d,vec2(.99873,.050394)),v=dot(d,vec2(-.050394,.99873));
    if(u>-3.75&&u<15.57&&v>.075&&v<7.)
      return u<1.57?44:(u<5.26?45:(u<9.16?46:(u<12.26?47:48)));
  }
  if(x> -1.86&&x<7.48&&z< -9.42&&z> -16.42&&p.y<5.46){
    vec2 d=p.xz-vec2(3.2,-9.962);
    float u=dot(d,vec2(.997956,-.063899)),v=dot(d,vec2(.063899,.997956));
    if(abs(u)<4.503&&v<-.074&&v> -5.83)return v<-3.45?87:(u<-1.39?86:85);
  }
  if(x>99.1&&z>4.7&&z<19.04&&p.y<6.04){
    vec2 d=p.xz-vec2(104.55,15.85);
    float u=dot(d,vec2(.84847,.52926)),v=dot(d,vec2(-.52926,.84847));
    if(u> -5.72&&u< -1.43&&v< -5.87&&v> -8.72&&p.y>1.14)return v< -7.44&&u< -3.01?83:84;
    if(p.y<3.03&&abs(u)<5.97&&v<-.055&&v>-9.03&&u+v<4.353)
      return u< -2.1?74:(u>2.96?75:(v< -4.43?76:73));
  }
  if(x>53.45&&x<64.93&&p.y<5.31&&z<-7.72&&z>-21.96){
    vec2 d=p.xz-vec2(58.4,-8.396);
    float u=dot(d,vec2(.99207,.12568)),v=dot(d,vec2(-.12568,.99207));
    if(abs(u)<4.8&&v<-.1&&v>-12.83){
      if(u>1.14)return v<-8.94?71:(v<-5.31?70:69);
      return v<-7.42?72:(v<-3.49?68:67);
    }
  }
  if(x>63.1&&x<72.94&&p.y<4.75&&z<-6.92&&z>-20.23){
    vec2 d=p.xz-vec2(67.1,-7.294);
    float u=dot(d,vec2(.99207,.12568)),v=dot(d,vec2(.12568,-.99207));
    if(abs(u)<3.86&&v>.085&&v<12.35)return v<4.73?49:(v<8.65?50:51);
  }
  if(x<-17.95&&x>-33.76&&z>62.08&&z<70.678&&p.y<3.61){
    if(x<-30.36&&z<68.391)return 38;
    if(x>=-30.36&&z>62.87){
      if(z<64.277&&x> -27.49&&x< -22.601)return p.y<-.14?81:82;
      if(x> -21.08&&z<66.61)return 80;
      if(x<-25.61)return 37;
      return z<66.735&&x<-21.627?39:36;
    }
  }
  if(x<-33.46&&x>-42.&&z>60.85&&z<71.48)return 33;
  if(x<-41.01&&x>-73.6&&z>60.1)return 34;
  if(x<-77.&&x>-84.3&&z<-6.2&&z>-19.3&&p.y<8.83){
    if(x>-79.&&z>-13.32)return 79;
    if(p.y>6.07)return z<-13.7?77:78;
  }
  if(x<-74.&&z<=7.)return 35;
  if(x>18.46&&z>53.)return 43;
  if(x>46.&&x<64.&&z>25.8&&z<51.)return 40;
  if(x>36.66&&x<46.41&&z>4.2&&z<18.88)return 31;
  if(x>81.13&&x<90.477&&z>12.55&&z<23.92)return 32;
  if(x>80.768&&x<95.&&z>=23.92)return 42;
  if(x>65.451&&x<=81.13&&z>17.)return 41;
  if(z<-6.517&&x>-23.261&&x<-17.761)return 28;
  if(z<-5.341&&x>68.21&&x<78.57)return 29;
  if(z<-3.45&&x>81.34&&x<91.16)return 30;
  if(x<-73.&&z>7.)return 26;
  if(z>33.&&x<-32.)return x<-50.?25:(z>51.?23:24);
  if(z>61.5){
    if(x<-18.16)return 22;
    if(x<-10.5&&z>70.75)return 22;
    if(x<-11.)return 21;
    return x<-1.?20:19;
  }
  if(z>24.5&&x<14.5&&x>3.1)return z>48.?18:(z>33.2?17:16);
  if(z>10.55&&x<72.){
    if(x>50.)return 10;
    if(x>26.5)return 11;
    if(x>13.7)return 12;
    if(x> -5.)return 13;
    return x> -38.?14:15;
  }
  if(x>73.5)return z>10.4?9:(z>4.3?27:8);
  if(x>55.5)return 0;
  if(x>40.)return 1;
  if(x>25.2)return 2;
  if(x>7.5)return 3;
  if(x> -14.)return 4;
  if(x> -36.)return 5;
  if(x> -57.)return 6;
  return 7;
}
vec3 streetReflection(vec3 p,vec3 n,float roughness){
  int id=district(p);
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
`
