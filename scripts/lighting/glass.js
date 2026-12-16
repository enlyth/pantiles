import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
import {probes,columns} from '../../src/glass.js'

export async function capture(modes){
  window.pantilesCapture=true
  const {renderer,scene,prepare,setTime}=await import('../../src/render.js')
  await prepare(console.log)
  const side=256,w=768,h=w/2
  const cube=new T.WebGLCubeRenderTarget(side,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  const cam=new T.CubeCamera(.09,320,cube)
  const result=new T.WebGLRenderTarget(w,h,{depthBuffer:false})
  const view=new FullScreenQuad(new T.ShaderMaterial({
    uniforms:{pan:{value:cube.texture}},
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      varying vec2 v;
      uniform samplerCube pan;
      void main(){
        float a=(v.x-.5)*6.28318531,b=(v.y-.5)*3.14159265;
        vec3 d=vec3(cos(a)*cos(b),sin(b),sin(a)*cos(b));
        vec3 col=textureCube(pan,d).rgb;
        gl_FragColor=vec4(sqrt(sqrt(max(col,0.)))*.5,1.);
      }`,depthTest:false,depthWrite:false}))
  const canvas=document.createElement('canvas')
  canvas.width=columns*w;canvas.height=h*Math.ceil(probes.length/columns)
  const ctx=canvas.getContext('2d')
  const raw=new Uint8Array(w*h*4)
  for(const mode of modes){
    scene.traverse(o=>o.visible=true)
    await setTime(mode)
    scene.traverse(o=>o.visible=true)
    const start=performance.now()
    for(let i=0;i<probes.length;i++){
      cam.position.fromArray(probes[i])
      cam.update(renderer,scene)
      renderer.setRenderTarget(result)
      view.render(renderer)
      renderer.readRenderTargetPixels(result,0,0,w,h,raw)
      renderer.setRenderTarget(null)
      const im=new ImageData(new Uint8ClampedArray(raw.buffer),w,h)
      ctx.putImageData(im,w*(i%columns),h*Math.floor(i/columns))
    }
    const blob=await new Promise(r=>canvas.toBlob(r,'image/webp',.94))
    await fetch('/'+mode+'.webp',{method:'POST',body:blob})
    console.log(mode+' reflections in '+Math.round(performance.now()-start)+' ms')
  }
}
