import {odeyFloor} from './odeyFloor.js'
import {pinkStepHeight} from './pinkSteps.js'
import {exchangeFloor} from './exchangeFloor.js'
import {loungeFloor} from './loungeFloor.js'
import {framptonsFloor,framptonsBed} from './framptonsFloor.js'
import {charlotteFloor} from './charlotteFloor.js'
import {raggedFloor} from './raggedFloor.js'
import {wineFloor} from './wineFloor.js'
import {dukeFloor,fishFloor} from './dukeFloor.js'
import {tapFloor} from './tapFloor.js'
import {hattonsFloor} from './hattonsFloor.js'
import {mottramFloor} from './mottramFloor.js'
import {cameraFloor} from './camerasFloor.js'
import {navigation as makeRoute} from './navigation.js'
import * as T from 'three'
import {artCanvas} from './mobile.js'
import {box,bar,group,place,mesh,buffers,paint,pbr,lerp,profile,PI,abs,ramp,clamp,round,max,min,cos,sin} from './core.js'
import {pavement,pavingUniforms} from './paving.js'
import {lowerPaving,lowerRoad} from './lowerRoad.js'
import {railing} from './furniture.js'
import {pubFloor} from './pubFloor.js'
import {grade,linden,diagonal,lindenSteps,wallSteps,patioHeight,garageRamp,
  broadCorner,broadToe,terraceEdge,broadLevel,broadFlights} from './grades.js'

