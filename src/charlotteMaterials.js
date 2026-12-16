// Materials for the café at Cadena House. Keep the custom patterned
// tiles, polished Calacatta counter and zellige independent of street PBR.
import * as T from 'three'
import {box,mesh,paint,random,textureFile,clamp} from './core.js'
import {disc,hit} from './ground.js'
import {charlottePoint,charlotteYaw} from './charlotteFloor.js'

export const red=paint(0xa34432,.337),redEdge=paint(0x752d22,.384)
export const indigo=paint(0x232732,.469),midnight=paint(0x151c24,.362)
export const gold=paint(0xe4b575,.237,.833),bright=paint(0xffdc98,.214,.626)
export const milk=paint(0xf4eee1,.341),plum=paint(0x54303a,.461)
export const pearl=paint(0xfff8eb,.541),green=paint(0x253633,.391)
export const glass=new T.MeshStandardMaterial({color:0xa4c0c9,opacity:.185,transparent:true,
  roughness:.095,metalness:.65,side:T.DoubleSide,depthWrite:false,envMapIntensity:1.2})
glass.forceSinglePass=true
export const oak=new T.MeshStandardMaterial({map:textureFile('sussex/wood_floor_d.webp'),
  normalMap:textureFile('sussex/wood_floor_n.webp',false),normalScale:new T.Vector2(.366,.366),
  roughnessMap:textureFile('sussex/wood_floor_rough.webp',false),roughness:.743})
oak.color.setRGB(1.479,1.462,1.286)
export const darkOak=oak.clone()
darkOak.color.setRGB(.576,.437,.366)
export const plaster=new T.MeshStandardMaterial({map:textureFile('architecture/white_stucco_02.webp'),
  normalMap:textureFile('architecture/white_stucco_02_n.webp',false),normalScale:new T.Vector2(.123,.123),roughness:.827})
