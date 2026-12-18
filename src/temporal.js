import * as T from 'three'

// Accumulate subpixel coverage without jittering the camera. Reproject into the previous
// eye, reject disocclusions and clip to a cross of current colour samples.
// Store view distance in history alpha. Scene alpha still masks wet paving.
const resolve=`
uniform sampler2D sceneMap,prior;
uniform mat4 oldClip;
uniform float reuse;

vec3 protect(vec3 c){return c/(1.+max(max(c.r,c.g),c.b));}
vec3 sampleNear(vec2 d){return protect(texture2D(sceneMap,v+pixel*d).rgb);}
void main(){
  vec3 p=eye(v);
  vec3 rgb=texture2D(sceneMap,v).rgb;
  vec4 prev=oldClip*vec4(p,1.);
  vec2 q=prev.xy/max(.0001,prev.w)*.5+.5;
  if(reuse>0.&&prev.w>.1&&all(greaterThan(q,vec2(.001)))&&all(lessThan(q,vec2(.999)))){
    // History has zero weight beyond the falloff. Keep the current
    // sample for the next frame without fetching the five neighbours.
    float speed=length((q-v)/pixel);
    const float cutoff=21.;
    if(speed>=cutoff){gl_FragColor=vec4(rgb,-p.z);return;}
    vec4 older=texture2D(prior,q);
    vec3 a=sampleNear(vec2(1.,0.)),b=sampleNear(vec2(-1.,0.));
    vec3 c=sampleNear(vec2(0.,1.)),d=sampleNear(vec2(0.,-1.));
    vec3 cur=protect(rgb);
    vec3 lo=min(cur,min(min(a,b),min(c,d)));
    vec3 hi=max(cur,max(max(a,b),max(c,d)));
    vec3 old=clamp(protect(older.rgb),lo,hi);
    float disagreement=abs(older.a-prev.w)/max(prev.w,.2);
    float valid=1.-smoothstep(.01,.065,disagreement);
    // Fine edges often straddle a depth jump while panning slowly. A
    // mismatched sample must never follow a fast-moving post or doorway.
    float edge=.46*(1.-smoothstep(.65,2.5,speed));
    float weight=reuse*mix(edge,1.,valid)*(1.-smoothstep(1.5,cutoff,speed));
    vec3 stable=mix(cur,old,weight);
    rgb=stable/max(.0001,1.-max(max(stable.r,stable.g),stable.b));
  }
  gl_FragColor=vec4(rgb,-p.z);
}`
export function stability(renderer,camera,uniforms,quad,common){
  const history=[0,1].map(()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false}))
  const previous=new T.Matrix4(),position=new T.Vector3(),rotation=new T.Quaternion()
  let valid=false,index=0,stopped=0,fov=0
  Object.assign(uniforms,{
    prior:{value:null},oldClip:{value:new T.Matrix4()},reuse:{value:0},
    stableMap:{value:null}
  })
  const pass=quad(common+resolve)
  return function resolveMotion(width,height,active,release=false){
    if(!active){
      // A performance-mode switch can free two full-size HDR buffers.
      // Keep them allocated across ordinary pauses and camera cuts.
      if(release&&(history[0].width!==1||history[0].height!==1)){
        for(const target of history)target.setSize(1,1)
        uniforms.prior.value=null
      }
      valid=false
      uniforms.stableMap.value=uniforms.sceneMap.value
      return
    }
    if(history[0].width!==width||history[0].height!==height){
      for(const target of history)target.setSize(width,height)
      valid=false
    }
    const d=position.distanceToSquared(camera.position)
    const r=1-Math.abs(rotation.dot(camera.quaternion))
    const cut=!valid||d>.36||r>.004||Math.abs(camera.fov-fov)>.45
    stopped=(d<1e-12&&r<1e-12&&camera.fov===fov)?stopped+1:0
    // At rest let fresh wind and fire animation through unchanged.
    if(stopped>=5){
      uniforms.stableMap.value=uniforms.sceneMap.value
      valid=false
      return
    }
    uniforms.oldClip.value.multiplyMatrices(previous,camera.matrixWorld)
    uniforms.reuse.value=cut?0:.6*Math.max(0,1-stopped*.2)
    uniforms.prior.value=history[1-index].texture
    renderer.setRenderTarget(history[index])
    pass.render(renderer)
    uniforms.stableMap.value=history[index].texture
    previous.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    rotation.copy(camera.quaternion);position.copy(camera.position);fov=camera.fov
    index=1-index
    valid=true
  }
}
