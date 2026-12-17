// No. 17 seen from the public side of the bar. Product names and notices
// are illustrative. These are original drawings, not scans of labels.
import * as T from 'three'
import {box,cyl,bar,paint,PI,sin,cos} from './core.js'
import {part,art,label,text,timber,light,turned,lamp,brass,cast,ink,steel,elm,fumed} from './pubJoinery.js'
import {oak,ash,chrome} from './dukeRoomsFit.js'
import {soft,pint,plate} from './dukeFinish.js'
import {stop} from './dukeEntry.js'

const gold='#f3d38b',chalk='#f9efce',slate='#182524'
const pulls=[
  ['LONDON','PRIDE','#962834','Fuller’s'],
  ['PALE','ALE','#195a68','Pale gold'],
  ['ESB','STRONG ALE','#244783','Fuller’s'],
  ['DARK','STAR','#30282b','Brighton'],
  ['SUMMER','GUEST','#a84e2a','Kent'],
  ['HOP','GARDEN','#254635','Hopped']
]
function crest(id,strings){
  const [first,last,bg,top]=strings
  return art('duke/badge'+id,87,87,(c,w,h)=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    c.lineWidth=3;c.strokeStyle=gold;c.strokeRect(3,3,w-6,h-6)
    c.fillStyle=gold;c.fillRect(17,26,53,2);c.fillRect(17,66,53,2)
    text(c,top,43,17,12,60,gold,'Georgia','italic')
    text(c,first,43,39,17,74,first==='LONDON'?gold:chalk)
    text(c,last,43,55,13,72,chalk)
    text(c,id<6?'C A S K':'D R A U G H T',43,75,7,67,gold)
  })
}

function drip(g,x,z,w){
  box(g,steel,x,1.16,z,w,.008,.176)
  box(g,cast,x,1.166,z,w-.029,.004,.147)
  const n=Math.floor(w/.049)
  for(let i=0;i<n;i++)box(g,chrome,x+w*((i+.5)/n-.5),1.17,z,.011,.004,.147)
}

export function taps(g){
  const q=part(g,0,0,0)
  // Six cask pumps, capped black pulls and a stainless draining trough.
  drip(q,-1.894,2.361,1.513)
  for(let i=0;i<6;i++){
    const x=-2.496+i*.244
    const p=part(q,x,1.157,2.061)
    soft(p,fumed,0,.048,0,.229,.094,.231,.013)
    box(p,brass,0,.105,0,.207,.021,.214)
    cyl(p,brass,0,.129,0,.066,.044,.031,10)
    const lever=part(p,0,.118,0)
    lever.rotation.x=-.185-.033*cos(2*i)
    cyl(lever,brass,0,.114,0,.019,.016,.231,10)
    turned(lever,ink,0,.197,0,[[.032,0],[.044,.011],[.04,.038],[.026,.067],
      [.021,.101],[.027,.157],[.046,.221],[.048,.249],[.037,.259],[0,.261]],12)
    for(const y of [.19,.255,.462])cyl(lever,brass,0,y,0,.033,.037,.014,10)
    bar(p,brass,[0,.127,.028],[0,.141,.153],.013,7)
    cyl(p,chrome,0,.103,.152,.011,.012,.079,7)
    box(p,brass,0,.231,.093,.149,.166,.038)
    label(p,crest(i,pulls[i]),0,.23,.116,.141,.151)
  }
  const keg=[['ENGLISH','LAGER','#245754','•'],['CIDER','ORCHARD','#6b3928','Kent'],
    ['PILS','LAGER','#be6e24','•'],['IPA','PALE','#243849','•'],['STOUT','PORTER','#372526','•']]
  const y=1.49
  drip(q,-.324,2.342,1.056)
  bar(q,brass,[-.913,y,2.168],[.349,y,2.168],.035,12)
  for(const x of [-.91,.345]){
    turned(q,brass,x,1.155,2.168,[[.066,0],[.066,.038],[.048,.043],
      [.037,.068],[.033,.288],[.046,.301],[.046,.363],[0,.383]],10)
    cyl(q,chrome,x,1.514,2.168,.042,.042,.016,9)
  }
  for(let j=0;j<5;j++){
    const x=-.714+j*.213
    const p=part(q,x,y,2.168)
    cyl(p,brass,0,0,.058,.069,.067,.081,14).rotation.x=PI/2
    cyl(p,keg[j][2]==='#372526'?cast:brass,0,0,.096,.059,.058,.013,14).rotation.x=PI/2
    label(p,crest(j+6,keg[j]),0,0,.104,.094,.096)
    cyl(p,ink,0,.061,-.062,.012,.016,.116,6).rotation.x=-.245
    cyl(p,chrome,0,-.047,.006,.012,.016,.111,8)
    bar(p,brass,[0,-.077,.011],[0,-.106,.092],.013,7)
  }
}

