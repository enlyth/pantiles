import * as T from 'three'
import {pavingUniforms} from './paving.js'
import {wetReflection} from './wetReflection.js'
import {stability} from './temporal.js'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// Reconstruct eye-space positions from the resolved depth. A spiral of samples
// estimates short-range occlusion. A separate cross-bilateral pass keeps it off
// silhouettes and thin geometry. Work in linear light until the final transform.
const vertexShader=`
varying vec2 v;
void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`
const common=`
varying vec2 v;
uniform sampler2D zMap;
uniform vec2 pixel,cone,clip;
float depth(vec2 p){
  float z=texture2D(zMap,p).r;
  #ifdef USE_REVERSED_DEPTH_BUFFER
    return clip.x*clip.y/(clip.x+z*(clip.y-clip.x));
  #elif defined(USE_LOGARITHMIC_DEPTH_BUFFER)
    return pow(1.+clip.y,z)-1.;
  #else
    return clip.x*clip.y/(clip.y-z*(clip.y-clip.x));
  #endif
}
float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 eye(vec2 p){return vec3((2.*p-1.)*cone,-1.)*depth(p);}
`
const occlusion=common+`
void main(){
  vec3 p=eye(v);
  float z=-p.z;
  if(z>65.){gl_FragColor=vec4(1.);return;}
  vec3 l=p-eye(v-vec2(pixel.x,0.)),r=eye(v+vec2(pixel.x,0.))-p;
  vec3 a=p-eye(v-vec2(0.,pixel.y)),b=eye(v+vec2(0.,pixel.y))-p;
  vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(a.z)<abs(b.z)?a:b));
  float rand=noise(gl_FragCoord.xy);
  float theta=rand*6.283185;
  vec2 dir=vec2(cos(theta),sin(theta));
  float range=.77+z*.022;
  float radius=min(.23,range/(2.*z*cone.y));
  float sum=0.;
  for(int i=0;i<24;i++){
    float t=(float(i)+rand)/24.;
    vec2 d=dir*max(1.7*pixel.y,t*t*radius)*vec2(cone.y/cone.x,1.);
    vec3 h=eye(v+d)-p;
    float dist=length(h);
    sum+=max(0.,dot(n,h)/max(dist,.0001)-.066-.0017/max(dist,.0001))*(1.-smoothstep(.04,range,dist));
    dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
  }
  float ao=exp(-sum*.32*(1.-smoothstep(30.,65.,z)));
  gl_FragColor=vec4(ao,ao,ao,1.);
}`
// Small light sources remain subpixel at the far end of the arcade.
// Filter before thresholding, and integrate a narrow and a broad lobe.
const brightPass=`
varying vec2 v;
uniform sampler2D stableMap;
uniform vec2 pixel;
vec3 lightAt(vec2 uv){
  vec3 c=texture2D(stableMap,uv).rgb;
  float l=max(max(c.r,c.g),c.b);
  return min(c,18.)*smoothstep(.60,2.38,l);
}
void main(){
  vec2 d=pixel*vec2(1.,-1.);
  vec2 center=gl_FragCoord.xy*4.*pixel;
  vec3 sum=lightAt(center+d)+lightAt(center-d)+lightAt(center+pixel)+lightAt(center-pixel);
  gl_FragColor=vec4(sum*.25,1.);
}`
// A separable 1,5,10,10,5,1 kernel covers the whole footprint before
// halving each dimension. Linear filtering combines adjacent pairs.
const scatterPass=`
varying vec2 v;
uniform sampler2D glowSource;
uniform vec2 stepSize;
vec3 rowAt(float y){
  vec2 p=v+vec2(0.,y*stepSize.y),x=vec2(stepSize.x,0.);
  return .625*texture2D(glowSource,p).rgb+
         .1875*(texture2D(glowSource,p-x).rgb+texture2D(glowSource,p+x).rgb);
}
void main(){
  vec3 sum=.625*rowAt(0.)+.1875*(rowAt(-1.)+rowAt(1.));
  gl_FragColor=vec4(sum,1.);
}`
// Keep the exposure, colour response and grain the same in both modes.
const display=`
  rgb+=glow*scatter;
  float lum=dot(rgb,vec3(.2126,.7152,.0722));
  rgb=mix(vec3(lum),rgb,.93);
  rgb*=vec3(1.035,1.017,.994);
  rgb+=vec3(.004,.005,.006);
  rgb*=1.-.37*dot(v-.5,v-.5);
  gl_FragColor=vec4(rgb,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(noise(gl_FragCoord.xy)-.5)*.012;
}`
const grade=common+`
uniform sampler2D sceneMap,stableMap,aoMap,glintMap,hazeMap;
uniform float scatter;
${wetReflection}
// Reconstruct the two low-resolution halos with a cubic B-spline. Four
// bilinear reads replace a 4x4 gather and hide the square texel boundaries.
vec3 halo(sampler2D source,float divisor){
  vec2 size=vec2(textureSize(source,0)),p=gl_FragCoord.xy/divisor-.5;
  vec2 f=fract(p),a=1.-f;
  vec2 w0=a*a*a/6.,w3=f*f*f/6.;
  vec2 left=w0+(4.-6.*f*f+3.*f*f*f)/6.,right=1.-left;
  vec2 center=floor(p)+.5;
  vec2 lo=(center-w0/left)/size,hi=(center+1.+w3/right)/size;
  return mix(mix(texture2D(source,lo).rgb,texture2D(source,vec2(hi.x,lo.y)).rgb,right.x),
             mix(texture2D(source,vec2(lo.x,hi.y)).rgb,texture2D(source,hi).rgb,right.x),right.y);
}
void main(){
  vec4 image=texture2D(sceneMap,v);
  vec3 rgb=texture2D(stableMap,v).rgb;
  float z=depth(v);
  if(rain>.5&&image.a<.935&&z<27.)rgb=dampReflection(rgb,1.-image.a,z);
  float acc=0.,weight=0.;
  if(z<65.){
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
      vec2 q=v+vec2(float(x),float(y))*pixel*1.45;
      float w=1./(1.+abs(depth(q)-z)*80./z);
      acc+=texture2D(aoMap,q).r*w;weight+=w;
    }
    rgb*=mix(.10,1.,acc/weight);
  }
  vec3 glow=.59*halo(glintMap,8.)+.41*halo(hazeMap,32.);
`+display

