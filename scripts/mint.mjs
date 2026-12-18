// Pack static Mint GLBs in the unit-box format consumed by src/mint.js.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'

export function packMesh(fileName,hash,out){
  const file=readFileSync(fileName)
  assert.equal(createHash('sha256').update(file).digest('hex'),hash,fileName)
  const n=file.readUInt32LE(12),doc=JSON.parse(file.subarray(20,20+n))
  function view(i){
    const {byteOffset,byteLength}=doc.bufferViews[i]
    return file.subarray(28+n+byteOffset,28+n+byteOffset+byteLength)
  }
  function attribute(i,Type){
    const a=doc.accessors[i],b=view(a.bufferView)
    return new Type(b.buffer,b.byteOffset+a.byteOffset,b.length/Type.BYTES_PER_ELEMENT)
  }
  const points=attribute(0,Float32Array),normal=attribute(1,Float32Array)
  const uv=attribute(2,Float32Array),indices=attribute(3,Uint32Array)
  const {min,max,count}=doc.accessors[0]
  assert(count<65536&&indices.every(i=>i<count))
  // Store unit-box coordinates. The renderer supplies dimensions in metres.
  // Flip the UV origin for the existing texture loader.
  const pos=Uint16Array.from(points,(v,i)=>Math.round(65535*(v-min[i%3])/(max[i%3]-min[i%3])))
  const tex=Uint16Array.from(uv,(v,i)=>Math.round(65535*(i%2?1-v:v)))
  const normals=Int8Array.from(normal,v=>Math.round(127*v))
  const packed=[new Uint32Array([count,indices.length]),pos,tex,new Uint16Array(indices),normals]
  writeFileSync(out+'.bin',gzipSync(Buffer.concat(packed.map(a=>Buffer.from(a.buffer))),{level:9}))
  return {doc,view,pos,uv,indices}
}

// Sample the mesh at texel centres in the local frame used by loadShape.
export function projectTexture(pos,uv,indices,n,[l,h,w],draw){
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2]
    const u=uv[a*2]*n-.5,v=uv[a*2+1]*n-.5
    const s=uv[b*2]*n-.5,t=uv[b*2+1]*n-.5
    const m=uv[c*2]*n-.5,q=uv[c*2+1]*n-.5
    const det=(s-u)*(q-v)-(t-v)*(m-u)
    if(!det)continue
    const left=Math.ceil(Math.min(u,s,m)),right=Math.floor(Math.max(u,s,m))
    const bottom=Math.floor(Math.max(v,t,q))
    for(let j=Math.ceil(Math.min(v,t,q));j<=bottom;j++)for(let k=left;k<=right;k++){
      const B=((k-u)*(q-v)-(j-v)*(m-u))/det,C=((j-v)*(s-u)-(k-u)*(t-v))/det,A=1-B-C
      if(A<0||B<0||C<0)continue
      const axis=d=>(pos[a*3+d]*A+pos[b*3+d]*B+pos[c*3+d]*C)/65535
      draw((axis(2)-.5)*l,axis(1)*h,(.5-axis(0))*w,j*n+k)
    }
  }
}
