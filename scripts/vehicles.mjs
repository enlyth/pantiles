// Offline import of the four pinned Mint meshes. Run with a directory of
// original GLBs (see data/geo/vehicles.md). No model requests at runtime.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {gzipSync} from 'node:zlib'
import sharp from 'sharp'
import {finish} from './vehicleFinish.mjs'

const sources={
  'burgundy-hatchback-car':'3368f130b8679a690974ca0909cf9b7968b694672cc8a94dda91bea64b21def9',
  'blue-hatchback-car':'c6101adf77792ef7932049ec9828a8a87348ee7f0d35e382fc43cfb3361f6c35',
  'white-crossover-suv':'3deed1ea002d56bf6891f7f147438c78492152793860b87deeb8c50a317fc4e6',
  'white-delivery-van':'c3ee05226957ba82ae948b67933f40a586e00145b873397116b0ccf344b3828e'
}
const folder='public/vehicles'
mkdirSync(folder,{recursive:true})
for(const [name,hash] of Object.entries(sources)){
  const file=readFileSync(join(process.argv[2],name+'.glb'))
  assert.equal(createHash('sha256').update(file).digest('hex'),hash,name)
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
  const out=join(folder,name)
  writeFileSync(out+'.bin',gzipSync(Buffer.concat(packed.map(a=>Buffer.from(a.buffer))),{level:9}))
  const painted=await finish(name,view(4),view(5),pos,uv,indices)
  for(const {name:kind,bufferView} of doc.images){
    const diffuse=kind==='diffuse'
    let img=(painted[kind]??sharp(view(bufferView))).resize({width:diffuse?2048:768,withoutEnlargement:true})
    if(diffuse)img=img.sharpen({sigma:1.15,m1:1.15,m2:1.6})
    await img.webp({quality:diffuse?94:89}).toFile(out+'-'+kind+'.webp')
  }
  console.log(name,count,'vertices',indices.length/3,'triangles')
}
