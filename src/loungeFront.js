// The tile-hung projecting bay is independent of the lower arcade. The
// existing white return on Linden Park Road is in greyLady.js.
import {box,bar,cyl,paint} from './core.js'
import {masonry,render,ivory,roofTile,pitched,stack,wallFrame,elevation,pipe} from './masonry.js'
import {ink,mahogany,part,timber,fumed,brass,steel} from './pubJoinery.js'
import {shopRoom} from './shopRooms.js'
import {windowGlass,doorHandle} from './raggedFit.js'
import {label} from './camerasGraphics.js'
import {bill,logo} from './loungeArt.js'
import {loungeLevel as top,threshold} from './loungeFloor.js'
const tileRed=roofTile.clone()
tileRed.color.setRGB(1.032,.555,.373)
const black=paint(0x242425,.385),white=paint(0xf9f4e7,.52)
function upperBay(q){
  const a=wallFrame(q,-3.494,3.508,3.487,3.508)
  elevation(a,tileRed,6.534,10.746,[
    [3.527,6.918,1.721,1.934],[3.541,9.272,1.251,1.326]
  ],{scale:2.73,jamb:render})
  masonry(a,tileRed,3.494,8.635,-.341,6.968,4.213,.27,2.73)
  for(const s of [0,1])masonry(a,tileRed,s*6.936+.029,8.634,-1.907,.103,4.217,3.808,2.73)
  for(const [x,y,len] of [[3.527,6.891,1.883],[3.541,9.238,1.464]]){
    box(a,black,x,y,.085,len,.078,.168)
  }
  pipe(a,.349,6.514,10.734)
  box(a,ivory,3.498,10.726,.081,7.102,.122,.127)
  bar(a,ink,[-.043,10.724,.185],[7.056,10.724,.185],.082)
  // Only the void above the ceiling is filled. The stage volume beneath
  // remains open for baked lighting as well as walking.
  masonry(q,render,-.024,9.889,-4.966,7.022,1.817,16.068)
  pitched(q,-3.667,3.565,3.52,3.565,10.833,16.51,2.337)
  stack(q,-3.175,11.987,-4.451,1.142,2.022,3)
}
function foldedLeaf(g){
  // Fixed open, lying flat alongside the near jamb.
  const p=part(g,1.186,threshold,.144)
  box(p,black,0,1.304,0,1.389,2.608,.061)
  for(const s of [-1,1]){
    timber(p,fumed,.631*s,1.306,.033,.112,2.584,.029)
    for(const j of [0,1]){
      const y=j?1.767:.532,h=j?1.284:.586
      box(p,mahogany,s*.279,y,.033,.511,h,.019)
      box(p,black,s*.279,y,.046,.442,h-.083,.019)
    }
  }
  for(const y of [.139,.967,2.511])timber(p,fumed,0,y,.041,1.234,.113,.035)
  for(const [id,x,y] of [[0,-.273,1.895],[1,.282,1.806],[2,-.275,1.444]])bill(p,x,y,.057,.255,id,true)
  doorHandle(p,-.597,1.077,.058)
  for(const y of [.214,1.11,2.42])cyl(p,brass,.681,y,-.008,.015,.015,.139,8)
}
export function frontage(room){
  const {solid}=room,q=part(room.g,0,-top,0)
  upperBay(q)
  // The neighbouring restaurant is visible through this pane, but is
  // separate from the street entrance to the music venue.
  const restaurant=part(q,-1.186,2.054,-.107)
  shopRoom(restaurant,{name:'La Casa Vecchia',number:70,seed:72,width:4.489,height:3.442,
    depth:3.794,openings:[[-2.083,2.098]]})
  const e=part(q,0,threshold,0)
  masonry(e,render,-1.054,.148,-.136,4.923,1.139,.319)
  masonry(e,render,0,3.524,-.168,6.991,.816,.337)
  for(const [x,w] of [[-3.31,.395],[1.397,.934],[3.355,.284]]){
    masonry(e,render,x,1.531,-.109,w,3.882,.273)
    box(e,ink,x,.151,.052,w+.019,.432,.081)
    box(e,ivory,x,2.988,.072,w+.025,.247,.101)
    box(e,white,x,3.122,.088,w+.043,.084,.173)
  }
  const pane=part(e,-1.12,1.88,-.029)
  windowGlass(pane,0,0,0,4.078,2.309)
  for(const s of [-1,1]){
    box(pane,black,0,s*1.163,.042,4.201,.133,.188)
    box(pane,black,2.026*s,0,.053,.112,2.309,.174)
    box(pane,black,.896*s,0,.067,.049,2.308,.093)
    box(pane,ink,0,s*1.079,.053,4.092,.029,.099)
  }
  box(pane,black,0,.708,.061,4.108,.073,.131)
  timber(pane,fumed,0,-1.231,.082,4.251,.101,.353)
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    const b=part(pane,.114+i*.266,-.161-j*.386,-.033)
    bill(b,0,0,0,.242,(i+j*3+1)%6,true)
  }
  for(let i=0;i<3;i++)bar(pane,steel,[.114+i*.266,-.722,-.038],[.114+i*.266,.698,-.038],.003,5)
  for(const x of [1.873,3.248]){
    box(e,black,x,1.516,.002,.103,3.027,.269)
    box(e,white,x+(x<2?-.093:.093),1.452,.077,.059,2.896,.103)
  }
  box(e,black,2.563,2.878,.014,1.346,.589,.202)
  logo(e,2.563,2.877,.118,1.324,.423)
  box(e,brass,3.389,1.62,.087,.184,.149,.056)
  label(e,'72',3.389,1.62,.119,.166,.124,'#18191a','#eee4bd','bold','Georgia')
  foldedLeaf(q)
  solid(-.838,.054,5.391,.344)
  solid(1.201,.184,1.428,.148)
  solid(3.353,.023,.348,.286)
  // Match the existing colonnade without overlapping its decorative rails.
  box(e,white,0,3.362,.018,6.998,.44,.181)
  logo(e,-.622,3.363,.119,3.16,.389,true)
  box(e,black,0,3.107,.033,6.951,.078,.231)
  logo(q,-.124,6.324,3.561,2.422,.218,true)
}
