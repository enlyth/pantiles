// Both decoders also run on the main thread in browsers without workers.
import {decodeVolume} from './lightCodec.js'
import {rooms,street,atlasSize,mobileAtlasSize,placeVolume,length} from './lightVolumes.js'

export async function fields(urls){
  async function read(name,bytes,size){
    const response=await fetch(urls[name])
    if(!response.ok)throw Error('Missing lighting grid '+name)
    const source=response.body||(await response.blob()).stream()
    const stream=source.pipeThrough(new DecompressionStream('gzip'))
    return decodeVolume(new Uint8Array(await new Response(stream).arrayBuffer()),bytes,size)
  }
  if(urls.atlas){
    const [outside,atlas]=await Promise.all([
      read('irradiance',length(street.size),street.size),read('atlas',2*length(mobileAtlasSize),mobileAtlasSize)
    ])
    return {outside,atlas}
  }
  const atlas=new Uint8Array(2*length(atlasSize))
  const [outside]=await Promise.all([
    read('irradiance',length(street.size),street.size),
    ...Object.entries(rooms).map(async([name,r])=>{
      const data=await read(name,2*length(r.size),r.size)
      placeVolume(atlas,data,r)
    })
  ])
  return {outside,atlas}
}

// The source is a sheet of 2:1 panoramas. A single tile of scratch space
// avoids a second 104 MB allocation when changing the time of day.
export function tiles(image,canvas,columns,count){
  const w=image.width/columns,h=w/2,size=w*h*4
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  const pixels=new Uint8Array(size*count)
  for(let i=0;i<count;i++){
    ctx.drawImage(image,-(i%columns)*w,-Math.floor(i/columns)*h)
    pixels.set(ctx.getImageData(0,0,w,h).data,i*size)
  }
  return {pixels,w,h}
}