// Survey grid s,t. The local zero is 80.6 m above Ordnance Datum.
const promenade=[[-91,1.86],[-84,2],[-60,2.6],[-35,2.7],[-15,2.4],[5,2.1],[35,2],[65,1.5],[71,1.36],[88,.936]]
const laneFront=[[-11,.09],[-3,1.28],[5,1.30],[35,1.2],[65,.70],[71,.56],[88,.2],[96,.12],[117,.6]]
const laneBack=[[-20,0],[55,.04],[90,.12],[120,.45]]
const frontage=[[-80,-6],[-40,-7],[0,-10],[40,-10],[70,-7]]
export const upper=x=>profile(x,promenade)
const lane=(x,z)=>lerp(profile(x,laneFront),profile(x,laneBack),ramp(z,2,21))
export const lower=(x,z)=>grade(x,z,lerp(lane(x,z),.11,ramp(z,2,6.7)*ramp(x,3,-3)))
export const lindenHead=(x,z)=>lerp(lerp(upper(x),linden(z),ramp(z,-.4,1.15)),lower(x,z),ramp(z,5.6,10.5))
const edge=-.4
// The fourth arcade riser is the first large drop beside the brick slope.
const arcadeDrop=edge+4*.36
const arcadeLevel=(x,z)=>lerp(upper(x),lower(x,1.4),ramp(z,edge+.2,1.6))
// The raised walk turns the corner at Flat House Passage. At the mitre
// the two runs of steps meet at equal offsets from the upper landing.
const bathEnd=82.79,turn=.2975,bathEdge=x=>-4.02+turn*(x-71)
const lineScale=Math.hypot(turn,1)
const bathGrade=(x,z)=>upper(x)+.7*ramp(-z,7,20.3)
const woodsGrade=(x,z)=>lower(x,z)+1.18*ramp(-z,3.1,13.58)
export function ground(x,z){
  if(x> -1.72&&x<6.42&&z< -9.58){
    const floor=odeyFloor(x,z)
    if(floor!==undefined)return floor
  }
  if(x> -79.55&&x< -71.91&&z< -6){
    const floor=loungeFloor(x,z)
    if(floor!==undefined)return floor
  }
  if(x>99&&x<114.84&&z>4.97&&z<19.43){
    const floor=framptonsFloor(x,z)
    if(floor!==null)return floor
  }
  if(x>30.94&&x<50.43&&z>4.43&&z<18.2){
    const floor=x<40?fishFloor(x,z):dukeFloor(x,z)
    if(floor!==null)return floor
  }
  if(x>.32&&x<13.82&&z>6.83&&z<16.38){
    const floor=tapFloor(x,z)
    if(floor!==null)return floor
  }
  if(x>7.53&&x<20.06&&z< -10.215){
    const floor=x<13?raggedFloor(x,z):wineFloor(x,z)
    if(floor!==undefined)return floor
  }
  if(x>19.82&&x<26.39&&z< -10.309){
    const floor=hattonsFloor(x,z)
    if(floor!==undefined)return floor
  }
  if(x>4.4&&x<24.16&&z>3.1&&z<11.6){
    const floor=mottramFloor(x,z)
    if(floor!==undefined)return floor
  }
  if(x>53.5&&x<64.9&&z< -7.7){
    const floor=charlotteFloor(x,z)
    if(floor!==null)return floor
  }
  if(x>63&&x<73&&z< -6.77){
    const floor=cameraFloor(x,z)
    if(floor!==undefined)return floor
  }
  // Interpolate between consecutive tread centres. The terrace risers
  // face south, while the higher landing has its first riser at the east.
  if(x>=-2.05&&x<=4.94&&z>=10.53&&z<=18.75)return -.48+.60*ramp(z,17.406,18.596)
  if(x>=4.94&&x<=13.345&&z>=16.46&&z<=18.75)return lerp(1.602,lower(13.345,z),ramp(x,10.82,13.34))
  if(x>80&&x<94&&z>20&&z<31.1){
    const height=pinkStepHeight(x,z,lower)
    if(height!==undefined)return height
  }
  if(x>=-68&&x<=-12&&z>=10.5&&z<=25)return lower(x,z)+lowerPaving(x,z)
  if(z>23){
    if(z>=62.06&&z<=70.7&&x>=-33.7&&x<=-16.76){
      const level=pubFloor(x,z,lower)
      if(level!==undefined)return level
    }
    if(x>=-18.4&&x< -10.95&&z>=63.07&&z<=70.53)return patioHeight(x)
    return exchangeFloor(x,z,lower)??lower(x,z)
  }
  if(x>=wallSteps.left&&x<=wallSteps.right&&z>=wallSteps.head&&z<wallSteps.foot)
    return lerp(upper(x),lower(x,wallSteps.foot),ramp(z,wallSteps.head,wallSteps.foot))
  if(x>=lindenSteps.left&&x<lindenSteps.right&&z>=edge&&z<=lindenSteps.foot)
    return lerp(upper(x),lindenHead(x,lindenSteps.foot),ramp(z,lindenSteps.head,lindenSteps.foot))
  if(x< -68&&z>=edge&&z<10.5&&z>diagonal(x))return lindenHead(x,z)
  // The bandstand's three side steps are on its south-west face.
  const dx=abs(x+32.52),dz=abs(z-6.91)
  if(x>=-37.396&&x< -36.276&&abs(z-5.91)<.47){
    return lerp(upper(x),upper(-32.52)+.55,ramp(x,-37.378,-36.294))
  }
  if(dx<=3.9&&dz<=2.65&&dx+dz<=5.55)return upper(-32.52)+.55
  if(x<-12&&z<terraceEdge(x)&&x>=-91)return upper(x)
  if(x>=-12&&x<=71&&z<edge)return upper(x)
  // Blend the two walking grades over one stride across the low step ends.
  if(abs(x+3)<.23&&z<arcadeDrop)
    return lerp(broadLevel(x,z,upper),arcadeLevel(x,z),ramp(x,-3.23,-2.77))
  if(x>=-12&&x<-3&&z<=broadToe)return broadLevel(x,z,upper)
  if((x>=-3&&x<=4||x>=21&&x<=28||x>=37&&x<=44||x>=59&&x<=71)&&z<=1.6)return arcadeLevel(x,z)
  if(x>=bathEnd&&x<89.7&&z<=-3.1)return woodsGrade(x,z)
  if(x>71&&x<bathEnd&&z<1.6){
    const t=min(Math.hypot(x-71,max(0,z-edge)),(z-bathEdge(x))/lineScale)
    return lerp(bathGrade(x,z),lower(x,z),ramp(t,.2,2))
  }
  return lower(x,z)
}
const planes=[],bounds=[]
export function resetObstacles(){bounds.length=planes.length=0}
export const hit=(x,z,w,d,angle=0,shade=true)=>bounds.push({x,z,w:w/2,d:d/2,c:cos(angle),s:sin(angle),shade})
export const disc=(x,z,r)=>planes.push({x,z,r})
// Keep a fallback outside the scene. The visible objects should stop
// every approach before the camera can make contact with these lines.
const outside=[[-86,-20.6],[-86,80],[-38.2,80],[-38.2,75.4],[-32,76.1],[-30,81],[12,81],[27.2,77.75],[27.2,74.78],[20,71],[15.5,47.7],[15,33],[10.5,26],[46,26],[47.5,43.3],[68.5,43.3],[72.8,34],[86,33.9],[111.9,29.4],[114,16],[116.49,11.29],[103.87,2.58],[93,-11.85],[73.3,-20.2],[63.5,-21.45],[54,-22.77],[52.27,-16],[29,-15.6],[27,-27.7],[6.89,-27.7],[5,-17.25],[-2,-17.25],[-4,-15.6],[-71,-15.6],[-71,-20.6],[-86,-20.6]]
const island=[[-67,20],[-34,25],[4,25],[5.1,32],[5.45,48],[4.2,59],[-14,61],[-29,61],[-33,56],[-30,49],[-31,34],[-49.5,31],[-67,25],[-67,20]]
export const perimeters=[outside,island]
export function polygonBounds(){
  for(const line of perimeters)for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1], [X,Z]=line[i]
    const len=Math.hypot(X-x,Z-z)
    hit((x+X)/2,(z+Z)/2,len+.45,.45,-Math.atan2(Z-z,X-x),false)
  }
}
export function terrain(){
  const g=group()
  const flags=pbr('stone_pavers',0xffffff,.92),red=pbr('square_pavers'),gravel=pbr('gravelly_sand',0xffffff,.72),road=pbr('brick_pavement_02')
  const setts=pbr('brick_pavement_04',0xffffff,.51),bricks=pbr('brick_pavement_04',0xffffff,.61)
  const yard=pbr('herringbone_pavement_03',0xffffff,.45),asphalt=pbr('asphalt_04',0xb6babe,.45)
  setts.color.setRGB(1.74,2.38,2.71)
  bricks.color.setRGB(1.81,1.43,1.35)
  yard.color.setRGB(3.02,2.67,2.5)
  flags.color.setRGB(1.78,1.87,1.98);gravel.color.setRGB(1.04,1.25,1.49);red.color.setRGB(1.41,1.54,1.48)
  for(const [m,name] of [[flags,'stone_pavers'],[red,'square_pavers'],[gravel,'gravelly_sand'],
    [road,'brick_pavement_02'],[setts,'brick_pavement_04'],[bricks,'brick_pavement_04'],
    [yard,'herringbone_pavement_03'],[asphalt,'asphalt_04']]){
    pavement(m,name)
    m.vertexColors=true
  }
  // Surface strips have continuous metre-based UVs and a shallow ambient falloff under the arcade.
  // Subdivide from a common list of boundaries on each axis so two
  // different materials on a curved grade always share edge vertices.
  const patches=[]
  function patch(...args){patches.push(args)}
  function samples(boundaries,stepAt){
    const cuts=[...new Set(boundaries)].sort((a,b)=>a-b),axis=[cuts[0]]
    for(let i=1;i<cuts.length;i++){
      const a=cuts[i-1],b=cuts[i],n=Math.ceil((b-a)/stepAt(b))
      for(let j=1;j<n;j++)axis.push(lerp(a,b,j/n))
      axis.push(b)
    }
    return axis
  }
  function surface(xs,zs,fn,m,repeat=3,shade=false){
    const v=[],uv=[],idx=[],col=[]
    const nx=xs.length-1,nz=zs.length-1
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
      const x=xs[i],z=zs[j],k=v.length/3
      v.push(x,fn(x,z),z)
      if(m===bricks)uv.push(z/repeat,x/repeat)
      else uv.push(x/repeat,-z/repeat)
      const front=profile(x,frontage)
      let value=(shade?.81+.19*ramp(z,front,front+4.5):1)*(.95+.045*sin(x*2+z)*cos(z*2)+.06*sin(x*.76+z*.71))
      const damp=(.5+.5*cos(x*.62-z*.12)*sin(.85*z+sin(x)*.6))**4
      col.push(value*(1-.20*damp),value*(1-.115*damp),value*(1-.175*damp))
      if(j&&i)idx.push(k-1,k,k-nx-2,k,k-nx-1,k-nx-2)
    }
    mesh(g,buffers(v,idx,uv,null,col),m)
  }
  // The lowest visible floor is now the Sussex Arms basement landing.
  patch(-225,225,-140,155,()=>-4.1,road,4)
  patch(-91,-12,-18,-.4,upper,flags,3.75,true)
  const {left:L,right:R,head:landing}=wallSteps
  patch(-68,L,edge,10.5,upper,gravel,3.4)
  patch(L,R,edge,landing,upper,gravel,3.4)
  patch(R,broadCorner,edge,10.5,upper,gravel,3.4)
  patch(broadCorner,-12,edge,broadToe,upper,gravel,3.4)
  // Cut back the gravel above the iron door. Continue Lower Walk's
  // paving under the diagonal so it meets the threshold without a lip.
  {
    const v=[],uv=[]
    for(const [x,z] of [[broadCorner,broadToe],[broadCorner,10.5],[-12,broadToe]]){
      v.push(x,upper(x),z);uv.push(x/3.4,-z/3.4)
    }
    mesh(g,buffers(v,[0,1,2],uv,null,Array(9).fill(.95)),gravel)
  }
  patch(broadCorner,-12,broadToe,10.5,lower,red,3.9)
  const [approach,upperRun,lowerRun]=broadFlights
  const broadHeight=(x,z)=>broadLevel(x,z,upper)
  patch(-12,-3,approach.foot,upperRun.head,broadHeight,bricks,2.06)
  patch(lindenSteps.left,lindenSteps.right,edge,lindenSteps.head,upper,gravel,3.4)
  // Continue the same mesh under the Potteries forecourt. The old seam at
  // x = -94 sampled two different slopes between the steps and the road.
  patch(-113,-68,edge,10.5,(x,z)=>lerp(lindenHead(x,z),.754,ramp(-x,98.31,106.7)),setts,1.98)
  // Back the mitre where the long diagonal meets the pavers of Upper Walk.
  patch(-68.28,-67.73,edge,10.5,x=>upper(x)-.046,gravel,3.4)
  patch(-84.1,-67.9,edge-.28,edge+.22,x=>upper(x)-.051,flags,3.75)
  // The end of the raised walk tapers into Linden Park Road.
  {
    const v=[],idx=[],uv=[],col=[]
    for(let i=0;i<=40;i++){
      const x=lerp(lindenSteps.right,-68,i/40),k=i*2
      for(const z of [edge,diagonal(x)]){
        v.push(x,upper(x),z);uv.push(x/3.4,-z/3.4);col.push(1,1,1)
      }
      if(i)idx.push(k-2,k-1,k,k,k-1,k+1)
    }
    mesh(g,buffers(v,idx,uv,null,col),gravel)
  }
  patch(-12,71,-18,edge,upper,flags,3.75,true)
  patch(-94,-75,10.5,27,lower,setts,1.98)
  patch(-94,-69.15,27,40.85,lower,bricks,2.06)
  patch(-94,-69.15,40.85,42,lower,asphalt,4)
  patch(-75,-68,10.5,27,lower,setts,1.98)
  patch(-68,-16,10.5,27,lower,asphalt,4)
  patch(-16,-12,10.5,27,lower,red,3.9)
  // Leave the snug behind No. 39 open down to its sunken quarry tiles.
  patch(-12,76,edge,6.94,lower,red,3.9)
  patch(-12,.43,6.94,10.53,lower,red,3.9)
  patch(4.45,76,6.94,10.53,lower,red,3.9)
  patch(-12,-2.05,10.53,18.75,lower,red,3.9)
  // The back of the sunken taproom sits below the surrounding pavement.
  patch(4.94,13.86,10.53,11.251,lower,red,3.9)
  patch(4.94,13.86,16.354,18.75,lower,red,3.9)
  patch(13.86,76,10.53,18.75,lower,red,3.9)
  patch(-12,76,18.75,23.5,lower,red,3.9)
  patch(-2.05,2.81,10.53,11.34,()=>-.48,bricks,2.06)
  patch(-2.05,4.94,11.34,17.56,()=>-.48,bricks,2.06)
  patch(-69.15,-12,27,42,lower,asphalt,4)
  patch(-94,-73,42,49.8,lower,asphalt,4)
  patch(-73,-42,42,49.8,lower,setts,1.98)
  patch(-94,-42,49.8,91,lower,asphalt,4)
  patch(-42,-12,42,62,lower,setts,1.98)
  patch(-12,49.86,23.5,49,lower,bricks,2.06)
  patch(49.86,76,23.5,49,lower,red,3.9)
  patch(-12,21.38,49,62,lower,bricks,2.06)
  // The glass canopy covers a terrace below the level of the adjacent lane.
  // Leave the floor of the Sussex Arms to its interior floorboards.
  // The Forum stair descends under the parlour. Stop the paving below
  // the four edges of the well, inside its retaining walls.
  patch(-42,-33.152,62,83,lower,setts,1.98)
  patch(-33.152,-30.68,62,62.421,lower,setts,1.98)
  patch(-33.152,-30.68,64.214,83,lower,setts,1.98)
  patch(-30.68,-30.30,62,83,lower,setts,1.98)
  patch(-30.30,-18.52,62,63,lower,setts,1.98)
  patch(-30.30,-18.52,70.6,83,lower,setts,1.98)
  patch(-18.52,-18.4,62,83,lower,setts,1.98)
  patch(-18.4,-10.95,62,63.07,lower,setts,1.98)
  patch(-18.4,-10.95,70.53,83,lower,setts,1.98)
  patch(-10.95,11.2,62,72.14,lower,yard,2.06)
  patch(-10.95,.45,72.14,83,lower,yard,2.06)
  patch(.45,11.2,73.4,83,lower,bricks,2.06)
  patch(11.2,21.38,62,78,lower,bricks,2.06)
  patch(71,76,-18,edge,lower,red,3.9)
  // The paving follows the inside corner and rises gently up Flat House Passage.
  {
    const v=[],u=[],i=[],c=[]
    for(let j=0;j<=24;j++)for(let k=0;k<=19;k++){
      // Follow the inside of No. 22's party wall so the rising paving
      // never breaks through the photographic shop's level floor.
      const start=max(71,70.836-.12669*(lerp(-18,bathEdge(71),j/24)+6.8))
      const x=lerp(start,bathEnd,k/19),z=lerp(-18,bathEdge(x),j/24),n=v.length/3
      v.push(x,bathGrade(x,z),z)
      u.push(x/3.75,-z/3.75)
      const a=.91+.06*cos(x*.72+z)
      c.push(a,a,a)
      if(j&&k)i.push(n-1,n,n-21,n,n-20,n-21)
    }
    mesh(g,buffers(v,i,u,null,c),flags)
  }
  patch(76,bathEnd,-18,-3.1,lower,red,3.9)
  patch(bathEnd,89.7,-13.73,-3.1,woodsGrade,flags,3.75,true)
  patch(89.7,119,-18,-3.1,lower,red,3.9)
  patch(76,119,-3.1,35,(x,z)=>framptonsBed(x,z,lower(x,z)),red,3.9)
  const [left,right,top,bottom,...base]=patches.shift()
  surface(samples([left,right],()=>12),samples([top,bottom],()=>12),...base)
  // The deck and uphill car park meet at a retaining wall.
  const xs=samples([-71.85,-71.84,...patches.flatMap(([a,b])=>[a,b])],x=>x<=-42?.84:.4)
  const zs=samples(patches.flatMap(([,,c,d])=>[c,d]),z=>z<=edge?.84:.4)
  // Pin both sides of each ramp wall so the upper deck cannot interpolate
  // across the lane or rise through the shutter at the lower level.
  const {west,east,back}=garageRamp
  xs.push(west-.04,west+.04,east-.04,east+.04)
  zs.push(68.52,68.59,back-.04,back+.04)
  xs.sort((a,b)=>a-b);zs.sort((a,b)=>a-b)
  for(const [a,b,c,d,...opts] of patches){
    surface(xs.filter(x=>x>=a&&x<=b),zs.filter(z=>z>=c&&z<=d),...opts)
  }
  lowerRoad(g,lower,red,flags)
  const sandstone=pbr('sandstone_blocks_05',0xc7c0ba,.84)
  sandstone.vertexColors=true
  const weathered=pbr('sandstone_blocks_05',0x948e82,1.12)
  weathered.vertexColors=true
  function wall(x,z,X,Z,f,h=0,mat=sandstone){
    const v=[],u=[],i=[],c=[]
    const len=Math.hypot(X-x,Z-z),n=Math.ceil(len*2)
    for(let k=0;k<=n;k++){
      const a=lerp(x,X,k/n),b=lerp(z,Z,k/n),y=f(a,b)+h
      const bottom=min(lower(a,b),y-.08)-.1
      const age=.87+.092*cos(a*.46+b)+.047*sin(a*1.62)
      v.push(a,bottom,b,a,y,b)
      u.push(k*len/n/1.87,.985+(bottom-y)/1.79,k*len/n/1.87,.985)
      if(mat===weathered){
        const moss=.5+.25*cos(1.7*a+b)+.25*sin(3.2*a-4.1*b)
        c.push(age*(.52-.36*moss),age*(.59-.24*moss),age*(.47-.34*moss),age*.91,age,age*.98)
      }else c.push(.41*age,.46*age,.36*age,age,age,age)
      if(k)i.push(2*k-2,2*k,2*k+1,2*k-2,2*k+1,2*k-1)
    }
    mat.side=T.DoubleSide
    mesh(g,buffers(v,i,u,null,c),mat)
  }
  // At the ends of the stable steps, sloping pavers rise above the flat
  // treads. Return the stone vertically between each matching pair of
  // paving vertices, including the last half-tread on the top landing.
  const apron=zs.filter(z=>z>=72.14&&z<=73.4)
  for(const x of [.45,11.2])for(let i=1;i<apron.length;i++){
    wall(x,apron[i-1],x,apron[i],lower)
  }
  const retaining=(x,z,X,Z)=>wall(x,z,X,Z,upper,0,weathered)
  const end=lindenSteps.right
  retaining(end,diagonal(end),-68,10.5)
  retaining(end,lindenSteps.head,end,diagonal(end))
  retaining(-68,10.5,L,10.5)
  retaining(L,10.5,L,landing)
  retaining(R,landing,R,10.5)
  retaining(R,10.5,broadCorner,10.5)
  retaining(broadCorner,10.5,-12,broadToe)
  retaining(-12,broadToe,-12,edge)
  wall(-12,edge,71,edge,upper);wall(71,-18,71,edge,upper)
  const curb=pavement(pbr("stone_pavers",0xffffff,.3),"stone_pavers",.66),iron=paint(0x232426,.38,.56)
  function fence(x,z,X,Z,rail=true,height=1){
    const n=Math.ceil(Math.hypot(X-x,Z-z)/2.7),rot=-Math.atan2(Z-z,X-x)
    for(let i=0;i<n;i++){
      const a=lerp(x,X,(i+.5)/n),b=lerp(z,Z,(i+.5)/n),w=Math.hypot(X-x,Z-z)/n,y=upper(a)
      const coping=new T.BoxGeometry(w-.006,.159,rail?.285:.361)
      const pos=coping.attributes.position,uv=coping.attributes.uv
      for(let k=0;k<pos.count;k++){
        const u=pos.getX(k),v=pos.getY(k),d=pos.getZ(k)
        pos.setY(k,v+upper(a+u*cos(rot))-y)
        uv.setXY(k,(a+(k<8?d:u))/2.3,((k>=8&&k<16?-d:v)+b)/2.3)
      }
      mesh(g,coping,curb,a,y+.04,b+(rail?0:.109),rot)
      if(rail){
        const gate=place(g,railing(w,x< -12&&z>0),a,y+.11,b,rot)
        gate.scale.y=height
        gate.rotation.order='YXZ'
        gate.rotation.z=Math.atan((upper(a+w*.5*cos(rot))-upper(a-w*.5*cos(rot)))/w)
      }
    }
    hit((x+X)/2,(z+Z)/2,Math.hypot(X-x,Z-z),.23,rot)
  }
  fence(end+.1,diagonal(end)-.11,-67.95,10.35)
  hit(end+.07,1.72,.18,1.46)
  fence(-67.95,10.35,L-.135,10.35)
  fence(L-.135,10.35,L-.135,landing+.06)
  fence(R+.135,landing+.06,R+.135,10.35)
  fence(R+.135,10.35,broadCorner-.075,10.35,true,.74)
  fence(broadCorner-.075,10.35,-12.15,broadToe-.06,true,.74)
  hit(-12.15,(broadToe+edge)/2,.3,broadToe-edge)
  hit(-3,(broadToe+arcadeDrop)/2,.1,broadToe-arcadeDrop)
  // The solid treads already expose stone ends. Only the brick slope
  // needs a wall here, otherwise its face competes with those ends.
  wall(-3,approach.foot,-3,upperRun.head,broadHeight)
  const treadMat=pavement(pbr('stone_pavers',0xffffff,.42),'stone_pavers',.71)
  treadMat.color.setRGB(1.75,1.94,2.06)
  const broadStone=pavement(pbr('stone_pavers',0xffffff,.27),'stone_pavers',.71)
  broadStone.color.setRGB(.91,1.045,1.17)
  function block(x,y,z,w,d,h,slope=0,angle=0,material=treadMat){
    const geo=new T.BoxGeometry(w,h,d),p=geo.attributes.position,t=geo.attributes.uv
    for(let j=0;j<p.count;j++){
      const u=p.getX(j),v=p.getY(j),f=p.getZ(j)
      t.setXY(j,(x+(j<8?f:u))/2.7,(z+(j>=8&&j<16?-f:v))/2.7)
      p.setY(j,v+u*slope)
    }
    mesh(g,geo,material,x,y-h/2,z,angle)
  }
  // Fit the nosings to a smooth eye-height profile between the landings.
  // Each stone has a half tread at the top and bottom of the run.
  function insetFlight({left,right,head,foot,count},bottom,{top=upper,base=bottom,material=treadMat,joint=.002}={}){
    const d=(foot-head)/count,n=Math.ceil((right-left)/1.58),w=(right-left)/n
    const level=(x,i)=>lerp(top(x,head),bottom(x,foot),i/count)
    for(let i=0;i<count;i++)for(let j=0;j<n;j++){
      const x=left+w*(j+.5),z=head+i*d
      const slope=(level(x+w/2,i)-level(x-w/2,i))/w
      const y=level(x,i),depth=i===0?d/2:d
      block(x,y,z+(d-depth)/2,w-joint,depth+.002,Math.max(.23,y-base(x,z)+.13),slope,0,material)
      block(x,y+.002,z+d/2-.014,w-.003,.041,.035,slope,0,material)
    }
    if(bottom===lower)block((left+right)/2,lower((left+right)/2,foot),foot-d/4,right-left,d/2+.01,.152)
  }
  insetFlight(wallSteps,lower)
  insetFlight(lindenSteps,lindenHead)
  function flight(a,b,n,length){
    // Each end follows the survey profile. Slabs overlap below the riser.
    const height=(x,k)=>lerp(upper(x),lower(x,edge+length),k/n)
    for(let i=0;i<n;i++){
      const z=edge+length*(i+.5)/n,dy=length/n
      const slabs=round((b-a)/1.15)
      for(let j=0;j<slabs;j++){
        const x=lerp(a,b,(j+.5)/slabs),w=(b-a)/slabs
        const y=height(x,i),s=(height(x+w/2,i)-height(x-w/2,i))/w
        block(x,y,z,w-.003,dy+.002,.39,s)
        const fill=y-lower(x,z)-.235
        if(fill>.03)block(x,y-.357,z,w-.021,dy+.01,fill,s)
        block(x,y+.001,z+dy/2,w-.003,.04,.046,s)
      }
    }
  }
  // Keep the brick slope and the flat cross-landing clear of handrails.
  // Each run starts and ends halfway across a tread.
  for(const run of broadFlights){
    const {head,foot,count}=run
    // Butt the supporting slabs together. Only the nosings have open joints.
    insetFlight({left:-12,right:-3,...run},broadHeight,{top:broadHeight,base:lower,material:broadStone,joint:0})
    if(foot!==broadToe){
      const end=run===approach?foot:lowerRun.head
      const start=foot-(foot-head)/count/2
      const y=broadHeight(-7.5,foot),slope=(broadHeight(-3,foot)-broadHeight(-12,foot))/9
      block(-7.5,y,(start+end)/2,9,end-start+.002,y+.02,slope,0,broadStone)
    }
    if(run===approach)continue
    for(const x of [-11.85,-7.78,-4.23]){
      const y=broadHeight(x,head),Y=broadHeight(x,foot)
      bar(g,iron,[x,y+.87,head],[x,Y+.87,foot],.029,12)
      for(let i=0;i<=count*2;i++){
        const t=i/(count*2),z=lerp(head,foot,t)
        bar(g,iron,[x,lerp(y,Y,t)-.13,z],[x,lerp(y,Y,t)+.87,z],i===0||i===count*2?.018:.012)
      }
      hit(x,(head+foot)/2,.052,foot-head+.045)
    }
  }
  for(let i=0;i<3;i++){
    const z=72.14+.42*(i+.5)
    // A recessed bed of stone shows through the joints on the stable steps.
    block(5.825,.324+.15*(i+1),z+(i===2?.111:.012),10.83,i===2?.653:.455,.254)
    for(let j=0;j<9;j++){
      const x=.45+(j+.5)*10.75/9
      const y=.34+.15*(i+1)
      block(x,y,z,10.75/9-.004,.425,.36)
      block(x,y+.003,z-.201,10.75/9-.004,.048,.038)
    }
  }
  function handrail(x,start,end,y,Y){
    bar(g,iron,[x,y+.86,start],[x,Y+.86,end],.032)
    for(let i=0;i<=4;i++)bar(g,iron,[x,lerp(y,Y,i/4)-.15,lerp(start,end,i/4)],[x,lerp(y,Y,i/4)+.86,lerp(start,end,i/4)],.026)
    hit(x,(start+end)/2,.045,end-start)
  }
  for(const [a,b,steps] of [[-3,4,1],[4,21],[21,28,1],[28,37],[37,44,1],[44,59],[59,71,1]]){
    if(steps)flight(a,b,5,1.8)
    else {
      fence(a,edge-.1,b,edge-.1,false)
      hit(a,.5,.05,1.8);hit(b,.5,.05,1.8)
      // Face and returns under the York stone coping.
      wall(a,edge+.15,b,edge+.15,upper)
      wall(a,edge,a,edge+.15,upper)
      wall(b,edge+.15,b,edge,upper)
    }
  }
  // Each step is continuous around the corner. Trim both flights
  // against their shared diagonal at the top and the nosing.
  function stepBand(t0,t1,k,nose){
    const turnX=t=>71+t
    const turnZ=t=>bathEdge(turnX(t))+lineScale*t
    const level=x=>lerp(upper(x),lower(x,edge),k/5)+(nose?.005:0)
    function slab(a,b,isSide){
      const geometry=new T.BoxGeometry(),p=geometry.attributes.position,u=geometry.attributes.uv
      for(let i=0;i<p.count;i++){
        const s=p.getX(i),h=p.getY(i),d=p.getZ(i)
        const t=lerp(t0,t1,.5+(isSide?s:d))
        const along=lerp(a,b,.5+(isSide?d:s))
        const x=isSide?turnX(t):lerp(turnX(t),bathEnd,along)
        const z=isSide?lerp(turnZ(t),edge,along):bathEdge(x)+lineScale*t
        const y=h>0?level(x):nose?level(x)-.046:lower(x,z)-.075
        p.setXYZ(i,x,y,z)
        u.setXY(i,(i<8?z:x)/2.7,(i>=8&&i<16?-z:y)/2.7)
      }
      geometry.computeVertexNormals()
      mesh(g,geometry,treadMat)
    }
    const m=round((edge-turnZ(t0))/1.25)
    for(let j=0;j<m;j++)slab(j/m,(j+1)/m,true)
    for(let j=0;j<10;j++)slab(j/10,(j+1)/10,false)
  }
  for(let i=0;i<5;i++){
    const t=.36*(i+1),y=lerp(upper(71),lower(71,edge),i/5)
    stepBand(t-.36,t,i,false)
    stepBand(t-.032,t+.019,i,true)
    const corner=mesh(g,new T.CylinderGeometry(t,t,.904,11,1,false,0,PI/2),treadMat,71,y-.452,edge)
    const uv=corner.geometry.attributes.uv,p=corner.geometry.attributes.position
    for(let j=0;j<p.count;j++)uv.setXY(j,p.getX(j)/2.7,(p.getY(j)-p.getZ(j))/2.7)
  }
  // Outside return beside Woods Passage.
  wall(bathEnd,-8,bathEnd,bathEdge(bathEnd),upper)
  hit(bathEnd,-2.62,.16,7.93)
  const returnLength=3.356
  place(g,railing(returnLength),bathEnd-.029,upper(bathEnd),bathEdge(bathEnd)-returnLength/2,PI/2)
  const metalRail=(x,z,X,Z)=>{
    const y=ground(x,z),Y=ground(X,Z)
    for(let i=0;i<=13;i++){
      const t=i/13,a=lerp(x,X,t),b=lerp(z,Z,t),h=lerp(y,Y,t)
      bar(g,iron,[a,h-.11,b],[a,h+.9,b],i%13===0?.026:.012)
    }
    for(const h of [.181,.82,.92])bar(g,iron,[x,y+h,z],[X,Y+h,Z],h===.92?.032:.017)
    hit((x+X)/2,(z+Z)/2,Math.hypot(X-x,Z-z),.057,-Math.atan2(Z-z,X-x))
  }
  metalRail(74.365,bathEdge(74.365)-.063,73.79,bathEdge(73.79)+1.977)
  metalRail(bathEnd-.033,bathEdge(bathEnd),bathEnd-.033,bathEdge(bathEnd)+1.91)
  for(const x of [21,44,59]){
    handrail(x,edge,1.53,upper(x),lower(x,1.53))
  
  }
  for(const x of [-80,-69,-56,-43,-29,-17,17,31,51,68,82]){
    const z=x< -12? -.58:x===82?-2.32:-2.7
    const m=paint(0x3d3b37,.71,.48)
    box(g,m,x,ground(x,z)+.008,z,.58,.018,.36)
    for(let i=0;i<15;i++)box(g,0x17181a,x-.245+i*.035,ground(x,z)+.02,z,.016,.006,.3)
  }
  return g
}

