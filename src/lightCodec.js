// Put each channel of the lighting grid in its own stream.
// Each stream stores unsigned differences with wraparound, so gzip sees
// long runs of small values across smooth areas. No samples are rounded.
const signature=[80,84,76,1] // PTL, version 1
export function encodeVolume(data){
  if(data.length%4!==0)throw Error('Expected complete lighting samples')
  const result=new Uint8Array(4+data.length)
  result.set(signature)
  let j=4
  for(let c=0;c<4;c++){
    let previous=0
    for(let i=c;i<data.length;i+=4){
      const v=data[i]
      result[j++]=v-previous
      previous=v
    }
  }
  return result
}

export function decodeVolume(data,bytes){
  // Raw RGBA remains readable for older bakes and local bake previews.
  if(data.length===bytes)return data
  if(data.length!==bytes+4||bytes%4||!signature.every((v,i)=>v===data[i]))
    throw Error('Invalid lighting grid or dimensions')
  const result=new Uint8Array(bytes),n=bytes/4
  let a=0,b=0,c=0,d=0
  for(let i=4,j=0;i<n+4;i++){
    result[j++]=a+=data[i]
    result[j++]=b+=data[i+n]
    result[j++]=c+=data[i+2*n]
    result[j++]=d+=data[i+3*n]
  }
  return result
}
