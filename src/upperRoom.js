import {Vector3} from 'three'
import {bankReturn} from './framptonsFloor.js'

const roomClock={value:-1}
const windows=[],screen=new Vector3()
let elapsed=0

// A single material batch can span several buildings and both sides
// of a street. Check the actual four-vertex panes before waking an idle
// camera. Batch positions and normals are already in world coordinates.
export function trackRooms(world){
  windows.length=0
  for(const mesh of world.children){
    if(!mesh.material.userData.sash)continue
    const {position,normal}=mesh.geometry.attributes
    for(let i=0;i<position.count;i+=4){
      const p=new Vector3().fromBufferAttribute(position,i)
      p.lerp(screen.fromBufferAttribute(position,i+3),.5)
      if(p.y>=5)windows.push({mesh,p,n:new Vector3().fromBufferAttribute(normal,i)})
    }
  }
}
export function updateRooms(dt,camera,time,reduced,hour){
  const asleep=hour>=.5&&hour<5.5
  const evening=!asleep&&(time==='night'||time==='dusk')
  if(evening&&!reduced)elapsed+=dt
  roomClock.value=evening?(reduced?0:elapsed):-1
  // The enclosed return stair has no view of the street. At dusk the
  // large sash batches beyond its wall would otherwise keep it awake.
  if(!evening||reduced||bankReturn(camera.position.x,camera.position.z))return false
  for(const {mesh,p,n} of windows){
    if(!mesh.visible||p.distanceToSquared(camera.position)>60*60)continue
    if(screen.subVectors(camera.position,p).dot(n)<=0)continue
    screen.copy(p).project(camera)
    if(Math.abs(screen.x)<1.25&&Math.abs(screen.y)<1.3&&screen.z<=1&&
      screen.z>=(camera.reversedDepth?0:-1))return true
  }
  return false
}

// Each pane has a stable seed. Work out the evening's lighting and when
// somebody passes the window at its vertices, not for every pixel of glass.
const household=`
  uniform float roomClock;
  flat varying vec4 occupancy;
  void upstairs(float seed){
    occupancy=vec4(0.,0.,-1.,0.);
    if(roomClock<0.||position.y-(uv.y-.5)*sash.y<5.)return;
    float t=roomClock;
    float period=58.+54.*fract(seed*7.6);
    float pass=t>0.?period*(fract(t/period+seed*39.15+.803)-.5):100.;
    float direction=seed>.5?1.:-1.;
    float pace=.62+.39*fract(seed*31.);
    // A few households leave a lamp on only part of the evening.
    float change=0.;
    if(fract(seed*17.)>.76){
      float cycle=97.+68.*fract(seed*5.);
      float s=cycle*fract(t/cycle+seed*11.+.14);
      change=smoothstep(.57*cycle,.57*cycle+.46,s)*smoothstep(0.,.58,cycle-s);
    }
    // Reflected television light from a screen out of sight below the sill.
    float tv=0.;
    if(fract(seed*13.)<.36){
      float scene=t*(.39+seed*.35)+seed*500.;
      float cut=smoothstep(.21,.55,fract(scene));
      float shot=mix(sin(floor(scene)*37.),sin((floor(scene)+1.)*37.),cut);
      tv=.82+.27*shot+.064*sin(t*3.81+seed*31.);
    }
    occupancy=vec4(direction*pass*pace,direction,change,tv);
  }
`

