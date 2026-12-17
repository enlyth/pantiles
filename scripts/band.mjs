// Repack the Rocketbox glTF releases named in public/band/source.txt.
// Keep meshopt geometry and embedded licence. The .bin suffix uses the same
// hosted and offline paths as the other model assets.
import fs from 'node:fs'
import {packModel} from './packModel.mjs'
import assert from 'node:assert/strict'
import {residents} from '../src/cast.js'

const townsfolk=process.argv[3]==='mid'
const cast=townsfolk?residents:{horn:'Business_Male_05',bass:'Business_Male_04',drums:'Male_Adult_11',keys:'Business_Female_04'}
fs.mkdirSync('public/band',{recursive:true})
for(const [role,name] of Object.entries(cast)){
  const file=fs.readFileSync(process.argv[2]+'/'+name+(townsfolk?'.mid.glb':'.high.glb'))
  const n=file.readUInt32LE(12),doc=JSON.parse(file.subarray(20,20+n))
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
  const packed=await packModel(file,doc,{width:townsfolk?768:1024,quality:townsfolk?86:92,
    smallOpacity:townsfolk,trimSparse:townsfolk})
  fs.writeFileSync('public/band/'+role+'.bin',packed)
  console.log(role,packed.length)
}
