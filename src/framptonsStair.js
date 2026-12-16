// The visible flight rises behind the short end of the bar. The upper
// return and the dining room above are outside the ground-floor walk.
import * as T from 'three'
import {box,bar,cyl,mesh,paint,PI,sin} from './core.js'
import {part,timber,turned,art,label,text,light,brass,elm,fumed} from './pubJoinery.js'
import {ash,oak,chrome} from './dukeRoomsFit.js'
import {plate} from './dukeFinish.js'
import {stop} from './dukeEntry.js'
import {masonry,brick} from './masonry.js'
import {grey,pale,die} from './framptonsHouse.js'

const honey=ash.clone()
honey.color.setRGB(1.93,1.596,1.168)
const wood=paint(0x2e2723,.346)
const maroon=paint(0x67262b,.484)

function newel(q,x,y,z){
  const profile=[[.046,.009],[.046,.092],[.035,.129],[.027,.241],[.028,.537],
    [.036,.623],[.046,.647],[.051,.679],[.046,.73],[.035,.736],[.042,.858],
    [.056,.872],[.056,.932],[.032,.951],[.061,.988],[.047,1.012],[0,1.034]]
  turned(q,wood,x,y,z,profile,8)
  cyl(q,brass,x,y+.903,z,.062,.062,.034,10)
}

export function stair(g){
  const q=part(g,-5.59,0,-5.829)
  const run=.23,rise=.173,w=1.101,first=13,len=run*first
  const steel=paint(0x292822,.39,.173)
  stop(q,2.046,-1.334,4.262,2.783)
  // Narrow landing turns through ninety degrees under the upper room.
  masonry(q,grey,2.112,1.66,-2.944,4.637,3.741,.218)
  masonry(q,grey,2.095,1.47,-1.346,4.598,2.987,.204)
  masonry(q,brick,4.031,1.608,-.713,.286,3.491,1.487,1.739)
  box(q,pale,.723,3.561,-.544,1.94,.199,1.296)
  box(q,wood,3.49,3.76,-1.519,1.685,.139,2.894)
  for(let j=0;j<first;j++){
    const u=(j+.5)*run,h=(j+1)*rise
    timber(q,elm,u,h-.052,-.573,run+.014,.093,w)
    timber(q,fumed,u-run*.49,h-rise*.5,-.573,.055,rise-.041,w)
    timber(q,honey,u-run*.5,h-.016,-.573,.05,.031,w+.053)
    box(q,wood,u,h*.5-.168,-.29,run+.005,h,.348)
    if(j===0||j===first-1)newel(q,u,h,-.057)
    else for(const dx of [-.053,.053]){
      const v=h-.079+dx*rise/run
      turned(q,wood,u+dx,v,-.055,[[.022,.024],[.022,.163],[.016,.213],[.016,.357],[.026,.424],
        [.018,.49],[.017,.642],[.028,.67],[.018,.683],[.021,.783],[.029,.817],[.029,.922]],7)
    }
  }
  for(const z of [-.049,-1.075]){
    bar(q,wood,[.048,1.014,z],[len+.043,first*rise+1.007,z],.042,9)
    bar(q,elm,[-.011,.078,z],[len,first*rise+.052,z],.064,6)
  }
  timber(q,oak,len+.545,first*rise-.069,-.572,1.139,.124,1.116)
  for(let j=0;j<6;j++){
    const z=-1.197-run*j,h=(first+j+1)*rise
    timber(q,elm,len+.545,h-.051,z,1.079,.091,run+.003)
    box(q,wood,len+.545,h-.114,z+.101,1.087,.169,.048)
    timber(q,ash,len+.548,h-.009,z+.116,1.088,.022,.021)
  }
  bar(q,elm,[len-.005,first*rise+.975,-.045],[len+.989,first*rise+.975,-.045],.043)
  for(let i=1;i<=7;i++)cyl(q,wood,len+i*.125,first*rise+.453,-.046,.021,.02,.975,7)
  newel(q,len+.981,first*rise,-.048)
  light(q,2.782,3.065,-.775,.729)

  // Honey oak cupboard with a mortice latch and two panels under the
  // string. Blackboard leans just clear of the bottom turning post.
  const inset=part(q,2.808,0,.032)
  timber(inset,honey,0,.923,.003,1.056,1.807,.097)
  for(const s of [-1,1]){
    timber(inset,elm,s*.574,.984,.012,.086,1.964,.123)
    timber(inset,elm,0,.967+s*.975,.013,1.185,.077,.137)
    timber(inset,oak,s*.454,.925,.045,.121,1.781,.066)
  }
  for(const y of [.512,1.341]){
    timber(inset,oak,0,y,.047,.828,.764,.048)
    timber(inset,honey,0,y,.062,.767,.699,.039)
  }
  box(inset,chrome,-.412,.954,.096,.054,.175,.048)
  cyl(inset,die,-.413,.942,.127,.011,.011,.02,7).rotation.x=PI/2
  const rope=part(q,.042,.891,.128)
  let prev=[-.123,0,.003]
  for(let i=1;i<=12;i++){
    const t=i/12,next=[-.123+1.163*t,-.119*sin(PI*t)+t*.127,.003]
    bar(rope,maroon,prev,next,.016,6)
    prev=next
  }
  for(const [x,h] of [[-.119,.89],[1.089,1.028]]){
    cyl(q,brass,x,h*.5,.12,.022,.021,h,9)
    cyl(q,steel,x,.034,.12,.123,.119,.056,9)
    turned(q,brass,x,h,.12,[[.014,0],[.037,.034],[.028,.059],[.008,.072]],9)
    stop(q,x,.12,.119)
  }
  plate(rope,.469,-.031,.019,.647,.133,'PRIVATE DINING')
  // Floor mat and stair lamp at the foot of the flight.
  box(q,steel,.49,.008,.48,1.136,.017,.544)
  const mat=art('bank/step',211,97,(c,W,H)=>{
    c.fillStyle='#44392e';c.fillRect(0,0,W,H)
    c.strokeStyle='#b79a66';c.lineWidth=2;c.strokeRect(8,8,W-16,H-16)
    text(c,'UPSTAIRS',W/2,50,22,134,'#edd5a1','Georgia','normal')
  })
  label(q,mat,.49,.019,.48,1.116,.522).rotation.x=-PI/2
  light(q,.229,1.908,-.66,.881)
  timber(q,elm,2.071,.116,.075,4.187,.155,.127)
  const outline=new T.Shape([new T.Vector2(0,0),new T.Vector2(2.481,0),
    new T.Vector2(2.481,1.911),new T.Vector2(.022,.078)])
  mesh(q,new T.ExtrudeGeometry(outline,{depth:.105,bevelEnabled:false}),0x484749,0,0,-.094)
}

