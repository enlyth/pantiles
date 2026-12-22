import * as T from 'three'
import {roomZones,zoneShader} from './roomZones.js'
import {shopLight} from './shopHours.js'
import {loadFields} from './loadLighting.js'
import {street,atlasSize,mobileAtlasSize} from './lightVolumes.js'
import {smallLighting,mobile} from './mobile.js'
import {liveLight} from './liveLight.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {loadBytes} from './assets.js'
import {decodeSky} from './skyCodec.js'
import {pavingUniforms,surfaceShader} from './paving.js'
import {reflectionUniforms,loadGlass,reflectShader} from './glass.js'
import {beamUniforms,beamDeclarations,beamShader} from './headlights.js'

// Match the two solar directions in scripts/lighting/bake.cpp. At dusk
// only diffuse skylight and practicals remain. Night uses a low cool
// key aligned with the visible moon. The solar bounce is disabled.
export const times={
  day:{title:'Daylight',texture:'./textures/sky.hdr',sun:[.51,.765,.43],key:0xffecd0,strength:5.4,
    light:[1.88,2.2,2.79],bounce:[3.36,2.76,2.25],haze:0xc3d3de,fog:.0042,sky:[1.84,1.9,2.02],
    elevation:48,scatter:.043,exposure:1.15,glow:.12,indoor:.16,brightness:.275},
  afternoon:{title:'Golden hour',texture:'./lighting/afternoon.hdr',sun:[-.86,.445,-.247],key:0xffbc76,strength:6.35,
    light:[1.38,1.55,2.17],bounce:[4.5,2.54,1.18],haze:0xe9b991,fog:.005,sky:[1.8,1.62,1.49],
    elevation:19.2,scatter:.057,exposure:1.27,glow:.205,indoor:.26,brightness:.226},
  dusk:{title:'Dusk',texture:'./lighting/dusk.hdr',sun:[-.86,.445,-.247],key:0x9cb7ff,strength:0,
    light:[.32,.54,1.08],bounce:[0,0,0],haze:0x6f859e,fog:.006,sky:[.058,.102,.237],
    elevation:20.6,scatter:.103,exposure:1.46,glow:1.58,indoor:1,brightness:.104},
  night:{title:'Night',texture:'./lighting/night.hdr',sun:[-.927,.363,-.124],key:0xadcaff,strength:.095,
    light:[.054,.091,.164],bounce:[0,0,0],haze:0x141e30,fog:.0072,sky:[.0075,.013,.024],
    elevation:13.88,scatter:.126,exposure:1.47,glow:1.49,indoor:.96,brightness:.046},
  overcast:{title:'Overcast',texture:'./lighting/overcast.hdr',sun:[-.60,.573,.56],key:0xfff3e1,strength:0,
    light:[2.05,2.31,2.7],bounce:[0,0,0],haze:0x95a5b4,fog:.0067,sky:[.42,.48,.54],
    elevation:34.8,scatter:.035,exposure:1.17,glow:.34,indoor:.38,brightness:.266}
}
const presets=Object.keys(times)
const skies=new Map()
async function readSky(path){
  const url=URL.createObjectURL(new Blob([decodeSky(await loadBytes(path))]))
  try{return await new HDRLoader().loadAsync(url)}
  finally{URL.revokeObjectURL(url)}
}
function loadSky(time){
  if(!skies.has(time)){
    skies.set(time,readSky(times[time].texture).then(t=>{
      t.wrapS=T.RepeatWrapping
      t.mapping=T.UVMapping
      return t
    }).catch(error=>{skies.delete(time);throw error}))
  }
  return skies.get(time)
}
const hearthPulse={value:0}
export function hearthLight(seconds){
  const t=seconds*1.67
  hearthPulse.value=.073*Math.sin(t*3.19+.21)+.053*Math.sin(t*5.71+2.15)+.036*Math.sin(t*9.13+.68)
}
const fieldUniforms={
  ...beamUniforms,...roomZones(),
  hearthPulse,concert:{value:1},
  lightField:{value:null},roomField:{value:null},
  skyFactor:{value:new T.Vector3()},solarFactor:{value:new T.Vector3()},
  moon:{value:0},lampFactor:{value:0},ambientFloor:{value:.17},eveningFactor:{value:0},
}
// Moving precipitation samples the same street lamps and skylight as the paving.
export const weatherLight={lightField:fieldUniforms.lightField,
  skyFactor:fieldUniforms.skyFactor,lampFactor:fieldUniforms.lampFactor}
