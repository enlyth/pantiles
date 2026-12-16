// node scripts/lighting/fields.mjs ./bake scene.bin [selection ...]
// Run after export.mjs. SAMPLES sets the path count, DEST the output folder.
import {readFileSync,writeFileSync,renameSync,mkdirSync,mkdtempSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {encodeVolume,decodeVolume} from '../../src/lightCodec.js'
import {rooms,street,length} from '../../src/lightVolumes.js'

const [bake,input,...args]=process.argv.slice(2)
const fields={irradiance:street,...rooms}
const dest=process.env.DEST||'public/lighting'
const samples=Number(process.env.SAMPLES||192)
if(!input||!bake||!Number.isInteger(samples)||samples<4)throw Error('Expected a baker, scene binary and at least four samples')
const selected=args.length?args:Object.keys(fields)
for(const k of selected)assert(Object.hasOwn(fields,k),'Unknown grid '+k)
mkdirSync(dest,{recursive:true})
const tmp=mkdtempSync(join(tmpdir(),'pantiles-grids-'))
try{
  for(const name of selected){
    const {size,origin}=fields[name]
    const room=name!=='irradiance'
    const path=join(tmp,name+'.raw')
    const params=room?['grid',...size,...origin]:[]
    console.log(name,size.join(' × '))
    execFileSync(resolve(bake),[input,path,samples,...params].map(String),{stdio:'inherit'})
    const data=readFileSync(path)
    assert.equal(data.length,length(size)*(room?2:1))
    const output=join(dest,name+'.bin')
    const packed=encodeVolume(data)
    assert.equal(data.compare(decodeVolume(packed,data.length)),0,name+' failed lighting round trip')
    writeFileSync(output+'.partial',gzipSync(packed,{level:9}))
    renameSync(output+'.partial',output)
    rmSync(path)
  }
}finally{
  rmSync(tmp,{recursive:true,force:true})
}
