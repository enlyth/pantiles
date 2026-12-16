import * as T from 'three'
import {PI,bar,cyl,cos,sin,random,mesh,paint,buffers,textureFile} from './core.js'
import {light,part,elm,ink,brass,turned,ring} from './pubJoinery.js'
import {pin,oval,filament} from './hattonsMaterials.js'
import {render} from './masonry.js'

export const pine=elm.clone(),wax=elm.clone()
pine.map=textureFile('sussex/wood_floor_d.webp',true,8)
pine.normalMap=textureFile('sussex/wood_floor_n.webp',false,8)
pine.normalScale.set(.21,.21)
pine.color.setRGB(2.327,1.796,1.435);pine.roughness=.432

// Pick individual boards out of the existing scan for the wide lengths
// of pale timber on the bar and the two window backs.
export function broadBoard(g,x,y,z,w,h,d,seed=0){
  const shape=new T.BoxGeometry(w,h,d)
  const {position:p,normal:n,uv}=shape.attributes
  const column=[2,5,7,0,4,1,6,8,3][seed%9]
  const start=(column+.5)/9
  for(let i=0;i<p.count;i++){
    const a=p.getX(i),b=p.getY(i),c=p.getZ(i)
    const side=Math.abs(n.getX(i))>.5,top=Math.abs(n.getY(i))>.5
    let u=side?c:a,v=top?c:b
    if(side?h>d:top?d>w:h>w)[u,v]=[v,-u]
    uv.setXY(i,start+v*Math.min(.43,.095/(top?d:Math.min(w,h))),.473+u*.339+seed*.037)
  }
  return mesh(g,shape,pine,x,y,z)
}
wax.color.setRGB(2.244,3.716,2.942);wax.roughness=.323
export const black=paint(0x242427,.323,.213),spruce=paint(0x204136,.43)
export const trim=paint(0xf2e8d6,.488),stone=render.clone()
stone.color.setRGB(1.617,1.465,1.339)
export const green=paint(0x096440,.361),bone=paint(0xefecdf,.358)
export const nickel=paint(0xc2c7c6,.231,.872),paper=paint(0xf4ead2,.677)
export const glass=paint(0x729798,.131,.624)
export const shelfGlass=new T.MeshStandardMaterial({color:0x84aca8,roughness:.14,metalness:.27,
  transparent:true,side:T.DoubleSide,opacity:.13,depthWrite:false})
shelfGlass.forceSinglePass=true
const bulb=new T.MeshStandardMaterial({color:0xf7e5bc,roughness:.478,
  emissive:0xffcd90,emissiveIntensity:1.21})
bulb.userData.indoorLamp=true
export function pendant(g,x,z,y=2.39,top=3.156){
  const p=part(g,x,y,z)
  cyl(p,ink,0,top-y-.016,0,.068,.079,.033,12)
  bar(p,black,[0,.116,0],[0,top-y,0],.0043,6)
  pin(p,brass,0,.134,0,.026,.037)
  turned(p,bulb,0,0,0,[[.091,.004],[.087,.051],[.067,.093],[.037,.127],[.022,.135]],20)
  for(let k=0;k<20;k++){
    const a=k*PI/10
    const q=part(p,0,0,0,a)
    bar(q,0xe6c598,[0,.003,.09],[0,.06,.085],.0025,4)
    bar(q,0xe6c598,[0,.06,.085],[0,.126,.036],.0025,4)
  }
  ring(p,brass,0,.004,0,.09,.0025,20)
  oval(p,filament,0,.031,0,.047,.05,.046)
  light(p,0,-.096,0,.525)
}
export function spot(g,x,z,y=3.157,intensity=.761){
  cyl(g,black,x,y-.008,z,.062,.067,.017,12)
  cyl(g,filament,x,y-.019,z,.046,.046,.008,12)
  light(g,x,y-.128,z,intensity)
}
// Each leaf has a bent spine, two sides caught in the light at different
// angles, a short petiole and its own colours in one indexed mesh.
const leaf=paint(0x547344,.66)
leaf.side=T.DoubleSide
export function plant(g,x,y,z,size=1,seed=5){
  const q=part(g,x,y,z)
  q.scale.setScalar(size)
  turned(q,bone,0,0,0,[[.124,.003],[.154,.017],[.168,.074],[.159,.227],[.148,.265],[.127,.267],[.126,.208]],16)
  pin(q,0x352d21,0,.239,0,.135,.016)
  for(let i=0;i<19;i++){
    const a=i*2*PI/19
    bar(q,0xd8ccb7,[sin(a)*.158,.032,cos(a)*.158],[sin(a)*.153,.242,cos(a)*.153],.005,5)
  }
  const r=random(seed),positions=[],idx=[],uv=[],colors=[]
  for(let j=0;j<21;j++){
    const a=j*2.39996+seed*.57,X=sin(a),Z=cos(a),h=.44+r()*.71,L=.118+r()*.147
    const d=.059+.119*r(),w=.042+.046*r(),rise=r()*.242-.075
    bar(q,0x40642b,[X*.04,.235,Z*.04],[X*d,h,Z*d],.006,5)
    for(let k=0;k<=7;k++){
      const t=k/7,rad=w*(.12+.89*sin(PI*t)**.73),Y=h+rise*t-.169*t*t
      const u=positions.length/3
      for(let s=-1;s<=1;s++){
        const along=d+L*t
        positions.push(X*along+s*rad*Z,Y+(s?.0:.039)*sin(t*PI)+s*rad*.375,Z*along-s*rad*X)
        uv.push(.5+s*.5,t)
        const tone=.55+.345*t+r()*.413
        colors.push(tone*(.962+.066*s),tone,tone*.739)
      }
      if(k)idx.push(u-3,u,u-2,u-2,u,u+1,u-2,u+1,u-1,u-1,u+1,u+2)
    }
  }
  mesh(q,buffers(positions,idx,uv,null,colors),leaf)
}
