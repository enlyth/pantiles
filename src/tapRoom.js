// Mad Dog Brewery Taproom, 39–41 The Pantiles. The public route is via
// the short flight down to the terrace and the open chamfered double door.
import {PI,box,cyl,bar,pbr} from './core.js'
import {hit} from './ground.js'
import {masonry,slabRoof,brick,honey,ivory,blockStone} from './masonry.js'
import {part,face,timber,light,brass,steel,ink,cast,lamp,ring,string,fumed} from './pubJoinery.js'
import {tapLevel} from './tapFloor.js'
import {obstacle,glass,enamel,floor,cream,red} from './tapSurface.js'
import {doorway,terraceBoard} from './tapGraphics.js'
import {servery} from './tapBar.js'
import {snug,tapSeats} from './tapSeats.js'

const plaster=pbr('white_plaster_02',0xfffaed,.21),height=2.416
function sashWindow(p,x,y,w,h){
  const g=part(p,x,y,-.093)
  for(const s of [-1,1]){
    box(g,ivory,s*(w-.074)*.5,h*.5,0,.077,h,.127)
    box(g,ivory,0,h*(s+1)*.5,0,w,.111,.127)
    for(const t of [-1,1])box(g,ivory,s*(w-.184)*.5,h*.5,.041*t,.032,h,.037)
  }
  box(g,ivory,0,h*.495,.019,w-.087,.069,.085)
  box(g,ivory,0,h*.513,-.034,w-.087,.047,.057)
  box(g,brass,0,h*.533,-.079,.085,.028,.053)
  for(const i of [0,1]){
    const z=(i-.5)*.054
    box(g,ivory,0,h*(.25+i*.5),z,.026,h*.44,.045)
    face(g,glass,0,h*(.25+i*.5),z,w-.156,h*.457)
  }
  masonry(g,blockStone,0,-.019,.084,w+.176,.085,.218)
  timber(g,fumed,0,-.014,-.118,w+.101,.092,.192)
}
function door(bay,s){
  const q=part(bay,.899+s*.646,-.448,s<0?-.047:-.133,s<0?-1.692:-1.574)
  const p=part(q,-s*.317,0,0)
  obstacle(p,0,0,.624,.056)
  for(const k of [-1,1]){
    timber(p,enamel,k*.267,1.081,0,.099,2.162,.063)
    box(p,enamel,k*.211,1.536,0,.023,1.033,.06)
    box(p,enamel,0,1.536+k*.515,0,.423,.022,.056)
    const a=part(p,0,0,0,k<0?PI:0)
    for(const y of [.299,.682]){
      timber(a,enamel,0,y,.032,.369,.207,.01)
      for(const t of [-1,1]){
        box(a,enamel,t*.186,y,.024,.024,.235,.025)
        box(a,enamel,0,y+t*.113,.025,.367,.019,.024)
      }
    }
    box(a,brass,0,.94,.041,.326,.097,.01)
    box(a,ink,0,.943,.048,.277,.054,.008)
    box(a,brass,0,.95,.056,.261,.039,.01).rotation.x=-.093
    const x=-k*s*.266
    box(a,brass,x,1.001,.041,.048,.216,.017)
    for(const y of [.946,1.074])bar(a,brass,[x,y,.038],[x,y,.092],.009)
    bar(a,brass,[x,.936,.091],[x,1.084,.091],.013)
  }
  box(p,enamel,0,.512,0,.452,1.024,.039)
  box(p,enamel,0,2.096,0,.441,.133,.061)
  face(p,glass,0,1.528,-.011,.412,1.038)
  for(const x of [-.122,0,.122])box(p,ink,x,1.541,.011,.014,1.041,.013)
  for(const y of [1.25,1.715])box(p,ink,0,y,.015,.418,.015,.015)
  for(const y of [.171,.98,1.946])cyl(p,brass,s*.318,y,0,.013,.013,.11,8)
}
export function entrance(flank,bay,sash){
  for(const q of sash.slice(0,2))sashWindow(flank,...q)
  // Inner reveals are solid to stop the cellar reading as a paper-thin
  // facade in the view out toward the terrace from the window seats.
  for(const [a,b] of [[.276,.394],[1.509,2.312],[3.426,4.181]])
    masonry(flank,honey,(a+b)*.5,.748,-.092,b-a,2.45,.152)
  for(const [x,,w] of sash.slice(0,2)){
    masonry(flank,honey,x,-.11,-.094,w,.762,.148)
    masonry(flank,honey,x,1.883,-.094,w,.138,.148)
  }
  for(const [a,b] of [[.042,.187],[1.611,2.442]]){
    masonry(bay,honey,(a+b)*.5,.741,-.107,b-a,2.439,.189)
    obstacle(bay,(a+b)*.5,-.087,b-a,.233)
  }
  masonry(bay,honey,.899,1.89,-.105,1.424,.162,.171)
  for(const s of [-1,1]){
    for(const z of [-.192,-.024])box(bay,enamel,.899+s*.705,.655,z,.122,2.286,.062)
    box(bay,enamel,.899+s*.68,.655,-.095,.068,2.286,.194)
    door(bay,s)
  }
  box(bay,enamel,.899,1.724,-.092,1.449,.151,.242)
  box(bay,steel,.899,-.471,-.047,1.315,.019,.103)
  terraceBoard(bay)
  doorway(bay)
  string(bay,[-.102,2.188,.487],[.93,2.181,.54],.103)
  string(bay,[1.567,2.177,.538],[2.604,2.189,.478],.095)
  for(let j=0;j<3;j++)string(flank,[.187+1.36*j,2.18,.549],[1.547+1.36*j,2.18,.549],.066)
}
function shell(g){
  const wall=(m,x,z,w,d,size)=>{
    masonry(g,m,x,height*.5-.01,z,w,height+.046,d,size)
    hit(x,z,w,d,0,false)
  }
  // The gap beside the terrace sashes opens directly into the snug.
  wall(cream,.419,8.67,.162,3.61,1.756)
  wall(red,2.44,6.94,4.17,.16,1.756)
  wall(cream,4.46,9.08,.16,4.52,1.756)
  wall(plaster,1.625,10.389,2.54,.166)
  wall(plaster,2.81,10.71,.169,.646)
  wall(cream,4.514,11.293,.265,.199)
  masonry(g,plaster,3.63,2.283,10.55,1.64,.282,.336)
  // No service corridor behind the taps. The hall continues past
  // the end of the angled counter into the full-width inglenook room.
  const green=cream.clone()
  green.color.set(0x355448)
  wall(green,6.88,11.304,4.773,.176,1.756)
  wall(brick,11.494,11.306,4.676,.173)
  wall(green,13.791,13.813,.179,5.116,1.756)
  wall(cream,11.476,16.311,4.564,.177,1.756)
  wall(green,6.859,16.331,4.838,.208,1.756)
  wall(blockStone,9.727,11.923,.458,1.09)
  wall(blockStone,6.111,11.907,.368,1.037)
  for(const x of [6.111,9.727])for(const y of [.116,1.044,2.225])
    masonry(g,blockStone,x,y,11.92,x>8?.49:.402,.079,1.11)
  // High borrowed-light panes above the benches, within the deep wall
  // supporting the exterior raised walk. Keep the retaining wall solid.
  for(const [x,w] of [[10.777,1.354],[12.496,.838]]){
    const p=part(g,x,1.852,16.215,PI)
    box(p,ink,0,0,.006,w,.831,.018)
    for(const s of [-1,1]){
      box(p,ivory,s*w/2,0,.057,.076,.857,.117)
      box(p,ivory,0,s*.421,.057,w+.075,.048,.117)
      box(p,0x697582,s*w*.247,0,.021,w*.469,.755,.013)
      face(p,glass,s*w*.247,0,.037,w*.469,.755)
    }
    box(p,ivory,0,0,.043,.037,.8,.049)
    timber(p,fumed,0,-.455,.079,w+.148,.052,.247)
  }
  slabRoof(g,plaster,[[.33,6.875],[4.55,6.875],[4.55,11.263],[13.817,11.263],
    [13.817,16.387],[4.394,16.387],[2.735,14.733],[2.735,10.46],[.33,10.46]],height,.12)
  const beam=0x385044
  for(const x of [5.978,9.73]){
    box(g,beam,x,2.279,13.801,.219,.277,4.89)
    for(const y of [2.149,2.401])box(g,beam,x,y,13.802,.263,.017,4.89)
    box(g,ivory,x-.121,2.276,14.65,.066,.109,.364)
    box(g,lamp,x-.156,2.253,14.65,.008,.046,.329)
    box(g,0x144429,x-.162,2.306,14.729,.013,.012,.017)
  }
  for(const [x,z,d] of [[3.046,12.84,3.724],[9.545,13.871,4.714]]){
    cyl(g,ivory,x,2.356,z,.011,.011,d,6).rotation.x=PI/2
    for(let i=0;i<d-.1;i+=.566)box(g,ivory,x,2.381,z+i-d/2+.08,.032,.073,.019)
  }
}
function lighting(g){
  for(const [x,z,power] of [[3.746,12.057,.62],[3.809,14.029,.74],[5.55,12.275,.86],
      [5.42,14.638,1.15],[6.57,11.95,1.03],[7.75,11.95,1.1],[8.983,11.95,1.08],
      [7.076,14.869,.89],[8.852,14.342,.86],[10.773,12.641,.72],[12.002,14.103,.51],
      [10.502,15.292,.62],[2.45,8.87,.49],[3.67,10.013,.36]]){
    cyl(g,cast,x,2.416,z,.073,.073,.013,16)
    ring(g,steel,x,2.406,z,.057,.008,16)
    cyl(g,lamp,x,2.404,z,.047,.047,.009,16)
    light(g,x,2.268,z,power)
  }
  for(const [x,z] of [[5.463,13.408],[11.129,13.588]]){
    cyl(g,ivory,x,2.407,z,.083,.082,.023)
    cyl(g,ivory,x,2.379,z,.063,.072,.042)
    ring(g,ink,x,2.364,z,.065,.002)
    cyl(g,ivory,x,2.353,z,.023,.026,.015)
    cyl(g,0x9e1e14,x+.041,2.356,z,.003,.003,.006,6)
  }
}
export function cellar(parent){
  const g=part(parent,0,tapLevel,0)
  g.name='Mad Dog Brewery — cellar, taproom and snug'
  shell(g)
  lighting(g)
  servery(g)
  tapSeats(g)
  snug(g)
  floor(g)
}