// One full-size pass, with no multisample resolve, history or AO buffer.
// Measure edge direction in compressed luminance so a bright lamp doesn't
// overwhelm nearby contrast. Blend along the edge, leaving flat areas and
// straight one-pixel strokes alone.
const quickGrade=common+`
uniform sampler2D sceneMap,glintMap,hazeMap;
uniform float scatter;
float lightness(vec2 p){
  float y=dot(texture2D(sceneMap,p).rgb,vec3(.2126,.7152,.0722));
  return y/(y+.22);
}
vec3 smoothEdge(vec3 rgb){
  vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
  vec2 gradient=vec2(lightness(v+dx)-lightness(v-dx),lightness(v+dy)-lightness(v-dy));
  float contrast=max(abs(gradient.x),abs(gradient.y));
  if(contrast<.067)return rgb;
  vec2 along=vec2(-gradient.y,gradient.x)*pixel*(.84/contrast);
  vec3 pair=texture2D(sceneMap,v+along).rgb+texture2D(sceneMap,v-along).rgb;
  return mix(rgb,.5*pair,.68*smoothstep(.067,.24,contrast));
}
// Reciprocal depth varies linearly across a plane. Opposite samples
// therefore cancel on sloping pavement, add at inside corners, and
// fade out at large depth discontinuities such as a railing against sky.
float contact(vec2 offset,float z,float extent){
  vec2 slope=(z/vec2(depth(v+offset),depth(v-offset))-1.)/extent;
  float gap=max(abs(slope.x),abs(slope.y));
  return clamp(slope.x+slope.y-.06,0.,1.)*(1.-smoothstep(3.,12.,gap));
}
void main(){
  vec3 rgb=smoothEdge(texture2D(sceneMap,v).rgb);
  float z=depth(v);
  if(z<42.){
    float width=2.*pixel.y*cone.y;
    float radius=clamp(.125/(z*width),2.,9.);
    vec2 d=radius*pixel;
    float shade=contact(vec2(d.x,0.),z,radius*width)+contact(vec2(0.,d.y),z,radius*width);
    rgb*=1.-.15*shade*(1.-smoothstep(22.,42.,z));
  }
  vec2 uv=gl_FragCoord.xy/(8.*vec2(textureSize(glintMap,0)));
  vec3 glow=.59*texture2D(glintMap,uv).rgb+.41*texture2D(hazeMap,uv).rgb;
`+display
export function finish(renderer,camera,fast=()=>false) {
  const depthType=renderer.capabilities.reversedDepthBuffer?T.FloatType:T.UnsignedIntType
  const color=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(1,1,depthType)})
  const aoTarget=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
  const uniforms={rain:{value:0},vertical:{value:new T.Vector3()},zMap:{value:color.depthTexture},sceneMap:{value:color.texture},aoMap:{value:aoTarget.texture},pixel:{value:new T.Vector2()},clip:{value:new T.Vector2(camera.near,camera.far)},cone:{value:new T.Vector2()}}
  const glow=Array.from({length:4},()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false}))
  Object.assign(uniforms,{
    glowSource:{value:null},glintMap:{value:glow[1].texture},hazeMap:{value:glow[3].texture},
    stepSize:{value:new T.Vector2()},scatter:{value:.051}
  })
  const quad=fragmentShader=>new FullScreenQuad(new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,depthWrite:false,depthTest:false}))
  const ambient=quad(occlusion),final=quad(grade),quick=quad(quickGrade),bright=quad(brightPass),blur=quad(scatterPass)
  const size=new T.Vector2()
  const smooth=stability(renderer,camera,uniforms,quad,common)
  return (scene,scatter,compact,temporal)=>{
    const quickMode=fast(),samples=compact||quickMode?0:4,ratio=compact?.61:1
    if(color.samples!==samples){
      color.dispose()
      color.samples=samples
    }
    uniforms.scatter.value=scatter
    renderer.getDrawingBufferSize(size)
    if(size.x!==color.width||size.y!==color.height){
      // Pad the right and top so every downsample lands exactly between
      // source pixels. Independently rounding levels makes small lights
      // pulse as they pass between even and odd rows.
      for(let i=0;i<4;i++){
        const tiles=8>>i
        glow[i].setSize(Math.ceil(size.x/32)*tiles,Math.ceil(size.y/32)*tiles)
      }
      color.setSize(size.x,size.y)
      uniforms.pixel.value.set(1/size.x,1/size.y)
    }
    if(quickMode)aoTarget.setSize(1,1)
    else aoTarget.setSize(Math.round(size.x*ratio),Math.round(size.y*ratio))
    const tangent=Math.tan(camera.fov*Math.PI/360)
    uniforms.cone.value.set(tangent*camera.aspect,tangent)
    renderer.setRenderTarget(color);renderer.render(scene,camera)
    smooth(size.x,size.y,temporal&&!quickMode,quickMode)
    if(!quickMode){
      uniforms.rain.value=compact?0:pavingUniforms.rain.value
      uniforms.vertical.value.setFromMatrixColumn(camera.matrixWorldInverse,1)
      renderer.setRenderTarget(aoTarget);ambient.render(renderer)
    }
    renderer.setRenderTarget(glow[0]);bright.render(renderer)
    for(let i=1;i<4;i++){
      const src=glow[i-1]
      uniforms.glowSource.value=src.texture
      uniforms.stepSize.value.set(5/(3*src.width),5/(3*src.height))
      renderer.setRenderTarget(glow[i]);blur.render(renderer)
    }
    renderer.setRenderTarget(null)
    if(quickMode)quick.render(renderer)
    else final.render(renderer)
  }
}
