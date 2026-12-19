import {tex} from './core.js'
import {shelterMap,shelterUV} from './shelter.js'

// Median height of the scanned surface, scale of its relief and tendency to
// retain water. Heights are stored with the same UVs as the albedo and normal.
const relief={
  stone_pavers:[.612,10,.97],square_pavers:[.49,12,1],
  brick_pavement_04:[.573,11,.9],brick_pavement_02:[.706,9,.88],
  herringbone_pavement_03:[.588,15,.92],gravelly_sand:[.22,9,.12],
  asphalt_04:[.4,6,.78]
}
export const pavingUniforms={
  roof:shelterMap,shadeMap:{value:null},wearMap:{value:null},rain:{value:0},
  impact:{value:0},rippleTime:{value:0}
}
export function pavement(m,name,drain=1){
  const [level,scale,retention]=relief[name]
  m.userData.paving=[level,scale,retention*drain]
  m.roughnessMap=tex(name+'_height.webp',false)
  pavingUniforms.wearMap.value=tex('wear.webp',false)
  return m
}
const surface=`
  vec3 pt=cameraPosition-vViewPosition*mat3(viewMatrix);
  vec2 shadeUV=(pt.xz+vec2(90.,16.))/vec2(204.8,102.4);
  float shade=texture2D(shadeMap,shadeUV).r;
  float height=texture2D(roughnessMap,vRoughnessMapUv).g;
  float groove=clamp((relief.x-height)*relief.y,-.9,1.);
  // Break up the repeating material with two independent scales of wear.
  vec2 u=mat2(.6,-.8,.8,.6)*pt.xz;
  float stains=texture2D(wearMap,u*.219).g;
  float mottling=texture2D(wearMap,pt.zx*.076).g;
  float dirt=clamp((.53-stains)*2.8+(.49-mottling)*1.75,-.23,.85);
  float outcrop=smoothstep(.03,.7,groove);
  float age=clamp(dirt*.62+(1.-shade)*.74+outcrop*.15,0.,1.);
  diffuseColor.rgb*=shade*(1.01-dirt*.31-outcrop*.125);
  diffuseColor.rgb*=mix(vec3(1.),vec3(.79,.92,.7),age);
  float roughnessFactor=clamp(roughness+.23*(.54-stains)+.05*groove,.6,.96);
  float puddle=0.,moisture=0.;
  if(rain>.0){
    float exposure=1.;
    #ifdef LIGHT_FIELD
      exposure=smoothstep(.055,.42,readField(pt+vec3(0.,.31,0.)).x);
    #endif
    float horizontal=abs((normalize(vNormal)*mat3(viewMatrix)).y);
    // Soften the drip line on stone while keeping the falling drops out.
    vec2 xz=pt.xz;
    float cover=textureLod(roof,${shelterUV},2.6).r;
    float wet=rain*(1.-cover)*mix(.55,1.,exposure)*mix(.34,1.,horizontal);
    float basin=(.51-mottling)*3.9+(.49-stains)*2.36+.29*groove;
    float catchment=smoothstep(.22,.47,basin)*smoothstep(.966,.999,horizontal);
    puddle=wet*catchment*relief.z;
    moisture=wet*(.54+.31*relief.z)+puddle*.15;
    diffuseColor.rgb*=mix(vec3(1.),vec3(.47,.45,.43),moisture);
    float film=mix(.76,clamp(.256-.16*basin,.175,.41),relief.z);
    roughnessFactor=mix(roughnessFactor,film,wet);
    roughnessFactor=mix(roughnessFactor,.068,puddle);
  }
`
const waterNormal=`
  #include <normal_fragment_maps>
  normal=normalize(mix(normal,nonPerturbedNormal,min(.987,puddle*.54+moisture*.45)));
  // Tiny circular waves only perturb reflections on nearby exposed paving.
  // Each impact dies before reaching its cell boundary. Re-seed the centre
  // on every cycle so the rain never hits a visible repeating grid.
  if(impact>0.&&moisture>.2&&vViewPosition.z<8.){
    vec2 tile=u*3.4;
    vec2 cell=floor(tile);
    vec3 hash=fract(cell.xyx*vec3(.1031,.1030,.0973));
    hash+=dot(hash,hash.yzx+33.33);
    vec3 noise=fract((hash.xxy+hash.yzz)*hash.zyx);
    float cycle=rippleTime*(.74+.51*noise.x)+noise.z;
    float life=fract(cycle)*2.8;
    vec2 centre=.29+.42*fract(noise.xy+floor(cycle)*vec2(.618,.414));
    vec2 d=fract(tile)-centre;
    float radius=length(d);
    float wave=(radius-.24*life)/.05;
    float pulse=max(0.,1.-wave*wave);
    float energy=impact*(1.-smoothstep(.18,1.,life))*(1.-smoothstep(3.,8.,vViewPosition.z));
    vec2 slope=d/max(.018,radius)*wave*pulse*energy*(.079*moisture+.29*puddle);
    vec2 tilt=mat2(.6,.8,-.8,.6)*slope;
    normal=normalize(normal+mat3(viewMatrix)*vec3(tilt.x,0.,tilt.y));
  }
`
export function surfaceShader(m){
  const previous=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>previous+'surface'
  m.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,pavingUniforms,{relief:{value:m.userData.paving}})
    shader.fragmentShader=`
      #define PAVING
      uniform sampler2D shadeMap,wearMap,roof;
      uniform vec3 relief;
      uniform float rain,impact,rippleTime;
    `+shader.fragmentShader.replace('#include <roughnessmap_fragment>',surface)
      .replace('#include <normal_fragment_maps>',waterNormal)
      .replace('#include <opaque_fragment>',`#include <opaque_fragment>
        gl_FragColor.a=1.-max(puddle,relief.z*.46*smoothstep(.47,.84,moisture));`)
  }
}
