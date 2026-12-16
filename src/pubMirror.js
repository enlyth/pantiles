// The public bar has a broad mirror over the lit fireplace. The frame is a
// small off-axis window into the room, rendered from the reflected eye.
import * as T from 'three'
import {belowReturn} from './pubFloor.js'
import {mesh,paint} from './core.js'

const width=1.277,height=.847
export function placeMirror(g){
  const glass=new T.PlaneGeometry(width,height)
  // The static panorama pass also samples the bar from several viewpoints.
  if(window.pantilesCapture)return mesh(g,glass,paint(0xccc5af,.12,.87))
  const m=new T.ShaderMaterial({
    uniforms:{image:{value:null}},
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 mirrorUV;
      void main(){
        mirrorUV=vec2(1.-uv.x,uv.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <logdepthbuf_pars_fragment>
      varying vec2 mirrorUV;
      uniform sampler2D image;
      void main(){
        #include <logdepthbuf_fragment>
        vec2 edge=min(mirrorUV,1.-mirrorUV);
        float bevel=smoothstep(.001,.018,min(edge.x,edge.y));
        vec3 room=texture2D(image,mirrorUV).rgb;
        vec3 silver=vec3(.013,.012,.009)+room*vec3(.895,.866,.792);
        gl_FragColor=vec4(mix(silver*.49+.033,silver,bevel),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  m.userData.roomMirror=true
  return mesh(g,glass,m)
}

export function reflections(renderer,scene,world,filterScene){
  const panel=world.children.find(o=>o.material.userData.roomMirror)
  if(!panel)return ()=>{}
  panel.updateWorldMatrix(true,false)
  const basis=panel.matrixWorld
  const centre=new T.Vector3().setFromMatrixPosition(basis)
  const right=new T.Vector3().setFromMatrixColumn(basis,0).negate().normalize()
  const up=new T.Vector3().setFromMatrixColumn(basis,1).normalize()
  const normal=new T.Vector3().setFromMatrixColumn(basis,2).normalize()
  const through=new T.PerspectiveCamera()
  const frustum=new T.Frustum(),clip=new T.Matrix4(),delta=new T.Vector3()
  through.matrix.makeBasis(right,up,normal.clone().negate())
  through.matrixAutoUpdate=false
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  let target
  return function reflect(camera,low){
    const eye=camera.position
    if(eye.z<61.8||eye.z>71.8||eye.x> -12||belowReturn(eye.x,eye.z))return
    const distance=delta.subVectors(eye,centre).dot(normal)
    if(distance<.02)return
    camera.updateMatrixWorld()
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    if(!frustum.setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth).intersectsObject(panel))return
    // Off-centre frustum. The front clip plane coincides with the glass,
    // cutting away the entire chimney and everything else behind the wall.
    const x=-delta.dot(right),y=-delta.dot(up)
    through.position.copy(eye).addScaledVector(normal,-2*distance)
    through.matrix.setPosition(through.position)
    through.updateMatrixWorld(true)
    through.near=distance;through.far=distance+42
    // Use camera parameters so the off-axis projection survives Three.js
    // switching to reversed depth when the camera first renders.
    through.fov=2*Math.atan(height*.5/distance)*180/Math.PI
    through.setViewOffset(width,height,x,-y,width,height)
    const w=low?384:768,h=Math.round(w*height/width)
    if(!target){
      target=new T.WebGLRenderTarget(w,h,{type:hdr?T.HalfFloatType:T.UnsignedByteType,
        minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true})
      panel.material.uniforms.image.value=target.texture
    }else if(target.width!==w)target.setSize(w,h)
    const old=renderer.getRenderTarget()
    if(renderer.shadowMap.needsUpdate){
      filterScene.reveal()
    }else filterScene(through,true)
    panel.visible=false
    try{
      renderer.setRenderTarget(target)
      renderer.render(scene,through)
    }finally{
      panel.visible=true
      renderer.setRenderTarget(old)
    }
    return true
  }
}
