import * as T from 'three'
import {shelterMap,shelterUV} from './shelter.js'
import {mobile} from './mobile.js'
import {horizontal} from './live.js'
import {weatherLight} from './daylight.js'
import {street} from './lightVolumes.js'
import {pressure,windTime} from './gust.js'
import {pavingUniforms} from './paving.js'
import {random} from './core.js'

function makeDrops(){
  const count=mobile?2300:5300
  const geometry=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
  const offsets=new Float32Array(4*count),rand=random(3812)
  for(let i=0;i<offsets.length;i++)offsets[i]=rand()
  geometry.setAttribute('seed',new T.InstancedBufferAttribute(offsets,4))
  const uniforms={...weatherLight,roof:shelterMap,clock:{value:0},wind:{value:new T.Vector2()},
    drift:{value:new T.Vector2()},pixel:{value:0},snow:{value:0}}
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    defines:weatherLight.lightField.value?{STREET_LIGHTS:1}:{},
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      attribute vec4 seed;
      uniform float clock,pixel,snow,lampFactor;
      uniform vec3 skyFactor;
      uniform vec2 wind,drift;
      uniform sampler2D roof;
      #ifdef STREET_LIGHTS
        uniform highp sampler3D lightField;
      #endif
      varying vec2 q;
      varying vec4 tint;

      void main(){
        // Concentrate some of the same instance budget in the near field.
        // Wrap in world space so the observer can walk through the shower.
        float radius=gl_InstanceID%4==0?5.4:11.;
        float fall=mix(5.5+3.8*seed.w,.57+.84*seed.w,snow);
        // Most of the lower hemisphere is hidden under the street.
        vec3 low=vec3(radius,.4*radius,radius);
        vec3 span=low+radius;
        float drag=.8+.4*fract(seed.w*13.);
        vec3 pos=seed.xyz*span+vec3(drift.x*drag,-clock*fall,drift.y*drag);
        float phase=clock*(1.1+seed.z)+seed.y*49.;
        if(snow>.5){
          pos.xz+=vec2(.23*sin(phase),.16*cos(phase*1.4+seed.x*23.));
          pos.y+=.065*cos(phase*2.);
        }
        vec3 delta=mod(pos-cameraPosition+low,span)-low;
        vec3 world=cameraPosition+delta;
        vec4 eye=viewMatrix*vec4(world,1.);
        float z=-eye.z;
        float range=length(delta);
        gl_Position=projectionMatrix*eye;
        if(z<.25||range>=radius||any(greaterThan(abs(gl_Position.xy),vec2(z*1.14)))){
          gl_Position=vec4(2.,2.,2.,1.);
          return;
        }
        vec2 xz=world.xz;
        float fade=smoothstep(.4,1.45,range)*(1.-smoothstep(radius*.68,radius,range));
        fade*=smoothstep(-low.y,-low.y+.5,delta.y);
        fade*=1.-smoothstep(.02,.55,textureLod(roof,${shelterUV},0.).r);
        if(fade<=0.){
          gl_Position=vec4(2.,2.,2.,1.);
          return;
        }

        // The baked volume is shared with the shopfronts. Decode just the
        // warm lamp channel here, once per vertex rather than per fragment.
        float lamp=0.;
        #ifdef STREET_LIGHTS
          vec3 uvw=((world-vec3(${street.origin}))*2.+.5)/vec3(${street.size});
          float light=textureLod(lightField,uvw,0.).a;
          lamp=light*light*lampFactor;
        #endif
        vec3 ambient=min(vec3(1.32,1.47,1.65),skyFactor*.4+vec3(.061,.076,.097));
        float size=fract(seed.w*31.);
        float nearBlur=1.-smoothstep(.7,3.4,range);
        float px=pixel*z;
        vec2 axis,extent;
        float alpha;
        if(snow>.5){
          // Flutter changes both the tilt and the visible face of each flake.
          float roll=phase*1.34+seed.w*86.;
          axis=vec2(cos(roll),sin(roll));
          float face=.42+.58*abs(sin(.83*roll+seed.z*38.));
          float width=.011+.025*size*size;
          extent=vec2(face,1.)*width+vec2(1.85*px+.029*nearBlur);
          alpha=(.56+.36*size)*(.63+.37*face)*(1.-.73*nearBlur);
          tint.rgb=ambient*1.23+vec3(1.6,1.16,.71)*lamp;
        }else{
          // Differentiate eye.xy / -eye.z. The depth term makes trails
          // radiate from the vanishing point when looking into the rain.
          vec3 velocity=mat3(viewMatrix)*vec3(wind.x*drag,-fall,wind.y*drag);
          vec2 path=velocity.xy+eye.xy*(velocity.z/z);
          float speed=length(path);
          axis=speed>.0001?path/speed:vec2(0.,1.);
          float width=.004+.005*size+.022*nearBlur+2.2*px;
          float trail=speed*(.008+.007*seed.y);
          extent=vec2(width,width+min(trail,.054*z));
          alpha=(.165+.245*size*size)*(1.-.84*nearBlur);
          tint.rgb=ambient+vec3(.93,.73,.54)*lamp;
          // Water seen against a bright sky refracts the darker street.
          float sky=smoothstep(.1,.8,delta.y/range);
          tint.rgb*=1.-.8*sky*smoothstep(.6,2.,skyFactor.y);
        }
        tint.a=alpha*fade;
        eye.xy+=mat2(vec2(axis.y,-axis.x),axis)*(position.xy*extent);
        q=position.xy*2.;
        gl_Position=projectionMatrix*eye;
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <logdepthbuf_pars_fragment>
      varying vec2 q;
      varying vec4 tint;
      uniform float snow;
      void main(){
        #include <logdepthbuf_fragment>
        // A soft core and a diffuse skirt give subpixel drops fractional
        // coverage. The trailing end is fainter than the leading edge.
        float r2=dot(q,q);
        float soft=max(0.,1.-r2);
        float shape;
        if(snow>.5){
          // Break up the silhouette of nearby, tumbling clusters.
          vec2 lobes=q*q;
          shape=soft*soft*(1.+.44*q.x-.24*q.y+4.*lobes.x*lobes.y);
        }else{
          float core=soft*soft;
          float head=max(0.,1.-r2-3.*(q.y-.38)*(q.y-.38));
          shape=core*(.62+.23*q.y)+.64*head*head;
        }
        gl_FragColor=vec4(tint.rgb,tint.a*shape);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(geometry,material)
  mesh.name='Local precipitation'
  mesh.frustumCulled=false
  const viewport=new T.Vector4()
  mesh.onBeforeRender=(renderer,scene,camera)=>{
    renderer.getCurrentViewport(viewport)
    uniforms.pixel.value=2/(viewport.w*camera.projectionMatrix.elements[5])
  }
  return {mesh,count,uniforms}
}
export function precipitation(scene){
  let drops
  return (dt,camera,live,reduced)=>{
    const w=live?.weather
    pavingUniforms.impact.value=!reduced&&w?.fall&&!w.snow?w.fall:0
    if(!w?.fall||reduced){
      if(drops)drops.mesh.visible=false
      return false
    }
    if(!drops){
      drops=makeDrops()
      scene.add(drops.mesh)
    }
    const {mesh,count,uniforms:u}=drops
    mesh.visible=true
    mesh.geometry.instanceCount=Math.ceil(count*w.fall)
    const angle=w.bearing*Math.PI/180
    const {x,z}=camera.position
    const gust=.7+.55*pressure(x,z,windTime.value)
    const speed=Math.min(8,w.wind/3.6)*gust*(w.snow?.38:.24)
    u.wind.value.set(...horizontal(-Math.sin(angle),-Math.cos(angle))).multiplyScalar(speed)
    // Integrate displacement so a wind change never teleports the particles.
    u.drift.value.addScaledVector(u.wind.value,dt)
    u.clock.value+=dt
    pavingUniforms.rippleTime.value=u.clock.value
    u.snow.value=Number(w.snow)
    return true
  }
}
