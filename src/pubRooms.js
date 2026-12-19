import {coverRect} from './shelter.js'
// The three connected public rooms of the Sussex Arms. Door positions
// follow the existing exterior mesh. See data/sussex/interior.md for the
// photographs used to estimate the furnishings and floor plan.
import * as T from 'three'
import {PI,mesh,box,cyl,paint,bar,random,pbr} from './core.js'
import {part,light,art,label,text,brass,ink,elm,mahogany,fumed,turned,
  timber,obstacle,resetFloor,floor,string,pendant,sconce} from './pubJoinery.js'
import {chesterfield,stool,dining,coffee,printFrame,
  menu,locker,extinguisher} from './pubFurniture.js'
import {wcStair,forumStair} from './pubStairs.js'
import {wcFlight} from './pubFloor.js'
import {servery} from './pubServery.js'
import {fireside} from './pubFire.js'
import {noticeboard,pin,handbills} from './pubGigs.js'

const cream=0xd9cfb5
const main=0x41484c,slate=0x41514f
const pewter=paint(0x343536,.55,.15)
const oak=paint(0x997856,.64)
const ceiling=pbr('white_plaster_02',0xb3b5c1,.031)

function rail(g,x,w,dado,m,painted){
  if(w<.002)return
  const n=Math.max(1,Math.round(w/.155))
  if(painted)box(g,m,x,dado/2,.019,w,dado,.028)
  else for(let i=0;i<n;i++){
    const u=x-w/2+(i+.5)*w/n
    timber(g,m,u,dado*.504,.021,w/n-.004,dado,.029,0,i)
    box(g,0x281e19,u-w/n*.49,dado*.51,.021,.009,dado,.009)
  }
  for(const [y,thick,d] of [[.068,.136,.062],[.144,.016,.056],[dado-.027,.067,.053],[dado+.018,.033,.072]]){
    if(painted)box(g,m,x,y,d/2,w,thick,d)
    else timber(g,m,x,y,d/2,w,thick,d)
  }
  box(g,0x2e241c,x,.012,.039,w,.024,.059)
}
function framedWindow(g,x,y,w,h){
  const a=part(g,x,y,0)
  for(const s of [-1,1]){
    box(a,cream,s*(w/2+.042),h/2,.021,.087,h+.153,.059)
    box(a,0xb8b09a,s*(w/2+.072),h/2,.047,.027,h+.183,.035)
    box(a,cream,s*(w/2+.013),h/2,-.033,.025,h,.107)
  }
  box(a,cream,0,h+.037,.031,w+.194,.081,.077)
  box(a,cream,0,-.038,.042,w+.221,.065,.187)
  box(a,cream,0,-.005,.046,w+.243,.021,.21)
  // Centre catch above the meeting rail, seen from inside.
  box(a,brass,0,h/2,-.069,.089,.03,.034)
  bar(a,brass,[.02,h/2,-.051],[-.045,h/2+.013,-.043],.007)
}
function radiator(p,x,h,w){
  const a=part(p,x,.104,.111)
  box(a,pewter,0,h/2,-.011,w,h,.057)
  const n=Math.ceil(w/.055)
  for(let i=0;i<n;i++){
    const dx=(i/(n-1)-.5)*(w-.032)
    box(a,0x474844,dx,h/2,.029,.032,h-.009,.057)
    box(a,pewter,dx,h/2,.046,.019,h,.045)
  }
  for(const s of [-1,1]){
    bar(a,pewter,[s*w/2,.05,0],[s*(w/2+.067),.05,0],.022)
    cyl(a,brass,s*(w/2+.052),-.014,0,.011,.011,.16)
    cyl(a,cream,s*(w/2+.052),.078,0,.023,.021,.046)
  }
}
// Wall faces look into the room. Windows reuse the exterior sashes and
// real reveals. Each interval underneath receives its own dado and trim.
function wall(g,w,h,holes=[],color=main,wood=fumed,dado=1.045){
  let left=-w/2
  const paintwork=wood===oak||wood===slate
  const end=(x,y=0)=>{
    const width=x-left
    if(width>.001){
      box(g,color,(x+left)/2,(h+y)/2,.001,width,h-y,.015)
      if(y===0)rail(g,(left+x)/2,width,dado,wood,paintwork)
    }
    left=x
  }
  for(const [u,b,width,height,style] of holes){
    end(u-width/2)
    if(b>.01){
      rail(g,u,width,b-.047,wood,paintwork)
      framedWindow(g,u,b,width,height)
      if(style==='rad')radiator(g,u,b-.23,width-.008)
    }else{
      for(const s of [-1,1]){
        timber(g,mahogany,u+s*(width/2+.052),height/2,.047,.108,height,.094)
        timber(g,elm,u+s*(width/2+.086),height/2,.08,.024,height,.055)
      }
      timber(g,mahogany,u,height+.059,.036,width+.213,.117,.09)
    }
    end(u+width/2,b+height)
  }
  end(w/2)
  timber(g,fumed,0,h-.04,.052,w,.096,.089)
}
function screenDoor(g,x,y,width,height){
  const a=part(g,x,y,-.077)
  box(a,slate,0,height/2,0,width,height,.071)
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const h=[.821,.649,.438][i],t=[.564,1.426,2.077][i]
    for(const v of [-1,1]){
      box(a,0x495956,s*.214+v*.164,t,.047,.025,h,.027)
      box(a,0x495956,s*.214,t+v*h/2,.047,.344,.025,.027)
    }
  }
  // The other face is the six-panel door above the lane steps in sussex.js.
  // Match the exterior latch side and height, leaving the panels unmarked.
  box(a,brass,-.421,.869,.052,.066,.202,.037)
  bar(a,brass,[-.421,.908,.07],[-.421,.908,.142],.018)
  bar(a,brass,[-.421,.908,.142],[-.247,.903,.144],.016)
  cyl(a,ink,-.421,.833,.071,.008,.008,.004,12).rotation.x=PI/2
  box(a,ink,-.421,.82,.071,.009,.021,.004)
  for(const h of [.24,1.25,2.25])cyl(a,brass,.503,h,.047,.011,.011,.108,10)
}