function serviceDoor(p,x,z,w=1.048,title='STAFF'){
  const g=part(p,x,0,z)
  timber(g,elm,0,1.161,0,w,2.281,.112)
  timber(g,wood,0,1.143,.064,w-.109,2.148,.044)
  for(const s of [-1,1]){
    timber(g,fumed,s*(w/2+.059),1.204,.013,.12,2.408,.209)
    for(const y of [.561,1.65]){
      timber(g,elm,s*(w-.089)/4,y,.078,(w-.249)/2,.976,.042)
      timber(g,fumed,s*(w-.089)/4,y,.101,(w-.349)/2,.863,.029)
    }
  }
  timber(g,fumed,0,2.333,.046,w+.272,.166,.223)
  box(g,brass,0,.153,.121,w-.121,.189,.016)
  plate(g,0,1.606,.133,.372,.107,title)
  box(g,brass,w*.392,1.031,.126,.056,.157,.067)
  cyl(g,die,w*.393,1.011,.161,.009,.009,.011,7).rotation.x=PI/2
  bar(g,brass,[w*.394,1.074,.174],[w*.24,1.074,.177],.016,8)
  stop(g,0,.045,w+.189,.255)
}

export function shell(g){
  masonry(g,grey,-5.819,1.74,-4.519,.255,3.903,8.966)
  masonry(g,pale,.021,1.873,-8.883,11.798,4.098,.198)
  stop(g,-5.814,-4.473,.323,9.111)
  stop(g,0,-8.879,11.974,.312)
  for(const s of [-1,1]){
    box(g,die,0,3.636,-4.512+s*4.356,11.799,.564,.322)
    box(g,die,s*5.739,3.642,-4.581,.421,.578,8.992)
  }
  timber(g,fumed,-5.665,.121,-4.586,.092,.232,8.441)
  timber(g,elm,-5.643,.973,-4.437,.086,.057,8.363)
  timber(g,fumed,0,.101,-8.709,11.517,.197,.113)
  // Most of the stair opening is over the second flight. The canopy
  // above the diagonal entry hides the corner below the balcony.
  box(g,0xded4c5,0,3.568,-2.963,11.902,.295,5.942)
  box(g,pale,2.301,3.554,-7.404,7.298,.285,3.209)
  box(g,grey,-5.884,3.421,-7.394,.292,.559,3.192)
  box(g,grey,-3.743,3.637,-8.752,4.307,.394,.349)
  box(g,grey,-1.37,3.633,-7.364,.219,.488,3.169)
  masonry(g,pale,1.048,1.572,-7.778,5.682,3.531,.202)
  // Back service lobby and the short wall that takes the coffee board.
  masonry(g,grey,2.556,1.627,-6.733,2.434,3.478,.246)
  masonry(g,grey,3.685,1.711,-7.612,.239,3.518,1.882)
  stop(g,1.013,-7.464,5.647,1.773)
  serviceDoor(g,4.714,-8.683,1.119,'PRIVATE')
  light(g,4.717,2.984,-7.667,.941)
}
