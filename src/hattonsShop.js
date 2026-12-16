// Pantry stock and small homewares on the right-hand wall. These are
// illustrative labels, with the geometry and lettering shared across bays.
import {box,cyl,PI} from './core.js'
import {timber,elm,mahogany,turned,light} from './pubJoinery.js'
import {print,type,label,photograph} from './camerasGraphics.js'
import {pin,part,paintwork,spot,paper,bronze,navy,oak,ink,porcelain,porcelainGlass,sage} from './hattonsMaterials.js'
import {cup} from './hattonsFood.js'

const jars=[
  [0x8b3226,'Plum jam','#ac5a46'],[0xbc6433,'Marmalade','#b67821'],
  [0x70422d,'Chutney','#5e7148'],[0xd3a34b,'Honey','#a77827'],
  [0x727f69,'Green tea','#697756'],[0xe6c69e,'Breakfast tea','#9d6028'],
  [0xc9b9a0,'Earl Grey','#325768'],[0x5d4240,'Coffee','#964535']
]
function preserve(g,x,y,z,id){
  const [tint,flavour,stripe]=jars[id]
  const q=part(g,x,y,z)
  const tall=id>3,h=tall?.191:.122,r=tall?.062:.048
  pin(q,tint,0,h*.498,0,r,h)
  pin(q,tall?navy:bronze,0,h+.003,0,r+.002,.018)
  cyl(q,0xe9ddbd,0,h*.5,0,r+.0012,r+.0012,h*.63,11)
  print(q,'hattons jar '+id,0,h*.52,r+.0019,r*1.369,h*.633,87,92,(c,w,H)=>{
    c.fillStyle='#f7eed9';c.fillRect(0,0,w,H)
    type(c,'HATTONS',w/2,18,16,'#28211c',w*.901,'Georgia')
    c.fillStyle=stripe;c.fillRect(0,34,w,25)
    type(c,flavour,w/2,47,16,'#fff',w*.87,'Georgia')
    type(c,tall?'LEAF & BEAN':'PANTRY',w/2,74,9,'#392f28',w*.72)
  })
}
function plates(q,x,y,z,n,tone){
  const p=part(q,x,y,z)
  for(let j=0;j<n;j++){
    const r=.114-.0025*j
    turned(p,tone,0,.029*j,0,[[.001,0],[.064,0],[.076,.01],[r,.026],
      [r,.034],[r-.013,.028],[.001,.017]],14)
  }
}
function gift(q,k,x,y){
  const m=[porcelain,sage,0xbd7958,0x636f6b][k%4]
  const z=.226
  if(k===0||k===3)plates(q,x,y,z,4+(k%2),m)
  else if(k===1||k===4)for(const s of [-1,1]){
    cup(q,x+s*.072,y,z,m).rotation.y=s*.314
    cup(q,x+s*.072,y+.081,z,m).rotation.y=s*.367
  }
  else{
    turned(q,m,x,y,z,[[.001,0],[.067,.003],[.096,.076],[.074,.119],[.043,.167],
      [.034,.235],[.042,.251],[.032,.253],[.027,.191]],14)
    pin(q,bronze,x,y+.232,z,.036,.009)
  }
}
function giftRack(g,solid,z,w,pantry){
  const q=part(g,2.92,0,z,-PI/2)
  solid(2.714,z,.476,w+.032)
  box(q,navy,0,1.288,.021,w,2.57,.105)
  box(q,paintwork,0,1.425,.069,w-.054,2.091,.032)
  box(q,ink,0,.207,.228,w-.048,.409,.381)
  for(const s of [-1,1]){
    const x=s*(w/2-.037)
    timber(q,elm,x,1.341,.225,.064,2.472,.437)
    timber(q,mahogany,s*(w/4-.011),.233,.416,w*.46,.308,.034,0,3)
    pin(q,bronze,s*.081,.244,.443,.022,.045,true)
  }
  timber(q,elm,0,2.539,.229,w+.061,.086,.451)
  box(q,bronze,0,2.474,.397,w-.098,.035,.037)
  box(q,spot,0,2.452,.397,w-.129,.013,.031)
  light(q,0,2.363,.411,.296)
  for(const [j,y] of [.434,.852,1.271,1.679,2.087].entries()){
    timber(q,elm,0,y-.022,.229,w-.103,.044,.384,0,j)
    box(q,oak,0,y-.034,.426,w-.056,.038,.017)
    // A few gaps are left on the shelves between groups of products.
    if(pantry){
      for(let k=0;k<8;k++){
        const x=(k-3.5)*.161
        if(j%2&&k===3||j===4&&k===7)continue
        const code=j===0||j===2?Math.floor((k+j)/2)%4:4+Math.floor((k+j)/2)%4
        preserve(q,x,y,.319,code)
        if(code<4&&k!==5)preserve(q,x,y+.135,.319,code)
      }
    }else if(j===2){
      for(let k=-1;k<=1;k++){
        const f=part(q,k*.446,y+.165,.274,.151*k)
        f.rotation.x=-.19
        photograph(f,0,0,0,.392,.334,k+6)
      }
    }else if(j===1){
      for(let k=0;k<8;k++)preserve(q,(k-3.5)*.154,y,.273,4+Math.floor(k/2))
    }else{
      for(let k=0;k<4;k++)gift(q,(k+j)%6,(k-1.5)*.303,y)
    }
    for(const k of [-1,1])box(q,paper,k*.349,y-.034,.439,.106,.032,.007)
  }
}
export function stockRoom(g,solid){
  giftRack(g,solid,-2.631,1.568,false)
  giftRack(g,solid,-7.115,1.533,true)
  // The short shelves by the espresso machine hold coffee and tea tins.
  const p=part(g,-2.904,0,-9.251,PI/2)
  for(let j=0;j<4;j++){
    const y=1.121+.333*j
    timber(p,mahogany,0,y-.027,.122,1.321,.049,.253)
    for(let i=0;i<6;i++)preserve(p,(i-2.5)*.191,y,.113,j===0?3:4+(j+i)%4)
  }
  const q=part(g,2.907,0,-9.445,-PI/2)
  timber(q,mahogany,0,1.522,.026,1.539,1.89,.052)
  box(q,navy,0,1.546,.067,1.432,1.763,.034)
  label(q,'WINES',0,2.299,.09,.734,.143,null,'#fff6dc','normal','Georgia')
  for(let i=0;i<4;i++){
    const y=.766+i*.371
    timber(q,elm,0,y-.02,.203,1.401,.039,.323)
    for(let k=0;k<6;k++){
      const b=part(q,.222*(k-2.5),y,.201)
      turned(b,(i+k)%2?porcelainGlass:0x483a2a,0,0,0,[[.001,0],[.042,0],[.041,.209],[.016,.255],[.014,.322]],8)
      pin(b,paper,0,.107,0,.043,.097)
      pin(b,bronze,0,.329,0,.016,.019)
    }
  }
}
