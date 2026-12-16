import * as T from 'three'
import {box,bar,cyl,group,mesh,place,paint,pbr,PI,lerp} from './core.js'
import {ground,upper,lower,hit,disc} from './ground.js'
import {lamp,planter,bollard,railing} from './furniture.js'

const iron=paint(0x222729,.41,.38)
function plate(text){
  const b=document.createElement('canvas')
  b.width=768;b.height=148
  const ctx=b.getContext('2d')
  ctx.fillStyle='#181e21';ctx.fillRect(0,0,b.width,b.height)
  ctx.strokeStyle='#dbd2b4';ctx.lineWidth=3;ctx.strokeRect(10,10,748,128)
  ctx.fillStyle='#fff4d4';ctx.font='bold 79px Georgia';ctx.textAlign='center'
  ctx.fillText(text,384,101,690)
  for(const x of [23,745])for(const y of [23,125]){
    ctx.beginPath();ctx.arc(x,y,5,0,PI*2);ctx.fill()
  }
  const map=new T.CanvasTexture(b);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshStandardMaterial({map,roughness:.53})
}
function sign(g,text,x,y,z,angle,w){
  const o=place(g,group(),x,y,z,angle)
  box(o,iron,0,0,0,w,w*.193,.046)
  mesh(o,new T.PlaneGeometry(w,w*.193),plate(text),0,0,.026)
}
export function streets(g,plant){
  // The Common rises behind London Road. Its tree line is visible through the passages.
  for(let i=0;i<18;i++)plant(-90+i*11,-43+5*Math.cos(i),1.55+i%3*.18,true)
  for(const [x,z] of [[-15,-32],[-22,-34],[79,-27],[94,-17],[141.6,15.5],[-92,-3],[-93,13],[63,33]])plant(x,z,1.26,true)
  const park=pbr('gravelly_sand',0x779755)
  box(g,park,0,.2,-67,240,.67,50)
  const stone=pbr('stone_pavers',0xeae7e2,.36)
  // Top of Swan Passage. Keep the pedestrian tunnel legible from either direction.
  const passage=place(g,group(),-16.13,upper(-16),-8.25,-.067)
  for(const x of [-.77,.77]){
    const a=passage.rotation.y
    hit(passage.position.x+x*Math.cos(a)-3.7*Math.sin(a),passage.position.z-x*Math.sin(a)-3.7*Math.cos(a),.121,7.55,a)
    box(passage,0x463e37,x,.26,-3.7,.1,.52,7.55)
    box(passage,iron,x,.56,-3.7,.114,.07,7.55)
    for(const z of [-.07,-2.75,-5.3]){
      cyl(passage,iron,x,1.85,z,.058,.058,3.7,10)
      for(const y of [1.04,2.8])cyl(passage,0x393537,x,y,z,.079,.079,.052,10)
    }
  }
  box(passage,0xeee9dd,0,3.65,-3.74,1.95,.37,7.85)
  sign(passage,'SWAN PASSAGE',0,3.66,.21,0,1.56)
  for(const z of [-.8,-4.7]){
    cyl(passage,iron,0,3.4,z,.11,.14,.15)
    cyl(passage,new T.MeshStandardMaterial({color:0xf8efcd,emissive:0xb38b50}),0,3.29,z,.09,.11,.19)
  }
  // Lower Walk has a brick footway and a row of iron railings outside Royal Victoria House.
  const brick=pbr('square_pavers',0xfff7e5,.8)
  brick.color.setRGB(1.7,1.79,1.73)
  const angle=-Math.atan2(6.73,51)
  for(let k=0;k<51;k++){
    const x=-69+k+.5,z=lerp(17.7,24.43,(x+69)/51)-.83,y=lower(x,z)
    const o=place(g,group(),x,y,z,angle)
    const slab=new T.BoxGeometry(1.012,.13,1.9)
    const uv=slab.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,(k+uv.getX(i))/4,uv.getY(i)*.475)
    mesh(o,slab,brick,0,.006,0)
    box(o,stone,0,.004,-.96,1.005,.144,.15)
  }
  for(const [a,b] of [[-45.5,-40.5],[-37.5,-25]]){
    const x=(a+b)/2,z=lerp(21.6,24.4,(x+46)/27.6)-.64
    place(g,railing(b-a),x,lower(x,z)+.065,z,-.1)
    hit(x,z,b-a,.07,-.1)
  }
  // The western tip and eastern approach
  for(const [x,z] of [[-83,7.7],[-83,-.5],[67.9,25],[53.4,24.6],[105.2,19.5]]){
    place(g,lamp(),x,ground(x,z),z);disc(x,z,.13)
  }
  for(const [x,z] of [[-82,7],[-82,5.7],[-82,4.4],[-82,3.1],[-82,1.8],[-82,.5],[56,25.5],[59,25.8],[62,26.1],[65.5,26.4],[84,16],[84.5,14.9],[85,13.8]]){
    place(g,bollard(),x,ground(x,z),z);disc(x,z,.11)
  }
  for(const [x,z] of [[-76.9,7.7],[52.5,24.7],[66,25],[69,24.8],[74,24.1],[88,13.7],[91,15],[94,17]]){
    place(g,planter({seed:Math.floor(x*8)}),x,ground(x,z),z);disc(x,z,.38)
  }
  for(const [x,z,w,a,text] of [[-62,10.518,1.24,0,'UPPER WALK'],[-14,10.53,1.25,0,'LOWER WALK'],[54,-.232,1.45,0,'BATH SQUARE'],[33.64,-.232,1.27,0,'FISH MARKET']]){
    sign(g,text,x,upper(x)-.25,z,a,w)
    if(z<0)hit(x,z,w,.045,a,false)
  }
}
