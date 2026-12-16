import {readFileSync,readdirSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import sharp from 'sharp'
import {rooms,mobileAtlasSize,length,placeVolume} from '../src/lightVolumes.js'
import {decodeVolume,encodeVolume} from '../src/lightCodec.js'

// Average each 2x2x2 block within its own room and slab. The phone can
// decompress the finished atlas without ever holding the full-size grids.
export function mobileAtlas(){
  const atlas=new Uint8Array(2*length(mobileAtlasSize))
  for(const [name,room] of Object.entries(rooms)){
    const half=n=>n/2
    const size=room.size.map(half),slot=room.slot.map(half)
    if(![...size,...slot].every(Number.isInteger))throw Error('Unaligned room '+name)
    const file=readFileSync('public/lighting/'+name+'.bin')
    const data=decodeVolume(gunzipSync(file),2*length(room.size))
    const [w,h,d]=size,row=w*8,plane=row*h*2
    const result=new Uint8Array(2*length(size))
    let j=0
    for(let z=0;z<2*d;z++)for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const start=z*2*plane+y*2*row+x*8
      for(let i=start;i<start+4;i++){
        const k=i+plane
        result[j++]=Math.round((data[i]+data[i+4]+data[i+row]+data[i+row+4]+
          data[k]+data[k+4]+data[k+row]+data[k+row+4])/8)
      }
    }
    placeVolume(atlas,result,{size,slot},mobileAtlasSize)
  }
  return gzipSync(encodeVolume(atlas))
}

// Serve only known inputs in development. Emit the same assets into dist
// for static hosting, keeping generated copies out of the portable file.
export function mobilePlugin(){
  const files=new Map([['mobile/lighting/rooms.bin',mobileAtlas]])
  for(const path of readdirSync('public',{recursive:true})){
    const name=path.replaceAll('\\','/')
    if(!name.endsWith('.webp')||name.startsWith('guide/'))continue
    const glass=name.startsWith('lighting/glass-')
    files.set('mobile/'+name,()=>sharp('public/'+name)
      .resize({width:glass?1024:512,withoutEnlargement:true})
      .webp({quality:90}).toBuffer())
  }
  return {
    name:'mobile-assets',
    async generateBundle(){
      for(const [fileName,make] of files){
        this.emitFile({type:'asset',fileName,source:await make()})
      }
    },
    configureServer(server){
      server.middlewares.use(async(req,res,next)=>{
        const name=req.url.slice(1).split('?')[0],make=files.get(name)
        if(!make)return next()
        try{
          res.setHeader('Content-Type',name.endsWith('.bin')?'application/octet-stream':'image/webp')
          res.end(await make())
        }catch(error){next(error)}
      })
    }
  }
}