function specials(g,x,y,z){
  const sign=art('duke/lgMenu',338,215,(c,w,h)=>{
    c.fillStyle='#303335';c.fillRect(0,0,w,h)
    c.lineWidth=2;c.strokeStyle='#cfb38d';c.strokeRect(6,6,w-12,h-12)
    text(c,'The Duke of York',w/2,36,25,w-66,gold,'Georgia','italic')
    text(c,'THE PANTILES    •    NO. 17',w/2,64,11,w-45,'#b7b3a7')
    const lines=['•    Ales on the handpull    •','London Pride   /   ESB   /   Pale Ale','•    From the kitchen    •','Sunday roast with all the trimmings']
    for(let k=0;k<4;k++)text(c,lines[k],w/2,92+k*29,k%2?14:15,w-35,k%2?chalk:gold,'Georgia',k%2?'normal':'italic')
  })
  timber(g,fumed,x,y,z,1.37,.876,.073)
  label(g,sign,x,y,z+.044,1.289,.788)
}

export function fittings(g){
  // The recessed till and service trays are visible from the second door.
  const pay=part(g,1.324,1.157,2.387,-.121)
  soft(pay,ink,0,.041,0,.102,.059,.164,.011).rotation.x=.416
  const keypad=art('duke/tapPad',72,116,(c,w,h)=>{
    c.fillStyle='#15191a';c.fillRect(0,0,w,h)
    c.fillStyle='#a3bb9d';c.fillRect(7,7,w-14,38)
    text(c,'WELCOME',w/2,26,7,51,'#253a35')
    for(let n=0;n<12;n++){
      c.fillStyle=n===11?'#389848':n===9?'#b4343b':'#777067'
      c.fillRect(8+n%3*20,54+Math.floor(n/3)*14,16,11)
    }
  })
  label(pay,keypad,0,.073,.014,.096,.158).rotation.x=-PI/2+.416
  plate(g,1.731,1.397,2.265,.218,.072,'FULLER’S').rotation.x=.285
  pint(g,-1.025,1.157,2.403)
  // Bottle menus and cards break up the larger runs of oak.
  const tip=part(g,2.358,1.157,2.353)
  turned(tip,chrome,0,0,0,[[.066,.003],[.082,.166],[.078,.18],[.067,.183],[.062,.014]],14)
  plate(tip,0,.087,.082,.119,.043,'THANK YOU')
  for(let j=0;j<5;j++)cyl(tip,brass,0,.045+j*.012,0,.047,.043,.011,7)
  for(const [x,z] of [[.221,1.862],[2.054,2.238]]){
    const holder=part(g,x,1.157,z)
    box(holder,ink,0,.073,0,.153,.146,.097)
    for(let j=0;j<13;j++)box(holder,j%3?0xcca470:0xe3c8aa,.059*sin(j*7),.157,.033*cos(j*4),.008,.198+.043*sin(j*2),.008).rotation.z=.183*cos(j)
  }
  // Short end of the bar facing the front, with the chalkboard above.
  const end=part(g,-3.084,0,1.802,-PI/2)
  for(let k=0;k<2;k++){
    timber(end,ash,k*.542-.261,.638,.051,.46,.579,.035)
    timber(end,oak,k*.542-.261,.638,.081,.384,.514,.036)
  }
  plate(end,0,.668,.118,.527,.114,'PLEASE ORDER AT THE BAR')
  const wall=part(g,4.441,0,.453)
  specials(wall,.361,1.784,-.019)
  // Small items under and over the hanging glass rack.
  for(let i=0;i<3;i++){
    cyl(g,lamp,-2.177+i*1.95,2.629,.975,.045,.04,.084,8)
    light(g,-2.177+i*1.95,2.511,1.118,.534)
  }
}