// Above the shopfronts the solid floors can remain closed. Continue the
// viewing ray from each sash into a room in metres. The blinds are a short
// distance behind the pane, the light fitting near the centre and the wall
// farther back. All three move independently of the reflection on the glass.
const walls=`
flat varying vec3 windowSize;
flat varying vec4 occupancy;
uniform float curtainStyle;
float insetRect(vec2 p,vec2 extent,float aa){
  vec2 d=abs(p)-extent;
  return 1.-smoothstep(-aa,aa,max(d.x,d.y));
}
vec3 upperInterior(vec2 origin,vec3 ray,float seed,float footprint){
  vec2 halfSize=windowSize.xy*.5;
  vec3 eye=vec3(origin,0.);
  vec3 lo=vec3(-halfSize.x-.73-seed,-halfSize.y-.65,0.);
  vec3 hi=vec3(halfSize.x+1.12-.62*seed,halfSize.y+.35+.36*seed,3.2+1.5*seed);
  vec3 t=(mix(lo,hi,step(vec3(0.),ray))-eye)/(mix(vec3(-1.),vec3(1.),step(vec3(0.),ray))*max(abs(ray),vec3(.0001)));
  float len=min(min(t.x,t.y),t.z);
  vec3 p=eye+ray*len;
  float aa=clamp(footprint*(1.+len*.32),.002,.3);
  float end=hi.z-p.z;
  float side=min(hi.x-p.x,p.x-lo.x);
  float top=hi.y-p.y,bottom=p.y-lo.y;
  float u=t.z<t.x?p.x:p.z-1.85;
  float rim=min(end,side);
  float shade=.30+.29*smoothstep(0.,1.2,p.z);
  vec3 paint=mix(vec3(.28,.28,.24),vec3(.17,.24,.26),step(.56,seed));
  // Painted lining, a timber door, a small print and a double picture rail.
  float post=insetRect(vec2(u+.753,bottom-1.04),vec2(.459,1.04),aa);
  float recess=insetRect(vec2(u+.753,bottom-1.),vec2(.388,1.),aa);
  paint=mix(paint,vec3(.33,.305,.28),post);
  paint=mix(paint,vec3(.042,.03,.024),recess);
  vec2 art=vec2(u-.66,top-.94);
  paint=mix(paint,vec3(.036),insetRect(art,vec2(.368,.302),aa));
  paint=mix(paint,vec3(.44,.37,.31),insetRect(art,vec2(.336,.266),aa));
  paint=mix(paint,art.y>0.?vec3(.14,.22,.29):vec3(.053,.102,.056),insetRect(art,vec2(.27,.185),aa));
  paint*=.77+.23*smoothstep(0.,.184,rim);
  float rail=1.-smoothstep(.018-aa,.033+aa,abs(top-.31));
  paint=mix(paint,vec3(.425,.409,.38),rail);
  if(t.y<=min(t.x,t.z)){
    // Cornice shadow and the pool of light above a silk shade.
    paint=ray.y>0.?vec3(.36,.361,.37):vec3(.07,.042,.024);
    paint*=.45+.55*smoothstep(.028,.48,rim);
  }else{
    float cornice=1.-smoothstep(.092-aa,.109+aa,top);
    paint=mix(paint,vec3(.394,.381,.37),cornice);
  }
  vec3 centre=vec3(mix(-.42,.34,seed),hi.y-.59-.29*seed,1.55+seed*.8);
  vec3 diff=p-centre;
  paint*=shade*(.5+1.66/(.48+dot(diff,diff)));
  // Project a round pendant onto a plane through its suspension point.
  float r=dot(ray.xz,ray.xz);
  float along=dot(centre.xz-eye.xz,ray.xz)/max(.0001,r);
  vec3 lamp=eye+ray*along;
  if(along>0.&&along<len+.06&&seed>.16){
    vec2 q=vec2(distance(lamp.xz,centre.xz),lamp.y-centre.y);
    float cable=1.-smoothstep(.004-aa,.01+aa,q.x);
    paint=mix(paint,vec3(.018),cable*step(0.,q.y));
    float lip=.244-.226*q.y;
    float drum=insetRect(q,vec2(lip,.135),aa);
    vec3 silk=vec3(1.,.85,.65)*(.65+.87*(1.-smoothstep(0.,lip,q.x)));
    paint=mix(paint,silk,drum);
    float rim=insetRect(q-vec2(0.,-.125),vec2(lip,.014),aa);
    paint=mix(paint,vec3(.135,.077,.021),rim);
  }
  return paint;
}`
const panes=`
  vec3 incoming=-normalize(vViewPosition)*mat3(viewMatrix);
  vec3 front=normalize(normal*mat3(viewMatrix));
  vec3 right=normalize(vec3(front.z,0.,-front.x));
  vec3 ray=vec3(dot(incoming,right),incoming.y,max(.007,-dot(incoming,front)));
  vec2 base=(vMapUv-.5)*windowSize.xy;
  float footprint=max(length(dFdx(base)),length(dFdy(base)));
  float seed=windowSize.z;
  float coverage=1.-smoothstep(.063,.18,footprint);
  vec3 shade=upperInterior(base,ray,seed,footprint);
  // Curtains and slats remain attached to the reveal, with a little relief.
  vec2 look=base+ray.xy/max(.24,ray.z)*.059;
  vec2 clothUV=look/windowSize.xy+.5;
  vec3 fabric=texture2D(map,clamp(clothUV,.005,.995)).rgb;
  float height=curtainStyle==1.?.672:curtainStyle==2.?.437:curtainStyle==4.?.827:curtainStyle==5.?.071:1.1;
  float a=clamp(footprint,.002,.12);
  float blind=smoothstep(height-a,height+a,clothUV.y);
  float hem=abs(clothUV.x-.5);
  float curtain=mod(curtainStyle,2.)<.5?smoothstep(.323-a,.341+a,hem):0.;
  if(curtainStyle==4.)curtain=1.;
  float open=1.-max(curtain,blind);
  float boundary=min(.5-abs(clothUV.x-.5),.5-abs(clothUV.y-.5));
  float reveal=.21+.79*smoothstep(-.003,.036,boundary);
  vec3 room=mix(fabric,shade,open)*reveal;
  float bounce=.109+.11*seed;
  diffuseColor.rgb=mix(diffuseColor.rgb,room*mix(.73,bounce,open),coverage);
  vec3 roomLight=emissive;
  if(occupancy.z>=0.){
    float closed=1.-open;
    float lit=step(.7,emissive.r);
    vec3 lamplight=vec3(2.31,1.05,.33);
    vec3 screenGlow=occupancy.w*(1.-lit)*vec3(.46,.86,1.39)*(1.24-.56*vMapUv.y);
    roomLight=mix(emissive+screenGlow,lamplight*(1.-lit),occupancy.z);
    // Place the passer between the pendant and the curtains. A blind
    // diffuses their outline while its slats and the sky still reflect.
    if(abs(occupancy.x)<windowSize.x*.5+1.37 && coverage>.02){
      float depth=.142+.103*seed;
      vec2 q=base+ray.xy*(depth/max(.24,ray.z));
      q.x-=occupancy.x;
      q.y+=.5*windowSize.y+.65-(1.63+.12*seed+.021*sin(occupancy.x*13.));
      float blur=.026+.033*closed+footprint*.63;
      float head=length((q-vec2(.028*occupancy.y,0.))*vec2(1.,.78))-.114;
      float neck=length(vec2(q.x,max(0.,abs(q.y+.142)-.068)))-.061;
      float shoulder=length(vec2(q.x,max(0.,q.y+.364)))-.181;
      float shadow=1.-smoothstep(-blur,blur,min(head,min(neck,shoulder)));
      roomLight*=1.-shadow*mix(.92,.79,closed)*coverage;
    }
  }
  totalEmissiveRadiance=roomLight*mix(sampledDiffuseColor.rgb,room*(.69+.48*seed),coverage);
`
export function upperRoom(m){
  if(m.userData.roomProjection)return
  m.userData.roomProjection=true
  m.customProgramCacheKey=()=> 'sash-interior'
  m.onBeforeCompile=shader=>{
    shader.uniforms.curtainStyle={value:Number(m.userData.light.slice(-1))}
    shader.uniforms.roomClock=roomClock
    shader.vertexShader='attribute vec3 sash;flat varying vec3 windowSize;\n'+household+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwindowSize=sash; upstairs(sash.z);')
    shader.fragmentShader=walls+'\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n'+panes)
  }
}
