// Put each channel of the lighting grid in its own stream.
// Each stream stores unsigned differences with wraparound, so gzip sees
// long runs of small values across smooth areas. No samples are rounded.
// Version 1 predicts from the previous sample. Version 2 knows the size of
// the grid and takes the median of the three neighbours along its axes.
const signature=[80,84,76] // PTL, then the version
export function encodeVolume(data,size){
  if(data.length%4!==0)throw Error('Expected complete lighting samples')
  const result=new Uint8Array(4+data.length),n=data.length/4
  result.set([...signature,size?2:1])
  for(let c=0;c<4;c++){
    const plane=result.subarray(4+c*n,4+(c+1)*n)
    for(let i=0,j=c;i<n;i++,j+=4)plane[i]=data[j]
    if(size)difference(plane,size)
    else for(let i=n-1;i>0;i--)plane[i]-=plane[i-1]
  }
  return result
}

export function decodeVolume(data,bytes,size){
  // Raw RGBA remains readable for older bakes and local bake previews.
  if(data.length===bytes)return data
  const version=data[3]
  if(data.length!==bytes+4||bytes%4||!signature.every((v,i)=>v===data[i])||version!==1&&(version!==2||!size))
    throw Error('Invalid lighting grid or dimensions')
  const result=new Uint8Array(bytes),n=bytes/4
  if(version===2){
    for(let c=0;c<4;c++){
      const plane=data.slice(4+c*n,4+(c+1)*n)
      restore(plane,size)
      for(let i=0,j=c;i<n;i++,j+=4)result[j]=plane[i]
    }
    return result
  }
  let a=0,b=0,c=0,d=0
  for(let i=4,j=0;i<n+4;i++){
    result[j++]=a+=data[i]
    result[j++]=b+=data[i+n]
    result[j++]=c+=data[i+2*n]
    result[j++]=d+=data[i+3*n]
  }
  return result
}

// The first sample of a row, row of a slab and slab of a grid each have
// fewer neighbours. The two slabs of a room run on from one another.
function predict(p,i,x,y,z,w,slab){
  const a=x?p[i-1]:y?p[i-w]:z?p[i-slab]:0
  const b=y?p[i-w]:a
  const c=z?p[i-slab]:b
  return a>b?(b>c?b:a>c?c:a):a>c?a:b>c?c:b
}
function check(p,[w,h]){
  if(!(w>0&&h>0)||p.length%(w*h))throw Error('Invalid lighting grid or dimensions')
  return w*h
}
function difference(p,size){
  const slab=check(p,size),[w,h]=size
  for(let i=p.length-1;i>=0;i--){
    const x=i%w,y=(i-x)/w%h
    p[i]-=predict(p,i,x,y,i>=slab,w,slab)
  }
}
function restore(p,size){
  const slab=check(p,size),[w,h]=size
  for(let i=0,z=0;i<p.length;z++)for(let y=0;y<h;y++){
    p[i]+=predict(p,i++,0,y,z,w,slab)
    if(!y||!z){
      for(let x=1;x<w;x++)p[i]+=predict(p,i++,x,y,z,w,slab)
      continue
    }
    // Most rows have all three neighbours. Keep this loop free of tests.
    let a=p[i-1]
    for(let x=1;x<w;x++,i++){
      const b=p[i-w],c=p[i-slab]
      a=p[i]=p[i]+(a>b?(b>c?b:a>c?c:a):a>c?a:b>c?c:b)&255
    }
  }
}
