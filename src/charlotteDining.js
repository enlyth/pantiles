// Three different seating areas at Charlotte’s. The bar and Eden Table
// share the ground floor. The dark Indigo Room overlooks the bar from the
// short flight of oak stairs, within the historic commercial premises.
import * as T from 'three'
import {PI,box,cyl,mesh,bar,paint,random} from './core.js'
import {part,timber,turned,light,bulb,ring,steel,brass,ink,cast} from './pubJoinery.js'
import {charlotteHeight,charlotteLevel,rise,landing} from './charlotteFloor.js'
import {green,gold,whiteLight,sand,blush,ochre,blue,velvet,midnight,indigo,pearl,oval,
  darkOak,tableStone,obstacle,glow} from './charlotteMaterials.js'
import {gallery,tent} from './charlotteArt.js'
import {drink,tumbler,tableLamp,pot,foliage,upholstered,shellChair} from './charlotteObjects.js'

const leg=paint(0x2d2724,.286,.55)
const apron=paint(0x594533,.393,.412)
function pedestal(g,x,z,r,w=0,d=0){
  const p=part(g,x,charlotteHeight(x,z)-charlotteLevel+.006,z)
  if(r)obstacle(x,z,r)
  else obstacle(x,z,w,d)
  turned(p,leg,0,0,0,[[.268,.007],[.261,.023],[.178,.043],[.069,.077],
    [.043,.129],[.036,.192],[.036,.638],[.066,.664],[.182,.684],[.184,.702]],13)
  ring(p,gold,0,.113,0,.049,.006)
  if(r){
    cyl(p,apron,0,.715,0,r-.035,r-.016,.044,32)
    cyl(p,tableStone,0,.744,0,r,r,.037,44)
    ring(p,gold,0,.729,0,r,.003,38)
  }else{
    timber(p,darkOak,0,.733,0,w,.058,d)
    box(p,gold,0,.712,0,w+.005,.005,d+.005)
  }
  return part(p,0,.763,0)
}
function window(g){
  timber(g,darkOak,-2.946,1.037,-.331,3.233,.057,.413)
  obstacle(-2.946,-.322,3.232,.416)
  for(const x of [-4.296,-2.773,-1.563]){
    box(g,leg,x,.663,-.214,.024,.713,.054)
    bar(g,leg,[x,1.011,-.433],[x,.556,-.211],.013)
  }
  for(let i=0;i<4;i++){
    const x=-3.871+i*.68,z=-.807
    obstacle(x,z,.179)
    const p=part(g,x,charlotteHeight(x,z)-charlotteLevel+.006,z)
    for(const s of [-1,1])for(const a of [-1,1]){
      bar(p,leg,[s*.161,.007,a*.161],[s*.109,.692,a*.109],.009,6)
      bar(p,leg,[s*.139,.258,a*.139],[a*.139,.258,-s*.139],.007,5)
    }
    cyl(p,green,0,.712,0,.166,.173,.057,16)
    ring(p,gold,0,.693,0,.161,.004)
  }
  for(let i=0;i<3;i++){
    const x=-4.01+1.168*i
    cyl(g,gold,x,2.719,-.644,.004,.004,1.536,6)
    cyl(g,gold,x,1.988,-.644,.057,.018,.251,14)
    cyl(g,whiteLight,x,1.862,-.644,.049,.049,.007,11)
    light(g,x,1.804,-.666,.451)
  }
  tent(g,-2.316,1.066,-.314,2.711,true)
  drink(g,-3.181,1.066,-.347,1)
  pot(g,-4.291,1.066,-.356,.1,14)
}
function globe(p,x,z,y,h){
  cyl(p,leg,x,(h+y)/2,z,.005,.005,h-y,5)
  cyl(p,leg,x,h-.026,z,.069,.066,.042,10)
  cyl(p,leg,x,y,z,.173,.141,.026,19)
  oval(p,whiteLight,x,y-.091,z,.097,.104,.097)
  light(p,x,y-.171,z,1.339)
}
function café(g){
  const p=pedestal(g,2.149,-1.694,.519)
  tableLamp(p,.171,-.001,-.17)
  tent(p,.015,0,.112,-2.373)
  drink(p,-.213,0,-.196)
  tumbler(p,-.327,0,.018)
  const b=pedestal(g,3.576,-3.474,.487)
  tent(b,.028,0,-.183,-.55,true)
  tumbler(b,.224,0,.091)
  drink(b,-.242,0,-.098,1)
  for(const [x,z,a,m] of [[1.441,-1.336,2.168,blush],[2.147,-2.524,.037,sand],
    [2.898,-1.797,-1.593,blush],[2.783,-3.569,1.513,sand],[3.938,-2.769,-2.547,blush],
    [4.075,-4.124,-.721,sand]])shellChair(g,x,z,a,m)
  globe(g,2.157,-1.753,2.385,3.549)
  globe(g,3.674,-3.634,2.359,3.542)
  // Pale banquette, timber dining tables, planting tray and upholstered tub chairs.
  const bench=part(g,4.083,0,-6.686,-PI/2)
  obstacle(4.076,-6.722,1.116,4.193)
  timber(bench,darkOak,0,.201,0,4.109,.342,.688)
  upholstered(bench,sand,0,.412,.112,4.103,.151,.655,.065)
  upholstered(bench,sand,0,.744,-.202,4.119,.697,.251,.074).rotation.x=-.108
  box(bench,pearl,0,.562,-.421,4.158,1.048,.223)
  box(bench,green,0,1.027,-.432,4.119,.022,.166)
  for(let j=0;j<19;j++)foliage(bench,-1.936+j*.219,1.09,-.426,.278+(j%3)*.042,31+j,13)
  for(let i=0;i<3;i++){
    const z=-5.257-i*1.329
    const q=pedestal(g,3.338,z,0,.786,1.142)
    if(i!==0){
      tent(q,.045,0,.265,1.314)
      tumbler(q,-.097,0,-.271)
    }else tent(q,0,0,.407,1.314,true)
    if(i===2)drink(q,.144,0,-.07)
    shellChair(g,i===0?2.665:2.549,z+.021,1.534+i*.054,sand)
    globe(g,3.372,z-.067,2.289,i===0?3.211:3.548)
  }
  // Paired wall spots over the foliage.
  for(const z of [-4.791,-6.644,-8.394]){
    const q=part(g,4.621,2.452,z,-PI/2)
    bar(q,gold,[0,0,0],[0,0,.095],.011)
    cyl(q,gold,0,-.031,.105,.064,.037,.137,12)
    cyl(q,whiteLight,0,-.103,.105,.056,.055,.005,10)
    light(q,0,-.155,.165,.54)
  }
}
function hearth(g){
  const q=part(g,1.307,0,-7.086,PI/2)
  obstacle(1.335,-7.086,.157,2.194)
  const mirror=paint(0xbfa578,.162,.812)
  cyl(q,ink,0,1.871,.051,.597,.59,.096,48).rotation.x=PI/2
  const dome=mesh(q,new T.SphereGeometry(1,32,14,0,2*PI,0,PI/2),mirror,0,1.871,.088)
  dome.scale.set(.569,.133,.569);dome.rotation.x=PI/2
  ring(q,ink,0,1.871,.104,.572,.017,48).rotation.x=PI/2
  box(q,ink,0,.548,.033,1.299,.398,.091)
  const ember=glow.clone()
  ember.emissive.set(0xff4d15);ember.emissiveIntensity=1.97
  box(q,ember,0,.424,.082,1.204,.034,.015)
  const r=random(284)
  for(let i=0;i<32;i++){
    const x=(r()-.5)*1.174
    oval(q,i%3===0?ember:0x492a23,x,.451+r()*.04,.086,.05,.03+r()*.039,.027)
  }
  box(q,leg,0,.348,.065,1.359,.041,.215)
  light(q,0,.504,.212,.673)
}
function privacy(g){
  const p=part(g,-1.597,rise,-12.486)
  obstacle(-1.779,-12.492,5.839,.316)
  // A broad, closed privacy blind on the London Road wall.
  const diffuse=whiteLight.clone()
  diffuse.color.set(0x94a3b4);diffuse.emissive.set(0xa7b9d3);diffuse.emissiveIntensity=.294
  box(p,indigo,0,1.456,.016,2.676,1.98,.083)
  box(p,diffuse,0,1.446,.072,2.515,1.843,.043)
  for(let i=0;i<=7;i++)box(p,midnight,(i-3.5)*.352,1.458,.097,.022,1.907,.025)
  for(let j=0;j<6;j++)box(p,midnight,0,.546+j*.364,.095,2.517,.021,.021)
  for(let i=0;i<61;i++)box(p,0x817c78,0,.557+i*.03,.119,2.519,.011,.021)
  box(p,steel,0,2.388,.101,2.691,.059,.081)
  box(p,midnight,0,.552,.118,2.599,.037,.051)
  for(let i=0;i<2;i++)light(p,(i-.5)*1.297,1.617,.344,.414)
  box(p,midnight,2.058,1.076,.031,.905,2.14,.067)
  for(let j=0;j<3;j++)box(p,indigo,2.058,.391+j*.689,.071,.732,.562,.022)
  box(p,brass,1.693,.932,.102,.059,.168,.023)
  bar(p,gold,[1.671,.982,.149],[1.815,.982,.149],.011)
}
function indigoRoom(g){
  privacy(g)
  // A raised writing counter sees over the planted half-height divider.
  const ledge=part(g,-2.487,rise,landing-.288,PI)
  obstacle(-2.476,landing-.284,4.131,.584)
  obstacle(.996,-10.478,.251,3.786)
  obstacle(-1.108,-7.015,1.552,.871)
  timber(g,darkOak,-1.152,.52,-6.642,1.491,.993,.103)
  box(g,gold,-1.141,1.022,-6.637,1.547,.031,.127)
  timber(ledge,darkOak,0,.944,0,4.086,.08,.599)
  box(ledge,indigo,0,.438,-.135,4.061,.912,.213)
  box(ledge,brass,0,.908,.279,4.051,.026,.024)
  for(const x of [-1.407,-.433,.468,1.311]){
    cyl(ledge,ink,x,1.959,.222,.005,.005,.924,6)
    cyl(ledge,midnight,x,1.596,.222,.043,.043,.315,11)
    cyl(ledge,whiteLight,x,1.438,.222,.036,.036,.005,10)
    light(ledge,x,1.39,.222,.568)
  }
  box(ledge,green,0,.646,-.296,4.093,.147,.224)
  for(let i=0;i<21;i++)foliage(ledge,-1.901+i*.187,.719,-.329,.289,14+i,9)
  for(const x of [-1.455,-.54,.463,1.308]){
    const u=-2.487-x
    obstacle(u,-8.254,.184)
    cyl(g,leg,u,rise+.34,-8.254,.038,.038,.671,9)
    cyl(g,midnight,u,rise+.649,-8.254,.168,.164,.079,15)
    cyl(g,leg,u,rise+.026,-8.254,.186,.122,.053,12)
    ring(g,gold,u,rise+.254,-8.254,.133,.009,15)
  }
  tent(ledge,.243,.986,.078,-.074)
  tent(ledge,-1.226,.986,.038,.247,true)
  // Indigo Room, looking along the banquette to the privacy blind.
  box(g,indigo,-3.815,rise+1.205,-10.779,1.667,2.573,3.347)
  obstacle(-3.792,-10.798,1.704,3.414)
  const wall=part(g,-2.971,rise,-10.796,PI/2)
  obstacle(-2.538,-10.846,.736,3.201)
  timber(wall,darkOak,0,.182,.365,3.091,.323,.698)
  upholstered(wall,blue,0,.391,.421,3.113,.164,.651,.074)
  for(const y of [.584,.877])
    upholstered(wall,blue,0,y,.127,3.139,.309,.243,.113)
  for(const [i,x] of [[0,-.793],[1,.507]])gallery(wall,x,1.587,.011,i)
  for(let i=0;i<3;i++){
    const z=-9.675-i*1.106
    const p=pedestal(g,-1.838,z,0,.794,.813)
    shellChair(g,i===1?-1.163:-1.015,z+.048,-PI/2+i*.087,ochre)
    if(i===1){
      tableLamp(p,.024,0,.298,false)
      continue
    }
    tableLamp(p,.187,0,.196,false)
    tumbler(p,-.134,0,.181)
  }
  pot(g,-3.944,rise,-8.938,.151,172)
  obstacle(-3.944,-8.938,.214)
  for(const v of [-9.135,-10.911,-11.836]){
    box(g,gold,.973,rise+1.611,v,.127,.653,.045)
    cyl(g,whiteLight,.885,rise+1.611,v,.021,.024,.477,9)
    light(g,.812,rise+1.611,v,.321)
  }
}
const shade=(()=>{
  const canvas=document.createElement('canvas');canvas.width=96;canvas.height=128
  const c=canvas.getContext('2d')
  c.fillStyle='#44220e';c.fillRect(0,0,96,128)
  for(let i=0;i<11;i++)for(let j=0;j<19;j++){
    c.fillStyle='#ffe1a7';c.beginPath()
    c.arc(i*9+(j%2)*4.5,6+j*6,1.8,0,PI*2);c.fill()
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=5
  const m=new T.MeshStandardMaterial({map,emissive:0xffab59,emissiveMap:map,emissiveIntensity:2.58,metalness:.62,roughness:.346})
  m.userData.indoorLamp=true
  return m
})()
function eden(g){
  const p=part(g,2.988,0,-10.945)
  box(p,velvet,0,1.773,-1.701,3.354,3.642,.081)
  for(const s of [-1,1])box(p,indigo,1.623*s,1.748,-.024,.085,3.544,3.531)
  box(p,midnight,0,3.393,0,3.296,.29,3.589)
  obstacle(2.986,-11.97,3.315,1.319)
  // Low, curved velvet booth with diamond buttoning at the planting ledge.
  const n=24
  for(let i=0;i<n;i++){
    const a=(i/(n-1)-.5)*4.232
    const k=part(p,0,0,0,-a)
    if(i%2===0||i===n-1)obstacle(2.988+1.313*Math.sin(a),-10.945-1.313*Math.cos(a),.468,.536,-a)
    box(k,midnight,0,.187,-1.29,.286,.371,.523)
    upholstered(k,velvet,0,.414,-1.275,.284,.155,.568,.055)
    upholstered(k,velvet,0,.727,-1.499,.301,.679,.202,.068)
    for(let j=0;j<3;j++){
      const x=(j%2)*.128
      oval(k,0x301f2b,x,.581+j*.173,-1.389,.012,.012,.007)
    }
    timber(k,darkOak,0,1.053,-1.502,.304,.045,.143)
  }
  const t=pedestal(g,2.973,-10.829,.781)
  tent(t,.204,0,.087,-.319)
  tumbler(t,-.137,0,.232)
  tumbler(t,-.116,0,-.177)
  drink(t,.497,0,-.151,0)
  drink(t,-.483,0,-.221,1)
  tableLamp(t,.042,0,-.037)
  const r=random(7381)
  for(const s of [-1,1]){
    box(p,midnight,s*1.258,.505,1.033,.607,1.003,.619)
    obstacle(2.988+s*1.258,-9.891,.621,.669)
  }
  for(let i=0;i<6;i++){
    const x=i%2?1.316:-1.316,z=i<2?-1.314:i<4?-.104:1.016
    foliage(p,x,1.048,z,i>=4?.304:.348+r()*.167,715+i,24)
    light(p,x,1.23,z,.301)
  }
  // Small descending sprays break up the lower edge of the canopy.
  for(let i=0;i<21;i++){
    const x=(r()-.5)*2.647,z=(r()-.5)*2.426
    let last=[x,3.146,z]
    for(let j=0;j<5;j++){
      const q=[x+.133*Math.sin(j*.55),3.103-j*.137,z+j*.037]
      bar(p,green,last,q,.003,4)
      foliage(p,...q,.106+r()*.143,76*i+j,4,true)
      last=q
    }
  }
  // Hanging greenery and the small perforated brass pendants above it.
  for(let i=0;i<7;i++)for(let j=0;j<6;j++){
    const x=(i-3)*.433,z=(j-2.5)*.51
    foliage(p,x,3.217,z,.272+r()*.39,i*7+j+25,26,true)
  }
  for(let i=0;i<13;i++){
    const x=(r()-.5)*2.37,z=(r()-.5)*2.383,y=2.308+r()*.371
    cyl(p,brass,x,(3.277+y)/2,z,.003,.003,3.277-y,5)
    cyl(p,shade,x,y,z,.042,.042,.311,10)
    for(const a of [-1,1])ring(p,gold,x,y+a*.156,z,.042,.004,10)
    cyl(p,glow,x,y-.152,z,.038,.038,.009,10)
    light(p,x,y-.159,z,.273)
  }
}
export function dining(g){
  window(g)
  café(g)
  hearth(g)
  indigoRoom(g)
  eden(g)
}