function shell(g){
  // Front, lane, party wall and hearth wall.
  const entrance=part(g,0,0,-.219,PI)
  wall(entrance,7.36,2.77,[[-2.468,1.008,1.313,1.60,'rad'],[0,0,1.459,2.382],[2.468,1.008,1.313,1.6,'rad']])
  const lane=part(g,-3.681,0,-6,PI/2)
  wall(lane,11.575,2.77,[[-4.64,.864,.968,1.639],[ -.322,.856,.88,1.639,'rad'],
    [1.57,0,1.03,2.49],[3.528,.856,1.284,1.639]],main)
  screenDoor(lane,1.57,0,1.02,2.49)
  const side=part(g,3.681,0,-6,-PI/2)
  // Finish the dado either side of the descending stair. A rail carried
  // uninterrupted along the long wall would stick into the headspace.
  for(const [a,b] of [[-5.787,-2.91],[1.777,5.787]]){
    wall(part(side,(a+b)/2),b-a,2.77,[],slate,elm,1.113)
  }
  const rear=part(g,0,0,-11.781)
  wall(rear,7.361,2.77,[[.42,0,1.32,2.22]],main)
  // The opening into the annexe slopes down 54 mm through the reveal.
  const sill=box(rear,mahogany,.42,-.072,-.221,1.425,.084,.513)
  sill.rotation.x=-.132
  for(const s of [-1,1]){
    timber(rear,mahogany,.42+s*.658,1.086,-.131,.047,2.31,.52)
    timber(entrance,mahogany,s*.714,1.197,-.097,.034,2.4,.275)
  }
  timber(rear,mahogany,.42,2.189,-.127,1.35,.076,.462)
  const garden=art('garden',368,83,(c,w,h)=>{
    c.fillStyle='#234039';c.fillRect(0,0,w,h)
    c.strokeStyle='#bca373';c.lineWidth=2;c.strokeRect(5,5,w-10,h-10)
    text(c,'G A R D E N',w/2,44,35,w-39,'#f4e4bf')
  })
  box(rear,mahogany,.42,2.426,.048,.614,.157,.038)
  label(rear,garden,.42,2.426,.068,.579,.133)
  timber(entrance,mahogany,0,2.361,-.082,1.465,.067,.293)
  // Keep the lobby through-view. A low framed coir mat sits over the
  // opening sill without creating a step between the two floors.
  const mat=art('welcome',384,240,(c,w,h)=>{
    c.fillStyle='#6e5131';c.fillRect(0,0,w,h)
    const r=random(519)
    for(let i=0;i<7800;i++){
      c.fillStyle=r()<.5?'#b08853':'#4b3621'
      c.fillRect(r()*w,r()*h,1+r()*4,1)
    }
    c.strokeStyle='#38281a';c.lineWidth=7;c.strokeRect(5,5,w-10,h-10)
    text(c,'THE SUSSEX ARMS',w/2,108,35,w-46,'#32241b')
    text(c,'•  SUSSEX MEWS  •',w/2,152,19,w-108,'#32241b')
  })
  box(g,0x2d231b,0,.003,.113,1.32,.008,.833)
  label(g,mat,0,.008,.113,1.286,.796).rotation.x=-PI/2
  box(g,ceiling,0,2.848,-6,7.612,.169,11.793)
  for(const z of [-.548,-2.193,-4.027,-6.037,-8.166,-10.16,-11.72]){
    timber(g,fumed,0,2.676,z,7.54,.205,.164,0,Math.round(-z))
    box(g,0x262021,0,2.585,z,7.511,.021,.171)
  }
  timber(g,fumed,.572,2.659,-6,.197,.22,11.61)
  timber(g,fumed,2.116,2.703,-6,.136,.142,11.62)
  string(entrance,[1.698,.97,.09],[1.702,2.692,.09],0)
  string(entrance,[1.697,2.692,.092],[3.29,2.692,.092])
  string(entrance,[3.29,2.692,.091],[3.29,.991,.091],0)
  string(entrance,[3.29,1.117,.094],[3.665,1.117,.094])
  sconce(entrance,1.329,1.997,.011)
  return {entrance,lane,side,rear}
}


