// The service road ends at a brick forecourt below the broad steps.
// Dimensions for the street furniture are estimated from the April 2026 views.
import {group,place,box,cyl,pbr,PI,cos,sin} from './core.js'
import {upper,lower,ground,hit,disc} from './ground.js'
import {diagonal,lindenSteps,wallSteps} from './grades.js'
import {masonry,caption,iron,brass} from './masonry.js'
import {polarDance} from './polarDance.js'
import {cycleStand} from './west.js'

const sandstone=pbr('sandstone_blocks_05',0x8b8774,1.2)
function pier(g,x,z){
  const q=place(g,group(),x,upper(x),z)
  for(const [y,w,h] of [[.08,.484,.235],[.226,.448,.075],[.542,.386,.578],[.858,.347,.063]])
    masonry(q,sandstone,0,y,0,w,h,w,2.05)
  hit(x,z,.485,.485)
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
  for(const x of [left-.19,right+.19,-60.4,-47.15,-39.4,-12.23])pier(g,x,10.34)
  pier(g,lindenSteps.right+.17,diagonal(lindenSteps.right)-.108)
  lowerPlate(g)
  polarDance(g)
  parkingSigns(g)
  bollard(g,-28.48,11.59)
  cycleStand(g,-15.32,12.48,.002)
  for(const z of [11.22,13.9,15.28,16.63,18.05,19.41,20.79,22.16])bollard(g,-16,z)
}
