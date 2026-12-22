import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzip,gunzipSync} from 'node:zlib'
import {promisify} from 'node:util'
import sharp from 'sharp'
import {packModel} from './packModel.mjs'
import {residents} from '../src/cast.js'
import {rooms,street,mobileAtlasSize,length,placeVolume} from '../src/lightVolumes.js'
import {decodeVolume,encodeVolume} from '../src/lightCodec.js'
import {encodeSky} from '../src/skyCodec.js'

const compress=promisify(gzip)
// Repack files for transfer without changing a sample. The loaders accept
// both forms, so development and the portable page use public/ directly.
export async function packAsset(name,file,level=9){
  const [,grid]=name.match(/^lighting\/(\w+)\.bin$/)??[]
  if(grid==='irradiance'||Object.hasOwn(rooms,grid??'')){
    const size=(rooms[grid]??street).size
    const data=decodeVolume(gunzipSync(file),length(size)*(rooms[grid]?2:1))
    return compress(encodeVolume(data,size),{level})
  }
  if(name.endsWith('.hdr'))return compress(encodeSky(file),{level})
  if(/^(mobile\/)?band\/.*\.bin$/.test(name))return compress(file,{level})
  return file
}

// Average each 2x2x2 block within its own room and slab. The phone can
// decompress the finished atlas without ever holding the full-size grids.
export async function mobileAtlas(level=9){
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
  return compress(encodeVolume(atlas,mobileAtlasSize),{level})
}

// Serve only known inputs in development. Emit the same assets into dist
// for static hosting, keeping generated copies out of the portable file.
export function siteAssets(hostedBuild){
  const urls={}
  const files=new Map([['mobile/lighting/rooms.bin',()=>mobileAtlas()]])
  const paths=readdirSync('public',{recursive:true,withFileTypes:true})
    .filter(entry=>entry.isFile())
    .map(entry=>(entry.parentPath+'/'+entry.name).replaceAll('\\','/').slice('public/'.length))
  for(const name of paths){
    // These textures live inside the glTF, outside the WebP pass below.
    // Resize before transfer so Safari never decodes the full-size set.
    if(name.startsWith('band/')&&name.endsWith('.bin')){
      const resident=Object.hasOwn(residents,name.slice(5,-4))
      files.set('mobile/'+name,()=>{
        const file=readFileSync('public/'+name)
        const doc=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)))
        return packModel(file,doc,{width:resident?256:384,quality:90,smallOpacity:true})
      })
      continue
    }
    if(!name.endsWith('.webp')||name.startsWith('guide/'))continue
    const glass=name.startsWith('lighting/glass-')
    files.set('mobile/'+name,()=>sharp('public/'+name)
      .resize({width:glass?1024:512,withoutEnlargement:true})
      .webp({quality:90}).toBuffer())
  }
  return {
    name:'site-assets',
    resolveId(id){
      if(id==='virtual:site-assets')return '\0'+id
    },
    load(id){
      if(id==='\0virtual:site-assets')return 'export default '+JSON.stringify(urls)
    },
    async buildStart(){
      if(!hostedBuild)return
      const emit=(name,source)=>{
        let fileName=name
        if(/\.(webp|jpg|bin|hdr|mp3|png)$/.test(name)){
          const hash=createHash('sha256').update(source).digest('hex').slice(0,16)
          // Cloudflare caches .bin by default. The packed sky is no longer an HDR.
          fileName='assets/'+name.replace(/\.hdr$/,'.hdr.bin').replace(/(\.\w+)$/,'-'+hash+'$1')
          urls['./'+name]='./'+fileName
        }
        this.emitFile({type:'asset',fileName,source})
      }
      await Promise.all([
        ...paths.map(async name=>emit(name,await packAsset(name,readFileSync('public/'+name)))),
        ...Array.from(files,async([name,make])=>emit(name,name.endsWith('/rooms.bin')?await make():await packAsset(name,await make())))
      ])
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
