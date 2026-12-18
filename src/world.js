import {parkedVehicles} from './vehicles.js'
import {odey,odeyBoard} from './odey.js'
import {lounge} from './lounge.js'
import {outdoorSet,shadeDeck} from './bandstand.js'
import {charlotte} from './charlotte.js'
import {ragged} from './ragged.js'
import {wineRooms} from './wine.js'
import {innBounds} from './dukeEntry.js'
import {hattons} from './hattons.js'
import {cafeTerrace} from './cafeTerrace.js'
import {mottram} from './mottram.js'
import {cameraShop} from './cameras.js'
import {marketStreet} from './marketStreet.js'
import {pinkAlley} from './pink.js'
import {nevill} from './nevill.js'
import {lowerWalk} from './lowerWalk.js'
import {dukeTerrace,folded} from './duke.js'
import {treeGround} from './treeGround.js'
import {tapTerrace} from './tap.js'
import {passage} from './passage.js'
import {mews} from './mews.js'
import {west} from './west.js'
import {streets} from './streets.js'
import {box,bar,cyl,group,mesh,place,paint,pbr,PI,sin,cos,random,lerp,round,max,min} from './core.js'
import {terrain,contacts,hit,disc,ground,upper,lower,polygonBounds,resetObstacles,navigation} from './ground.js'
import {building} from './architecture.js'
import {context} from './context.js'
import {tree,streetTrees,treeStage} from './trees.js'
import {arcade} from './arcade.js'
import {caption} from './masonry.js'
import * as F from './furniture.js'
import {pinwheel} from './streetActions.js'

