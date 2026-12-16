import * as T from 'three'
import {tex} from './core.js'
import {pavingUniforms} from './paving.js'

// For each scan: height near a brick face, displacement gain, repeat in
// metres and typical roughness. The packed images hold AO / height / roughness.
// Keep one texel footprint throughout the search. Differentiating the
// recovered UV at the edge of a brick would make the mip level oscillate.
const scans={
  brick_wall_006:[.824,6,2.59,.792],
  brick_wall_07:[.706,4.65,1.43,.694],
  brick_wall_09:[.812,8,2.235,.937],
  red_bricks_04:[.259,10,2.65,.816],
  yellow_brick:[.596,3.8,1.95,.914]
}
const uniforms=`
  uniform vec4 brickScale;
  uniform sampler2D wearMap;
  uniform float rain;
`
const map=`
  vec2 brickUv=vMapUv;
  vec2 bx=dFdx(brickUv),by=dFdy(brickUv);
  float nearBrick=1.-smoothstep(5.5,12.5,length(vViewPosition));
  vec3 face=normalize(vNormal);
  mat3 axes=getTangentFrame(-vViewPosition,face,vMapUv);
  vec3 viewTS=normalize(vViewPosition)*axes;
  // The average brick face stays in register with the joinery. Trace
  // through ~1 cm of relief down to the bed of the mortar, then refine
  // the crossing between the two closest samples.
  if(nearBrick>0.&&viewTS.z>.01){
    vec2 ray=viewTS.xy/max(.31,viewTS.z)*brickScale.z*nearBrick;
    float prev=.0;
    float delta=.0;
    for(int i=0;i<=7;i++){
      float t=float(i)/7.;
      float height=textureGrad(roughnessMap,vMapUv+(.22-t)*ray,bx,by).g;
      float gap=clamp(.22+(brickScale.x-height)*brickScale.y,.0,1.)-t;
      if(gap<=.0){
        delta=t+gap/(max(prev-gap,.0001)*7.);
        break;
      }
      prev=gap;
    }
    brickUv+=(.22-delta)*ray;
  }
  vec3 relief=textureGrad(roughnessMap,brickUv,bx,by).rgb;
  vec3 point=cameraPosition-vViewPosition*mat3(viewMatrix);
  vec2 wall=vec2(point.x+.827*point.z,point.y);
  float mottling=texture2D(wearMap,wall*vec2(.141,.182)).g;
  float drip=texture2D(wearMap,wall*vec2(.635,.077)).g;
  float wash=clamp((.53-mottling)*1.63+(.5-drip)*.64,-.4,.82);
  float bed=clamp((brickScale.x-relief.g)*brickScale.y,-.6,1.);
  float soak=rain*clamp(.52+wash*.65+bed*.17,.24,.94)*smoothstep(-.23,1.,point.y);
  vec3 clay=textureGrad(map,brickUv,bx,by).rgb;
  clay*=mix(.38,1.03,relief.r)*(1.-.096*bed-.24*wash);
  clay*=mix(vec3(1.),vec3(.68,.63,.6),soak);
  diffuseColor.rgb*=clay;
  float roughnessFactor=clamp(roughness+(relief.b-brickScale.w)*.82+bed*.07-soak*.34,.39,.98);
`
const normals=`
  vec3 mapN=textureGrad(normalMap,brickUv,bx,by).xyz*2.-1.;
  mapN.xy*=normalScale*(.78+.22*nearBrick);
  normal=normalize(tbn*mapN);
`

export function brickwork(material){
  const scan=material.normalMap?.name.split('/').pop().replace(/_(?:nor_gl|n)\.webp$/,'')
  if(!scans[scan]||!material.map||material.userData.brickwork)return
  const [height,gain,repeat,rough]=scans[scan]
  const limewash=material.map.name.includes('stucco')
  const scale=new T.Vector4(height,gain,(limewash?.004:.0105)/repeat,rough)
  material.userData.brickwork=true
  material.roughnessMap=tex(scan+'_relief.webp',false)
  material.normalScale.multiplyScalar(limewash?1.05:1.36)
  material.customProgramCacheKey=()=> 'brick-relief'
  material.onBeforeCompile=shader=>{
    shader.uniforms.brickScale={value:scale}
    shader.uniforms.wearMap=pavingUniforms.wearMap
    shader.uniforms.rain=pavingUniforms.rain
    shader.fragmentShader=uniforms+shader.fragmentShader
      .replace('#include <map_fragment>',map)
      .replace('#include <roughnessmap_fragment>','')
      .replace('#include <normal_fragment_maps>',normals)
  }
}
