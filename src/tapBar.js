// The cellar's sixteen faucets are fixed to the old stone wall rather
// than to fonts on the public counter. Measurements local to the backbar.
import * as T from 'three'
import {PI,bar,box,cyl,mesh,paint,pbr,random} from './core.js'
import {masonry} from './masonry.js'
import {part,timber,ink,brass,cast,steel,mahogany,lamp,art,label,text,ring,turned,light} from './pubJoinery.js'
import {bottle} from './pubFurniture.js'
import {pewter,wax,pine,glass,froth,obstacle} from './tapSurface.js'
import {taps,menuBoard,emblem} from './tapGraphics.js'

const stone=pbr('sandstone_blocks_05',0xffd6b9,.78)
stone.color.multiplyScalar(1.48)
const chrome=paint(0xe2e3dd,.14,.86)
const copper=paint(0xde9264,.217,.722)
const led=new T.MeshStandardMaterial({color:0xb3bfea,emissive:0x6685ff,emissiveIntensity:2})
led.userData.indoorLamp=true
// Brushed zinc, grain running along the long axis of the top.
const metal=(()=>{
  const canvas=document.createElement('canvas'),r=random(19)
  canvas.width=512;canvas.height=256
  const c=canvas.getContext('2d')
  c.fillStyle='#dcddda';c.fillRect(0,0,512,256)
  for(let i=0;i<7500;i++){
    c.fillStyle=r()>.5?'rgba(251,251,250,.22)':'rgba(94,103,108,.083)'
    c.fillRect(r()*590-76,r()*256,r()*85,r()*1.4)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=6
  return new T.MeshStandardMaterial({map,color:0xe8eff2,metalness:.583,roughness:.303})
})()
const board=(()=>{
  const canvas=document.createElement('canvas')
  canvas.width=32;canvas.height=128
  const c=canvas.getContext('2d'),gradient=c.createLinearGradient(0,0,0,128)
  gradient.addColorStop(0,'#b8b8b8');gradient.addColorStop(.045,'#4e4e4e')
  gradient.addColorStop(.19,'#111111');gradient.addColorStop(.45,'#010101');gradient.addColorStop(1,'#000')
  c.fillStyle=gradient;c.fillRect(0,0,32,128)
  const m=pine.clone()
  m.emissiveMap=new T.CanvasTexture(canvas)
  m.emissive.set(0x134aff);m.emissiveIntensity=1.43;m.userData.indoorLamp=true
  return m
})()
const glassDark=paint(0x7c896d,.15,.694)
export function beerMat(g,x,y,z,angle,index=-1){
  const p=part(g,x,y,z,angle)
  cyl(p,0xb69b72,0,.0015,0,.053,.053,.003,20)
  emblem(p,0,.00355,0,.0522,index).rotation.x=-PI/2
}
// Thin rolled lip, a heavy base, and opaque liquid under the foam keep the
// glass legible against the brightly lit slate behind it.
export function pint(g,x,y,z,dark=false){
  const p=part(g,x,y,z)
  turned(p,glass,0,0,0,[[.032,.002],[.034,.014],[.039,.078],[.044,.112],[.043,.147]],16)
  ring(p,chrome,0,.148,0,.042,.00125)
  cyl(p,glassDark,0,.006,0,.032,.031,.011,14)
  const beer=dark?paint(0x34231d,.26):paint(0xbe6216,.199,.29)
  turned(p,beer,0,0,0,[[.03,.011],[.037,.078],[.041,.114],[.041,.123]],16)
  cyl(p,froth,0,.1285,0,.041,.04,.012,16)
  const t=art('mad-glass',104,79,(c,w,h)=>{
    c.fillStyle='#fbf3df';c.fillRect(0,0,w,h)
    text(c,'MAD DOG',w/2,28,21,w-9,'#211f20','Arial')
    text(c,'BREWERY',w/2,52,17,w-12,'#211f20','Arial')
  })
  label(p,t,0,.087,.041,.048,.031)
}
function tap(g,x,i){
  const p=part(g,x,1.518,.162)
  cyl(p,brass,0,.049,.006,.063,.063,.016,16).rotation.x=PI/2
  emblem(p,0,.049,.015,.058,i)
  // Nut, shank, bonnet, pull and angled mouth.
  turned(p,chrome,0,0,0,[[.026,0],[.026,.021],[.019,.024],[.019,.095],[.023,.105],[.024,.124],[.01,.135]],10).rotation.x=PI/2
  cyl(p,pewter,0,0,.038,.026,.026,.026,6).rotation.x=PI/2
  cyl(p,cast,0,.014,.109,.021,.019,.024,9)
  turned(p,chrome,0,.014,.109,[[.023,0],[.023,.01],[.012,.014],[.012,.033],
    [.008,.035],[.008,.104],[.013,.108],[.014,.175],[.009,.184],[0,.184]],9).rotation.x=-.124
  const nozzle=part(p,0,-.005,.116)
  nozzle.rotation.x=-.237
  cyl(nozzle,chrome,0,-.014,0,.018,.02,.034,10)
  cyl(nozzle,cast,0,-.035,0,.014,.015,.011,8)
  cyl(nozzle,steel,0,-.065,0,.009,.013,.058,9)
  cyl(nozzle,ink,0,-.093,0,.007,.007,.004,8)
}
function emptyGlasses(g,x,y,z,n,copperTumblers=false){
  for(let i=0;i<n;i++){
    const a=x+.077*i,b=z+.008*Math.sin(i*4)
    const c=copperTumblers?copper:glassDark
    cyl(g,c,a,y+.063,b,.029,.036,.126,9)
    cyl(g,ink,a,y+.126,b,.033,.033,.002,9)
    ring(g,c,a,y+.128,b,.035,.0019,11)
    ring(g,c,a,y+.006,b,.029,.0029,10)
  }
}
function backbar(p){
  const r=random(735)
  masonry(p,stone,-.063,.746,.03,3.069,1.527,.064,1.966)
  masonry(p,stone,-1.358,1.827,.034,.445,.896,.071,1.965)
  timber(p,wax,-.031,1.474,.104,3.073,.312,.115)
  timber(p,mahogany,-.032,1.635,.101,3.106,.024,.124)
  box(p,lamp,.004,1.303,.128,2.983,.009,.014)
  for(let i=0;i<4;i++)menuBoard(p,-.897+i*.671,2.002,.079,i,.664,.582)
  for(let i=0;i<16;i++)tap(p,-1.153+i*.1654,i)
  for(const i of [-1.489,-1.383,-1.28])bottle(p,i,1.647,.11,Math.floor(r()*18),r)
  box(p,ink,-.042,.451,.152,3.061,.879,.289)
  box(p,mahogany,-.037,.91,.193,3.081,.079,.354)
  box(p,pewter,-.032,.955,.21,3.081,.016,.346)
  for(const z of [.086,.185,.357])box(p,chrome,-.047,.972,z,3.058,.017,.013)
  box(p,ink,-.024,.964,.267,2.984,.006,.161)
  for(let i=0;i<103;i++)box(p,steel,-1.502+.029*i,.969,.268,.017,.009,.156)
  for(let j=0;j<7;j++)bottle(p,-1.493+j*.089,.968,.124,3+j,r)
  emptyGlasses(p,.379,.968,.106,6,true)
  for(let i=0;i<3;i++){
    const x=.964+i*.127
    turned(p,froth,x,.968,.118,[[.035,0],[.062,.024],[.063,.054],[.057,.056],[.054,.032],[.032,.009],[0,.009]],10)
  }
  // Undercounter fridge and dark open glass rack.
  for(const x of [-1.012,.006,.978]){
    box(p,ink,x,.457,.269,.912,.756,.164)
    box(p,glassDark,x,.494,.347,.841,.591,.016)
    for(const y of [.264,.493,.706])box(p,steel,x,y,.362,.881,.016,.034)
    for(const a of [-.437,.437])box(p,steel,x+a,.498,.361,.023,.612,.031)
  }
  emptyGlasses(p,-.361,.508,.356,10)
  for(const i of [-1.34,-.48,.42,1.267]){
    light(p,i,1.37,.265,.328)
    light(p,i,1.794,.291,.295)
  }
  for(const z of [.019,.047])for(const y of [1.71,2.344])
    bar(p,cast,[-1.566,y,z],[1.51,y,z],.009,5)
}

function till(g){
  const p=part(g,-1.202,1.084,1.443,.083)
  box(p,ink,0,.041,0,.407,.079,.315)
  box(p,cast,0,.045,.16,.383,.066,.009)
  box(p,steel,.11,.048,.168,.099,.005,.005)
  cyl(p,steel,-.065,.05,.169,.009,.009,.007,8).rotation.x=PI/2
  box(p,cast,0,.161,0,.089,.173,.092)
  const monitor=part(p,0,.273,.016)
  monitor.rotation.x=-.262
  box(monitor,ink,0,0,0,.366,.274,.036)
  box(monitor,cast,0,-.027,.019,.221,.156,.023)
  for(let i=0;i<11;i++)box(monitor,ink,-.087+.018*i,.065,.021,.006,.056,.007)
  box(monitor,brass,0,.009,.037,.068,.015,.004)
  box(p,ink,.262,.052,.013,.123,.104,.181)
  cyl(p,ink,.262,.107,.013,.062,.059,.119,10).rotation.z=PI/2
  const receipt=art('tap-receipt',92,152,(c,w,h)=>{
    c.fillStyle='#f2f1e6';c.fillRect(0,0,w,h)
    text(c,'MAD DOG',46,18,16,74,'#353535','Arial')
    text(c,'Tunbridge Wells',46,34,10,83,'#353535','Arial')
    for(let i=0;i<7;i++){
      c.fillStyle='#58534e';c.fillRect(9,54+i*9,29+i%4*8,3);c.fillRect(67,54+i*9,17,3)
    }
    c.fillStyle='#666';c.fillRect(48,127,36,3)
  })
  label(p,receipt,.262,.198,.042,.087,.137).rotation.x=.224
  box(p,ink,.369,.048,.222,.093,.094,.082)
  const reader=part(p,.366,.113,.229,.09)
  reader.rotation.x=-.7
  box(reader,ink,0,0,0,.108,.172,.041)
  box(reader,0x70a99b,0,.037,.023,.083,.06,.011)
  for(let k=0;k<12;k++)box(reader,k>8?[0xb43027,0xffce4c,0x489554][k-9]:pewter,
    (k%3-1)*.03,-.014-Math.floor(k/3)*.017,.024,.023,.012,.009)
  bar(p,cast,[.331,.084,.271],[.181,.087,.112],.004,5)
}
function counter(p){
  box(p,ink,-.04,.513,1.477,3.124,1.012,.465)
  box(p,mahogany,-.04,.138,1.728,3.139,.144,.052)
  for(let i=0;i<31;i++){
    const x=-1.553+.101*i
    box(p,board,x,.583,1.714,.092,.814,.052)
    box(p,led,x,.972,1.758,.094,.012,.008)
    if(i%2===0)box(p,cast,x,.913,1.742,.004,.063,.003)
  }
  for(const x of [-1.62,1.519]){
    timber(p,mahogany,x,.55,1.513,.059,.962,.503)
    for(let j=0;j<5;j++)timber(p,wax,x+Math.sign(x)*.023,.558,1.299+j*.103,.046,.877,.099,0,j)
  }
  box(p,steel,-.058,1.018,1.516,3.206,.071,.613)
  box(p,metal,-.058,1.064,1.519,3.245,.04,.639)
  box(p,chrome,-.061,1.06,1.839,3.244,.019,.009)
  for(const x of [-1.536,-.566,.39,1.424]){
    cyl(p,steel,x,.168,1.787,.014,.014,.166,8).rotation.x=PI/2
    cyl(p,steel,x,.166,1.749,.036,.036,.019,10).rotation.x=PI/2
  }
  bar(p,pewter,[-1.595,.168,1.863],[1.501,.168,1.863],.023,12)
  till(p)
  for(const [x,i] of [[-.306,0],[.731,1]]){
    const t=part(p,x,1.084,1.578,i?.073:-.017)
    box(t,ink,0,.003,0,.565,.006,.273)
    const print=art('mad-bar-mat'+i,334,151,(c,w,h)=>{
      c.fillStyle=i?'#112e31':'#341d14';c.fillRect(0,0,w,h)
      for(let j=0;j<88;j++){
        c.fillStyle='#181414';c.fillRect(5+j*3.7,5,1.8,h-10)
      }
      text(c,i?'MAD DOG':'MARMALADE',167,60,45,308,i?'#fdedd6':'#f96a2e','Arial')
      text(c,i?'B R E W E R Y   C O .':'INDIA PALE ALE',167,106,29,295,'#f9d8a5','Arial')
      c.strokeStyle=i?'#f0dab7':'#de6729';c.lineWidth=5;c.strokeRect(4,4,w-8,h-8)
    })
    label(t,print,0,.007,0,.548,.255).rotation.x=-PI/2
    pint(t,.139,.008,-.039,i)
  }
  for(const [x,z,i] of [[-.61,1.759,1],[.132,1.667,-1],[.348,1.684,10],[1.293,1.545,-1]])
    beerMat(p,x,1.085,z,.457*x,i)
  const menu=part(p,1.218,1.084,1.359,-.25)
  timber(menu,wax,0,.019,0,.257,.038,.081)
  box(menu,ink,0,.135,0,.214,.199,.006)
  const card=art('mad-table-card',154,150,(c,w,h)=>{
    c.fillStyle='#f3e7ca';c.fillRect(0,0,w,h)
    text(c,'TASTING',w/2,28,24,139,'#373232','Arial')
    text(c,'FLIGHTS',w/2,54,22,129,'#373232','Arial')
    for(let i=0;i<4;i++){
      c.fillStyle=taps[i+8][4];c.fillRect(25+i*28,79,18,34)
      c.fillStyle='white';c.fillRect(25+i*28,77,18,5)
    }
    text(c,'ASK AT THE BAR',w/2,134,13,133,'#373232','Arial')
  })
  label(menu,card,0,.138,.005,.207,.191)
}
// Glass-fronted coolers face out across the main room. Sleeve graphics
// alternate coast to coast across the shelf, as in a craft beer bottle shop.
const wraps=new Map()
function can(g,x,y,z,i){
  const p=part(g,x,y,z,.174*Math.sin(i*x*79))
  cyl(p,taps[i][4],0,.079,0,.033,.033,.149,10)
  cyl(p,steel,0,.154,0,.032,.031,.007,9)
  if(!wraps.has(i)){
    const tile=art('mad-can'+i,84,104,(c,w,h)=>{
      const [name,style,,,bg]=taps[i]
      c.fillStyle=bg;c.fillRect(0,0,w,h)
      c.fillStyle='#f8e9d0'
      for(let i=0;i<4;i++)c.fillRect(3,33+i*11,7+6*i,4)
      text(c,'MAD DOG',42,12,12,64,'#fff1cf','Arial')
      text(c,name.toUpperCase(),42,73,13,73,'#fff2dd','Arial')
      text(c,style.toUpperCase(),42,88,9,63,'#fff2dd','Arial')
    })
    const geo=new T.CylinderGeometry(.034,.034,.136,6,1,true,-1.259,2.518)
    const uv=geo.attributes.uv,t=tile.geo.attributes.uv
    for(let j=0;j<uv.count;j++)uv.setXY(j,t.getX(0)+(t.getX(1)-t.getX(0))*uv.getX(j),t.getY(2)+(t.getY(0)-t.getY(2))*uv.getY(j))
    wraps.set(i,{geo,m:tile.m})
  }
  const {geo,m}=wraps.get(i)
  mesh(p,geo,m,0,.079,0)
}
function cooler(g){
  const p=part(g,5.174,0,11.414)
  obstacle(p,0,.342,1.138,.709)
  box(p,cast,0,1.008,.279,1.123,2.016,.552)
  box(p,ink,0,1.944,.544,1.127,.163,.072)
  const brand=art('tap-fridge',451,51,(c,w,h)=>{
    c.fillStyle='#151f21';c.fillRect(0,0,w,h)
    text(c,'M A D   D O G    /    T A K E   A W A Y',w/2,26,27,415,'#faf1dd','Arial')
  })
  label(p,brand,0,1.944,.583,1.04,.118)
  box(p,ink,0,.999,.462,1.041,1.728,.174)
  for(const [j,h] of [.239,.454,.669,.884,1.099,1.314,1.529].entries()){
    box(p,pewter,0,h,.551,1.038,.013,.141)
    for(let k=0;k<12;k++){
      const x=(k-5.5)*.08+Math.sign(k-5.5)*.021
      if((j===6&&k%3===2)||(j===0&&k===1))continue
      can(p,x,h+.009,.588,(Math.floor(k/3)+j*3)%16)
    }
  }
  for(const x of [-.539,0,.539]){
    box(p,cast,x,.998,.602,.043,1.715,.098)
    box(p,lamp,x+.017,1.004,.587,.009,1.578,.019)
  }
  for(const s of [-1,1]){
    mesh(p,pane,glass,s*.269,1.01,.635).renderOrder=1
    bar(p,ink,[s*.054,.789,.691],[s*.054,1.341,.691],.013)
    for(const y of [.799,1.332])bar(p,ink,[s*.054,y,.633],[s*.054,y,.691],.012)
    light(p,s*.284,1.654,.713,.22)
  }
  for(let j=0;j<6;j++)box(p,ink,0,.037+j*.021,.576,1.062,.011,.051)
}
const pane=new T.PlaneGeometry(.511,1.685)
export function servery(g){
  // The taps stay flush with the masonry. Only the serving counter
  // swings out, widening the staff aisle at the till by about 65 cm.
  backbar(part(g,7.94,0,11.39))
  const p=part(g,7.565,0,11.746,.205)
  obstacle(p,-.058,1.533,3.265,.712)
  counter(p)
  // Solid end returns meet the stone piers. The same limits keep the
  // public out of the working space without blocking the bar stools.
  obstacle(g,7.88,12.008,3.72,1.226)
  for(const [x,z,d] of [[6.065,12.46,2.117],[9.427,12.081,1.353]]){
    timber(g,mahogany,x,.492,z,.081,.984,d)
    obstacle(g,x,z,.092,d)
  }
  timber(g,mahogany,6.146,.496,13.471,.172,.977,.09)
  // A short clip strip under the steel beam and the black brewery
  // shirt on the far pier are landmarks in the view along the bar.
  const rail=part(g,9.494,0,11.946,-PI/2)
  bar(rail,steel,[-.45,2.107,.059],[.402,2.107,.059],.01)
  for(let i=0;i<5;i++){
    const x=-.357+i*.165
    const bag=part(rail,x,1.966,.082,.095*Math.sin(i*3))
    bag.rotation.z=.046*Math.sin(i*7)
    const color=[0xb93b24,0xdbc147,0x29739e,0xbd4973,0x56873c][i]
    box(bag,steel,0,.126,0,.027,.059,.017)
    box(bag,color,0,0,0,.148,.216,.061)
    for(const y of [-.108,.108])box(bag,color,0,y,0,.152,.019,.023)
    const badge=cyl(bag,0xf0d6ae,0,0,.032,.044,.044,.005,12)
    badge.rotation.x=PI/2
    box(bag,ink,0,0,.037,.065,.013,.004)
  }
  const shirt=part(g,9.73,0,12.551)
  box(shirt,ink,0,1.675,0,.443,.626,.045)
  for(const side of [-1,1]){
    bar(shirt,mahogany,[0,2.097,0],[side*.217,1.946,0],.012)
    box(shirt,ink,side*.251,1.856,0,.167,.196,.043).rotation.z=side*.451
  }
  emblem(shirt,0,1.789,.024,.088)
  cooler(g)
}
