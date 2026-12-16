// Above the shopfronts the solid floors can remain closed. Continue the
// viewing ray from each sash into a room in metres. The blinds are a short
// distance behind the pane, the light fitting near the centre and the wall
// farther back. All three move independently of the reflection on the glass.
const walls=`
flat varying vec3 windowSize;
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
  totalEmissiveRadiance=mix(totalEmissiveRadiance,emissive*room*(.69+.48*seed),coverage);
`
export function upperRoom(m){
  if(m.userData.roomProjection)return
  m.userData.roomProjection=true
  m.customProgramCacheKey=()=> 'sash-interior'
  m.onBeforeCompile=shader=>{
    shader.uniforms.curtainStyle={value:Number(m.userData.light.slice(-1))}
    shader.vertexShader='attribute vec3 sash;flat varying vec3 windowSize;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwindowSize=sash;')
    shader.fragmentShader=walls+'\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n'+panes)
  }
}