// Endpoints trace each terrace in the rotated OSM grid. Unit breaks and names
// follow the estate directory, with architectural details from the listed photographs.
const white=0xe7e2d4,ink=0x19272a,green=0x183e34,blue=0x28435b,wine=0x602932
const timber='weatherboard',plaster='stucco',brick='brick'
export const footprints=[]
export const terraceTables=[]
// Fit a plane to the support points, in the prop's own frame. A café set
// spans up to two metres, so each chair settles on its own patch of paving.
function settle(o,x,z,yaw,base=0){
  const c=cos(yaw),s=sin(yaw)
  if(o.userData.cafe){
    for(const child of o.children){
      const {x:u,z:v}=child.position
      settle(child,x+c*u+s*v,z+c*v-s*u,yaw+child.rotation.y,o.position.y)
    }
  }else if(o.userData.feet){
    const [w,d,foot]=o.userData.feet
    const h=(u,v)=>ground(x+c*u+s*v,z+c*v-s*u)
    const a=h(-w,-d),b=h(w,-d),e=h(-w,d),f=h(w,d)
    o.rotation.order='YXZ'
    o.rotation.x=Math.atan((a+b-e-f)/(4*d))
    o.rotation.z=Math.atan((b+f-a-e)/(4*w))
    o.position.y=(a+b+e+f)*.25-foot-base-.003
  }
}
export function walkableWorld(){
  const model=world()
  return {model,route:navigation()}
}
export function world(){
  // Offline survey and lighting tools consume the same steps synchronously.
  const steps=worldSteps()
  let step=steps.next()
  while(!step.done)step=steps.next()
  return step.value
}
export function* worldSteps({terraces=true}={}){
  yield 'Paving and surrounding streets'
  resetObstacles()
  footprints.length=0
  terraceTables.length=0
  const g=group(),rng=random(2496)
  g.add(terrain(),context({terraces}))
  polygonBounds()
  const arcadeRooms=new Map([
    ['Odey’s',odey],['Charlotte’s',charlotte],['Pantiles Cameras',cameraShop],['Hattons',hattons],
    ['The Ragged Trousers',ragged],['The Wine Rooms',wineRooms]
  ])
  let seed=57
  function unit(x,z,X,Z,d,name,shopColor=ink,floors=3,style=plaster,opts={}){
    const width=Math.hypot(X-x,Z-z),rot=-Math.atan2(Z-z,X-x)
    const a=(x+X)/2,b=(z+Z)/2
    const openShop=name==='Trevor Mottram'
    const bank=name==='Framptons'
    const inn=bank||name==='Sankey’s'||name==='The Duke of York'
    // The raised Lower Walk footway meets the existing foundations.
    const lowerRow=a< -12&&a>=-68&&b>17&&b<25
    const y=opts.arcade?upper(a):openShop||inn||lowerRow?lower(a,b):ground(a,b)
    // Only the display rooms at 39 and 43 are solid at street level.
    // Mad Dog’s separate snug occupies the space behind the shop returns.
    const shopDepth=opts.depth??d
    const obj=building({width,depth:shopDepth,name,shopColor,floors,style,seed:opts.seed??seed++,...opts})
    place(g,obj,a,y,b,rot)
    const plinth=a>36&&b>3?1.64:.7
    // Terrace and shopfront footprints at the spring meet at an acute
    // angle. A full rectangular foundation runs through the Futon window.
    const room=arcadeRooms.get(name)
    if(name==='The Bath House')box(obj,0x4c4842,0,.01-plinth/2,-.08,width,plinth,.28)
    else if(!room&&!openShop&&!bank)box(obj,0x4c4842,0,.01-plinth/2,-shopDepth/2+.02,width,plinth,shopDepth+.08)
    // The surveyed Bath House envelope includes part of the bank at
    // ground level. Stop both the masonry and its collider at the party wall.
    const solidDepth=name==='The Bath House'?8.512:shopDepth
    const half=solidDepth/2-.12
    if(room)room(g)
    else if(inn)innBounds(obj)
    else if(!openShop)hit(a-sin(rot)*half,b-cos(rot)*half,width,solidDepth+.32,rot)
    if(name==='Corn Exchange'||name==='Royal Victoria House'){
      const manor=name==='Royal Victoria House'
      for(const s of [-1,1]){
        const dx=(manor?-width*.196:0)+s*(manor?1.165:1.365)
        hit(a+cos(rot)*dx+sin(rot)*1.32,b-sin(rot)*dx+cos(rot)*1.32,.369,.41,rot,false)
      }
    }
    footprints.push([[x,z],[X,Z],[X-d*sin(rot),Z-d*cos(rot)],[x-d*sin(rot),z-d*cos(rot)]])
    return obj
  }
  function row(x,z,X,Z,d,list,opts={}){
    let last=x
    for(const [end,name,color,floors,style,details] of list){
      const t=(end-x)/(X-x),s=(last-x)/(X-x)
      unit(last,lerp(z,Z,s),end,lerp(z,Z,t),d,name,color,floors,style,{...opts,...details})
      last=end
    }
  }
  yield 'The Upper Walk and its colonnade'
  const col={arcade:true,sideWindows:false}
  // One restaurant across 72 and 70, with the Grey Lady upstairs.
  lounge(g,footprints)
  seed+=2
  row(-71,-6.1-13/44,-40,-7.1,13,[
    [-66,'68 The Pantiles',white,3,timber,{number:68,bays:2,projection:3.34}],[-59,'The Pantiles News',white,3,plaster,{projection:3.34}],
    [-47,'Essence',0x333632,3,plaster,{projection:3.34}],[-40,'Kirthon',wine,3,plaster,{projection:3.34}]
  ],col)
  const endArcade=arcade(g,-71,-6.1-13/44,-40,-7.1,11,0,true)
  caption(endArcade,'The Pantiles News',-7,3.766,3.541,3.7,.207,'#faf5e9','#262320',{border:false})
  unit(-40,-7.1,-33,-7.51,14,'The Tunbridge Wells Hotel',white,4,timber,{...col,number:58,projection:3.3})
  unit(-33,-7.51,-21.75,-8.33,6.81,'The Tunbridge Wells Hotel',0x343530,4,plaster,{...col,projection:3.3,number:56})
  arcade(g,-40,-7.1,-33,-7.51,2,0,true)
  arcade(g,-33,-7.51,-21.75,-8.33,4,1,true)
  // Swan Passage opens onto steps behind the hotel.
  row(-18.85,-8.55,7.7,-10.25,16.94,[
    [-9.6,'Natasha Hodges',white,4,timber,{number:52}],[-1.3,'Beumée',0x363d3c,3,timber,{number:50}],
    [7.7,'Odey’s',ink,3,timber,{number:48,bays:2}]
  ],col)
  arcade(g,-18.85,-8.55,7.7,-10.25,10,2)
  row(7.7,-10.25,41.4,-10.55,14,[
    [12.31,'The Ragged Trousers',blue,4,plaster,{number:44,bay:true}],
    [16.87,'The Pantiles Café',white,4,plaster,{number:42,bay:true}],
    [20,'The Wine Rooms',0x2d2523,4,plaster,{number:40,seed:2040,bays:1}],
    [26.3,'Hattons',0x283c43,4,plaster,{number:38,bay:true}],
    [32.1,'Dee Airey',white,3,brick,{number:36}],
    [36.3,'Pantiles Bride',white,3,plaster,{number:34}],
    [41.4,'The CakeShed',0x244742,3,brick,{number:32,bay:true}]
  ],col)
  arcade(g,7.7,-10.25,41.4,-10.55,11,1)
  yield 'The clock, Bath Square and the spring'
  row(41.4,-10.55,71,-6.8,13,[
    [49,'Kumquat',0x3d3730,3,plaster,{number:30,bay:true}],[53.6,'The Spa Galleries',white,3,brick],
    [63.2,'Charlotte’s',0x313834,3,timber,{number:26,projection:3.3,veranda:true}],
    [71,'Pantiles Cameras',0xf2eade,2,brick,{number:22,bay:true,bays:2}]
  ],col)
  arcade(g,41.4,-10.55,53.6,-9,4,2)
  const clock=arcade(g,53.6,-9,63.2,-7.79,4,0,true)
  place(clock,F.streetClock(),0,0,3.52)
  arcade(g,63.2,-7.79,71,-6.8,3,2)
  unit(72.94,-6.41,83.64,-3.227,12,'The Buzz',green,2,timber,{...col,number:12,bays:3})
  const veranda=arcade(g,71,-6.987,83.64,-3.227,4,1,false,2.24)
  for(const [u,color,n] of [[-3.14,0x365941,11],[.12,0x738451,13],[3.39,0x365941,17]]){
    const table=place(veranda,F.cafe({seed:n,color}),u,3.978,1.168,.08*n)
    table.scale.set(.765,.86,.765)
  }
  unit(85.4,-3.1,96.6,.3,9,'Futon Company',white,2,timber,{number:8})
  // Cast iron posts under the curved balcony beside Bath House.
  for(const [x,z] of [[85.241,-1.617],[88.708,-.565],[92.441,.568],[95.439,1.479]])disc(x,z,.102)
  // The Chalybeate Spring faces back down the promenade.
  const spa=unit(96.6,.3,92.1,8.094,11,'The Bath House',white,2,plaster,{number:6})
  if(F.spring)spa.add(F.spring())
  // The spring enclosure projects beyond the shop line, including its
  // low railings and four plinths. Use the same local frame as the model.
  const springAngle=spa.rotation.y
  hit(spa.position.x+1.192*sin(springAngle),spa.position.z+1.192*cos(springAngle),9.02,2.39,springAngle)
  unit(92.1,8.094,99.5,12.7,8,'Imperial Pharmacy',green,2,plaster,{awning:true})
  nevill(g,footprints,unit)
  // Preserve the seeds of the older terraces after replacing three units.
  seed+=3
  yield 'Lower Walk shops and pub interiors'
  // North-facing row along the edge of Bath Square and the Duke of York.
  row(84.55,12.6,68.7,6.93,12,[
    [76,'Söderberg',green,3,timber,{number:7,bay:true,balcony:true,sideWindows:false}],
    [68.7,'Collared',0x44332d,3,plaster,{number:9,bay:true,sideWindows:false}]
  ])
  row(68.7,6.93,50.3,4.96,8.6,[
    [63.3,'Eggs Eleven',white,3,plaster,{number:11,bay:true}],
    [56,'Ripples',0x333d40,3,plaster,{number:13,bay:true}],
    [50.3,'Sweet Fifteen',green,3,plaster,{number:15}]
  ])
  unit(50.3,4.96,43.7,4.61,13.1,'The Duke of York',ink,2,plaster,{number:17})
  seed+=2 // The service wings facing Pink Alley are built separately.
  unit(38.1,8.5,31.4,8.25,8.2,'Sankey’s',ink,1)
  row(24.1,4.6,-3.25,3.22,7,[
    [17.7,'Trevor Mottram',green,3,plaster,{number:33,bay:true}],
    [12.3,'Trevor Mottram',blue,3,plaster,{number:35,bay:true}],
    [4.8,'Trevor Mottram',ink,3,brick,{number:37}],
    [1.4,'The Diamond Setter',ink,2,timber,{number:39,sideWindows:false,depth:3.16}],[-3.25,'Peter Jenner',white,2,timber,{number:43,sideWindows:false,depth:3.38}]
  ])
  mottram(g)
  tapTerrace(g,footprints)
  unit(14.43,19.81,25.2,18.86,7.8,'The Diamond Setter',ink,3,brick,{bay:true})
  row(50.4,23.9,18.6,23.3,10,[
    [43.8,'Catherine Hills',white,3,plaster,{number:21,balcony:true,sideWindows:false}],
    [37.3,'Fairfax Gallery',white,3,plaster,{number:23,balcony:true}],
    [30.8,'YiJu',green,3,plaster,{number:25,balcony:true}],
    [22.2,'The Pantiles',white,3,plaster,{number:29}],
    [18.6,'The Pantiles',white,3,plaster]
  ])
  unit(-4.1,23.88,-16.6,24.1,10.3,'Corn Exchange',white,3,plaster,{pediment:true,number:49})
  seed++ // Former shop split, now part of the full Royal Victoria frontage.
  unit(-18.4,24.4,-46,21.6,11,'Royal Victoria House',ink,4,plaster,{pediment:true})
  row(-47.5,20.4,-69,17.7,11,[[-59,'Sussex House',white,3,plaster,{sideWindows:false}],[-69,'Tunbridge Wells Art Society',ink,3,plaster,{sideWindows:false}]])
  yield treeStage
  // Lime trees and ginkgo from the 2025 tree survey. The diameter (in metres)
  // sets the clear soil around each trunk and the collision radius.
  for(const [id,x,z,d] of streetTrees){
    const y=ground(x,z)
    place(g,tree(id,false,id),x,y,z)
    disc(x,z,d*.58+(id===121?.12:.037))
  }
  function plant(x,z,scale=1){
    const t=place(g,tree(seed++,true),x,ground(x,z),z,rng()*6)
    t.scale.set(scale,scale*(.95+rng()*.15),scale)
    return t
  }
  // Keep the tree and café sequences stable after opening up the Linden approach.
  seed=150
  for(let i=0;i<4;i++)rng()
  for(const [x,z] of [[-93,21],[-95,31],[-99.6,-14.92],[120,9],[120,-7],[110,-16],[57,38],[65,40],[92,-24],[-77,-31],[-65,-32],[87,43]])plant(x,z,1.38,true)
  const prop=(o,x,z,r=0,angle=0)=>{
    if(r)disc(x,z,r)
    place(g,o,x,ground(x,z),z,angle)
    settle(o,x,z,angle)
    const {pair}=o.userData
    if(pair!==undefined){
      // Capture the actual settled chair centres and tabletop before
      // static batching discards the individual pieces of furniture.
      o.updateMatrixWorld(true)
      terraceTables[pair]=o.children.map(child=>child.matrixWorld.clone())
    }
  }
  yield 'The bandstand and café terraces'
  const bandstand=place(g,F.bandstand(shadeDeck),-32.52,upper(-32.52),6.91,PI)
  outdoorSet(bandstand)
  // The clipped deck has a single entrance at the side stair.
  hit(-32.52,4.26,5.8,.04)
  hit(-28.62,6.91,.04,3.36)
  hit(-36.42,7.46,.04,2.19)
  hit(-36.84,5.36,.9,.04);hit(-36.84,6.39,.9,.04)
  hit(-32.52,9.39,4.4,.18)
  hit(-32.52,9.56,5.8,.05)
  for(const s of [-1,1]){
    hit(-32.52+s*3.4,4.76,1.42,.04,-s*PI/4)
    hit(-32.52+s*3.4,9.06,1.42,.05,s*PI/4)
    hit(-32.52+s*2.885,9,1.74,.23,s*.503)
    hit(-32.52+s*3.52,8.69,.48,.41)
    disc(-32.52+s*3.528,6.364,.111)
    disc(-32.52+s*2.136,9.198,.151)
  }
  for(const [x,z] of [[-69.1,.22],[-54.25,6.83],[-41,.26],[-23,.5],[-12.7,-.88],[2,-.99],[16,-1.24],[29,-1.38],[44,-1.4],[59.1,-1.15],[70.65,-.88],[83,3.1],[87,11.3],[39.8,19.8],[20.9,21],[-14,21.7],[-30,21.65],[-54,17.65]])prop(F.lamp(),x,z,.14)
  for(const [x,z,r] of [
    [-66.86,9.7,PI],[-59,9.65,PI],[-48,9.6,PI],[-18,9.62,PI],[-15,-.98,PI],[7,-1.14,PI],[22,-1.27,PI],
    [38,-1.12,PI],[50.71,-1.1,PI],[65.71,-1.21,PI],[28.2,20.92,PI],[77.5,4.29,0],
    // OSM bench 13390712267 sits beside the steps. Offset its centre
    // 23 cm from the mapped point to clear the stone wall at x = -12.
    [-11.53,8.96,PI/2]
  ]){
    prop(F.bench(),x,z,0,r);hit(x,z,1.86,.69,r)
  }
  // The Penfold lines up with the left-hand display at No. 37. Leave
  // a straight walk from the steps to the open central door.
  prop(F.postbox(),9.93,1.53,.32,2.77)
  cafeTerrace(g,prop)
  const parasols=[0xe7d6b1,0x2c393b,0xded3b3,0xf2ead6,0x343d50,0xcbb399]
  // Preserve the later seeded placements when the clock terraces replace tables.
  for(const [x,z,n,step,color,covered,slots=n] of [
    [-81,-1.47,3,2.6,1,-2],[-57,-2,4,2.8,0,3],[-38,-2.25,3,2.64,2,3],
    [-30.94,-2.62,4,2.789,4,3],[-4,-4.27,3,2.55,2,2],
    [37.7,-4.86,3,2.55,1,3,4],[51.7,-3.55,1,2.65,0,0,3],
    [64.3,-2.64,2,2.33,3,2],[74.48,1.38,3,2.69,3,2],[79.3,6.82,3,2.6,1,3],
    [51.412,3.231,2,2.52,3,2],[27.4,8.36,2,2.5,1,2],[30.3,6.11,4,2.66,2,2],
    [86,1,2,2.7,0,2],[-65,4.92,3,2.6,3,3]
  ]){
    for(let i=0;i<slots;i++){
      const id=seed++,v=z+rng()*.28,a=rng()*1.3
      if(i>=n)continue
      const pair=i===1?(x===64.3?0:x===-30.94?2:undefined):undefined
      const table=F.cafe({umbrella:covered>0&&i%covered===0,color:parasols[color],seed:id,pair,folding:true,dark:covered<0})
      if(covered<0&&i%covered===0)folded(table.children[0],paint(0x352f2d,.93),paint(0x261e1d,.64))
      prop(table,x+i*step,v,.84,a)
    }
  }
  for(const [x,z] of [[-74.49,-3.32],[-60,-2],[-42,-2.6],[-29.52,-3.64],[-16,-2.9],[4,-5.4],[20.124,-5.263],[34,-6],[47.1,-5.4],[59.7,-4.2],[73.645,-4.648],[29.1,11.7],[85.32,8.041]])prop((x===4?odeyBoard:F.menu)({seed:seed++}),x,z,.38,rng()-.5+(z>3?PI:0))
  for(const [x,z] of [[-74,-2],[-59,-1],[-47,-1.2],[-39.45,-2.4],[-29,-1.25],[-17,-2.3],[-11,-4.3],[-6,-4.6],[5.93,-4.75],[7.4,-4.6],[19.877,-3.656],[29.6,-5.1],[36,-4.6],[49.1,-4.3],[59.7,-3.36],[62,-2.57],[69,-3],[74.19,3.41],[79,3.9],[83,5],[87,6.45],[90,7.4],[28,11.2],[31.65,5.10],[-16.154,23.16],[-3.3,22.8]]){
    const pot=F.planter({seed:seed++})
    if(x===-59)pinwheel(pot)
    prop(pot,x,z,.37)
  }
  lowerWalk(g)
  dukeTerrace(g)
  treeGround(g,streetTrees)
  yield 'Coach and Horses Passage and Sussex Mews'
  streets(g,plant)
  passage(g,footprints)
  mews(g,footprints,plant)
  yield 'The west end, Pink Alley and Market Street'
  west(g,footprints,plant)
  pinkAlley(g,footprints,plant)
  marketStreet(g,footprints,plant)
  parkedVehicles(g)
  contacts()
  return g
}