plaster.color.setRGB(1.224,1.188,1.135)
export const glow=new T.MeshStandardMaterial({color:0xffdfaa,emissive:0xffb960,roughness:.691,emissiveIntensity:2.01})
glow.userData.indoorLamp=true
export const whiteLight=glow.clone()
whiteLight.emissive.set(0xffdfb9);whiteLight.emissiveIntensity=2.73
export const shade=glow.clone()
shade.color.set(0xb84632);shade.emissive.set(0xdb3112);shade.emissiveIntensity=.695
function canvas(n=512){
  const c=document.createElement('canvas')
  c.width=c.height=n
  return c.getContext('2d')
}
function texture(c,srgb=true){
  const t=new T.CanvasTexture(c.canvas)
  if(srgb)t.colorSpace=T.SRGBColorSpace
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8
  return t
}
// Veins in the polished slab follow a warped, periodic noise field. The
// same field supplies a cloudy ivory background and fine purple fractures.
export const marble=(()=>{
  const n=512,r=random(206),c=canvas(n),image=c.createImageData(n,n)
  const values=Float32Array.from({length:4096},()=>r())
  function noise(x,y,k){
    x*=k;y*=k
    const i=Math.floor(x),j=Math.floor(y),m=k-1
    const a=(i&m),b=(i+1)&m,u=(j&m)*k,v=((j+1)&m)*k
    let dx=x-i,dy=y-j
    dx*=dx*(3-2*dx);dy*=dy*(3-2*dy)
    return (1-dy)*(values[u+a]*(1-dx)+values[u+b]*dx)+dy*(values[v+a]*(1-dx)+values[v+b]*dx)
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=i/n,y=j/n
    const l=noise(x,y,4),m=noise(x,y,8),s=noise(x,y,16),t=noise(x,y,32),f=noise(x,y,64)
    const d=y-x-.38*l-.15*m-.068*s-.035*t-.018*f
    const branch=Math.sin(6.2832*(2*d+.033*s))
    const vein=clamp(1.215-Math.abs(branch)*(.91+7.46*l))
    const strand=clamp(1.025-Math.abs(Math.sin(6.2832*(d*5+.18*m)))*5.392)
    const v=vein*(.53+.425*t)+strand*.29
    const value=223+21*s+12*t-9*f-14*(1-l)+7*r()
    const k=4*(j*n+i)
    image.data[k]=value+12-145*v
    image.data[k+1]=value+1-169*v
    image.data[k+2]=value-12-136*v
    image.data[k+3]=255
  }
  c.putImageData(image,0,0)
  return new T.MeshStandardMaterial({map:texture(c),roughness:.214,metalness:.071})
})()
export const tableStone=marble.clone()
tableStone.color.set(0xe5ded0)
export const zellige=(()=>{
  const n=512,c=canvas(),h=canvas(),r=random(866)
  c.fillStyle='#964b39';c.fillRect(0,0,n,n)
  h.fillStyle='#424242';h.fillRect(0,0,n,n)
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const x=i*64,y=j*64,a=r()*24
    const grade=c.createLinearGradient(x,y,x+64,y+64)
    grade.addColorStop(0,'rgb('+[151+a,54+a*.75,45+a*.57]+')')
    grade.addColorStop(1,'rgb('+[176+a,72+a*.795,51+a*.72]+')')
    c.fillStyle=grade;c.beginPath();c.roundRect(x+.64,y+.64,62.72,62.72,1.234);c.fill()
    const g=h.createRadialGradient(x+47*r(),y+44*r(),7,x+32,y+32,61)
    g.addColorStop(0,'#e8e8e8');g.addColorStop(1,'#898989')
    h.fillStyle=g;h.beginPath();h.roundRect(x+1.38,y+1.38,61.24,61.24,1.91);h.fill()
    for(let k=0;k<75;k++){
      h.fillStyle=r()<.5?'#0000000b':'#ffffff1a'
      h.beginPath();h.arc(x+2+r()*59,y+2+r()*59,1+2*r(),0,6.284);h.fill()
    }
  }
  return new T.MeshStandardMaterial({map:texture(c),bumpMap:texture(h,false),bumpScale:.0042,roughness:.236})
})()
export const tile=(()=>{
  const c=canvas(),h=canvas()
  c.fillStyle='#e7e0d2';c.fillRect(0,0,512,512)
  h.fillStyle='#888';h.fillRect(0,0,512,512)
  // Four alternating corners form the interlocking stepped pattern seen
  // in front of the bar. Keep joints recessed and lines wide enough to mip.
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const x=128*i,y=128*j
    c.save();c.translate(x+64,y+64);c.rotate((i%2+j%2)*Math.PI/2)
    c.fillStyle='#322f30'
    for(let k=0;k<4;k++){
      const offset=k*28
      c.fillRect(-64+offset,-64+offset,128-offset,13)
      c.fillRect(-64+offset,-64+offset,13,128-offset)
    }
    c.restore()
    h.fillStyle='#cecece';h.beginPath();h.roundRect(x+1.4,y+1.4,125.2,125.2,1.3);h.fill()
    c.strokeStyle='#77716b';c.lineWidth=2.6;c.strokeRect(x,y,128,128)
  }
  return new T.MeshStandardMaterial({map:texture(c),bumpMap:texture(h,false),bumpScale:.0031,roughness:.44})
})()
// Coved chairs, reeded screens and printed notices reuse a short list of
// materials. Hardware and glazing use the project's common reflection pass.
export const grain=(()=>{
  const c=canvas(128),r=random(118)
  c.fillStyle='#e6dcd4';c.fillRect(0,0,128,128)
  for(let i=0;i<128;i+=2)for(let j=0;j<128;j+=2){
    c.fillStyle=r()<.5?'#d4c7be':'#f7f0e7';c.fillRect(i,j+(i%4===0?1:0),2,1)
  }
  return new T.MeshStandardMaterial({map:texture(c),bumpMap:texture(c,false),bumpScale:.0013,roughness:.89})
})()
function fabric(hex){
  const m=grain.clone()
  m.color.set(hex)
  return m
}
export const coral=fabric(0xc95f51),sand=fabric(0xf5e1bc),blush=fabric(0xe2a28c)
export const ochre=fabric(0xd59552),velvet=fabric(0x24202e),blue=fabric(0x283144)
export const cane=(()=>{
  const c=canvas(128)
  c.fillStyle='#966245';c.fillRect(0,0,128,128)
  c.strokeStyle='#e7b986';c.lineWidth=3.1
  for(let i=-8;i<=16;i++){
    c.beginPath();c.moveTo(i*16,0);c.lineTo(i*16+128,128);c.stroke()
    c.beginPath();c.moveTo(i*16,0);c.lineTo(i*16-128,128);c.stroke()
    c.fillStyle='#c99463';c.fillRect(i*16-1,0,3,128)
  }
  return new T.MeshStandardMaterial({map:texture(c),bumpMap:texture(c,false),bumpScale:.0012,roughness:.671})
})()
const globe=new T.SphereGeometry(1,12,8)
export function oval(g,m,x,y,z,w,h=w,d=w){
  const p=mesh(g,globe,m,x,y,z)
  p.scale.set(w,h,d)
  return p
}
// Projection into the frame of the colonnade keeps contacts, route
// planning, collision sweeps and the visible floor in agreement.
const footprints=[]
export function obstacle(x,z,w,d,a=0){
  const [u,v]=charlottePoint(x,z)
  if(d===undefined)disc(u,v,w)
  else hit(u,v,w,d,charlotteYaw+a,false)
  footprints.push({x,z,w:d===undefined?w:w*.5,h:d&&d*.5,s:Math.sin(a),c:Math.cos(a)})
}
export function contact(x,z){
  let distance=.5
  for(const o of footprints){
    const u=x-o.x,v=z-o.z
    const k=o.h===undefined?Math.sqrt(u*u+v*v)-o.w:
      Math.max(Math.abs(u*o.c-v*o.s)-o.w,Math.abs(u*o.s+v*o.c)-o.h)
    distance=Math.min(distance,k)
  }
  return .459+.541*clamp(1-Math.exp(-10*Math.max(0,distance)))
}
export function reset(){footprints.length=0}