// A velvet rope clips into the two newels beside the top landing.
// Work face-on, with the middle of the opening at x=0.
function forumRope(g){
  const half=.466,low=.675,sag=.162,hang=.594
  const height=x=>low+sag*(x/half)**2
  const path=new T.QuadraticBezierCurve3(
    new T.Vector3(-half,low+sag,0),new T.Vector3(0,low-sag,0),new T.Vector3(half,low+sag,0))
  mesh(g,new T.TubeGeometry(path,32,.023,12),paint(0xaf1833,.91))
  for(const s of [-1,1]){
    // Round eye plate, ring and the angled metal socket on each end.
    bar(g,brass,[s*.585,.888,0],[s*.572,.888,0],.036,16)
    mesh(g,new T.TorusGeometry(.025,.006,7,20),brass,s*.554,.888,0)
    const clip=part(g,s*half,low+sag,0)
    clip.rotation.z=-s*Math.atan(half/(2*sag))
    cyl(clip,brass,0,.025,0,.026,.022,.066)
    for(const y of [-.005,.006,.054])cyl(clip,brass,0,y,0,.028,.028,.005)
    mesh(clip,new T.TorusGeometry(.018,.005,7,18),brass,0,.074,0,PI/2)
    const x=s*.137
    for(const z of [-.017,.017])bar(g,ink,[x,height(x),z],[x,hang,z],.006)
    mesh(g,new T.TorusGeometry(.024,.005,6,16),brass,x,height(x),0,PI/2)
  }
  return hang
}

