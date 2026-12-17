// node scripts/pigeon.mjs path/to/city-pigeon.glb
// CC0 source https://mint.gg/free-3d-models/city-pigeon
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import sharp from 'sharp'

const file=readFileSync(process.argv[2])
assert.equal(createHash('sha256').update(file).digest('hex'),'ff78202f081544e9cdef495c6abb71f2f9942e5cf2f017c50ae665633a6feff1')
const n=file.readUInt32LE(12),doc=JSON.parse(file.subarray(20,20+n))
function view(i,Type){
  const {byteOffset,byteLength}=doc.bufferViews[i]
  return new Type(file.buffer,file.byteOffset+n+28+byteOffset,byteLength/Type.BYTES_PER_ELEMENT)
}
const xyz=view(0,Float32Array),normals=view(1,Float32Array),uv=view(2,Float32Array)
const index=view(3,Uint32Array),count=xyz.length/3
assert(count<65536&&index.every(i=>i<count))
// Local X points down the bill. Scale the stocky standing pose to
// 33 cm tip to tail, convert the normals by the inverse transpose.
const pos=new Int16Array(xyz.length),normal=new Int8Array(xyz.length)
for(let j=0;j<xyz.length;j+=3){
  pos[j]=Math.round(xyz[j+2]*17200)
  pos[j+1]=Math.round((xyz[j+1]-doc.accessors[0].min[1])*14300)
  pos[j+2]=Math.round(-xyz[j]*12800)
  const x=normals[j+2]/172,y=normals[j+1]/143,z=-normals[j]/128
  const s=127/Math.hypot(x,y,z)
  normal.set([Math.round(s*x),Math.round(s*y),Math.round(s*z)],j)
}
const tex=Uint16Array.from(uv,(v,i)=>Math.round(65535*(i%2?1-v:v)))
const packed=[new Uint32Array([count,index.length]),pos,tex,new Uint16Array(index),normal]
mkdirSync('public/birds',{recursive:true})
writeFileSync('public/birds/pigeon.bin',gzipSync(Buffer.concat(packed.map(a=>Buffer.from(a.buffer))),{level:9}))
await sharp(view(4,Uint8Array)).resize(1024).modulate({saturation:.73}).sharpen(.77)
  .webp({quality:91}).toFile('public/birds/pigeon.webp')
