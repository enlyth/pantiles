// Customer seating on the opposite side to the bar. The high ledge is in
// the shopfront photo. The arrangement of tables behind it is inferred.
import {PI,box,cyl,bar} from './core.js'
import {part,turned,ink,brass,timber,oxblood} from './pubJoinery.js'
import {tumbler} from './raggedFit.js'
import {wire,pin,padded} from './hattonsMaterials.js'
import {saucer} from './hattonsFood.js'
import {photograph} from './camerasGraphics.js'
import {pine,wax,spruce,black,pendant,plant} from './odeyFit.js'
import {bagel,roll} from './odeyBakes.js'
import {menu,loyalty,specials} from './odeyPrint.js'

const saddle=oxblood.clone()
saddle.color.setRGB(.084,.289,.177)
function banquette({g,solid},x,z,w,yaw){
  const q=part(g,x,0,z,yaw)
  solid(x,z,w,.622,yaw)
  box(q,black,0,.158,-.03,w,.308,.474)
  timber(q,wax,0,.264,.208,w,.221,.044)
  timber(q,pine,0,.367,.202,w,.04,.073)
  box(q,spruce,0,.654,-.236,w,.813,.111)
  timber(q,wax,0,1.068,-.185,w,.026,.166)
  for(const s of [-1,1])timber(q,wax,s*(w/2-.011),.224,-.018,.034,.31,.578)
  const n=Math.round(w/.579)
  for(let k=0;k<n;k++){
    const u=(k-(n-1)/2)*(w/n)
    padded(q,saddle,u,.422,.039,w/n-.001,.119,.549)
    padded(q,saddle,u,.761,-.145,w/n-.003,.592,.147).rotation.x=-.097
    for(const t of [-1,1])pin(q,spruce,u+t*.129,.767,-.073,.014,.013,true)
  }
}
function seat({g,solid},x,z,r,barHeight=false){
  const p=part(g,x,0,z,r)
  const y=barHeight?.761:.455
  solid(x,z,.435,.444,r)
  for(const s of [-1,1])for(const t of [-1,1]){
    const X=s*.176,Z=t*.174
    bar(p,ink,[X,.016,Z],[X*.747,y-.038,Z*.747],.016,7)
    pin(p,black,X,.012,Z,.018,.024)
  }
  for(const s of [-1,1]){
    const h=barHeight?.292:.188
    bar(p,black,[-.167,h,s*.161],[.167,h,s*.161],.011)
    bar(p,black,[s*.161,h,-.167],[s*.161,h,.167],.011)
  }
  cyl(p,ink,0,y-.052,0,.163,.185,.026,16)
  if(barHeight){
    cyl(p,pine,0,y-.021,0,.191,.199,.042,20)
    return
  }
  cyl(p,saddle,0,y-.017,0,.183,.195,.035,18)
  wire(p,black,[[-.172,.331,-.11],[-.197,.617,-.134],[-.154,.848,-.188],
    [0,.856,-.214],[.154,.848,-.188],[.197,.617,-.134],[.172,.331,-.11]],.014,14)
  padded(p,wax,0,.764,-.182,.382,.146,.038).rotation.x=-.154
  for(const s of [-1,1])pin(p,brass,s*.149,.764,-.158,.007,.01,true)
}
function table({g,solid},x,z,kind){
  const p=part(g,x,0,z)
  solid(x,z,.663,.663)
  turned(p,black,0,0,0,[[.218,.001],[.217,.019],[.113,.038],[.059,.077],[.039,.102],[.032,.634],[.061,.682],[.123,.693]],12)
  pin(p,brass,0,.119,0,.041,.029)
  cyl(p,wax,0,.709,0,.349,.371,.047,32)
  cyl(p,pine,0,.74,0,.371,.364,.016,32)
  const h=.748
  if(kind===1){
    bagel(p,.162,h,.011,-.24)
    saucer(p,.046,h,-.185,.7)
    loyalty(p,.067,h,.221,.331)
    tumbler(p,-.144,h,-.177)
    roll(p,-.175,h,.061,-.433)
  }else if(kind===2){
    menu(p,.147,h,.013,1.356)
    plant(p,-.097,h,-.163,.304,41)
    tumbler(p,-.161,h,.099,true)
  }else{
    roll(p,-.038,h,-.121,-.173)
    saucer(p,.199,h,.048,-.621)
    saucer(p,-.165,h,.138,.333)
    loyalty(p,.11,h,.207,.431,true)
  }
}
export function seating(room){
  const {g}=room
  for(const x of [-3.719,-2.891,-2.077])seat(room,x,-1.111,0,true)
  menu(g,-3.269,1.105,-.594,-3.013)
  saucer(g,-2.216,1.105,-.637,.133)
  loyalty(g,-2.385,1.105,-.675,2.921)
  plant(g,-3.99,1.105,-.493,.398,581)
  banquette(room,-3.933,-3.683,3.783,PI/2)
  banquette(room,-1.896,-5.287,3.449,0)
  for(const [i,z] of [-2.459,-3.973].entries()){
    table(room,-3.241,z,1+i)
    seat(room,-2.617,z+.027,-PI/2-.127+i*.216)
    pendant(g,-3.239,z,2.114)
  }
  table(room,-1.144,-4.661,0)
  seat(room,-1.873,-4.616,1.257)
  pendant(g,-1.292,-4.679,2.115)
  // Frames use photographs rendered in this project.
  const side=part(g,-4.259,0,-3.028,PI/2)
  for(let i=-1;i<=1;i++)photograph(side,i*1.355,1.913,0,1.084,.717,[2,0,5][i+1])
  for(let i=0;i<2;i++)photograph(g,-2.957+i*1.465,1.914,-5.623,1.163,.772,[1,3][i])
  specials(g,.157,1.921,-5.626)
}