function lightTexture(data,x,y,z){
  const t=new T.Data3DTexture(data,x,y,z)
  t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter
  t.needsUpdate=true
  return t
}
async function loadField(){
  if(!('DecompressionStream' in window))return false
  const [w,h,d]=smallLighting?mobileAtlasSize:atlasSize
  const {outside,atlas}=await loadFields()
  fieldUniforms.lightField.value=lightTexture(outside,...street.size)
  fieldUniforms.roomField.value=lightTexture(atlas,w,h,2*d)
  return true
}
// A continuous half-metre grid spans both walks, the mews and the west
// return. Sample just in front of the wall to avoid including its interior.
const fieldShader=`
#define LIGHT_FIELD
${beamDeclarations}
uniform highp sampler3D lightField,roomField;
vec3 roomCoord(vec3 p,vec3 origin,vec3 size,vec3 corner){
  // The smaller atlas averages pairs of samples centred at 0.5, 2.5, ...
  float stride=${smallLighting?'2.':'1.'};
  vec3 texel=clamp((p-origin)*8.+.5,vec3(.5*stride),size-.5*stride);
  return (texel+corner)/(stride*vec3(textureSize(roomField,0)));
}
uniform vec3 skyFactor,solarFactor;
uniform float ambientFloor,lampFactor,eveningFactor,hearthPulse,moon,concert;
${zoneShader}
vec4 readField(vec3 p) {
  vec3 grid=2.*(p-vec3(${street.origin}));
  vec4 field=texture(lightField,(grid+.5)/vec3(${street.size}));
  float outer=max(max(abs(p.x-12.)-99.,abs(p.z-29.)-52.),p.y-12.);
  field=field*field*vec4(1.6,.6,.6,7.);
  return mix(field,vec4(.87,.1,.078,0.),smoothstep(.0,5.,outer));
}
`
const indirect=`
  vec3 wn=normalize(normal*mat3(viewMatrix));
  vec3 wp=cameraPosition-vViewPosition*mat3(viewMatrix);
  vec4 field=readField(wp+wn*.305);
  vec3 testPoint=wp+wn*.114;
  int zone=roomIndex(testPoint);
  float indoor=0.,roomPower=1.;
  vec3 tint=vec3(1.,.607,.328);
  vec3 arrival=vec3(0.);
  float roomAO=1.;
  if(zone>0)indoor=smoothstep(-.055,.235,roomInset(testPoint,zone));
  if(zone>atlasRooms){
    field.w*=mix(1.,roomRow(zone,2).w,indoor);
    indoor=0.;
  }
  if(indoor>0.){
    vec4 origin=roomRow(zone,0),dims=roomRow(zone,1);
    vec4 slot=roomRow(zone,2);
    roomPower=slot.w;
    vec3 uvw=roomCoord(wp+wn*.084,origin.xyz,dims.xyz,slot.xyz);
    tint=vec3(1.,origin.w,dims.w);
    // Fixed gel washes above the low stage at 70–72. The room bake
    // supplies the intensity and occlusion, these only colour the lamps.
    if(wp.x< -71.8&&wp.y>6.06&&wp.z<-13.4){
      vec2 rig=wp.xz-vec2(-76.555,-16.704);
      vec2 key=(rig-vec2(-1.57,.028))*vec2(.527,.595);
      vec2 fill=(rig-vec2(1.64,-.253))*vec2(.573,.594);
      float blue=1.-smoothstep(.051,1.79,dot(key,key));
      float violet=1.-smoothstep(.036,1.62,dot(fill,fill));
      float high=smoothstep(7.417,8.753,wp.y);
      tint=mix(tint,vec3(.165,.482,1.855),blue*(.664+.304*high));
      tint=mix(tint,vec3(1.173,.222,1.085),violet*(.516+.376*high));
      tint=mix(tint,vec3(.185,.735,1.691),high*.744*(1.-smoothstep(.13,2.246,length(rig-vec2(-.12,.421)))));
    }
    vec4 room=texture(roomField,uvw);
    vec4 detail=texture(roomField,uvw+vec3(0.,0.,.5));
    field=mix(field,room*room*vec4(1.6,.6,.6,7.),indoor);
    arrival=indoor*(2.*detail.rgb-1.);
    roomAO=mix(1.,.43+.634*detail.w,indoor);
  }
  #ifdef STANDARD
    totalEmissiveRadiance*=mix(1.,roomPower,indoor);
  #endif
  float skyAccess=field.x;
  float groundGlow=mix(field.y,field.z,eveningFactor);
  vec3 skyLight=skyFactor*(.15+pow(skyAccess,.81)*.93)*(.8+.29*wn.y);
  vec3 bounced=solarFactor*groundGlow*(1.-.35*wn.y);
  float wrap=clamp(1.+1.18*dot(wn,arrival),.17,2.04);
  vec3 lampColor=mix(vec3(1.,.51,.21),tint,indoor);
  float power=lampFactor;
  vec3 stageFill=vec3(0.);
  // On jazz evenings a pair of coloured washes meet below the bandstand
  // canopy. Keep the practical spill along the path and stairs amber.
  if(concert>0.&&power>1.&&wp.x>-37.12&&wp.x<-27.92&&wp.z>3.31&&wp.z<10.51&&wp.y>2.51){
    vec2 stage=wp.xz-vec2(-32.52,6.91);
    vec2 edge=abs(stage);
    float apron=max(max(edge.x-3.78,edge.y-2.50),.708*(edge.x+edge.y-5.42));
    float mask=(1.-smoothstep(-.65,.746,apron))*smoothstep(2.65,3.24,wp.y)
              *(1.-smoothstep(5.95,6.36,wp.y));
    float rose=.5+.47*sin(stage.x*1.46+stage.y*.84);
    vec3 hue=mix(vec3(.095,.108,.84),vec3(.866,.061,.252),rose);
    lampColor=mix(lampColor,hue,mask*.94);
    // Warm spots at the two outer downlights. The colour wash alone
    // leaves the pianist and bassist in silhouette from the promenade.
    vec3 spot=vec3(sign(stage.x)*2.12-stage.x,5.47-wp.y,-1.54-stage.y);
    float direct=max(0.,dot(wn,normalize(spot)));
    stageFill=vec3(1.,.79,.56)*mask*direct*smoothstep(1.45,2.65,edge.x)
      *(1.-smoothstep(1.18,2.7,length(spot.xz)))*1.42;
  }
  // Let light from the town and the striped spill from the street lamps
  // pick out tread tops. Keep the vertical risers and shop walls darker.
  #ifdef PAVING
    float upward=max(0.,wn.y);
    skyLight+=moon*vec3(.122,.158,.226)*upward*(.63+.37*skyAccess);
    power*=1.+moon*.48*upward;
  #endif
  #ifdef DISPLAY_ROOM
    power*=displayPower;
  #endif
  vec3 practical=lampColor*field.w*mix(power,1.17*roomPower,indoor)*wrap+stageFill;
  if(indoor>0.&&wp.z>61.&&wp.x< -17.){
    vec3 fire=wp-vec3(-29.51,.161,68.677);
    float d2=dot(fire,fire);
    float fade=(1.-smoothstep(1.6,7.,d2))*smoothstep(-.15,.12,fire.x);
    float light=(.4+hearthPulse)*fade*max(.13,-dot(fire,wn)*inversesqrt(d2+.01));
    practical+=vec3(1.,.291,.065)*light/(.31+d2);
  }
  if(indoor<.1){
    ${beamShader}
  }
  irradiance=roomAO*((vec3(ambientFloor)+skyLight)*(1.-.31*indoor)+bounced+practical);
  iblIrradiance=vec3(0.);
  #ifdef STANDARD
    float glassFactor=1.-smoothstep(.18,.4,material.roughness);
    #ifdef STREET_GLASS
      vec3 skyLobe=skyFactor*(.078+.28*skyAccess)+.12*practical;
      if(material.roughness<.56){
        #ifdef PAVING
          vec3 mirror=pavingReflection(wp,wn,material.roughness);
          float strength=mix(.62,1.15,glassFactor);
        #else
          vec3 mirror=streetReflection(wp,wn,material.roughness);
          float strength=mix(.74,2.91,glassFactor);
        #endif
        radiance=mix(mirror*strength,skyLobe,smoothstep(.35,.56,material.roughness));
      }else{
        radiance=skyLobe;
      }
    #else
      radiance*=mix(.23+skyAccess*.69,3.85,glassFactor);
    #endif
    if(indoor>0.){
      // A little directional sheen on polished brass, glasses and varnish.
      vec3 eyeDir=normalize(cameraPosition-wp);
      float spec=max(0.,dot(reflect(-eyeDir,wn),arrival));
      float hot=pow(spec,mix(42.,4.,material.roughness));
      radiance*=mix(1.,.42,indoor);
      radiance+=practical*hot*3.7*indoor;
    }
  #else
    irradiance=irradiance*.52+.15*skyFactor;
  #endif
`
function applyField(m,glass){
  const original=m.onBeforeCompile,oldKey=m.customProgramCacheKey()
  const retail=['pendant','display'].includes(m.userData.light)
  m.customProgramCacheKey=()=>oldKey+(glass?'local-reflections':'field')+(retail?'retail':'')
  m.onBeforeCompile=function(shader,renderer){
    original.call(this,shader,renderer)
    Object.assign(shader.uniforms,fieldUniforms)
    if(retail){
      shader.uniforms.retailPower=shopLight('shop')
      shader.fragmentShader='uniform float retailPower;\n'+shader.fragmentShader.replace(
        '#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=retailPower;')
    }
    if(glass){
      Object.assign(shader.uniforms,reflectionUniforms)
      shader.fragmentShader='#define STREET_GLASS\n'+reflectShader+shader.fragmentShader
    }
    const token='#include <lights_fragment_end>'
    shader.fragmentShader=fieldShader+shader.fragmentShader.replace(token,indirect+token)
  }
}
function addSky(scene){
  const uniforms={pano:{value:null},intensity:{value:new T.Vector3()},offset:{value:0},altitude:{value:0},cloud:{value:0},raise:{value:0},nightCover:{value:0}}
  const material=new T.ShaderMaterial({
    uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 direction;
      void main(){
        direction=position;
        gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;
        #ifdef USE_REVERSED_DEPTH_BUFFER
          gl_Position.z=0.;
        #endif
      }`,
    fragmentShader:`
      uniform sampler2D pano;
      uniform vec3 intensity;
      uniform float offset,altitude,cloud,raise,nightCover;
      varying vec3 direction;
      void main(){
        vec3 d=normalize(direction);
        vec2 st=vec2(atan(d.z,d.x)*.159154943+offset,.5+atan(d.y*altitude,length(d.xz))*.318309886);
        // For a low sun shift the panorama up its latitude axis instead
        // of stretching the solar disc to the full height of the sky.
        float latitudeShift=raise*min(1.,(1.-st.y)*2.45);
        st.y+=latitudeShift<0.?latitudeShift*smoothstep(.5,.586,st.y):latitudeShift;
        vec3 col=texture2D(pano,st).rgb*intensity;
        if(cloud>0.){
          float luma=dot(col,vec3(.2126,.7152,.0722));
          col=mix(col,min(luma,1.7)*vec3(.89,.95,1.),cloud);
          // Keep a faint glow close to the roofs. Scale it with the night
          // panorama so cloud cover follows the same twilight fade.
          vec3 ceiling=intensity*mix(vec3(4.8,2.6,1.7),vec3(.8,.77,.71),smoothstep(.0,.48,d.y));
          col=mix(col,ceiling,nightCover);
        }
        gl_FragColor=vec4(min(col,vec3(22.,20.,18.)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const dome=new T.Mesh(new T.SphereGeometry(12,32,24),material)
  dome.frustumCulled=false;dome.renderOrder=2000
  scene.add(dome)
  return function updateSky(s,map,time,live){
    const [x,y,z]=s.sun
    uniforms.pano.value=map
    uniforms.offset.value=(time==='overcast'?.4668:time==='day'?.595:time==='dusk'?.594:.6)-Math.atan2(z,x)/(Math.PI*2)
    const align=live?.altitude!=null&&(time==='day'||time==='afternoon')
    uniforms.altitude.value=live?.altitude!=null?1:Math.tan(s.elevation*Math.PI/180)*Math.hypot(x,z)/y
    const a=live?.altitude??0
    uniforms.raise.value=align?(s.elevation-a)/(180*Math.min(1,(.5-a/180)*2.45)):0
    uniforms.cloud.value=live&&time!=='overcast'?T.MathUtils.smoothstep(live.cloud,.18,.81):0
    uniforms.nightCover.value=time==='night'?uniforms.cloud.value:0
    uniforms.intensity.value.set(...s.sky)
  }
}
function shadeLamps(m,s){
  const type=m.userData.light||m.userData.pubLight
  if(!type)return
  const k=m.userData.indoorLamp?.772:s.indoor
  if(type==='stage'){
    const concert=fieldUniforms.concert.value
    const show=s.glow>1&&concert
    m.emissive.set(show?m.userData.gel:0xffc484)
    m.emissiveIntensity=show?12:concert?.11+k*k*8:.11
  }else if(type==='festoon'){
    m.color.set(0xffcf7d).multiplyScalar(.72+k*k*21)
  }else if(type==='shop'){
    m.color.setRGB(.25+.84*k,.24+.65*k,.218+.49*k)
  }else if(type==='display'){
    m.emissiveIntensity=.66+.44*k
  }else if(m.emissive){
    if(type.startsWith('pane')){
      const variant=Number(type.slice(-1))
      const dim=[0,.45,1,0,.1,.76][variant]||.01
      m.emissiveMap=m.map
      m.emissive.set(0xffb065)
      const occupied=s.awake==null?1:T.MathUtils.smoothstep(s.awake,variant*.12,.38+variant*.12)
      m.emissiveIntensity=dim*k*k*3.6*(.045+.955*occupied)
    }else{
      m.emissive.set(0xffb35b)
      if(type==='glass')m.emissiveIntensity=.21*k
      else if(type==='window')m.emissiveIntensity=.54*k
      else if(type==='pendant')m.emissiveIntensity=1.32+k*4
      else m.emissiveIntensity=.09+k*k*12
    }
  }
}
// Fit the shadow frustum to both walks and the mews, irrespective of bearing.
// Its long axis follows the promenade. Rebuild only on a lighting change.
function aimSun(sun,s){
  const d=new T.Vector3(...s.sun).normalize(),center=new T.Vector3(8,3,17)
  sun.position.copy(center).addScaledVector(d,157);sun.target.position.copy(center)
  sun.color.set(s.key);sun.intensity=s.strength
  const cam=sun.shadow.camera
  cam.up.set(0,0,-1)
  const x=new T.Vector3().crossVectors(cam.up,d).normalize()
  const y=new T.Vector3().crossVectors(d,x)
  const box=new T.Box2()
  for(const [u,v] of [[-91,-23],[115,-23],[115,33],[43,84],[-84,84],[-91,33]]){
    for(const h of [-2,19]){
      const p=new T.Vector3(u,h,v).sub(center)
      box.expandByPoint(new T.Vector2(p.dot(x),p.dot(y)))
    }
  }
  Object.assign(cam,{left:box.min.x-2,right:box.max.x+2,top:box.max.y+2,bottom:box.min.y-2,near:8,far:300})
  cam.updateProjectionMatrix()
}
export async function daylight(renderer,scene,compact,initial,loaded=()=>{}){
  const hasFloat=renderer.extensions.has('EXT_color_buffer_float')
  const [map,field,pan]=await Promise.all([
    loadSky(initial).finally(()=>loaded('sky')),
    loadField().catch(e=>{console.warn(e);return false}).finally(()=>loaded('indirect light')),
    loadGlass(initial).catch(e=>{console.warn(e);return null}).finally(()=>loaded('window reflections'))
  ])
  const glass=!!(field&&pan)
  const sun=new T.DirectionalLight()
  sun.castShadow=true
  // A light-only view builds the shared shadow map before rendering
  // the player's view. The sun still sees all ordinary layer-zero casters.
  const shadowView=new T.OrthographicCamera(-1,1,1,-1,1,2)
  const shadowPass=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
  shadowView.layers.set(1)
  sun.layers.enable(1)
  sun.shadow.camera.layers.enable(1)
  function shadows(low){
    // At dusk and under heavy cloud the sun contributes no direct light. Keep a
    // valid sampler and the same shader variants for later time changes,
    // without uploading every shadow caster on a phone's first frame.
    const empty=mobile&&sun.intensity===0
    if(empty)sun.shadow.camera.layers.disable(0)
    else sun.shadow.camera.layers.enable(0)
    const size=empty?1:Math.min(renderer.capabilities.maxTextureSize,mobile?2048:low?3584:8192)
    const height=Math.round(size*(low?.625:.75))
    if(sun.shadow.mapSize.x===size&&sun.shadow.mapSize.y===height)return
    sun.shadow.map?.dispose()
    sun.shadow.map=null
    sun.shadow.mapSize.set(size,height)
    sun.shadow.radius=low?1.36:2.04
    renderer.shadowMap.needsUpdate=true
  }
  shadows(compact)
  sun.shadow.bias=-.000045;sun.shadow.normalBias=.017
  const sky=new T.HemisphereLight(0xc3dcff,0xffefdc,1.25)
  scene.add(sun,sun.target)
  scene.add(sky)
  scene.fog=new T.FogExp2(0xc3d3de,.0042)
  const updateSky=addSky(scene)
  const cube=new T.WebGLCubeRenderTarget(compact?128:256,{type:hasFloat?T.HalfFloatType:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  const probe=new T.CubeCamera(.18,250,cube)
  probe.position.set(32,4,-3.8)
  const materials=new Set(),stageLamps=[]
  let current,pending,active,currentSky,liveMode=false
  function apply(time,texture,reflections,live){
    const s=live?liveLight(times,live):times[time]
    const moved=!active||active.strength!==s.strength||s.strength>0&&s.sun.some((v,i)=>v!==active.sun[i])
    const changed=time!==current
    active=s
    currentSky=texture
    current=time
    liveMode=!!live
    if(moved)aimSun(sun,s)
    if(mobile)shadows(compact)
    updateSky(s,texture,time,live)
    sky.intensity=s.light[1]*(field?.46:.62)
    pavingUniforms.rain.value=live?.weather?.fall?Math.min(1,.65+live.weather.fall):0
    fieldUniforms.ambientFloor.value=s.brightness
    fieldUniforms.lampFactor.value=s.glow
    fieldUniforms.moon.value=time==='night'?1:0
    fieldUniforms.skyFactor.value.set(...s.light)
    fieldUniforms.solarFactor.value.set(...s.bounce)
    fieldUniforms.eveningFactor.value=live?.altitude!=null?1-T.MathUtils.smoothstep(live.altitude,7,30):time==='day'?0:1
    for(const m of materials)shadeLamps(m,s)
    scene.fog.color.set(s.haze);scene.fog.density=s.fog
    if(changed)renderer.toneMappingExposure=s.exposure
    renderer.shadowMap.autoUpdate=false
    if(moved)renderer.shadowMap.needsUpdate=true
    if(glass){
      if(reflections){
        reflectionUniforms.streetViews.value?.dispose()
        reflectionUniforms.streetViews.value=reflections
      }
    }else if(changed){
      scene.environment=null
      scene.traverse(o=>o.visible=true)
      probe.update(renderer,scene)
      scene.environment=cube.texture
      scene.environmentIntensity=.59
    }
  }
  // Let the eye adapt a little inside the passage. Use the light at
  // head height, independent of view direction and of which signs are lit.
  const previous=new T.Vector3(500,0,0)
  let last=0,adjusting=false
  return {
    shadows,
    stage(on){
      if(fieldUniforms.concert.value===Number(on))return
      fieldUniforms.concert.value=Number(on)
      for(const m of stageLamps)shadeLamps(m,active)
    },
    renderShadows(){
      const previous=renderer.getRenderTarget()
      renderer.setRenderTarget(shadowPass)
      try{renderer.render(scene,shadowView)}
      finally{renderer.setRenderTarget(previous)}
    },
    get adjusting(){return adjusting},
    expose(position){
      const s=active
      let exposure=s.exposure
      if(field){
        const data=fieldUniforms.lightField.value.image.data
        const [ox,oy,oz]=street.origin,[W,H,D]=street.size
        const a=(position.x-ox)*2,b=(position.y-oy)*2,d=(position.z-oz)*2
        const x=Math.floor(a),y=Math.floor(b),z=Math.floor(d)
        if(x>=0&&x<W-1&&y>=0&&y<H-1&&z>=0&&z<D-1){
          let sky=0,glow=0
          for(let k=0;k<8;k++){
            const i=x+(k&1),j=y+((k>>1)&1),h=z+(k>>2)
            const n=(i+W*(j+H*h))*4
            const w=(1-Math.abs(a-i))*(1-Math.abs(b-j))*(1-Math.abs(d-h))
            sky+=data[n]*w/255
            glow+=data[n+3]*w/255
          }
          const dark=1-T.MathUtils.smoothstep(1.6*sky*sky+.42*glow*glow*s.glow,.03,.44)
          exposure*=1+dark*(current==='night'?.06:current==='dusk'?.11:.29)
        }
      }
      const now=performance.now(),settle=previous.distanceToSquared(position)>12?1:1-Math.exp((last-now)*.0024)
      renderer.toneMappingExposure+=(exposure-renderer.toneMappingExposure)*settle
      adjusting=Math.abs(renderer.toneMappingExposure-exposure)>.00005
      previous.copy(position);last=now
      return s.scatter
    },
    attach(world,live){
      world.traverse(o=>{if(o.isMesh)materials.add(o.material)})
      for(const m of materials)if(m.userData.light==='stage')stageLamps.push(m)
      for(const m of materials)if(m.userData.paving)surfaceShader(m)
      if(field)for(const m of materials){
        if(m.isMeshStandardMaterial)applyField(m,glass)
        else if(m.isMeshLambertMaterial)applyField(m,false)
      }
      apply(initial,map,pan,live)
    },
    get current(){return current},
    async set(time,live){
      if(!presets.includes(time))return
      // Rapid presses of L must never keep several 104 MB reflection
      // sets in flight or replace the last choice with a stale result.
      pending?.abort()
      if(time===current){
        if(live||liveMode)apply(time,currentSky,null,live)
        return
      }
      const request=pending=new AbortController()
      const {signal}=request
      try{
        const [map,refl]=await Promise.all([loadSky(time),glass?loadGlass(time,signal):null])
        if(!signal.aborted)apply(time,map,refl,live)
      }catch(error){
        if(!signal.aborted)throw error
      }finally{
        if(pending===request)pending=undefined
      }
    }
  }
}
