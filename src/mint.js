import * as T from 'three'

// Static meshes packed by scripts/mint.mjs. Dimensions are in metres.
export async function loadShape(path,[length,height,width]){
  const res=await fetch(T.DefaultLoadingManager.resolveURL('./'+path+'.bin'))
  if(!res.ok)throw Error('Missing mesh '+path)
  const stream=res.body.pipeThrough(new DecompressionStream('gzip'))
  const bytes=await new Response(stream).arrayBuffer()
  const [count,n]=new Uint32Array(bytes,0,2)
  const position=new Uint16Array(bytes,8,3*count)
  const uv=new Uint16Array(bytes,8+6*count,2*count)
  const index=new Uint16Array(bytes,8+10*count,n)
  const normal=new Int8Array(bytes,8+10*count+2*n,3*count)
  const shape=new T.BufferGeometry()
  // glTF faces +Z. In the street frames +X points towards the front.
  const p=new T.Float32BufferAttribute(position,3)
  for(let i=0;i<count;i++)p.setXYZ(i,(p.getZ(i)/65535-.5)*length,p.getY(i)/65535*height,(.5-p.getX(i)/65535)*width)
  shape.setAttribute('position',p)
  shape.setAttribute('normal',new T.BufferAttribute(normal,3,true).applyNormalMatrix(new T.Matrix3().set(0,0,1,0,1,0,-1,0,0)))
  shape.setAttribute('uv',new T.BufferAttribute(uv,2,true))
  shape.setIndex(new T.BufferAttribute(index,1))
  return shape
}
