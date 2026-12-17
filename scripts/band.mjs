// Repack the Rocketbox glTF releases named in public/band/source.txt.
// Keep meshopt geometry and embedded licence. The .bin suffix uses the same
// hosted and offline paths as the other model assets.
import fs from 'node:fs'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import {residents} from '../src/cast.js'

const townsfolk=process.argv[3]==='mid'
const cast=townsfolk?residents:{horn:'Business_Male_05',bass:'Business_Male_04',drums:'Male_Adult_11',keys:'Business_Female_04'}
fs.mkdirSync('public/band',{recursive:true})
for(const [role,name] of Object.entries(cast)){
  const file=fs.readFileSync(process.argv[2]+'/'+name+(townsfolk?'.mid.glb':'.high.glb'))
  const n=file.readUInt32LE(12),doc=JSON.parse(file.subarray(20,20+n)),data=file.subarray(28+n)
  assert(doc.asset.copyright.includes('Microsoft'))
  // Three allocates a texture layer per expression. Keep only those
  // involved in gaze, breathing, speech and the embouchure.
  for(const m of doc.meshes){
    const names=m.extras?.targetNames
    if(!names)continue
    const keep=(_,i)=>/EyeBlink|EyeLookDown|EyeLookIn|EyeLookOut|BrowInnerUp|MouthSmile|CheekPuff|MouthPucker|JawOpen|EyeSquint/.test(names[i])
    m.extras.targetNames=names.filter(keep)
    if(m.weights)m.weights=m.weights.filter(keep)
    for(const p of m.primitives)if(p.targets)p.targets=p.targets.filter(keep)
  }
  if(townsfolk){
    // Retain only the accessors and compressed streams still referenced
    // by these skinned meshes. Several primitives share the same streams.
    assert(!doc.animations)
    const accessors=new Map(),views=new Map()
    function remap(map,i){
      if(!map.has(i))map.set(i,map.size)
      return map.get(i)
    }
    for(const skin of doc.skins)skin.inverseBindMatrices=remap(accessors,skin.inverseBindMatrices)
    for(const mesh of doc.meshes)for(const p of mesh.primitives){
      p.indices=remap(accessors,p.indices)
      for(const set of [p.attributes,...p.targets??[]]){
        for(const key in set)set[key]=remap(accessors,set[key])
      }
    }
    doc.accessors=Array.from(accessors.keys(),i=>doc.accessors[i])
    for(const a of [...doc.images,...doc.accessors]){
      if(a.sparse)for(const stream of [a.sparse.indices,a.sparse.values]){
        stream.bufferView=remap(views,stream.bufferView)
      }
      if(a.bufferView!==undefined)a.bufferView=remap(views,a.bufferView)
    }
    doc.bufferViews=Array.from(views.keys(),i=>doc.bufferViews[i])
  }
  const chunks=[]
  let size=0
  for(const [i,raw] of doc.bufferViews.entries()){
    const view=raw.extensions?.EXT_meshopt_compression??raw
    assert.equal(view.buffer,0)
    const image=doc.images.find(im=>doc.bufferViews[im.bufferView]===view)
    let b=data.subarray(view.byteOffset,view.byteOffset+view.byteLength)
    // Sparse morph deltas share two large uncompressed views. Pack just
    // the retained rows, preserving four-byte alignment between shapes.
    if(townsfolk&&!raw.extensions&&!image){
      const parts=[]
      let offset=0
      for(const {sparse:s,type,componentType} of doc.accessors){
        if(!s)continue
        const stream=[s.indices,s.values].find(v=>v.bufferView===i)
        if(!stream)continue
        assert(type==='VEC3'&&componentType===5126)
        const stride=stream===s.values?12:({5121:1,5123:2,5125:4})[stream.componentType]
        const begin=stream.byteOffset??0,length=stride*s.count
        assert(begin+length<=b.length)
        parts.push(b.subarray(begin,begin+length),Buffer.alloc((-length)&3))
        stream.byteOffset=offset
        offset+=length+((-length)&3)
      }
      if(parts.length)b=Buffer.concat(parts)
    }
    if(image){
      const color=image.name.endsWith('_color')&&!(townsfolk&&image.name.includes('_opacity_'))
      const width=townsfolk?768:1024,quality=townsfolk?86:92
      b=await sharp(b).resize({width:color?width:width/2,withoutEnlargement:true}).webp({quality:color?quality:quality-10}).toBuffer()
    }
    view.byteOffset=size
    view.byteLength=b.length
    const padding=Buffer.alloc((-b.length)&3)
    chunks.push(b,padding)
    size+=b.length+padding.length
  }
  doc.buffers[0].byteLength=size
  const text=Buffer.from(JSON.stringify(doc))
  const json=Buffer.concat([text,Buffer.alloc((-text.length)&3,32)])
  const header=Buffer.from(file.subarray(0,20))
  header.writeUInt32LE(json.length+size+28,8)
  header.writeUInt32LE(json.length,12)
  const binary=Buffer.from(file.subarray(n+20,n+28))
  binary.writeUInt32LE(size)
  fs.writeFileSync('public/band/'+role+'.bin',Buffer.concat([header,json,binary,...chunks]))
  console.log(role,size)
}