// Bake the diffuse contact term at the same resolution as the plan. Narrow legs
// and the edges of steps get a second, depth-based term in finish.js.
export function contacts(){
  const canvas=artCanvas(4096,2048),ctx=canvas.getContext('2d')
  ctx.fillStyle='#fff';ctx.fillRect(0,0,4096,2048)
  ctx.scale(20,20);ctx.translate(90,16)
  for(const {x,z,r} of planes){
    const rad=(r+.22)*1.82
    const grad=ctx.createRadialGradient(x,z,0,x,z,rad)
    grad.addColorStop(0,'rgba(0,0,0,.71)')
    grad.addColorStop(.38,'rgba(0,0,0,.42)')
    grad.addColorStop(.68,'rgba(0,0,0,.13)')
    grad.addColorStop(1,'rgba(0,0,0,0)')
    ctx.fillStyle=grad;ctx.fillRect(x-rad,z-rad,2*rad,2*rad)
  }
  for(const {x,z,w,d,c,s,shade} of bounds){
    if(!shade)continue
    ctx.save()
    ctx.translate(x,z);ctx.rotate(-Math.atan2(s,c))
    for(let i=1;i<=16;i++){
      const s=(i/16)**2*(d>1?1.4:.7)
      ctx.fillStyle='rgba(0,0,0,.05)'
      ctx.fillRect(-w-s,-d-s,2*w+2*s,2*d+2*s)
    }
    ctx.restore()
  }
  // Only the red channel is sampled. Release the full RGBA canvas after
  // packing, including on mobile where the mip chain counts against RAM.
  const rgba=ctx.getImageData(0,0,canvas.width,canvas.height).data
  const shade=new Uint8Array(rgba.length/4)
  for(let i=0;i<shade.length;i++)shade[i]=rgba[4*i]
  const map=new T.DataTexture(shade,canvas.width,canvas.height,T.RedFormat)
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  canvas.width=canvas.height=1
  pavingUniforms.shadeMap.value=map
}

export function navigation(){
  if(!bounds.length)throw Error('The street geometry must be built before navigation')
  return makeRoute(bounds,planes)
}
