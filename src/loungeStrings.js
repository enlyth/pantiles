// Two different silhouettes on folding stands. The instruments are drawn
// in their own frame, with y along the fretboard and z towards the strings.
import * as T from 'three'
import {PI,box,bar,mesh,paint} from './core.js'
import {part,ink,steel,mahogany,brass,ring,timber} from './pubJoinery.js'
import {oval,pin,wire} from './hattonsMaterials.js'

const binding=paint(0xd8c6a4,.303),rosewood=paint(0x382120,.276,.152)
const ebony=paint(0x151317,.162,.273),polish=paint(0x281a19,.219,.222)
const string=paint(0xbdb5ad,.213,.651)
function waist(electric){
  const s=new T.Shape()
  s.moveTo(0,0)
  s.bezierCurveTo(-.125,0,-.189,.055,-.188,.161)
  s.bezierCurveTo(-.185,.237,-.117,.253,-.121,.309)
  s.bezierCurveTo(-.127,.349,-.156,.398,-.112,.445)
  s.bezierCurveTo(-.087,.471,-.055,.487,0,.487)
  s.bezierCurveTo(.04,.486,.05,.442,.05,.404)
  s.bezierCurveTo(.05,.371,.098,.37,.124,electric?.429:.469)
  s.bezierCurveTo(.162,.397,.114,.337,.122,.302)
  s.bezierCurveTo(.122,.256,.191,.243,.189,.147)
  s.bezierCurveTo(.186,.062,.109,0,0,0)
  return s
}
function body(electric){
  const shape=waist(electric),depth=electric?.049:.103
  const body=new T.ExtrudeGeometry(shape,{depth:depth-.009,bevelEnabled:false,curveSegments:5})
  const face=new T.ShapeGeometry(shape,5)
  const trim=new T.ExtrudeGeometry(shape,{depth:.01,bevelEnabled:false,curveSegments:5})
  return {body,face,trim,depth}
}
const carved=[body(false),body(true)]
function head(q,electric){
  const top=electric?1.031:1.075
  const w=electric?.077:.086
  timber(q,mahogany,0,top-.075,-.015,w,.151,.02)
  box(q,ebony,0,top-.076,-.003,w-.004,.148,.008)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const y=top-.038-j*.039
      box(q,steel,s*w*.473,y,-.019,.038,.006,.007)
      oval(q,electric?binding:brass,s*w*.736,y,-.019,.008,.011,.006,true)
      pin(q,brass,s*w*.312,y,.004,.005,.009,true)
    }
    box(q,binding,.008*s,top-.041,.003,.004,.049,.003).rotation.z=.39*s
  }
  oval(q,brass,0,top-.061,.003,.007,.009,.002,true)
}
function neck(q,electric){
  const n=electric?.873:.918
  timber(q,rosewood,0,(n+.337)*.5,-.008,.054,n-.337,.017)
  box(q,binding,0,(n+.337)*.5,.002,.054,n-.337,.005)
  box(q,ebony,0,(n+.337)*.5,.005,.051,n-.337,.004)
  box(q,binding,0,n+.003,.006,.055,.006,.009)
  let last=n
  for(let i=1;i<=20;i++){
    const y=n-.677*(1-2**(-i/12))
    box(q,string,0,y,.008,.053,.0017,.002)
    if([3,5,7,9,12,15,17,19].includes(i)){
      for(const a of i===12?[-1,1]:[0]){
        const b=box(q,binding,a*.013,(y+last)/2,.0076,.007,.007,.001)
        b.rotation.z=PI/4
      }
    }
    last=y
  }
  head(q,electric)
  for(let j=0;j<6;j++){
    const s=j-2.5
    bar(q,string,[s*.0097,.149,.016],[s*.0073,n+.006,.012],.00073,4)
    bar(q,string,[s*.0073,n+.006,.012],[s<0?-.025:.025,n+.048+(2.5-Math.abs(s))*.039,.007],.00069,4)
  }
}
function electricHardware(q){
  for(const y of [.228,.325]){
    box(q,binding,0,y,.005,.091,.044,.01)
    box(q,brass,0,y,.011,.078,.037,.007)
    for(let j=0;j<6;j++)pin(q,steel,(j-2.5)*.011,y+.009,.015,.0018,.002,true)
  }
  for(const y of [.147,.181])box(q,steel,0,y,.008,.079,.012,.014)
  for(let i=0;i<4;i++)pin(q,brass,.088+(i%2)*.042,.112+Math.floor(i/2)*.041+(i%2)*.01,.009,.009,.017,true)
  pin(q,brass,-.084,.412,.007,.013,.009,true)
}
function soundHole(q){
  pin(q,0x130c0b,0,.286,.002,.051,.005,true)
  pin(q,rosewood,0,.282,.004,.04,.003,true)
  for(const r of [.051,.055,.06])ring(q,r===.055?brass:binding,0,.286,.005,r,.001,28).rotation.x=PI/2
  box(q,rosewood,0,.148,.005,.147,.033,.01)
  box(q,binding,0,.153,.012,.078,.003,.004)
  for(let j=0;j<6;j++)pin(q,binding,(j-2.5)*.01,.142,.012,.002,.003,true)
}
export function guitar(g,x,z,yaw,electric=false){
  const stand=part(g,x,0,z,yaw)
  for(const s of [-1,1]){
    bar(stand,ink,[s*.141,.012,.127],[0,.209,-.101],.011)
    bar(stand,steel,[s*.133,.101,-.097],[s*.123,.101,.104],.012)
    bar(stand,ink,[s*.123,.101,.104],[s*.123,.144,.123],.013)
    bar(stand,ink,[s*.123,.101,-.069],[0,.171,-.136],.011)
  }
  bar(stand,ink,[0,.011,-.281],[0,.196,-.096],.011)
  bar(stand,ink,[0,.129,-.104],[0,.759,-.185],.012)
  wire(stand,ink,[[-.047,.747,-.08],[-.048,.743,-.161],[0,.74,-.182],
    [.046,.743,-.159],[.044,.747,-.084]],.01,10)
  const {face,trim,body,depth}=carved[electric?1:0]
  const instrument=part(stand,0,.077,.094)
  instrument.rotation.x=-.22
  if(electric)instrument.scale.set(.878,.967,.97)
  mesh(instrument,body,mahogany,0,0,-depth)
  mesh(instrument,trim,binding,0,0,-.01)
  mesh(instrument,face,electric?ebony:polish,0,.004,.0013).scale.set(.973,.982,1)
  if(electric)electricHardware(instrument)
  else soundHole(instrument)
  neck(instrument,electric)
}
