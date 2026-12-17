import * as T from 'three'
import {ramp,clamp,random} from './core.js'
import {movingVehicle} from './vehicles.js'
import {roadAxis} from './frant.js'
import {nevillOffset} from './grades.js'
import {beamUniforms} from './headlights.js'
import {enclosure} from './venues.js'

// These roads lie beyond the railings that bound the walk. Travel on
// the left in both directions, with a separate line around the painted
// mini-roundabout for the uphill turn through Nevill Street.
const curve=points=>new T.CatmullRomCurve3(points)
const point=([x,z,y])=>new T.Vector3(x,y,z)
function lanes(){
  const centre=curve(roadAxis.map(point))
  // Carry cars over the skyline at both ends. The far side of each
  // crest is below the sightline before the route can restart.
  const through=(side,nevill)=>{
    const path=[]
    for(let i=0;i<=180;i++){
      const p=centre.getPointAt(i/180),t=centre.getTangentAt(i/180)
      if(p.x>96)break
      p.y-=.011
      path.push(p.add(new T.Vector3(t.z,0,-t.x).multiplyScalar(side*1.52)))
    }
    const top=path[0]
    for(const d of [4,12,24])path.unshift(new T.Vector3(top.x-.65*d,top.y+.06*d-.009*d*d,top.z+.76*d))
    for(const [x,z] of nevill){
      const hill=x>151?.018+(x-151)*.04081:0
      const drop=.009*Math.max(0,x-243)**2
      path.push(new T.Vector3(x,nevillOffset+.505+hill-drop,z))
    }
    const lane=curve(side>0?path:path.reverse())
    lane.arcLengthDivisions=800
    return lane
  }
  const west=side=>{
    const path=[]
    // Follow both sections of the A26 past the Grey Lady and the Swan.
    for(let x=-173;x<=30;x++){
      const bend=x> -41.44
      const z=bend?-39.92+Math.abs(x+21.8)*.166:-29.69-Math.abs(x+94.49)*.132
      const y=bend?5.019-.008*(x+21.8):3.357+(x+94.49)*.0305
      const drop=.009*Math.max(0,-148-x,x-4.61)**2
      path.push(new T.Vector3(x,y-drop,z-side*1.94))
    }
    return curve(side>0?path:path.reverse())
  }
  const out=through(1,[[102,41.7],[109,31.5],[116.6,21.8],[122.8,16.5],[126.7,13.7],
    [128.8,9.1],[132,6.8],[135.8,7.6],[140,10.3],[149,11.9],[151,12],[169,12.7],
    [205,13.8],[230,15.7],[243,16.85],[247,17.09],[255,17.57],[267,18.29]])
  const back=through(-1,[[105,44.1],[111.9,34],[119.1,24],[126,18.6],[131,16.3],
    [137,16.2],[145,16],[151,16.4],[169,16.9],[205,17.8],[230,19.3],
    [243,20],[247,20.2],[255,20.6],[267,21.2]])
  return [out,back,out,back,west(1),west(-1)]
}

// The cars are single scanned shells. Rotate the alloy finish about the
// measured hubs without tearing triangles where the tyre joins the arch.
// Use the same local coordinates to light lenses on the curved bodywork.
const details=[
  [-1.405,1.172,.319,.249,.715,.95],
  [-1.30,1.138,.316,.212,.73,.971],
  [-1.306,1.24,.36,.252,.82,1.059]
]
function finish(body,index){
  const [back,front,y,r,head,tail]=details[index]
  const uniforms={hubs:{value:new T.Vector4(back,front,y,r)},
    lenses:{value:new T.Vector4(head,tail,0,0)}}
  const mat=body.material
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms)
    shader.vertexShader='varying vec3 localCar;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nlocalCar=position;')
    shader.fragmentShader='varying vec3 localCar; uniform vec4 hubs,lenses;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 rim=localCar.xy-vec2(localCar.x>0.?hubs.y:hubs.x,hubs.z);
        float radius=length(rim)/hubs.w;
        if(abs(localCar.z)>.64 && radius<.94 && radius>.15){
          float spokes=.5+.5*cos(7.*(atan(rim.y,rim.x)+lenses.z));
          float spoke=smoothstep(.46,.65,spokes);
          diffuseColor.rgb=mix(vec3(.029),vec3(.49,.51,.54),spoke);
        }
      `)
      .replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        float side=abs(localCar.z);
        float tilt=(side-.6)*.18;
        if(lenses.w>0. && localCar.x>1.54){
          vec2 lamp=(vec2(side,localCar.y-tilt)-vec2(.612,lenses.x))/vec2(.174,.057);
          totalEmissiveRadiance+=vec3(8.,7.4,6.2)*lenses.w*(1.-smoothstep(.66,1.,length(lamp)));
        }else if(lenses.w>0. && localCar.x< -1.54){
          vec2 lamp=(vec2(side,localCar.y-tilt)-vec2(.573,lenses.y))/vec2(.198,.048);
          totalEmissiveRadiance+=vec3(3.8,.046,.011)*lenses.w*(1.-smoothstep(.7,1.,length(lamp)));
        }
      `)
  }
  return uniforms.lenses.value
}

