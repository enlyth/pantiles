import * as T from 'three'
import {upperLinks} from './swan.js'
import {brick as redBrick,blockStone,masonry,brass,lead,caption} from './masonry.js'
import {plank} from './timber.js'
import {pavement} from './paving.js'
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
// A recessed pair of ledged gates between the Corn Exchange and Maddisons.
// Stop where the leaves meet the stone threshold. The little court beyond
// still has depth when seen through the grating over the doors.
function goodsEntrance(g){
  const x=-17.47,z=24.49,y=ground(x,z)
  const f=place(g,group(),x,y,z,PI)
  f.name='Lower Walk service court'
  hit(x,z-.042,2.01,.251)
  masonry(f,redBrick,0,1.838,-3.877,3.569,3.862,.214)
  masonry(f,blockStone,0,-.013,.045,1.995,.14,.504)
  for(const s of [-1,1]){
    const w=s*.941
    masonry(f,redBrick,w,1.258,-.132,.256,2.54,.427)
    masonry(f,blockStone,w,2.541,-.139,.301,.086,.485)
    box(f,iron,s*.806,1.221,.067,.087,2.381,.106)
    const door=place(f,group(),s*.392,0,0)
    box(door,0x1a2321,0,.942,0,.755,1.77,.056)
    for(let j=0;j<7;j++){
      const board=plank(door,(j-3)*.106,.943,.041,.102,.035,1.752,34+j+s)
      board.rotation.x=PI/2
      board.material=paint([0x274037,0x2a403a,0x233b33][(j+2)%3])
    }
    for(const h of [.284,1.627]){
      box(door,iron,s*.111,h,.071,.575,.044,.027)
      cyl(door,iron,s*.39,h,.089,.023,.023,.143,9)
      for(const u of [-.116,.091,.301])cyl(door,lead,u*s,h,.089,.01,.01,.014,6).rotation.x=PI/2
    }
    for(let j=0;j<5;j++){
      const a=(j-2)*.151
      box(door,iron,a,2.106,.033,.022,.589,.022)
      bar(door,iron,[a-.069,1.896,.035],[a+.069,2.312,.035],.009)
      bar(door,iron,[a+.069,1.896,.035],[a-.069,2.312,.035],.009)
    }
  }
  for(const h of [1.838,2.365])box(f,iron,0,h,.036,1.607,.062,.071)
  box(f,0x463937,0,2.465,-.031,1.951,.159,.244)
  masonry(f,blockStone,0,2.57,-.042,2.146,.086,.408)
  box(f,iron,.067,1.02,.094,.087,.183,.047)
  mesh(f,new T.TorusGeometry(.048,.009,6,14),brass,.067,1.011,.138)
  cyl(f,brass,.067,1.06,.122,.017,.017,.067,9).rotation.x=PI/2
  caption(f,'PRIVATE',-.39,1.414,.076,.383,.132,'#1b2523','#dbc389',{style:'bold',track:.067})
}
export function streets(g,plant){
  goodsEntrance(g)
  // The Common rises behind London Road. Its tree line is visible through the passages.
  for(let i=0;i<18;i++){
    const z=(i===6||i===7?-54:-43)+5*Math.cos(i)
    plant(-90+i*11,z,1.55+i%3*.18,true)
  }
  for(const [x,z] of [[141.6,15.5],[-92,-3],[-93,13],[63,33]])plant(x,z,1.26,true)
  const park=pbr('gravelly_sand',0x779755)
  box(g,park,0,.2,-67,240,.67,50)
  const stone=pavement(pbr('stone_pavers',0xeae7e2,.36),'stone_pavers',.7)
  // Top of Swan Passage and the two covered links beside Bath Square.
  upperLinks(g,plant)
  // Lower Walk has a brick footway and a row of iron railings outside Royal Victoria House.
  const brick=pavement(pbr('square_pavers',0xfff7e5,.8),'square_pavers')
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
