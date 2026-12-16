import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {pavingUniforms,surfaceShader} from './paving.js'
import {reflectionUniforms,loadGlass,reflectShader} from './glass.js'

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
  night:{title:'Night',texture:'./lighting/night.hdr',sun:[-.927,.363,-.124],key:0xadcaff,strength:.16,
    light:[.082,.141,.261],bounce:[0,0,0],haze:0x1e2942,fog:.0072,sky:[.015,.026,.048],
    elevation:13.88,scatter:.126,exposure:1.47,glow:1.49,indoor:.96,brightness:.046},
  overcast:{title:'After rain',texture:'./lighting/overcast.hdr',sun:[-.60,.573,.56],key:0xfff3e1,strength:0,
    light:[3.27,3.75,4.4],bounce:[0,0,0],haze:0xb4c3cf,fog:.0067,sky:[1.17,1.25,1.3],
    elevation:34.8,scatter:.035,exposure:1.17,glow:.34,indoor:.38,brightness:.35}
}
const presets=Object.keys(times)
const skies=new Map()
function loadSky(time){
  if(!skies.has(time)){
    skies.set(time,new HDRLoader().loadAsync(times[time].texture).then(t=>{
      t.wrapS=T.RepeatWrapping
      t.mapping=T.UVMapping
      return t
    }))
  }
  return skies.get(time)
}
const hearthPulse={value:0}
export function hearthLight(seconds){
  const t=seconds*1.67
  hearthPulse.value=.073*Math.sin(t*3.19+.21)+.053*Math.sin(t*5.71+2.15)+.036*Math.sin(t*9.13+.68)
}
const fieldUniforms={
  hearthPulse,
  lightField:{value:null},pubField:{value:null},mottramField:{value:null},cameraField:{value:null},hattonsField:{value:null},
  skyFactor:{value:new T.Vector3()},solarFactor:{value:new T.Vector3()},
  moon:{value:0},lampFactor:{value:0},ambientFloor:{value:.17},eveningFactor:{value:0},
}
async function lightTexture(name,x,y,z){
  const buf=await new T.FileLoader().setResponseType('arraybuffer').loadAsync('./lighting/'+name+'.bin')
  const stream=new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))
  const data=new Uint8Array(await new Response(stream).arrayBuffer())
  if(data.length!==x*y*z*4)throw Error('Unexpected dimensions for '+name)
  const t=new T.Data3DTexture(data,x,y,z)
  t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter
  t.needsUpdate=true
  return t
}
async function loadField(){
  if(!('DecompressionStream' in window))return false
  const [street,pub,mottram,cameras,hattons]=await Promise.all([
    lightTexture('irradiance',416,36,228),lightTexture('taproom',152,44,192),
    lightTexture('mottram',184,48,192),lightTexture('cameras',104,44,256),
    lightTexture('hattons',64,40,224)
  ])
  fieldUniforms.lightField.value=street
  fieldUniforms.pubField.value=pub
  fieldUniforms.mottramField.value=mottram
  fieldUniforms.cameraField.value=cameras
  fieldUniforms.hattonsField.value=hattons
  return true
}
// A continuous half-metre grid spans both walks, the mews and the west
// return. Sample just in front of the wall to avoid including its interior.
const fieldShader=`
#define LIGHT_FIELD
uniform highp sampler3D lightField,pubField,mottramField,cameraField,hattonsField;
uniform vec3 skyFactor,solarFactor;
uniform float ambientFloor,lampFactor,eveningFactor,hearthPulse,moon;
// Signed inset from the two connected rooms. Keep exterior paving and
// the upper floors on the larger grid. Blend across both door reveals.
float pubInset(vec3 p){
  vec2 mainRoom=vec2(6.09,3.948)-abs(p.xz-vec2(-24.4,66.80));
  vec2 snug=vec2(1.95,3.16)-abs(p.xz-vec2(-31.903,65.17));
  float body=max(min(mainRoom.x,mainRoom.y),min(snug.x,snug.y));
  return min(body,3.59-p.y);
}
// Rotate a fragment into the survey frame at each threshold. Leave the
// upper storeys and pavement on the street volume.
float shopInset(vec3 p,vec2 axis,vec2 extent,float top){
  vec2 local=vec2(dot(p.xz,axis),dot(p.xz,vec2(-axis.y,axis.x)));
  vec2 d=extent-abs(local);
  return min(min(d.x,d.y),top-p.y);
}
vec4 readField(vec3 p) {
  vec3 grid=2.*(p+vec3(92.,1.8,28.));
  vec4 field=texture(lightField,(grid+.5)/vec3(416.,36.,228.));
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
  float bar=pubInset(testPoint);
  float mottram=shopInset(testPoint-vec3(14.274,0.,7.61),vec2(.99873,.050394),vec2(9.66,3.5),4.38);
  float cameras=shopInset(testPoint-vec3(67.862,0.,-13.3),vec2(.99207,.12568),vec2(3.923,6.065),4.73);
  float hattons=shopInset(testPoint-vec3(23.0966,0.,-16.3873),vec2(.99996,-.008902),vec2(3.15,6.),5.34);
  float shop=max(max(mottram,cameras),hattons);
  float indoor=smoothstep(-.055,.235,max(bar,shop));
  float retail=indoor*step(-.055,shop);
  vec3 arrival=vec3(0.);
  float roomAO=1.;
  if(indoor>.0){
    // Lower half stores energy as in the street volume. Upper half
    // contains the first directional moment of local lamps and short AO.
    vec3 p=wp+wn*.084;
    vec3 offset=vec3(0.,0.,.5);
    vec4 room,detail;
    if(mottram>-.055){
      vec3 uvw=((p-vec3(3.,.5,2.))*8.+.5)/vec3(184.,48.,192.);
      room=texture(mottramField,uvw);
      detail=texture(mottramField,uvw+offset);
    }else if(hattons>-.055){
      vec3 uvw=((p-vec3(19.,1.5,-23.25))*8.+.5)/vec3(64.,40.,224.);
      room=texture(hattonsField,uvw);
      detail=texture(hattonsField,uvw+offset);
    }else if(cameras>-.055){
      vec3 uvw=((p-vec3(61.,.5,-21.625))*8.+.5)/vec3(104.,44.,256.);
      room=texture(cameraField,uvw);
      detail=texture(cameraField,uvw+offset);
    }else{
      vec3 uvw=((p-vec3(-34.5,-1.25,61.))*8.+.5)/vec3(152.,44.,192.);
      room=texture(pubField,uvw);
      detail=texture(pubField,uvw+offset);
    }
    field=mix(field,room*room*vec4(1.6,.6,.6,7.),indoor);
    arrival=indoor*(2.*detail.rgb-1.);
    roomAO=mix(1.,.43+.634*detail.w,indoor);
  }
  float skyAccess=field.x;
  float groundGlow=mix(field.y,field.z,eveningFactor);
  vec3 skyLight=skyFactor*(.15+pow(skyAccess,.81)*.93)*(.8+.29*wn.y);
  vec3 bounced=solarFactor*groundGlow*(1.-.35*wn.y);
  float wrap=clamp(1.+1.18*dot(wn,arrival),.17,2.04);
  vec3 lampColor=mix(vec3(1.,.51,.21),vec3(1.,.607,.328),indoor);
  lampColor=mix(lampColor,hattons>-.055?vec3(1.,.718,.465):mottram>-.055?vec3(1.,.81,.61):vec3(1.,.91,.81),retail);
  // The glazed pub and fish market share the street grid. Their
  // bar fittings remain lit at lunchtime with the street lights off.
  float duke=shopInset(testPoint-vec3(46.653,0.,11.326),vec2(.9986,.05296),vec2(3.305,6.55),3.99);
  float fish=shopInset(testPoint-vec3(34.597,0.,12.472),vec2(.9993,.03729),vec2(3.352,4.1),4.09);
  float counter=smoothstep(.005,.31,max(duke,fish));
  float power=mix(lampFactor,max(lampFactor,.63),counter);
  // Let light from the town and the striped spill from the street lamps
  // pick out tread tops. Keep the vertical risers and shop walls darker.
  #ifdef PAVING
    float upward=max(0.,wn.y);
    skyLight+=moon*vec3(.094,.119,.164)*upward*(.63+.37*skyAccess);
    power*=1.+moon*.48*upward;
  #endif
  vec3 practical=lampColor*field.w*mix(power,1.17,indoor)*wrap;
  if(bar>-.055){
    vec3 fire=wp-vec3(-29.51,.161,68.677);
    float d2=dot(fire,fire);
    float fade=(1.-smoothstep(1.6,7.,d2))*smoothstep(-.15,.12,fire.x);
    float light=(.4+hearthPulse)*fade*max(.13,-dot(fire,wn)*inversesqrt(d2+.01));
    practical+=vec3(1.,.291,.065)*light/(.31+d2);
  }
  irradiance=roomAO*((vec3(ambientFloor)+skyLight)*(1.-.31*indoor)+bounced+practical);
  iblIrradiance=vec3(0.);
  #ifdef STANDARD
    float glassFactor=1.-smoothstep(.18,.4,material.roughness);
    #ifdef STREET_GLASS
      vec3 skyLobe=skyFactor*(.078+.28*skyAccess)+.12*practical;
      if(material.roughness<.56){
        vec3 mirror=streetReflection(wp,wn,material.roughness);
        #ifdef PAVING
          float strength=mix(.62,1.15,glassFactor);
        #else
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
  m.customProgramCacheKey=()=>oldKey+(glass?'local-reflections':'field')
  m.onBeforeCompile=function(shader,renderer){
    original.call(this,shader,renderer)
    Object.assign(shader.uniforms,fieldUniforms)
    if(glass){
      Object.assign(shader.uniforms,reflectionUniforms)
      shader.fragmentShader='#define STREET_GLASS\n'+reflectShader+shader.fragmentShader
    }
    const token='#include <lights_fragment_end>'
    shader.fragmentShader=fieldShader+shader.fragmentShader.replace(token,indirect+token)
  }
}
function addSky(scene){
  const uniforms={pano:{value:null},intensity:{value:new T.Vector3()},offset:{value:0},altitude:{value:0}}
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
      uniform float offset,altitude;
      varying vec3 direction;
      void main(){
        vec3 d=normalize(direction);
        vec2 st=vec2(atan(d.z,d.x)*.159154943+offset,.5+atan(d.y*altitude,length(d.xz))*.318309886);
        vec3 col=texture2D(pano,st).rgb*intensity;
        gl_FragColor=vec4(min(col,vec3(22.,20.,18.)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const dome=new T.Mesh(new T.SphereGeometry(12,32,24),material)
  dome.frustumCulled=false;dome.renderOrder=2000
  scene.add(dome)
  return function updateSky(s,map){
    const [x,y,z]=s.sun
    uniforms.pano.value=map
    uniforms.offset.value=(s===times.overcast?.4668:s===times.day?.595:s===times.dusk?.594:.6)-Math.atan2(z,x)/(Math.PI*2)
    uniforms.altitude.value=Math.tan(s.elevation*Math.PI/180)*Math.hypot(x,z)/y
    uniforms.intensity.value.set(...s.sky)
  }
}
function shadeLamps(m,s){
  const type=m.userData.light||m.userData.pubLight
  if(!type)return
  const k=m.userData.indoorLamp?.772:s.indoor
  if(type==='festoon'){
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
      m.emissiveIntensity=dim*k*k*3.6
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
export async function daylight(renderer,scene,compact,initial){
  const hasFloat=renderer.extensions.has('EXT_color_buffer_float')
  const [map,field,pan]=await Promise.all([
    loadSky(initial),loadField().catch(e=>{console.warn(e);return false}),
    loadGlass(initial).catch(e=>{console.warn(e);return null})
  ])
  const glass=!!(field&&pan)
  const sun=new T.DirectionalLight()
  sun.castShadow=true
  function shadows(low){
    const size=Math.min(renderer.capabilities.maxTextureSize,low?3584:8192)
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
  const materials=new Set()
  let current,requested=initial
  function apply(time,texture,reflections){
    current=time
    const s=times[time]
    aimSun(sun,s)
    updateSky(s,texture)
    sky.intensity=s.light[1]*(field?.46:.62)
    pavingUniforms.rain.value=time==='overcast'?1:0
    fieldUniforms.ambientFloor.value=s.brightness
    fieldUniforms.lampFactor.value=s.glow
    fieldUniforms.moon.value=time==='night'?1:0
    fieldUniforms.skyFactor.value.set(...s.light)
    fieldUniforms.solarFactor.value.set(...s.bounce)
    fieldUniforms.eveningFactor.value=time==='day'?0:1
    for(const m of materials)shadeLamps(m,s)
    scene.fog.color.set(s.haze);scene.fog.density=s.fog
    renderer.toneMappingExposure=s.exposure
    renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
    if(glass){
      reflectionUniforms.streetViews.value?.dispose()
      reflectionUniforms.streetViews.value=reflections
    }else{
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
  let last=0
  return {
    shadows,
    expose(position){
      const s=times[current]
      let exposure=s.exposure
      if(field){
        const data=fieldUniforms.lightField.value.image.data
        const a=(position.x+92)*2,b=(position.y+1.8)*2,d=(position.z+28)*2
        const x=Math.floor(a),y=Math.floor(b),z=Math.floor(d)
        if(x>=0&&x<415&&y>=0&&y<35&&z>=0&&z<227){
          let sky=0,glow=0
          for(let k=0;k<8;k++){
            const i=x+(k&1),j=y+((k>>1)&1),h=z+(k>>2)
            const n=(i+416*(j+36*h))*4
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
      previous.copy(position);last=now
      return s.scatter
    },
    attach(world){
      for(const mesh of world.children)materials.add(mesh.material)
      for(const m of materials)if(m.userData.paving)surfaceShader(m)
      if(field)for(const m of materials){
        if(m.isMeshStandardMaterial)applyField(m,glass)
        else if(m.isMeshLambertMaterial)applyField(m,false)
      }
      apply(initial,map,pan)
    },
    get current(){return current},
    async set(time){
      if(!presets.includes(time))return
      requested=time
      if(time!==current){
        const [map,refl]=await Promise.all([loadSky(time),glass?loadGlass(time):null])
        if(requested===time)apply(time,map,refl)
      }
    }
  }
}