// The separate Forum stair in the parlour.
function basement(g){
  const gate=part(g,3.461,0,-13.524)
  obstacle(gate,0,.089,1.985,2.953)
  forumStair(gate)
  const post=(x,z)=>{
    const k=part(gate,x,0,z)
    timber(k,fumed,0,.469,0,.117,.942,.117)
    for(const [y,s] of [[.098,.141],[.821,.151],[.936,.166]])timber(k,mahogany,0,y,0,s,.055,s)
    turned(k,mahogany,0,.944,0,[[.074,0],[.057,.047],[.042,.051],[.062,.082],[.071,.112],[.06,.153],[.036,.177],[0,.186]],12)
  }
  const rail=(x,z,w,angle)=>{
    const k=part(gate,x,0,z,angle)
    timber(k,mahogany,0,.897,0,w,.072,.081)
    timber(k,fumed,0,.096,0,w,.066,.064)
    const n=Math.round(w/.138)
    for(let i=1;i<n;i++)turned(k,fumed,(i/n-.5)*w,.113,0,
      [[.024,0],[.024,.152],[.035,.179],[.012,.275],[.022,.392],[.021,.561],[.033,.593],[.019,.641],[.022,.768]],7)
  }
  for(const z of [-1.241,.002,1.28])post(-.899,z)
  post(.897,-1.241)
  rail(-.899,-.6195,1.243,PI/2)
  rail(-.001,-1.241,1.796,0)
  const opening=part(gate,-.899,0,.641,-PI/2)
  const hang=forumRope(opening)
  // Small painted county pointers in the older gallery view.
  for(const z of [-.55,-.21])timber(gate,fumed,-.945,.864,z,.036,.198,.042)
  for(const [i,word] of ['SUSSEX','KENT'].entries()){
    const a=part(gate,-.965,.92-i*.108,-.417+i*.097,-PI/2)
    timber(a,mahogany,0,0,0,.642,.096,.017)
    const t=art('sign-'+i,480,72,(c,w,h)=>{
      c.fillStyle='#6d4526';c.fillRect(0,0,w,h)
      text(c,i?'KENT    →':'←    SUSSEX',w/2,38,51,w-42,'#f5dfb8','Georgia','normal')
    })
    label(a,t,0,0,.011,.629,.089)
  }
  const forum=art('forum-placard',294,374,(c,w,h)=>{
    c.fillStyle='#171615';c.fillRect(0,0,w,h)
    text(c,'THE',w/2,47,24,147,'#f3ddc5','sans-serif')
    text(c,'FORUM',w/2,101,71,w-9,'#fff2dd','sans-serif',900)
    text(c,'B A S E M E N T',w/2,147,26,w-18,'#edc99b','sans-serif')
    for(let i=0;i<6;i++){
      c.fillStyle='#dbad6d'
      c.fillRect(31+i*18,188+i*17,w-62-i*36,8)
    }
    text(c,'LIVE MUSIC',w/2,328,28,w-25,'#f6f2df','sans-serif')
  })
  const sign=part(opening,0,hang-.174,0)
  box(sign,ink,0,0,0,.316,.392,.021)
  label(sign,forum,0,0,.011,.305,.381)
  for(const s of [-1,1])bar(sign,brass,[s*.137,.174,-.02],[s*.137,.174,.021],.009,12)
}
function annexe(p){
  const g=part(p,0,-.112,0)
  const rear=part(g,1.63,0,-15.081)
  const side=part(g,-1.261,0,-13.65,PI/2)
  const end=part(g,4.521,0,-13.65,-PI/2)
  const front=part(g,1.63,0,-12.012,PI)
  const paint=0x8e8871
  wall(rear,5.80,2.452,[[-1.403,.711,1.054,1.428,'rad'],[1.697,.711,1.054,1.428]],paint,oak,.864)
  wall(side,3.082,2.45,[[-.844,0,.946,2.167],[.629,.683,.769,1.497]],paint,oak,.864)
  wall(end,3.08,2.45,[],paint,oak,1.17)
  wall(front,5.81,2.451,[[1.21,0,1.32,2.278]],paint,oak,.88)
  box(front,0x95846a,-2.612,1.298,-.074,.94,3.18,.142)
  // Chamfer where the Exchange wall returns behind the stair.
  const liner=part(g,3.961,0,-12.845,-2.156)
  const brick=pbr('brick_wall_006',0xffffff,.525)
  brick.color.setRGB(1.48,1.751,1.982)
  box(liner,brick,0,1.485,.014,2.202,3.377,.161)
  timber(liner,fumed,0,1.043,.118,2.076,.073,.063)
  noticeboard(liner,.029,1.699,.128,1.094,['hollow','clobber','trad','loose','doom'])
  printFrame(end,-.706,1.777,.644,.813,9)
  light(liner,0,2.114,.434,.341)
  for(const s of [-1,1]){
    box(side,slate,-.844+s*.468,1.061,-.108,.057,2.217,.246)
    box(side,cream,-.844+s*.503,1.086,-.012,.067,2.194,.037)
  }
  box(side,slate,-.844,2.13,-.132,.966,.076,.244)
  box(side,0x796a57,-.844,-.014,-.144,1.051,.044,.331)
  // Two button backs, low table and high green roof linings match the
  // two adjoining hipped roofs. Preserve the passage to the back steps.
  chesterfield(g,-.797,-14.194,1.46,PI/2)
  chesterfield(g,1.881,-14.087,1.651,-PI/2)
  coffee(g,.551,-14.089,.653,1.23)
  pin(rear,'doom',-.383,1.749,.021,.572,.04)
  pin(rear,'hollow',.08,1.569,.024,.317,-.059)
  pin(rear,'trad',.095,2.054,.018,.282,.111)
  handbills(g,'loose',.557,.465,-14.112,.08)
  printFrame(rear,-2.305,1.907,.506,.33,8)
  printFrame(rear,-2.305,1.396,.478,.357,12)
  pin(front,'clobber',.084,1.687,.022,.634,-.034)
  printFrame(front,-1.947,1.682,.794,1.051,2)
  locker(g,2.585,-14.744,.524,1.965,-PI/2)
  basement(g)
  carving(g)
  pendant(g,.62,-13.531,2.095,3.188,2.34)
  pendant(g,3.267,-13.772,2.15,3.192,1.78)
  sconce(rear,2.549,1.947,.015)
  const overdoor=art('rear-exit',294,89,(c,w,h)=>{
    c.fillStyle='#316154';c.fillRect(0,0,w,h)
    text(c,'GARDEN   →',w/2,46,46,w-16,'#f0efdb','sans-serif')
  })
  box(front,ink,1.21,2.375,.084,.629,.156,.04)
  label(front,overdoor,1.21,2.375,.106,.607,.145)
  return g
}
function mainRoom(g,{entrance,lane,side,rear}){
  // Two short leather sofas wrap the bay on the right as you enter.
  // Keep the table low and the walk in from the lobby clear.
  chesterfield(g,-3.176,-1.326,1.865,PI/2)
  coffee(g,-2.139,-1.297,.746,1.244)
  chesterfield(g,3.142,-1.418,1.847,-PI/2)
  chesterfield(g,1.951,-2.107,1.424)
  coffee(g,2.131,-1.115,.761,.578)
  // Keep the sliver behind the counter closed at the chimney breast.
  obstacle(g,3.046,-2.751,1.188,.247)
  for(const [i,z] of [-3.163,-4.961,-6.54].entries()){
    dining(g,-2.762,z,.766)
    if(i===0){
      stool(g,-2.62,z+.609,.47,.209,true,-2.974)
      stool(g,-2.858,z-.618,.468,.219,true,.227)
    }else if(i===1){
      // Pull the occupied stools out to leave knee room either side of
      // the pedestal. Their centre line is also the guests' eyeline.
      stool(g,-2.546,z+.601,.47,.209,true,-2.797)
      stool(g,-2.978,z-.601,.468,.219,true,.345)
    }else{
      stool(g,-2.238,z+.324,.47,.209,true,-.14)
      stool(g,-2.836,z-.558,.468,.219,true,.215)
    }
  }
  locker(g,-3.411,-2.998,.68,1.826,PI/2)
  locker(g,-3.411,-4.735,.68,1.826,PI/2)
  printFrame(lane,-3.585,1.681,.36,.46,7)
  printFrame(lane,-1.246,2.198,.568,.411,3)
  printFrame(lane,-2.138,1.821,.661,.743,13)
  printFrame(entrance,3.411,1.822,.352,.662,9)
  printFrame(entrance,-1.174,1.817,.463,.665,1)
  pin(side,'doom',4.892,1.82,.019,.554,-.023)
  pin(side,'loose',5.384,1.684,.024,.391,.056)
  handbills(g,'clobber',2.124,.465,-1.116,.26)
  sconce(lane,-3.763,1.962)
  sconce(lane,.921,1.989)
  string(lane,[-5.575,1.148,.082],[-5.575,2.581,.082],0)
  string(lane,[-5.575,2.581,.082],[-3.968,2.581,.082])
  string(lane,[-3.968,2.581,.082],[-3.968,1.132,.082],0)
  string(lane,[-3.968,1.132,.082],[-1.088,1.132,.082])
  string(lane,[-3.786,2.586,.08],[-.811,2.586,.08])
  string(lane,[-.877,2.571,.082],[.267,2.571,.082])
  menu(entrance,1.129,.878)
  pin(entrance,'hollow',1.05,1.45,.025,.304,-.069)
  pin(entrance,'trad',1.367,1.364,.029,.245,.088)
  extinguisher(entrance,1.503,.412)
  sconce(entrance,-1.528,1.884)
  pendant(g,2.364,-1.199,2.114,2.765,1.25)
  // Left of the stocked hearth. A pair of reading seats leaves an aisle
  // around the coffee table from either end.
  chesterfield(g,-3.146,-9.424,1.966,PI/2)
  chesterfield(g,-.883,-10.353,1.562,-PI/2)
  coffee(g,-1.873,-9.838,.697,1.042)
  fireside(g,rear,side)
  // Two seats by the garden door, clear of the turn onto the WC stair.
  dining(g,2.827,-10.91,.848)
  stool(g,2.175,-11.042,.47,.209,true,1.31)
  stool(g,3.061,-10.292,.47,.209,true,-2.78)
  printFrame(rear,2.881,1.806,.847,.608,5)
  printFrame(lane,2.513,1.853,.582,.437,10)
  pin(lane,'loose',4.69,1.821,.02,.467,-.054)
  pin(lane,'hollow',5.023,1.511,.024,.276,.08)
  sconce(lane,5.365,1.922)
  // The new partition crosses the long axis of the counter at its
  // rear. Leave a path from the hearth to the stair on its far side.
  wcStair(g)
  printFrame(side,-3.712,1.822,.772,.578,14)
  sconce(side,-3.581,2.296,.025)
  extinguisher(rear,-.423,.586)
}
function boundaries(g){
  for(const s of [-1,1]){
    obstacle(g,s*3.792,-6,.309,12.063)
    obstacle(g,s*2.283,-.107,3.189,.335)
    obstacle(g,s*1.033,.75,.149,1.441)
    obstacle(g,s*.831,1.407,.514,.174)
    obstacle(g,s*.708,1.092,.169,.785,-s*.278)
  }
  // Lane threshold, veranda bench and inner service entrance.
  obstacle(g,-3.95,-7.57,.485,1.151)
  obstacle(g,-2.042,.376,1.609,.491)
  // West wall and aperture through to the annexe.
  obstacle(g,-2.068,-11.897,3.764,.363)
  obstacle(g,2.438,-11.897,2.801,.363)
  obstacle(g,1.63,-15.197,6.235,.295)
  obstacle(g,4.635,-13.645,.318,3.357)
  obstacle(g,4.278,-12,.886,.386)
  obstacle(g,-1.371,-12.143,.314,.456)
  obstacle(g,-1.371,-14.279,.314,2.047)
  // The exit leaf is hooked open over the return of the landing.
  obstacle(g,-1.917,-13.344,.962,.107,-.193)
  obstacle(g,-1.734,-14.745,.586,.842)
  obstacle(g,-1.976,-14.697,.09,.952)
  obstacle(g,-2.312,-14.393,.754,.13)
  obstacle(g,-1.674,-14.127,.651,.107)
}
// Map the walls and fitted bar rather than drawing a solid block over
// the path through the building.
export function pubPlan(footprints){
  const rect=(l,r,t,b)=>footprints.push([[l,t],[r,t],[r,b],[l,b]])
  rect(-30.4,-18.4,62.9,63.28)
  rect(-30.4,-18.4,70.32,70.7)
  rect(-18.8,-18.4,62.9,66.1)
  rect(-18.8,-18.4,67.5,70.7)
  rect(-30.4,-30.02,62.9,65.72)
  rect(-30.4,-30.02,67.04,70.7)
  rect(-33.7,-30.4,62.06,62.47)
  rect(-33.7,-33.31,62.06,68.28)
  rect(-33.7,-31.692,67.91,68.28)
  rect(-30.733,-30.4,67.91,68.28)
  rect(-27.25,-21.02,64.243,66.43)
  rect(-27.43,-27.224,64.24,65.78)
}
export function pubRooms(p){
  // The walk map shows the walls only. Both wings have continuous roofs.
  coverRect(p,-3.9,3.9,-12,0)
  coverRect(p,-1.48,4.74,-15.3,-12)
  resetFloor()
  const g=part(p,0,-.058,0)
  boundaries(g)
  const frames=shell(g),back=annexe(p)
  mainRoom(g,frames)
  servery(g)
  const {left,top,bottom}=wcFlight
  floor(g,-3.729,left,-11.789,.012)
  floor(g,left,3.731,-11.789,top)
  floor(g,left,3.731,bottom,.012)
  floor(back,-1.297,2.575,-15.123,-11.996)
  floor(back,2.575,4.562,-15.123,-14.755)
}