const felt=paint(0x444132,.833)
export function snugTrim(back,side){
  // Surround, reclaimed brick arch, fire irons and old brass fender.
  const arch=part(back,-.076,.93,.525)
  for(let j=0;j<13;j++){
    const x=(j-6)*.086,t=x/.592
    box(arch,j%3===1?0x633d27:0x865b40,x,.094-.094*t*t,.019,.08,.183,.084).rotation.z=-t*.389
  }
  for(const s of [-1,1]){
    box(back,brass,-.076+s*.538,.313,.604,.044,.386,.035)
    box(back,cast,-.076+s*.371,.313,.662,.049,.342,.045)
    cyl(back,brass,-.076+s*.372,.49,.662,.044,.03,.068,8)
  }
  for(let j=0;j<4;j++)bar(back,cast,[-.481,.213+j*.054,.676],[.327,.213+j*.054,.676],.012,6)
  for(let j=0;j<3;j++){
    const x=-.771+.073*j
    bar(back,cast,[x,.103,.578],[x+.027,.742,.61],.009,6)
    cyl(back,brass,x+.027,.768,.61,.016,.017,.104,7)
    box(back,cast,x,.137,.571,.057,.086,.022)
  }
  // Nail-head border and beading around the mirror.
  for(const side of [-1,1]){
    timber(back,elm,-.076+side*.565,1.871,.592,.052,.913,.174)
    timber(back,elm,-.076,1.871+side*.431,.59,1.193,.069,.169)
    for(let k=-4;k<=4;k++)cyl(back,brass,-.076+k*.121,1.871+side*.433,.681,.009,.013,.018,7).rotation.x=PI/2
  }
  // Accessible WC door and hardware. The rear service exit
  // in Pink Alley is beyond this wall, outside the public area.
  const wc=part(back,-1.861,0,.301)
  timber(wc,0x443738,0,1.18,0,1.105,2.279,.082)
  for(const s of [-1,1]){
    timber(wc,fumed,s*.603,1.196,.038,.115,2.359,.174)
    for(const y of [.421,1.067,1.772]){
      soft(wc,0x2f292d,s*.256,y,.047,.441,.544,.037,.018)
      timber(wc,0x463538,s*.256,y,.068,.397,.493,.031)
    }
  }
  timber(wc,fumed,0,2.329,.042,1.242,.113,.177)
  plate(wc,0,1.372,.09,.587,.123,'ACCESSIBLE WC')
  cyl(wc,brass,-.456,.978,.151,.029,.031,.143,9).rotation.x=PI/2
  box(wc,brass,-.397,.978,.218,.144,.018,.024)
  stop(wc,0,.072,1.29,.266)
  // Cream-painted boards below the picture rail.
  const q=part(side,-10.018,0,.261)
  for(let k=0;k<5;k++)timber(q,k%2?elm:oak,-.64+k*.268,1.532,.017,.264,2.658,.068,0,k)
  for(const y of [1.129,2.521])timber(q,elm,-.103,y,.061,1.341,.082,.087)
}

export function column(g,x,z){
  const p=part(g,x,0,z)
  for(const h of [.22,.972,1.224,2.548]){
    timber(p,fumed,0,h,0,.231,.041,.228)
    timber(p,elm,0,h-.036,0,.203,.031,.202)
  }
  timber(p,fumed,0,.587,0,.19,.996,.192)
  for(let k=-2;k<=2;k++)for(const s of [-1,1])box(p,brass,k*.031,1.098,s*.087,.009,.173,.016)
  const insert=art('duke/inlay',63,248,(c,w,h)=>{
    c.fillStyle='#4a2d1d';c.fillRect(0,0,w,h)
    c.strokeStyle='#c08f55';c.lineWidth=4;c.strokeRect(5,4,w-10,h-8)
    c.strokeStyle='#d4b17b';c.lineWidth=2
    for(let k=0;k<9;k++){
      c.beginPath();c.ellipse(31,29+24*k,17,7,k%2?.62:-.62,0,PI*2);c.stroke()
    }
  })
  for(let k=0;k<4;k++){
    const q=part(p,0,0,0,k*PI/2)
    label(q,insert,0,1.858,.083,.116,1.107)
  }
}
