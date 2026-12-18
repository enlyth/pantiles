// Local levels in metres relative to 80.6 m AOD. See data/passage/plan.png.
// The DTM dips underneath roofs. In the two tunnels interpolate the actual
// paving returns at each mouth instead. Constant grades span each step flight
// so walking height follows the stair smoothly.
import {ramp,lerp,profile} from './core.js'

const west=[[0,1.9],[2,1.53],[3,1.35],[5,1.24],[8.33,1.01],[12.33,.71],[20,0],[23.7,-.28],[29.4,-.70],[35.3,-1.06],[39.2,-1.18],[43.3,-1.15]]
export const linden=z=>profile(z,west)
// The short Linden flight ends against the first pier of the sloping wall.
export const lindenSteps={left:-84.82,right:-79.8,head:1.04,foot:2.8,count:5}
export const diagonal=x=>x<lindenSteps.right?lindenSteps.head:-.4+(x+84)*10.9/16
export const wallSteps={left:-27.62,right:-26.14,head:6.32,foot:10.5,count:15}
// Broad steps opposite the Taproom. Fractions of the local rise retain
// the crossfall of Upper Walk, fading to level brick at the foot.
export const broadCorner=-14.4
export const broadToe=7.28
export const terraceEdge=x=>lerp(10.5,broadToe,ramp(x,broadCorner,-12))
export const broadFlights=[
  {head:-.4,foot:.59,count:3,from:1,to:.81},
  {head:2.96,foot:4.44,count:4,from:.69,to:.69*5/9},
  {head:5.33,foot:broadToe,count:5,from:.69*5/9,to:0}
]
const broadProfile=broadFlights.flatMap(({head,foot,from,to})=>[[head,from],[foot,to]])
export const broadLevel=(x,z,upper)=>lerp(.11,upper(x),profile(z,broadProfile))
const returnRoad=[[-78,-1.15],[-72,-1.02],[-65,-.91],[-52,-.81],[-47,-.92],[-41,-.83]]
const serviceLane=[[35,-.32],[45,-.83],[55,-.97],[59.2,-.98],[64,-1.03],[68,-.97],[71,-.9]]
const lane=[[-42,-.99],[-38,-.89],[-34,-.79],[-30,-.65],[-25,-.4],[-20,-.25],[-18.4,-.23],[-14,-.04],[-12,0],[-10,.38],[-8,.46],[-2,.69],[.5,.784]]
const stableTop=[[12,.79],[14,.98],[19,1.92],[23,2.37],[28,2.55]]
const southCourt=[[-11,.17],[-6,.29],[0,.34],[10,.34],[14,.46]]
const northCourt=[[-11,.17],[-8,.2],[0,.26],[8,.22],[13,.24]]
const passage=[[21,.11],[23.5,.15],[33,.28],[36,.29],[42,.33],[49,.29],[57,.24],[62,.22]]
// The low end of the five terrace steps and the adjacent ramp coincide.
export const patio={low:-.38,high:.17,foot:-12.18,head:-10.95,count:5}
export const patioHeight=x=>lerp(patio.low,patio.high,ramp(x,patio.foot,patio.head))
// Linden Park car park has two levels, with Sussex Mews between them.
// Profile the visible ramps separately. Walls conceal the transitions between
// the two parking floors. See data/geo/auction.md for the source sections.
const uphill=[[46,-1.12],[54,-.98],[60,-.80],[65,-.59],[70,-.32],[75,-.06],[80,.27],[90,1.85],[96,2.88],[104,4.11]]
const apron=[[46,-1.02],[54,-.85],[60,-.62],[65,-.28],[68,-.06],[71,.40],[73.4,.7],[76,.72],[80,.81],[90,1.94]]
export const auctionSteps={x:-41.44,start:70.22,count:10,run:.373,foot:-.94,top:.70}
// Retaining wall centre lines. The eastern cheek is shared with the steps.
export const garageRamp={west:-46.21,east:-42.43,foot:-2.03,back:74.75}
function auctionLevel(x,z,low){
  if(z<=46||x> -40.43)return low
  if(x< -71.84){
    const road=lerp(profile(z,uphill),profile(z,apron),ramp(x,-78.8,-71.9))
    return lerp(low,road,ramp(z,46,50))
  }
  const deck=.70+.055*ramp(z,74.1,76)
  if(x>garageRamp.east){
    const {start,count,run,foot,top}=auctionSteps
    const first=start-.5*run-.046
    const stair=lerp(foot,top,ramp(z,first,first+count*run))
    return lerp(low,z>=74.1?deck:stair,ramp(z,69,start))
  }
  if(z>=garageRamp.back)return deck
  if(x>garageRamp.west&&z>=61.76)return lerp(low,garageRamp.foot,ramp(z,68.4,74.4))
  if(z>=68.55||(x> -63.42&&x<= -55.2&&z>=67.58)||(x> -56.2&&x< -50.84&&z>=63.85))return deck
  // The covered parking exit is centred on (-50.2,59.2). Its ramp rises
  // by just over a metre across the gap between the hall and the lane.
  const rampOut=lerp(-2.04,low,ramp(x,-50.15,-43.91))
  return z<49.87?low:rampOut
}
function generalGrade(x,z,original){
  if(x<-70){
    const pavement=lerp(original,linden(z),ramp(x,-70,-78))
    return auctionLevel(x,z,lerp(pavement,profile(x,returnRoad),ramp(z,30,43)))
  }
  if(x> -5&&x<17&&z>8&&z<21){
    // Level paving at the foot of the cellar steps (2018 return cluster).
    original=lerp(original,.12,ramp(z,8,11.2)*ramp(x,-5,-2)*ramp(x,17,11)*ramp(z,21,19))
  }
  if(z<17)return original
  const street=lerp(original,.11,ramp(z,17,21)*ramp(x,-38,-18))
  if(z<=21)return street
  const path=profile(z,passage)
  if(z<33)return lerp(street,path,ramp(z,21,26)*ramp(x,-29,4))
  if(x<-32){
    const elbow=lerp(profile(x,returnRoad),profile(z,serviceLane),ramp(x,-52,-41))
    const turn=lerp(elbow,profile(x,lane),ramp(z,64,72))
    return auctionLevel(x,z,lerp(street,turn,ramp(z,33,42)))
  }
  if(z<61.5){
    const service=lerp(street,profile(z,serviceLane),ramp(z,33,42))
    const under=lerp(service,path,ramp(x,-32,-4))
    return lerp(under,profile(x,lane),ramp(z,57,62)*ramp(x,-8,-12))
  }
  if(x < -10.95){
    const pavement=lerp(profile(x,lane),-.26+.05*(x+18.4),ramp(x,-34,-27)*ramp(z,72,68))
    return lerp(pavement,.17,ramp(x,-12,-10.95)*ramp(z,72,70.5))
  }
  // Courtyard east of the pub, including the three steps at the old stables.
  const court=lerp(profile(x,northCourt),profile(x,southCourt),ramp(z,62,69))
  const high=lerp(.79,profile(x,stableTop),ramp(x,11,13))
  const terrace=lerp(profile(x,lane),high,ramp(x,-2,.5))
  const level=lerp(court,terrace,ramp(z,69.5,74.2))
  const step=lerp(court,terrace,ramp(z,71.916,73.176))
  const streetEnd=lerp(.22,high,ramp(z,61.5,73.4))
  return lerp(lerp(level,step,ramp(x,-3,.45)),streetEnd,ramp(x,11.2,14.3))
}
// Ground returns along Pink Alley and the Market Street junction. The two
// bends run down towards each other, with the low point behind No. 7.
// See data/geo/pink.md for profiles and approximate tie-ins.
const northSide=[[27,1.22],[39.5,1.17],[46,1.13],[53,1.01],[59,.845],[67,.55],[74,.272],[80,.1],[86,-.062]]
const alley=[[28,.21],[38,.53],[42,.51],[46,.415],[49.9,.28],[53.81,.044],[58,-.207],[62,-.447],[66,-.536],[70,-.81],[74,-.905],[78,-1.02],[82.1,-1.11]]
const service=[[22.03,.044],[25,-.24],[29,-.51],[33,-.72],[37,-.83],[43,-.74],[47,-.52]]
const vintry=[[4,-.046],[6.7,-.17],[10,-.30],[13,-.39],[16,-.52],[19,-.67],[22,-.86],[25,-1.02],[28.3,-1.11]]
const approach=[[4,-.055],[6.7,-.17],[10,-.35],[13,-.44],[14.5,-.46],[18,-.57],[21,-.60],[26,-.647],[35,-.57]]
export const nevillOffset=-.719
export function grade(x,z,base){
  const y=generalGrade(x,z,base)
  if(x<=28||z<=0||z>=51)return y
  const mid=x<=53.81?21.49+.54*ramp(x,38.14,53.81):22.03+6.3*ramp(x,53.81,82.1)
  const lane=profile(x,alley)
  const dx=profile(x,northSide)
  const front=lerp(dx,lane,ramp(z,4,mid))
  const fall=profile(z,service)-profile(mid,service)
  const back=lerp(lane+.025*ramp(z,mid,mid+4),lane+fall,ramp(x,46,53)*ramp(x,70,53))
  const side=lerp(profile(z,vintry),profile(z,approach),ramp(x,85,92))
  const cross=lerp(back,profile(z,service),ramp(x,46,50)*ramp(x,60,55)*ramp(z,23.6,30.6))
  const street=lerp(z<=mid?front:cross,side,ramp(x,80,85))
  return lerp(y,street,ramp(x,28,38)*ramp(z,2-2*ramp(x,77,85),4.4)*ramp(z,51,43))
}
