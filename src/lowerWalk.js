// The service road ends at a brick forecourt below the broad steps.
// Dimensions for the street furniture are estimated from the April 2026 views.
import * as T from 'three'
import {group,place,box,cyl,pbr,PI,cos,sin,mesh,bar,paint} from './core.js'
import {upper,lower,ground,hit,disc} from './ground.js'
import {diagonal,lindenSteps,wallSteps,broadCorner,broadToe} from './grades.js'
import {masonry,caption,iron,brass} from './masonry.js'
import {polarDance} from './polarDance.js'
import {cycleStand} from './west.js'

const sandstone=pbr('sandstone_blocks_05',0x8b8774,1.2)
const oldStone=pbr('sandstone_blocks_05',0x616052,1.42)
function pier(g,x,z,stone=sandstone){
  const q=place(g,group(),x,upper(x),z)
  for(const [y,w,h] of [[.08,.484,.235],[.226,.448,.075],[.542,.386,.578],[.858,.347,.063]])
    masonry(q,stone,0,y,0,w,h,w,2.05)
  hit(x,z,.485,.485)
}
// The door faces diagonally into the forecourt, between the two piers.
function ironDoor(g){
  const x=(broadCorner-12)/2,z=(10.5+broadToe)/2
  const q=place(g,group(),x,lower(x,z),z,Math.atan2(10.5-broadToe,-12-broadCorner))
  const enamel=paint(0x101216,.5,.24),handle=paint(0xaaa9a1,.34,.48)
  function arch(w,h,d,depth,mat){
    const s=new T.Shape()
    s.moveTo(-w,0);s.lineTo(-w,1.44)
    s.quadraticCurveTo(-w,h-.19,0,h)
    s.quadraticCurveTo(w,h-.19,w,1.44)
    s.lineTo(w,0);s.closePath()
    mesh(q,new T.ExtrudeGeometry(s,{depth,bevelSize:.006,bevelThickness:.005,bevelSegments:1}),mat,0,0,d)
  }
  arch(.557,2.105,-.018,.055,iron)
  arch(.522,2.055,.03,.013,0x070807)
  arch(.506,2.038,.04,.011,enamel)
  box(q,iron,0,.018,.055,1.12,.036,.13)
  for(const h of [1.12,1.34])bar(q,handle,[.439,h,.051],[.439,h,.12],.015)
  bar(q,handle,[.439,1.11,.12],[.439,1.35,.12],.014)
  bar(q,brass,[.439,1.015,.05],[.439,1.015,.066],.023)
}
function terraceEnd(g){
  const x=-12.16,y=upper(x)
  pier(g,broadCorner-.075,10.35,oldStone)
  pier(g,x,broadToe-.06,oldStone)
  // Level coping. As the brick walk falls away, the exposed sandstone
  // beneath the short spear fence gets deeper towards the stairs.
  for(const [a,b] of [[-.19,3.3],[3.3,broadToe-.06]]){
    pier(g,x,a,oldStone)
    const length=b-a
    masonry(g,oldStone,x,y+.029,(a+b)/2,.347,.138,length,2.05)
    const n=Math.round(length/.185)
    for(const h of [.19,.666])box(g,iron,x,y+h,(a+b)/2,.033,.031,length)
    for(let i=1;i<n;i++){
      const z=a+length*i/n
      cyl(g,iron,x,y+.41,z,.013,.013,.63,7)
      cyl(g,iron,x,y+.705,z,.031,.023,.046,7)
      cyl(g,brass,x,y+.79,z,.027,.002,.126,6)
      cyl(g,iron,x,y+.315,z,.022,.019,.043,7)
    }
  }
  ironDoor(g)
}
function bollard(g,x,z,y=ground(x,z)){
  const q=place(g,group(),x,y,z)
  cyl(q,iron,0,.463,0,.083,.072,.95,12)
  for(const h of [.056,.875])cyl(q,iron,0,h,0,.092,.092,.062,12)
  cyl(q,brass,0,.965,0,.099,.092,.068,16)
  disc(x,z,.107)
}
function lowerPlate(g){
  const x=-73.48,z=diagonal(x),rot=-Math.atan2(10.9,16)
  const q=place(g,group(),x,ground(x-.19,z+.23)+.71,z,rot)
  for(const s of [-1,1])box(q,iron,.696*s,-.24,.054,.033,.94,.036)
  box(q,iron,0,0,.08,1.459,.477,.035)
  caption(q,['THE PANTILES','~( LOWER WALK )'],0,0,.1,1.426,.443,'#edece3','#1b2828',{border:false,track:.081,size:.94})
  hit(x+sin(rot)*.08,z+cos(rot)*.08,1.464,.075,rot,false)
}
function parkingSigns(g){
  for(const [x,loading] of [[-42.63,false],[-32.1,true],[-17.28,false]]){
    const y=lower(x,10.8),q=place(g,group(),x,y,10.799)
    cyl(q,loading?iron:0x939489,0,1.574,0,.034,.031,3.16,8)
    disc(x,10.799,.084)
    box(q,iron,0,2.995,.032,.681,.431,.041)
    if(loading){
      caption(q,['No loading','at any time'],0,2.995,.057,.663,.416,'#e7be4c','#262413',{font:'Arial',style:'bold'})
    }else{
      caption(q,'P',-.231,3.045,.057,.162,.192,'#214e88','#fcfcfc',{font:'Arial',style:'bold',border:false})
      caption(q,['Mon - Sat','8 am - 6 pm','30 mins','No return','within 1 hour'],.081,2.995,.057,.493,.415,'#f4f3ed','#191e26',{font:'Arial',size:.97,border:false})
    }
  }
}
export function lowerWalk(g){
  const {left,right}=wallSteps
  for(const x of [left-.19,right+.19,-60.4,-47.15,-39.4])pier(g,x,10.34)
  terraceEnd(g)
  pier(g,lindenSteps.right+.17,diagonal(lindenSteps.right)-.108)
  lowerPlate(g)
  polarDance(g)
  parkingSigns(g)
  bollard(g,-28.48,11.59)
  cycleStand(g,-15.32,12.48,.002)
  for(const z of [11.22,13.9,15.28,16.63,18.05,19.41,20.79,22.16])bollard(g,-16,z)
}
