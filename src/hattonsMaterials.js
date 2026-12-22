// Small reusable pieces for the café and its kitchen. All dimensions in metres.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {group,place,mesh,paint,random,PI,sin,cos} from './core.js'
import {light,turned} from './pubJoinery.js'
import {artwork} from './masonry.js'

export const chalk=paint(0xf8f0df,.782),paintwork=paint(0xece7dc,.466)
export const navy=paint(0x25313a,.439),lead=paint(0x68727a,.361,.47),black=paint(0x222323,.489,.222)
export const oak=paint(0xba8755,.619),walnut=paint(0x795338,.568),porcelain=paint(0xf3ece0,.271,.072)
export const ink=paint(0x18222b,.336,.177),bronze=paint(0xa97e52,.321,.7),steel=paint(0xd8d5cb,.169,.881)
export const milk=paint(0xf7efdc,.467),sage=paint(0x708784,.576),paper=paint(0xfff7e9,.704)
export const clear=new T.MeshStandardMaterial({color:0xbac5c2,metalness:.68,roughness:.097,opacity:.219,
  transparent:true,depthWrite:false,envMapIntensity:1.35,side:T.DoubleSide})
clear.forceSinglePass=true
export const porcelainGlass=paint(0x55796f,.136,.424)
export const filament=new T.MeshStandardMaterial({color:0xffeece,roughness:.56,emissive:0xffd59c,emissiveIntensity:4.61})
filament.userData.indoorLamp=true
export const spot=new T.MeshStandardMaterial({color:0xfff6e5,roughness:.33,emissive:0xffefdb,emissiveIntensity:3.76})
spot.userData.indoorLamp=true
export const part=(g,x,y,z,r=0)=>place(g,group(),x,y,z,r)
const pebble=new T.SphereGeometry(1,9,6),seed=new T.SphereGeometry(1,6,4)
export function oval(g,m,x,y,z,r,h=r,d=r,tiny=false){
  const p=mesh(g,tiny?seed:pebble,m,x,y,z)
  p.scale.set(r,h,d)
  return p
}
const round=new RoundedBoxGeometry(1,1,1,1,.097)
export function padded(g,m,x,y,z,w,h,d){
  const a=mesh(g,round,m,x,y,z)
  a.scale.set(w,h,d)
  return a
}
export function wire(g,m,pts,r=.004,n=12){
  const path=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)))
  return mesh(g,new T.TubeGeometry(path,n,r,5),m)
}
const cast=new T.CylinderGeometry(1,1,1,10)
export function pin(g,m,x,y,z,r,h,front=false){
  const o=mesh(g,cast,m,x,y,z)
  o.scale.set(r,h,r)
  if(front)o.rotation.x=PI/2
  return o
}
export function pendant(q,x,y,z,kind=0,power=1.276){
  const f=part(q,x,y,z)
  const h=3.263-y
  pin(f,black,0,h/2,0,.006,h)
  pin(f,black,0,h-.035,0,.067,.057)
  pin(f,bronze,0,.159,0,.026,.109)
  pin(f,ink,0,.198,0,.031,.021)
  pin(f,bronze,0,.212,0,.018,.048)
  if(kind===0){
    // Clear flared bell pendants hang directly over the pastry display.
    turned(f,clear,0,0,0,[[.167,-.107],[.166,-.057],[.146,.009],[.111,.072],
      [.062,.121],[.024,.148]],18)
    turned(f,lead,0,0,0,[[.164,-.109],[.168,-.109],[.168,-.106],[.164,-.105]],18)
  }else{
    turned(f,kind===1?ink:navy,0,0,0,[[.171,-.002],[.174,.004],[.169,.012],
      [.141,.024],[.084,.069],[.057,.137],[.03,.148]],18)
    turned(f,chalk,0,0,0,[[.026,.14],[.053,.131],[.086,.058],[.165,.002]],16)
    pin(f,bronze,0,.145,0,.046,.023)
  }
  oval(f,filament,0,.033,0,.041,.057,.041)
  pin(f,filament,0,.09,0,.018,.043)
  light(f,0,-.089,0,power)
}
// The stone flecks sit in a continuous map across the worktops. No
// photographed menu or shop artwork is used as a surface.
export const stone=artwork(512,512,(c,w,h)=>{
  const r=random(721)
  c.fillStyle='#dbd4c7';c.fillRect(0,0,w,h)
  for(let j=0;j<69;j++){
    c.lineCap='round';c.beginPath()
    const f=r()*w
    c.moveTo(f,-2)
    for(let i=0;i<7;i++)c.lineTo(f+sin(i*2.75+j+1)*47+i*65,i*97)
    c.strokeStyle=r()<.59?'#726b6411':'#fffef917'
    c.lineWidth=.71+13*r()**3;c.stroke()
  }
  // Pixel reads use backing-store coordinates even when the drawing is scaled.
  w=c.canvas.width;h=c.canvas.height
  const pixels=c.getImageData(0,0,w,h),a=pixels.data
  for(let i=0;i<w*h;i++){
    const x=i%w,y=Math.floor(i/w),v=sin(x*.09+y*.02)+cos(x*.173+sin(y*.062)*4)+cos(y*.031-x*.071)
    const t=(r()-.5)*23-(r()<.074?r()*74:0)+v*4.4
    for(let k=0;k<3;k++)a[i*4+k]+=t
  }
  c.putImageData(pixels,0,0)
},true)
stone.map.wrapS=stone.map.wrapT=T.RepeatWrapping
stone.roughness=.354
