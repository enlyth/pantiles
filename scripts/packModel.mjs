import sharp from 'sharp'
import assert from 'node:assert/strict'

// Repack the embedded WebPs while preserving the original skin, compressed
// geometry, morph targets and licence. Raw and meshopt views share one BIN chunk.
export async function packModel(file,doc,{width,quality,smallOpacity=false,trimSparse=false}){
  const n=file.readUInt32LE(12),data=file.subarray(28+n)
  const chunks=[]
  let size=0
  for(const [i,raw] of doc.bufferViews.entries()){
    const view=raw.extensions?.EXT_meshopt_compression??raw
    assert.equal(view.buffer,0)
    const image=doc.images.find(im=>doc.bufferViews[im.bufferView]===view)
    let b=data.subarray(view.byteOffset,view.byteOffset+view.byteLength)
    // Sparse morph deltas share two large uncompressed views. Pack just
    // the retained rows, preserving four-byte alignment between shapes.
    if(trimSparse&&!raw.extensions&&!image){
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
      const color=image.name.endsWith('_color')&&!(smallOpacity&&image.name.includes('_opacity_'))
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
  return Buffer.concat([header,json,binary,...chunks])
}
