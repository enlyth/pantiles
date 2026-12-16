// Verify the two slabs for each room survive packing. Tests the same
// coordinates used by the GPU, using the committed files without WebGL.
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {decodeVolume,encodeVolume} from '../../src/lightCodec.js'
import {rooms,street,atlasSize,length,placeVolume} from '../../src/lightVolumes.js'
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
