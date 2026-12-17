// Repack the high-resolution Rocketbox glTF release named in public/band/source.txt.
// Keep meshopt geometry and embedded licence. The .bin suffix uses the same
// hosted and offline paths as the other model assets.
import fs from 'node:fs'
import sharp from 'sharp'
import assert from 'node:assert/strict'

const cast={horn:'Business_Male_05',bass:'Business_Male_04',drums:'Male_Adult_11',keys:'Business_Female_04'}
fs.mkdirSync('public/band',{recursive:true})
for(const [role,name] of Object.entries(cast)){
  const file=fs.readFileSync(process.argv[2]+'/'+name+'.high.glb')
  const n=file.readUInt32LE(12),doc=JSON.parse(file.subarray(20,20+n)),data=file.subarray(28+n)
  assert(doc.asset.copyright.includes('Microsoft'))
  const chunks=[]
  let size=0
  for(const raw of doc.bufferViews){
    const view=raw.extensions?.EXT_meshopt_compression??raw
    assert.equal(view.buffer,0)
    const image=doc.images.find(im=>doc.bufferViews[im.bufferView]===view)
    let b=data.subarray(view.byteOffset,view.byteOffset+view.byteLength)
    if(image){
      const color=image.name.endsWith('_color')
      b=await sharp(b).resize({width:color?1024:512,withoutEnlargement:true}).webp({quality:color?92:82}).toBuffer()
    }
    view.byteOffset=size
    view.byteLength=b.length
    const padding=Buffer.alloc((-b.length)&3)
    chunks.push(b,padding)
    size+=b.length+padding.length
  }
  doc.buffers[0].byteLength=size
  // Three allocates a texture layer per expression. Keep only those
  // involved in gaze, breathing, concentration and the embouchure.
  for(const m of doc.meshes){
    const names=m.extras?.targetNames
    if(!names)continue
    const keep=(_,i)=>/EyeBlink|EyeLookDown|EyeLookIn|EyeLookOut|BrowInnerUp|MouthSmile|CheekPuff|MouthPucker|JawOpen|EyeSquint/.test(names[i])
    m.extras.targetNames=names.filter(keep)
    if(m.weights)m.weights=m.weights.filter(keep)
    for(const p of m.primitives)if(p.targets)p.targets=p.targets.filter(keep)
  }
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