function contactShadow(){
  const shader=new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:`varying vec2 plane;
      void main(){
        plane=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`varying vec2 plane;
      void main(){
        #include <logdepthbuf_fragment>
        vec2 d=abs(plane);
        gl_FragColor=vec4(0.,0.,0.,.57*(1.-smoothstep(.52,1.,max(d.x,d.y))));
      }`})
  shader.vertexShader='#include <common>\n#include <logdepthbuf_pars_vertex>\n'+shader.vertexShader
  shader.fragmentShader='#include <logdepthbuf_pars_fragment>\n'+shader.fragmentShader
  return new T.Mesh(new T.PlaneGeometry(4.68,2.25).rotateX(-Math.PI/2),shader)
}

export function traffic(parent){
  const rng=random(3741),track=lanes(),shadow=contactShadow()
  const cars=[
    [0,190,'FM22 CYN'],[2,115,'LG24 VUK'],[1,70,'GU19 ORJ'],
    [0,233,'LA20 YGW'],[2,60,'KV23 BFE'],[1,90,'EA68 JVR']
  ].map(([index,distance,plate],i)=>{
    const {root,body,dimensions}=movingVehicle(index,plate)
    const pad=shadow.clone()
    pad.position.y=.037
    root.add(pad)
    root.visible=false
    parent.add(root)
    return {root,path:track[i],length:track[i].getLength(),distance,
      x:0,y:0,z:0,dx:0,dz:0,speed:0,cruise:7.9+1.8*rng(),
      lamp:finish(body,index),nose:dimensions[0]*.5,hub:details[index][2]}
  })
  const frustum=new T.Frustum(),matrix=new T.Matrix4(),bounds=new T.Sphere()
  const origins=beamUniforms.dipOrigin.value,axes=beamUniforms.dipAxis.value
  const lit=[]
  let last=false
  function tick(dt,camera,time,reduced){
    const {x,z}=camera.position
    const run=!reduced&&!window.pantilesCapture
    const canSee=run&&enclosure(x,z)<.48
    const dark=time==='night'||time==='dusk'
    const light=dark?1:time==='overcast'?.24:0
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),
      camera.coordinateSystem,camera.reversedDepth)
    let moving=false
    lit.length=0
    tick.near=false
    for(const [i,c] of cars.entries()){
      const {path,root,length}=c
      c.speed=0;root.visible=false
      if(!run)continue
      const slow=i<4?Math.max(ramp(Math.abs(c.x-133),24,5),ramp(Math.abs(c.x-33),17,4)):0
      const speed=c.cruise-3.2*slow
      // Hold departures out of sight if the other car in this lane
      // is still close enough for a faster one to catch it.
      if(i<4&&c.distance<0&&c.distance+speed*dt>=0){
        const ahead=cars[(i+2)%4].distance
        if(ahead>=0&&ahead<100)continue
      }
      c.distance+=speed*dt
      if(c.distance>length){
        c.distance=-c.cruise*(2+rng()*(dark?12:6))
        c.cruise=7.9+rng()*1.8
      }
      if(c.distance<0)continue
      const before=path.getPointAt(clamp((c.distance-1.28)/length,0,1))
      const after=path.getPointAt(clamp((c.distance+1.28)/length,0,1))
      const t=after.clone().sub(before)
      t.divideScalar(Math.hypot(t.x,t.z))
      const p=before.lerp(after,.5)
      c.x=p.x;c.z=p.z;c.y=p.y;c.speed=speed;c.dx=t.x;c.dz=t.z
      c.range=Math.hypot(x-p.x,z-p.z)
      // The same car is visible from both sides of the Frant Road bend.
      // Let the terrain and buildings hide it, independent of eye distance.
      if(!canSee||(i<4?x<73&&(z<48||x< -8):x> -49||z>18))continue
      bounds.center.copy(p);bounds.radius=dark?18:3.3
      if(!frustum.intersectsSphere(bounds))continue
      root.visible=true
      root.position.copy(p);root.position.y-=.009
      root.rotation.set(0,-Math.atan2(t.z,t.x),Math.atan(t.y),'YXZ')
      c.lamp.z=c.distance/c.hub;c.lamp.w=light
      if(dark)lit.push(c)
      moving=true
      if(c.range<55)tick.near=true
    }
    lit.sort((a,b)=>a.range-b.range)
    for(let i=0;i<2;i++){
      const c=lit[i]
      if(!c){origins[i].w=0;continue}
      const slope=Math.tan(c.root.rotation.z)
      origins[i].set(c.x+c.dx*c.nose,c.y+c.lamp.x+slope*c.nose,c.z+c.dz*c.nose,5.2)
      axes[i].set(c.dx,slope,c.dz,0)
    }
    const redraw=moving||last
    last=moving
    return redraw
  }
  tick.cars=cars
  tick.near=false
  return tick
}
