import * as T from 'three'

// Render the static distance at the same angular pixel pitch as the
// viewport, plus a margin for looking around between captures. Recover
// its current depth before drawing close geometry and all moving actors.
export function distantView(renderer,scene,street,camera,filter){
  const anchor=new T.PerspectiveCamera()
  const depthTexture=new T.DepthTexture(1,1,renderer.capabilities.reversedDepthBuffer?T.FloatType:T.UnsignedIntType)
  const image=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture})
  const relative=new T.Matrix4(),stored=new T.Matrix4()
  const backdrop=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{photo:{value:image.texture},depth:{value:depthTexture},relative:{value:relative},clip:{value:new T.Vector2(camera.near,camera.far)}},
    vertexShader:`
      varying vec2 ndc;
      void main(){ndc=position.xy;gl_Position=vec4(ndc,0.,1.);}
    `,
    fragmentShader:`
      varying vec2 ndc;
      uniform mat4 relative;
      uniform vec2 clip;
      uniform sampler2D photo,depth;
      void main(){
        // An eye ray becomes a line in the saved camera's clip space.
        // Solve for its depth, then repeat to correct lateral parallax.
        vec4 base=relative*vec4(ndc,0.,1.);
        vec4 stepZ=relative[2];
        vec4 ray=base;
        #ifdef USE_LOGARITHMIC_DEPTH_BUFFER
          ray+=stepZ;
        #endif
        vec2 uv=.5+.5*ray.xy/ray.w;
        float z=0.;
        for(int i=0;i<2;i++){
          float d=texture2D(depth,uv).r;
          #ifdef USE_LOGARITHMIC_DEPTH_BUFFER
            float eye=pow(1.+clip.y,d)-1.;
            d=1.-(2.*clip.x/(clip.y-clip.x))*(clip.y/max(eye,clip.x)-1.);
          #endif
          z=(d*base.w-base.z)/(stepZ.z-d*stepZ.w);
          vec4 q=base+stepZ*z;
          uv=.5+.5*q.xy/q.w;
        }
        gl_FragColor=texture2D(photo,uv);
        #ifdef USE_LOGARITHMIC_DEPTH_BUFFER
          float eye=2.*clip.x*clip.y/(clip.y+clip.x-clamp(z,-1.,1.)*(clip.y-clip.x));
          gl_FragDepth=min(1.,log2(1.+eye)/log2(1.+clip.y));
        #else
          gl_FragDepth=clamp(z,0.,1.);
        #endif
      }
    `
  }))
  backdrop.frustumCulled=false
  backdrop.renderOrder=-1000
  const size=new T.Vector2(),hidden=[]
  const sky=scene.children.find(o=>o.material?.uniforms?.pano)
  let saved=false,last=0,boundary
  function far(item){return item.box.distanceToPoint(anchor.position)>boundary}
  const near=item=>!far(item)
  function render(){
    const now=performance.now()
    renderer.getDrawingBufferSize(size)
    const w=Math.ceil(size.x*1.24),h=Math.ceil(size.y*1.24)
    const focal=camera.projectionMatrix.elements[5]
    const zoom=Math.max(1,focal/1.6)
    // The wider axis needs more overscan at its corners. Bound both the
    // eye translation and rotation before either can expose a texture edge.
    const radius=Math.hypot(camera.aspect,1)/focal
    const angle=.18/(Math.max(focal,focal/camera.aspect)*(1+radius*radius))
    if(!saved||now-last>450||image.width!==w||image.height!==h||
       camera.fov!==anchor.fov||camera.aspect!==anchor.aspect||
       camera.position.distanceToSquared(anchor.position)>(.34/zoom)**2||
       Math.abs(camera.quaternion.dot(anchor.quaternion))<Math.cos(angle/2)){
      last=now
      image.setSize(w,h)
      anchor.copy(camera,false)
      anchor.zoom=camera.zoom/Math.min(w/size.x,h/size.y)
      anchor.updateProjectionMatrix()
      anchor.updateMatrixWorld()
      boundary=9*zoom
      filter(anchor,true,far)
      for(const child of scene.children){
        if(child===street||child===sky||child.isLight||!child.visible)continue
        child.visible=false
        hidden.push(child)
      }
      const previous=renderer.getRenderTarget()
      try{
        renderer.setRenderTarget(image)
        renderer.render(scene,anchor)
        stored.multiplyMatrices(anchor.projectionMatrix,anchor.matrixWorldInverse)
        saved=true
      }finally{
        renderer.setRenderTarget(previous)
        for(const child of hidden)child.visible=true
        hidden.length=0
      }
    }
    filter(camera,true,near)
    relative.multiplyMatrices(stored,camera.matrixWorld).multiply(camera.projectionMatrixInverse)
    scene.add(backdrop)
    sky.visible=false
  }
  function end(){
    scene.remove(backdrop)
    sky.visible=true
  }
  function reset(release=false){
    saved=false
    if(release)image.setSize(1,1)
  }
  return {render,end,reset}
}
