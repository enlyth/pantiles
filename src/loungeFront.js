// The tile-hung projecting bay is independent of the lower arcade. The
// existing white return on Linden Park Road is in greyLady.js.
import {box,bar,cyl,paint} from './core.js'
import {masonry,render,ivory,roofTile,pitched,stack,caption,wallFrame,elevation,pipe} from './masonry.js'
import {ink,mahogany,part,timber,fumed,brass,steel} from './pubJoinery.js'
import {shopRoom} from './shopRooms.js'
import {windowGlass,doorHandle} from './raggedFit.js'
import {label} from './camerasGraphics.js'
import {bill,logo} from './loungeArt.js'
import {loungeLevel as top,threshold} from './loungeFloor.js'
const tileRed=roofTile.clone()
tileRed.color.setRGB(2.14,.821,.481)
const black=paint(0x242425,.385),white=paint(0xf9f4e7,.52)
// From Linden Park Road the two tile-hung houses read as separate bays.
// The public steps to the lounge sit behind the lower, western one.
function upperBay(q,solid){
  const c=wallFrame(q,-3.5,3.318,9.502,3.318)
  const west=wallFrame(c,1.674,0,7,0),east=wallFrame(c,7,.131,c.len,.131)
  const side=wallFrame(c,0,-3.44,0,0)
  const pane=(a,windows,h,m=tileRed)=>{
    elevation(a,m,5.965,h,windows.map(w=>[...w,'carpet']),{scale:3.62,jamb:black})
    for(const [x,y,w,b] of windows){
      for(const s of [-1,1]){
        box(a,black,x+s*w*.5,y+b*.5,.013,.076,b+.089,.082)
        box(a,black,x,y+b*.5+s*b*.5,.009,w+.124,.065,.079)
      }
      box(a,black,x,y-.059,.056,w+.177,.072,.23)
    }
    bar(a,black,[-.027,h,.086],[a.len+.027,h,.086],.069)
  }
  pane(side,[[1.83,6.283,1.36,1.777]],8.069,render)
  const end=wallFrame(c,0,0,1.674,0)
  pane(end,[[.915,6.26,.908,1.712]],8.056,render)
  masonry(end,render,end.len/2,9.438,-.188,end.len,2.836,.282)
  masonry(side,render,side.len/2,9.445,-.11,side.len,2.815,.242)
  caption(end,'The Pantiles',.815,5.793,.112,1.625,.232,'#202627','#f0eddf',{style:'italic'})
  pane(west,[[2.516,6.476,1.187,1.821],[2.679,8.939,1.222,1.338]],10.778)
  pane(east,[[3.032,6.567,1.703,2.041],[3.049,9.233,1.34,1.713]],11.278)
  for(const [x,y,z,w,d,h] of [[.121,8.377,1.538,6.777,3.074,4.799],[6.508,8.655,-4.936,5.999,16.345,5.384]]){
    masonry(q,render,x,y,z,w,h,d)
  }
  // A short tile skirt projects over the fascia, stepped round the sash.
  for(const [x,w] of [[.891,1.786],[4.287,2.071]]){
    masonry(west,tileRed,x,6.269,.184,w,.094,.835,3.62).rotation.x=.893
  }
  masonry(west,tileRed,2.517,6.158,.269,1.47,.096,.617,3.62).rotation.x=.777
  pipe(east,.112,2.124,11.25,.152)
  // Continuous soffit, offset fascias and the three white square piers
  // replace the regular colonnade and roof rail in front of the restaurant.
  box(c,white,6.503,5.778,-1.689,13.01,.41,3.617)
  for(const [a,copy] of [[west,'La Casa Vecchia'],[east,'Restaurant and Bar']]){
    box(a,white,a.len/2,5.795,.062,a.len,.395,.173)
    caption(a,copy,a.len*.5,5.788,.155,a.len-.451,.323,'#f7f3e8','#221f1b',
      {border:false,style:a===west?'italic':'normal',font:a===west?'Georgia':'Arial'})
    for(const u of [.48,a.len-.49])box(a,black,u,5.798,.169,.122,.249,.053)
  }
  for(const [x,w] of [[-3.299,.402],[3.453,.401],[9.337,.332]]){
    box(q,white,x,3.792,3.282,w,3.597,.398)
    box(q,black,x,2.194,3.282,w+.047,.433,.441)
    solid(x,3.282,w+.045,.44)
  }
  // Leave the stage below the roof and the stairwell clear.
  masonry(q,render,0,9.889,-6.496,7.002,1.817,13.01)
  pitched(q,-3.498,3.387,3.52,3.387,10.833,16.397,2.337,tileRed)
  pitched(q,3.52,3.475,9.51,3.475,11.326,16.475,2.117)
  stack(q,3.097,11.083,1.299,.68,1.41,1)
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
  upperBay(q,solid)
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
}
