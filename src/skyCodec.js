// Radiance files compress poorly because each scanline is run-length
// encoded. Store flat RGBE samples as channel differences instead. The
// pixels are unchanged and HDRLoader still reads the rebuilt file.
import {encodeVolume,decodeVolume} from './lightCodec.js'

export function encodeSky(file){
  let start=0
  for(let line='';!/^[-+]Y \d+ \+X \d+$/.test(line);){
    const end=file.indexOf(10,start)
    if(end<0)throw Error('Unsupported sky')
    line=new TextDecoder().decode(file.subarray(start,end))
    start=end+1
  }
  const header=file.subarray(0,start)
  const [,h,w]=new TextDecoder().decode(header).match(/Y (\d+) \+X (\d+)\n$/).map(Number)
  const pixels=new Uint8Array(w*h*4)
  let i=start
  for(let y=0;y<h;y++){
    if(file[i]!==2||file[i+1]!==2||file[i+2]*256+file[i+3]!==w)throw Error('Expected run-length encoded scanlines')
    i+=4
    for(let c=0;c<4;c++)for(let x=0;x<w;){
      let n=file[i++]
      const run=n>128
      if(run)n-=128
      if(!n||x+n>w)throw Error('Invalid sky scanline')
      for(let k=0;k<n;k++)pixels[4*(y*w+x++)+c]=run?file[i]:file[i+k]
      i+=run?1:n
    }
  }
  if(i!==file.length)throw Error('Unexpected sky data')
  // Flat pixels must not look like the start of an encoded scanline.
  if(pixels[0]===2&&pixels[1]===2&&pixels[2]<128)throw Error('Ambiguous first sky pixel')
  const packed=encodeVolume(pixels),result=new Uint8Array(8+start+packed.length)
  result.set([80,84,83,1]) // PTS, version 1
  new DataView(result.buffer).setUint32(4,start,true)
  result.set(header,8)
  result.set(packed,8+start)
  return result
}

export function decodeSky(buffer){
  const data=new Uint8Array(buffer)
  if(![80,84,83,1].every((v,i)=>v===data[i]))return data // An ordinary .hdr
  const start=new DataView(data.buffer,data.byteOffset).getUint32(4,true)
  const pixels=decodeVolume(data.subarray(8+start),data.length-start-12)
  const file=new Uint8Array(start+pixels.length)
  file.set(data.subarray(8,8+start))
  file.set(pixels,start)
  return file
}
