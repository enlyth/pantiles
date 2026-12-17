// Mint's Realistic Kitten, CC0 1.0. See public/cat/source.txt for rebuild.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import sharp from 'sharp'

const file=readFileSync(process.argv[2])
assert.equal(createHash('sha256').update(file).digest('hex'),'9bd5a6f2170538ed3ca0b3e09d34c19209e095dd67fcd738847ecd2b5257cd1e')
const n=file.readUInt32LE(12),doc=JSON.parse(file.subarray(20,20+n))
function view(i,Type){
  const {byteOffset,byteLength}=doc.bufferViews[i]
  return new Type(file.buffer,file.byteOffset+n+28+byteOffset,byteLength/Type.BYTES_PER_ELEMENT)
}
const xyz=view(0,Float32Array),normals=view(1,Float32Array),uv=view(2,Float32Array)
const index=view(3,Uint32Array),count=xyz.length/3
assert(count<65536&&index.every(i=>i<count))
// Local X runs towards the nose. Lengthen the kitten's spine and tail,
// narrow the haunches and keep the front and back pads at ground level.
const pos=new Int16Array(xyz.length),normal=new Int8Array(xyz.length)
for(let j=0;j<xyz.length;j+=3){
  const x=xyz[j+2],y=xyz[j+1]-doc.accessors[0].min[1],z=-xyz[j]
  const length=x<-.57?.395:x>.51?.24:.307
  const v=Math.min(1,Math.max(0,(y-.82)/.32))
  const width=.213+.028*v
  pos[j]=Math.round((x*.307+(.395-.307)*Math.min(0,x+.57)-.067*Math.max(0,x-.51))*50000)
  pos[j+1]=Math.round(y*11400)
  pos[j+2]=Math.round(z*width*50000)
  const nx=normals[j+2]/length,ny=normals[j+1]/.228,nz=-normals[j]/width
  const s=127/Math.hypot(nx,ny,nz)
  normal.set([Math.round(s*nx),Math.round(s*ny),Math.round(s*nz)],j)
}
const tex=Uint16Array.from(uv,(v,i)=>Math.round(65535*(i%2?1-v:v)))
const packed=[new Uint32Array([count,index.length]),pos,tex,new Uint16Array(index),normal]
writeFileSync('public/cat/tabby.bin',gzipSync(Buffer.concat(packed.map(a=>Buffer.from(a.buffer))),{level:9}))

// Turn the mid-tones ginger, preserving the dark markings, white socks
// and chest. Keep some of the original colour in the nose and inner ears.
const {data,info}=await sharp(view(4,Uint8Array)).resize(1536).sharpen(.84).raw().toBuffer({resolveWithObject:true})
// Bake the tabby markings in bind space so neither the stripes nor the
// short hair grain change direction at the edge of a UV island.
const {sin,cos,max,min,floor}=Math
const fade=x=>max(0,min(1,x))
const noise=(x,y)=>{
  const r=Math.imul(x,971311)+Math.imul(y,7271)
  return Math.imul(r^(r>>>11),1597334677)/2147483648
}
function hair(x,y){
  const u=floor(x),v=floor(y),a=x-u,b=y-v
  return ((1-a)*noise(u,v)+a*noise(u+1,v))*(1-b)+((1-a)*noise(u,v+1)+a*noise(u+1,v+1))*b
}
const mask=new Float32Array(info.width*info.height)
for(let k=0;k<index.length;k+=3){
  const a=index[k],b=index[k+1],c=index[k+2]
  const ax=uv[a*2]*info.width,ay=uv[a*2+1]*info.height
  const bx=uv[b*2]*info.width,by=uv[b*2+1]*info.height
  const cx=uv[c*2]*info.width,cy=uv[c*2+1]*info.height
  const det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay)
  if(Math.abs(det)<1e-6)continue
  for(let j=floor(min(ay,by,cy));j<=max(ay,by,cy);j++)for(let i=floor(min(ax,bx,cx));i<=max(ax,bx,cx);i++){
    const u=((i+.5-ax)*(cy-ay)-(j+.5-ay)*(cx-ax))/det
    const v=((j+.5-ay)*(bx-ax)-(i+.5-ax)*(by-ay))/det
    if(u<0||v<0||u+v>1)continue
    const at=d=>(pos[a*3+d]*(1-u-v)+pos[b*3+d]*u+pos[c*3+d]*v)/50
    const x=at(0),y=at(1),z=at(2)
    const wave=y-180+4*sin(x*.054)+.21*z
    const grain=hair(x*.29,(wave-.37*x+.07*z)*1.32)*19+hair(x*.49+z,y*.65)*9
    const flank=fade((y-109)/71)*fade((120-x)/42)*fade((x+177)/47)
    const phase=x*.137+.98*sin(x*.034+y*.046)+wave*.031+.47*sin(z*.12)+.12*hair(x*.33,y*.37)
    const bars=fade(.73*cos(phase)+.22+.26*sin(x*.057-wave*.033))
    const rings=fade((-x-165)/38)*fade((y-155)/45)*fade(.22+.76*cos((y-x)*.167+.4*sin(z*.18)))
    mask[j*info.width+i]=grain-bars*flank*38-rings*44
  }
}
for(let i=0;i<data.length;i+=3){
  const r=data[i],g=data[i+1],b=data[i+2],v=(r+2*g+b)/4
  const tint=Math.min(1,v/57,Math.max(0,(210-v)/55))*(b>g+3?.13:1)
  const variation=mask[i/3]*tint
  data[i]=max(0,min(255,r+tint*69+variation))
  data[i+1]=max(0,min(255,g+tint*14+variation))
  data[i+2]=max(0,min(255,b-tint*21+variation*.64))
}
await sharp(data,{raw:info}).webp({quality:93}).toFile('public/cat/tabby.webp')
await sharp(view(6,Uint8Array)).resize(1024).webp({quality:93}).toFile('public/cat/tabby_n.webp')
