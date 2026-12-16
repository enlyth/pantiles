import * as T from 'three'
import {pavement} from './paving.js'
import {group,box,cyl,mesh,bar,place,PI,pbr,random,lerp} from './core.js'
import {hit,disc,ground,lower} from './ground.js'
import {railing,planter} from './furniture.js'
import {wallFrame,elevation,masonry,cornice,caption,stack,pipe,iron,lead,dark,ivory,honey,blockStone,roofTile,wallTile,slabRoof,pitched} from './masonry.js'
import {plank} from './timber.js'
import {lampBracket,downlight} from './mewsDetails.js'

// Cellar of the former Gloster Tavern. The camera looking back north-west
// out of Coach and Horses Passage sees the opposite high wall and railing.
// Separate stair flights serve the raised landing and the sunken terrace.
const worn=pbr('brick_wall_07',0xc5b7a9,.81)
const setts=pavement(pbr('brick_pavement_04',0xcfc7bc,.63),'brick_pavement_04')
setts.color.multiplyScalar(1.74)
function rail(g,x,z,X,Z,y,wall=false){
  const l=Math.hypot(X-x,Z-z),a=-Math.atan2(Z-z,X-x)
  const p=place(g,group(),(x+X)/2,y,(z+Z)/2,a)
  place(p,railing(l),0,.025,0)
  if(wall){
    masonry(p,worn,0,-.47,0,l+.01,.934,.273,1.49)
    masonry(p,blockStone,0,-.011,0,l+.065,.086,.304)
  }
  hit((x+X)/2,(z+Z)/2,l+.046,.162,a,false)
}
function slopeRail(g,x,z,X,Z,y,Y){
  const n=Math.ceil(Math.hypot(X-x,Z-z)/.136)
  const at=(k,h)=>[lerp(x,X,k),lerp(y,Y,k)+h,lerp(z,Z,k)]
  for(const h of [.143,.81])bar(g,iron,at(0,h),at(1,h),h>.5?.029:.015)
  for(let i=0;i<=n;i++){
    const t=i/n,major=i===0||i===n||i===Math.round(n/2)
    bar(g,iron,at(t,-.055),at(t,.951),major?.024:.013,6)
    cyl(g,iron,...at(t,.951),.033,.009,.096,6)
  }
  hit((x+X)/2,(z+Z)/2,Math.hypot(X-x,Z-z)+.036,.082,-Math.atan2(Z-z,X-x),false)
}
function landing(g){
  // Raised, weathered brickwork with slightly projecting piers and inset panels.
  const l=4.94,r=10.67,h=1.602
  // Set the retaining wall below the sunken terrace floor at −.48 m.
  masonry(g,honey,(l+r)*.5,.488,17.551,r-l,2.189,2.278)
  const front=wallFrame(g,l,18.673,r,18.673)
  elevation(front,worn,-.15,h,[],{scale:1.58,weather:.54})
  for(const y of [.238,1.29,1.472]){
    masonry(front,honey,(r-l)/2,y,.016,r-l,.126,.086)
  }
  for(let i=0;i<=6;i++){
    const x=lerp(.09,r-l-.09,i/6)
    masonry(front,worn,x,.785,.001,.182,1.47,.14)
    for(const y of [.314,1.28])masonry(front,honey,x,y,.022,.233,.111,.133)
  }
  masonry(g,setts,(r+l)*.5,h-.037,17.58,r-l-.01,.074,2.286,1.98)
  for(let i=0;i<8;i++)masonry(front,blockStone,.36+i*.716,h-.023,.052,.711,.093,.233)
  rail(g,4.947,18.689,r,18.689,h)
  rail(g,4.947,16.35,4.947,18.698,h)
  const n=9,w=(13.19-r)/n
  for(let i=0;i<n;i++){
    const x=r+w*(i+.5),y=lerp(h,.16,i/n)
    masonry(g,blockStone,x,y-.111,17.57,w+.001,.222,2.093)
    masonry(g,blockStone,x+w/2-.01,y-.023,17.57,.055,.053,2.103)
    masonry(g,honey,x,y*.5-.125,18.578,w+.008,y+.114,.169)
  }
  slopeRail(g,r,18.622,13.19,18.622,h,.16)
  slopeRail(g,r,16.574,13.19,16.574,h,.16)
  hit(9.58,16.441,9.78,.124)
  // Recess alongside the alley.
  const row=wallFrame(g,4.94,16.505,14.433,16.505)
  const open=[
    [.853,1.612,1.025,2.29,'solid'],[3.17,2.504,1.083,1.476,'office'],
    [5.91,2.391,1.095,1.593,'sash'],[7.953,2.472,1.074,1.52,'sash']
  ]
  for(const [x,b] of [[1.12,5.01],[4.175,5.05],[7.74,5.05]]){
    open.push([x,b,1.18,1.809,'sash'],[x,8.01,1.18,1.639,'sash'])
  }
  elevation(row,honey,-.3,10.52,open)
  for(const x of [.147,3.92,9.272])pipe(row,x,1.599,10.58)
  for(const y of [4.339,4.466,7.641,10.37])masonry(row,worn,row.len/2,y,.016,row.len,.103,.094)
  cornice(row,10.524)
  pitched(g,4.84,16.51,14.5,16.51,10.592,6.87,1.883)
  stack(g,8.74,11.8,12.96,1.248,2.146,3)
  stack(g,12.32,11.66,13.14,1.072,2.195,2)
  box(row,lead,.896,4.006,.214,1.51,.089,.537)
  box(row,ivory,.896,3.953,.207,1.409,.118,.471)
  for(const x of [.29,1.493])bar(row,iron,[x,3.52,.012],[x,3.969,.425],.022)
  // Railings over the cellar edge continue beyond the steps.
  rail(g,-2.003,10.5,-2.003,18.707,.221,true)
  rail(g,-2.003,18.706,.822,18.706,.214,true)
  rail(g,2.707,18.706,4.922,18.706,.22,true)
  for(const x of [.822,2.707])slopeRail(g,x,17.476,x,18.71,-.415,.212)
  for(let i=0;i<4;i++){
    const z=17.56+(i+.5)*1.19/4,y=-.48+(i+1)*.15
    masonry(g,blockStone,1.763,y-.327,z,1.892,.654,.311)
    masonry(g,blockStone,1.763,y-.022,z-.139,1.897,.041,.048)
  }
  for(const [l,r] of [[-2.028,.815],[2.717,4.94]]){
    masonry(g,worn,(l+r)*.5,-.452,18.144,r-l,.123,1.211)
    hit((l+r)/2,18.28,r-l,1.46,0,false)
  }
  masonry(g,honey,1.448,-.113,10.59,7.011,.979,.25)
  hit(1.448,10.601,7.108,.26)
}
const glass=new T.MeshStandardMaterial({color:0x9aa997,roughness:.14,metalness:.44,transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false})
const bulb=new T.MeshBasicMaterial({color:0xffdd9c})
bulb.userData.light='festoon'
const bead=new T.IcosahedronGeometry(.019,0)
function canopy(parent,x0,x1){
  const l=x1-x0
  const q=place(parent,group(),x0,0,0)
  box(q,iron,l/2,2.21,.721,l+.04,.058,.051)
  box(q,lead,l/2,2.411,.032,l+.04,.059,.062)
  box(q,glass,l/2,2.313,.377,l,.018,.754).rotation.x=.267
  const n=Math.ceil(l/.611)
  for(let i=0;i<=n;i++){
    const x=l*i/n
    bar(q,iron,[x,2.424,.012],[x,2.224,.743],.018)
    if(i%3===0||i===n){
      bar(q,iron,[x,1.861,.02],[x,2.208,.636],.021)
      const curl=new T.Mesh(new T.TorusGeometry(.104,.012,5,15),iron)
      place(q,curl,x,2.098,.174,PI/2)
    }
  }
  const count=Math.ceil(l*11)
  const at=t=>[t*l,2.164-.105*Math.abs(Math.sin(t*PI*2)),.701]
  for(let i=0;i<count;i++){
    const a=at(i/count),b=at((i+1)/count)
    bar(q,iron,a,b,.007,4)
    mesh(q,bead,bulb,...a)
  }
}
function outsideTable(g,x,z,seed,yaw=0){
  const p=place(g,group(),x,-.471,z,yaw)
  for(const side of [-1,1]){
    plank(p,side*.148,.737,0,.282,.055,1.57,side*seed)
    plank(p,side*.54,.448,0,.242,.044,1.63,seed+side)
    for(const r of [-1,1]){
      box(p,iron,.535*side,.215,r*.666,.032,.423,.046)
      box(p,iron,.535*side,.028,r*.666,.296,.054,.044)
      box(p,iron,.19*side,.359,r*.621,.052,.714,.053)
    }
  }
  hit(x,z,1.31,1.64,yaw)
}
function taproom(g){
  // The chamfered entrance faces into the beer garden.
  const flank=wallFrame(g,2.716,10.49,2.716,14.735,true)
  const bay=wallFrame(g,2.716,14.735,4.486,16.505,true)
  const last=wallFrame(g,4.486,16.505,4.94,16.505,true)
  const sash=[[.947,.29,1.126,1.524,'carpet'],[2.868,.29,1.117,1.524,'carpet']]
  for(const [y,h] of [[2.727,1.429],[5.49,1.781],[8.224,1.539]]){
    for(const x of [1.09,3.18])sash.push([x,y,1.048,h,'sash'])
  }
  elevation(flank,honey,-.78,10.561,sash,{soldiers:true})
  elevation(bay,honey,-.78,10.561,[
    [.71,-.479,1.109,2.288,'solid'],[1.665,2.727,1.151,1.473,'sash'],
    [1.211,5.49,1.091,1.781,'sash'],[1.211,8.224,1.12,1.539,'sash']
  ],{soldiers:true})
  elevation(last,honey,-.78,10.561)
  for(const f of [flank,bay,last]){
    cornice(f,10.52)
    masonry(f,blockStone,f.len*.5,4.615,.006,f.len,.107,.119)
  }
  canopy(flank,.073,4.522)
  canopy(bay,-.291,bay.len+.284)
  canopy(last,-.292,.461)
  // Enamel sign, chalkboard, fine lights, brass fittings and downpipe.
  box(bay,dark,1.21,1.85,.611,1.863,.574,.104)
  const sign=caption(bay,['MAD DOG','BREWERY CO.','TAPROOM'],1.21,1.852,.669,1.825,.567,'#141a1b','#fff7db',{style:'bold',font:'Arial',border:false,size:.95,track:.034})
  sign.material.emissiveMap=sign.material.map;sign.material.emissive.set(0xffdfaa);sign.material.emissiveIntensity=1.44
  for(const x of [.295,2.162]){
    cyl(bay,iron,x,.874,.593,.031,.031,2.696,10)
    cyl(bay,iron,x,-.379,.593,.074,.053,.221,10)
    disc(2.716+(x-.593)/Math.SQRT2,14.735+(x+.593)/Math.SQRT2,.055)
  }
  caption(bay,['ON TAP','~Unfiltered Lager','~Kentish Pale Ale','~American IPA','~Milk Stout','~New England IPA','~Hazy Pale','~Guest Cask','~Cider'],1.866,.842,.032,.996,1.031,'#262624','#f4e9d4',{style:'italic'})
  box(bay,iron,.684,.935,-.037,.871,1.106,.03)
  for(const k of [-1,1])box(bay,0x483f28,.685+k*.19,.948,-.015,.359,.985,.018)
  pipe(flank,.109,-.516,10.59)
  lampBracket(flank,2,2.032)
  slabRoof(g,roofTile,[[2.716,10.49],[5.4,10.49],[5.4,16.506],[4.486,16.506],[2.716,14.735]],10.547)
  slabRoof(g,blockStone,[[2.716,10.49],[5.4,10.49],[5.4,16.506],[4.486,16.506],[2.716,14.735]],-.562,.083)
  // Close the gap to the upper parade with the first-storey rooms above
  // the outdoor seating, as seen in the laser returns at about +4.5 m.
  masonry(g,honey,-.298,2.246,10.408,6.178,4.59,.146)
  const side=wallFrame(g,-3.22,10.76,2.763,10.76,true)
  elevation(side,honey,-.604,4.526,[[1.277,.574,1.118,1.6,'sash'],[4.173,.575,1.188,1.6,'sash']])
  cornice(side,4.531)
  // Narrow continuation of the weatherboard bay on the Upper Walk.
  const wing=wallFrame(g,1.075,10.771,1.075,15.998)
  elevation(wing,worn,2.491,4.47,[[1.29,2.766,1.03,1.31,'office'],[3.817,2.766,1.03,1.31,'office']])
  elevation(wallFrame(g,1.075,15.998,4.197,16.259),worn,2.49,4.485,[[1.25,2.808,1.18,1.22,'office']])
  elevation(wallFrame(g,4.197,16.259,4.197,14.838),worn,2.489,4.467)
  slabRoof(g,roofTile,[[1.032,10.773],[3.71,10.773],[4.234,16.304],[1.022,16.052]],4.43,.145)
  slabRoof(g,ivory,[[1.065,10.773],[3.71,10.773],[4.199,16.279],[1.068,16.022]],2.415,.087)
  pipe(wing,4.994,2.26,4.527)
  for(const z of [11.754,14.802])downlight(g,1.481,2.435,z)
  for(const s of [.677,1.93,3.24]){
    const x=2.334
    plank(g,x,-.04,s+10.98,.315,.057,1.214,7+Math.floor(s))
    for(const k of [-1,1])box(g,iron,x,-.254,10.98+s+.48*k,.233,.415,.046)
  }
  hit(2.343,12.911,.334,3.715)
  const seats=[[-.932,11.974,0],[-1.007,14.147,0],[.512,16.325,PI/2]]
  for(const [i,[x,z,a]] of seats.entries())outsideTable(g,x,z,15+i,a)
  for(const [x,z] of [[-1.511,16.867],[1.988,11.283]]){
    place(g,planter({seed:112+Math.round(z)}),x,-.48,z)
    disc(x,z,.351)
  }
}
export function tapTerrace(parent,footprints){
  const g=group();parent.add(g)
  g.name='Cellar terrace and raised walk'
  landing(g)
  taproom(g)
  footprints.push([[2.71,10.24],[14.43,10.72],[14.43,16.5],[4.477,16.5],[2.71,14.735]])
  hit(9.925,13.395,11.017,5.998)
  hit(3.572,12.525,1.685,4.372)
}
