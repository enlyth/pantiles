// Verify the two slabs for each room survive packing. Tests the same
// coordinates used by the GPU, using the committed files without WebGL.
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {decodeVolume,encodeVolume} from '../../src/lightCodec.js'
import {rooms,street,atlasSize,mobileAtlasSize,length,placeVolume} from '../../src/lightVolumes.js'
import {mobileAtlas} from '../mobile.mjs'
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

// Verify both slabs against the original atlas at corners and interior
// samples, including the shared faces where the adjacent room changes.
const small=decodeVolume(gunzipSync(mobileAtlas()),2*length(mobileAtlasSize))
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