// The carved spotted giraffe standing beside the newel appears in both
// of the earlier wide photographs of this small room.
function carving(g){
  const a=part(g,3.813,.003,-14.855,-1.831)
  const spotted=art('spots',218,236,(c,w,h)=>{
    c.fillStyle='#c6a064';c.fillRect(0,0,w,h)
    const r=random(39)
    for(let i=0;i<8;i++)for(let j=0;j<7;j++){
      const x=(i+r()*.31)*w/8,y=(j+r()*.34)*h/7
      c.fillStyle=['#805227','#87592c','#926737'][Math.floor(r()*3)]
      c.beginPath();c.ellipse(x,y,8+r()*4,12+r()*3,r()*.67,0,2*PI);c.fill()
    }
  })
  const sphere=new T.SphereGeometry(1,12,7)
  const brown=0x8a5b2e
  const oval=(m,x,y,z,w,h,d)=>mesh(a,sphere,m,x,y,z).scale.set(w,h,d)
  timber(a,fumed,0,.027,.01,.281,.053,.584)
  for(const s of [-1,1])for(const t of [-1,1]){
    const leg=part(a,s*.056,.322,t*.183)
    leg.rotation.x=-.056*t
    cyl(leg,brown,0,0,0,.021,.038,.561,7)
    cyl(leg,ink,0,-.251,0,.029,.024,.041,8)
  }
  oval(0xbb9051,0,.671,0,.103,.154,.298)
  const neck=new T.CylinderGeometry(.046,.096,1.019,11)
  const uv=neck.attributes.uv,rect=spotted.geo.attributes.uv
  for(let i=0;i<uv.count;i++){
    uv.setXY(i,rect.getX(0)+(rect.getX(1)-rect.getX(0))*uv.getX(i),
      rect.getY(2)+(rect.getY(0)-rect.getY(2))*uv.getY(i))
  }
  mesh(a,neck,spotted.m,0,1.211,.225).rotation.x=.104
  bar(a,brown,[0,.811,.098],[0,1.715,.24],.026,6)
  for(const s of [-1,1]){
    oval(brown,s*.087,1.819,.282,.061,.03,.021)
    bar(a,brown,[s*.024,1.808,.241],[s*.041,1.933,.22],.012)
    oval(brown,s*.041,1.935,.218,.021,.021,.021)
  }
  oval(0xba8745,0,1.762,.331,.082,.091,.143)
  oval(0xb7854b,0,1.718,.431,.061,.058,.091)
  for(const s of [-1,1])oval(ink,s*.077,1.787,.361,.012,.014,.011)
}
