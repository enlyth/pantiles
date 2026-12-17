import * as T from 'three'
import {loadFields} from './loadLighting.js'
import {street,atlasSize,mobileAtlasSize,roomUV} from './lightVolumes.js'
import {mobileAssets,mobile} from './mobile.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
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
  ...beamUniforms,
  hearthPulse,
  lightField:{value:null},roomField:{value:null},
  skyFactor:{value:new T.Vector3()},solarFactor:{value:new T.Vector3()},
  moon:{value:0},lampFactor:{value:0},ambientFloor:{value:.17},eveningFactor:{value:0},
}
function lightTexture(data,x,y,z){
  const t=new T.Data3DTexture(data,x,y,z)
  t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter
  t.needsUpdate=true
  return t
}
async function loadField(){
  if(!('DecompressionStream' in window))return false
  const [w,h,d]=mobileAssets?mobileAtlasSize:atlasSize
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
  float stride=${mobileAssets?'2.':'1.'};
  vec3 texel=clamp((p-origin)*8.+.5,vec3(.5*stride),size-.5*stride);
  return (texel+corner)/(stride*vec3(textureSize(roomField,0)));
}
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
  // Rotate each point into the local room frame to test its distance
  // past the reveal. Read the baked grid in world coordinates.
  vec3 roomSample=wp+wn*.084;
  float inset=-1.;
  vec3 uvw=vec3(0.);
  vec3 tint=vec3(1.,.607,.328);
  if(testPoint.x<-76.8&&testPoint.x>-84.6&&testPoint.z<-5.91&&testPoint.z>-19.52&&testPoint.y<9.){
    float hall=min(testPoint.y-6.012,shopInset(testPoint-vec3(-80.6477,0.,-12.6779),vec2(.999742,-.022721),vec2(3.505,6.498),8.864));
    float stair=shopInset(testPoint-vec3(-78.029,0.,-10.347),vec2(.999742,-.022721),vec2(.928,4.141),8.864);
    inset=max(hall,stair);
    uvw=${roomUV('lounge')};
    tint=vec3(1.,.665,.419);
    // Fixed gel washes above the low stage at No. 72. The room bake
    // supplies the intensity and occlusion, these only colour the lamps.
    if(wp.y>6.06&&wp.z<-13.4){
      vec2 rig=wp.xz-vec2(-81.555,-16.59);
      vec2 key=(rig-vec2(-1.57,.028))*vec2(.527,.595);
      vec2 fill=(rig-vec2(1.64,-.253))*vec2(.573,.594);
      float blue=1.-smoothstep(.051,1.79,dot(key,key));
      float violet=1.-smoothstep(.036,1.62,dot(fill,fill));
      float high=smoothstep(7.417,8.753,wp.y);
      tint=mix(tint,vec3(.165,.482,1.855),blue*(.664+.304*high));
      tint=mix(tint,vec3(1.173,.222,1.085),violet*(.516+.376*high));
      tint=mix(tint,vec3(.185,.735,1.691),high*.744*(1.-smoothstep(.13,2.246,length(rig-vec2(-.12,.421)))));
    }
  }else if(testPoint.y<5.65||(testPoint.x>99.2&&testPoint.z>4.5&&testPoint.y<6.15)){
    if(testPoint.x>99.2&&testPoint.z>4.5){
      inset=shopInset(testPoint-vec3(106.932,0.,12.032),vec2(.84847,.52926),vec2(5.951,4.5),3.06);
      inset=min(inset,dot(testPoint.xz-vec2(109.35,17.923),vec2(-.2257,-.9742)));
      inset=max(inset,shopInset(testPoint-vec3(105.384,0.,7.740),vec2(.84847,.52926),vec2(2.1065,1.433),6.01));
      uvw=${roomUV('bank')};
      tint=vec3(1.,.691,.408);
    }else if(testPoint.z>61.&&testPoint.x< -17.){
      inset=pubInset(testPoint);
      uvw=${roomUV('taproom')};
    }else if(testPoint.z<-6.){
      // The camera shop and the cocktail bar share a diagonal party wall.
      if(testPoint.x>53.12&&testPoint.x<65.1&&dot(testPoint.xz-vec2(63.2,-7.79),vec2(.99207,.12568))<0.){
        inset=shopInset(testPoint-vec3(59.207,0.,-14.766),vec2(.99207,.12568),vec2(4.838,6.42),5.34);
        uvw=${roomUV('clock')};
        tint=vec3(1.,.691,.408);
      }else if(testPoint.x>61.){
        inset=shopInset(testPoint-vec3(67.862,0.,-13.3),vec2(.99207,.12568),vec2(3.923,6.065),4.73);
        uvw=${roomUV('cameras')};
        tint=vec3(1.,.91,.81);
      }else if(testPoint.x> -1.93&&testPoint.x<=7.43){
        inset=shopInset(testPoint-vec3(3.0132,0.,-12.8789),vec2(.997956,-.063899),vec2(4.509,2.923),5.41);
        uvw=${roomUV('odey')};
        tint=vec3(1.,.765,.569);
      }else if(testPoint.x>7.43&&testPoint.x<19.86){
        inset=max(shopInset(testPoint-vec3(9.943,0.,-17.249),vec2(.99996,-.008902),vec2(2.303,6.98),5.38),
                  shopInset(testPoint-vec3(18.366,0.,-18.066),vec2(.99996,-.008902),vec2(1.565,7.72),5.36));
        uvw=${roomUV('north')};
        tint=testPoint.x<13.?vec3(1.,.754,.52):vec3(1.,.81,.592);
      }else if(testPoint.x>=19.86&&testPoint.x<26.55){
        inset=shopInset(testPoint-vec3(23.0966,0.,-16.3873),vec2(.99996,-.008902),vec2(3.15,6.),5.34);
        uvw=${roomUV('hattons')};
        tint=vec3(1.,.718,.465);
      }
    }else if(testPoint.z>6.88&&testPoint.z<10.875&&testPoint.x>.38&&testPoint.x<4.47&&testPoint.y<2.07){
      inset=shopInset(testPoint-vec3(2.435,0.,8.67),vec2(1.,0.),vec2(1.976,1.703),1.985);
      inset=max(inset,shopInset(testPoint-vec3(3.615,0.,10.42),vec2(1.,0.),vec2(.785,.86),1.985));
      uvw=${roomUV('snug')};
    }else if(testPoint.z>=10.875&&testPoint.z<16.66&&testPoint.x>2.45&&testPoint.x<14.&&testPoint.y<2.07){
      // At the old Gloster the top of the cellar and the back of the
      // cookware shop nearly meet. Clip the terrace at its diagonal door.
      vec2 d=testPoint.xz;
      float side=shopInset(testPoint-vec3(8.228,0.,13.915),vec2(1.,0.),vec2(5.51,2.58),1.99);
      float lobby=shopInset(testPoint-vec3(3.615,0.,11.34),vec2(1.,0.),vec2(.785,.86),1.985);
      inset=min(max(lobby,side),(d.x-d.y+12.019)*.7071);
      uvw=${roomUV('cellar')};
    }else if(testPoint.x>30.7&&testPoint.x<50.7&&testPoint.z<18.35){
      if(testPoint.x>40.){
        vec3 local=testPoint-vec3(46.653,0.,11.326);
        inset=shopInset(local,vec2(.9986,.05296),vec2(3.305,6.55),3.99);
        // The entrance is chamfered across the corner.
        inset=min(inset,dot(testPoint.xz-vec2(44.248,5.22),vec2(.669,.744)));
      }else{
        inset=shopInset(testPoint-vec3(34.597,0.,12.472),vec2(.9993,.03729),vec2(3.352,4.1),4.09);
        tint=vec3(1.,.74,.52);
      }
      uvw=${roomUV('market')};
    }else if(testPoint.x>4.2&&testPoint.x<24.5){
      inset=shopInset(testPoint-vec3(14.274,0.,7.61),vec2(.99873,.050394),vec2(9.66,3.5),4.38);
      uvw=${roomUV('mottram')};
      tint=vec3(1.,.81,.61);
    }
  }
  float indoor=smoothstep(-.055,.235,inset);
  vec3 arrival=vec3(0.);
  float roomAO=1.;
  if(indoor>.0){
    vec4 room=texture(roomField,uvw);
    vec4 detail=texture(roomField,uvw+vec3(0.,0.,.5));
    field=mix(field,room*room*vec4(1.6,.6,.6,7.),indoor);
    arrival=indoor*(2.*detail.rgb-1.);
    roomAO=mix(1.,.43+.634*detail.w,indoor);
  }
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
  if(power>1.&&wp.x>-37.12&&wp.x<-27.92&&wp.z>3.31&&wp.z<10.51&&wp.y>2.51){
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
    skyLight+=moon*vec3(.094,.119,.164)*upward*(.63+.37*skyAccess);
    power*=1.+moon*.48*upward;
  #endif
  vec3 practical=lampColor*field.w*mix(power,1.17,indoor)*wrap+stageFill;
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
  if(type==='stage'){
    m.emissive.set(s.glow>1?m.userData.gel:0xffc484)
    m.emissiveIntensity=s.glow>1?12:.11+k*k*8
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
    const size=Math.min(renderer.capabilities.maxTextureSize,mobile?2048:low?3584:8192)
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
  let current,pending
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
  let last=0,adjusting=false
  return {
    shadows,
    renderShadows(){
      const previous=renderer.getRenderTarget()
      renderer.setRenderTarget(shadowPass)
      try{renderer.render(scene,shadowView)}
      finally{renderer.setRenderTarget(previous)}
    },
    get adjusting(){return adjusting},
    expose(position){
      const s=times[current]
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
    attach(world){
      world.traverse(o=>{if(o.isMesh)materials.add(o.material)})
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
      // Rapid presses of L must never keep several 104 MB reflection
      // sets in flight or replace the last choice with a stale result.
      pending?.abort()
      if(time===current)return
      const request=pending=new AbortController()
      const {signal}=request
      try{
        const [map,refl]=await Promise.all([loadSky(time),glass?loadGlass(time,signal):null])
        if(!signal.aborted)apply(time,map,refl)
      }catch(error){
        if(!signal.aborted)throw error
      }finally{
        if(pending===request)pending=undefined
      }
    }
  }
}
