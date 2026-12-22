// Verify the two slabs for each room survive packing. Tests the same
// coordinates used by the GPU, using the committed files without WebGL.
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {decodeVolume,encodeVolume} from '../../src/lightCodec.js'
import {decodeSky} from '../../src/skyCodec.js'
import {rooms,street,atlasSize,mobileAtlasSize,length,placeVolume} from '../../src/lightVolumes.js'
import {roomZones} from '../../src/roomZones.js'
import {probeGrid,columnFloats} from '../../src/probeGrid.js'
import {bake} from './districts.mjs'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {mobileAtlas,packAsset} from '../mobile.mjs'
function read(name){
  const compressed=readFileSync('public/lighting/'+name+'.bin')
  const size=name==='irradiance'?length(street.size):2*length(rooms[name].size)
  return Buffer.from(decodeVolume(gunzipSync(compressed),size))
}
const source=Uint8Array.from([0,15,2,255,255,0,2,128,1,5,7,0])
const diff=encodeVolume(source)
assert.deepEqual(decodeVolume(diff,source.length),source)
assert.throws(()=>decodeVolume(diff,source.length+8))
const damaged=diff.slice()
damaged[3]++
assert.throws(()=>decodeVolume(damaged,source.length))
// The spatial predictor, including grids one sample wide, tall or deep.
for(const size of [[3,1,1],[1,3,1],[1,1,3],[3,2,2],[5,4,3],[1,4,3]]){
  const grid=Uint8Array.from({length:length(size)},(_,i)=>Math.imul(i+7,2654435761)>>>24)
  assert.deepEqual(decodeVolume(encodeVolume(grid,size),grid.length,size),grid)
  assert.throws(()=>decodeVolume(encodeVolume(grid,size),grid.length))
}
assert.equal(read('irradiance').length,length(street.size))
const atlas=new Uint8Array(2*length(atlasSize))
const [W,H,D]=atlasSize
const fields=Object.entries(rooms)
for(const [name,r] of fields){
  const data=read(name)
  assert.equal(data.length,length(r.size)*2,name)
  for(const [label,b] of fields){
    if(name===label)continue
    const separate=r.slot.some((s,i)=>s+r.size[i]<=b.slot[i]||s>=b.slot[i]+b.size[i])
    assert(separate,name+' overlaps '+label)
  }
  placeVolume(atlas,data,r)
}
for(const [name,{slot:[i,j,k],size:[w,h,d]}] of fields){
  const data=read(name)
  for(let slab=0;slab<2;slab++)for(let z=0;z<d;z++)for(let y=0;y<h;y++){
    const index=4*(i+W*(j+y+H*(k+z+slab*D)))
    const src=4*w*(y+h*(z+d*slab))
    assert.equal(data.compare(atlas,index,index+4*w,src,src+4*w),0,name)
  }
}
console.log('Light grids checked for '+fields.length+' areas. Interior atlas '+[W,H,2*D].join(' × ')+'.')

// Verify both slabs against the original atlas at corners and interior
// samples, including the shared faces where the adjacent room changes.
const small=decodeVolume(gunzipSync(await mobileAtlas(1)),2*length(mobileAtlasSize),mobileAtlasSize)
const [mw,mh,md]=mobileAtlasSize
const samples=n=>[0,Math.floor(n/4),n/2-1]
for(const [name,{slot:[u,v,t],size:[w,h,d]}] of fields){
  for(const slab of [0,1])for(const i of samples(w))for(const j of samples(h))for(const k of samples(d)){
    const x=u/2+i,y=v/2+j,z=t/2+k+slab*md
    for(let c=0;c<4;c++){
      let sum=0
      for(let a=0;a<8;a++){
        const X=2*x+(a&1),Y=2*y+((a>>1)&1),Z=2*z+(a>>2)
        sum+=atlas[4*(X+W*(Y+H*Z))+c]
      }
      assert.equal(small[4*(x+mw*(y+mh*z))+c],Math.round(sum/8),name)
    }
  }
}
console.log('Mobile lighting checked at '+[mw,mh,2*md].join(' × ')+'.')

// The hosted build repacks the grids and skies. Every sample must survive.
await Promise.all(['irradiance',...Object.keys(rooms)].map(async name=>{
  const file=readFileSync('public/lighting/'+name+'.bin'),data=read(name)
  const packed=await packAsset('lighting/'+name+'.bin',file,1)
  const {size}=rooms[name]??street
  assert.equal(data.compare(decodeVolume(gunzipSync(packed),data.length,size)),0,name+' changed in the build')
}))
await Promise.all(['textures/sky','lighting/afternoon','lighting/dusk','lighting/night','lighting/overcast'].map(async name=>{
  const file=readFileSync('public/'+name+'.hdr'),loader=new HDRLoader()
  const before=loader.parse(file),after=loader.parse(decodeSky(gunzipSync(await packAsset(name+'.hdr',file,1))))
  assert.deepEqual([after.width,after.height],[before.width,before.height],name)
  assert.equal(Buffer.compare(Buffer.from(before.data.buffer),Buffer.from(after.data.buffer)),0,name+' changed in the build')
}))
console.log('Packed light grids and skies match their sources.')

// Verify the packaged map, including the vertically stacked Sussex rooms,
// the upstairs jazz stage, and an indoor/outdoor transition in the arcade.
const districts=gunzipSync(readFileSync('public/lighting/districts.bin'))
assert.ok(districts.equals(bake()),'Run node scripts/lighting/districts.mjs to refresh the reflection grid')
function probe(x,y,z){
  const {left,back,width,scale,depth}=probeGrid
  const i=Math.floor((x-left)*scale)+Math.floor((z-back)*scale)*width
  const start=width*depth+districts[i]*columnFloats*4
  const at=n=>districts.readFloatLE(start+n*4)
  let n=0
  while(n<3&&y>=at(n))n++
  return at(4+n)
}
assert.equal(probe(-23,-1,63.7),81)
assert.equal(probe(-23,1.4,63.7),82)
assert.equal(probe(-76,7.7,-14.86),77)
assert.equal(probe(-76,4,-14.86),35)
assert.equal(probe(-73,5.7,-10.05),79)
assert.equal(probe(-81,7.7,-14.75),35)
assert.equal(probe(9.9,3.7,-13.15),61)
assert.equal(probe(9.9,6,-13.15),3)
assert.equal(probe(9.9,3.7,-8.15),57)

const {roomMap,roomTable}=roomZones()
const ids=roomMap.value.image,table=roomTable.value.image
assert.ok(ids.data.every(id=>id<table.height))
const rows=Array.from(new Set(ids.data)).filter(id=>id>0).map(id=>table.data.subarray(32*id,32*id+12))
for(const [name,{origin,size,slot}] of fields){
  assert.ok(rows.some(row=>[origin,size,slot].every((vec,i)=>vec.every((n,k)=>row[i*4+k]===n))),name)
}
console.log('Room lookups and reflection floors passed.')
