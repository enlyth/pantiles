// Local levels in metres relative to 80.6 m AOD. See data/passage/plan.png.
// The DTM dips underneath roofs. In the two tunnels interpolate the actual
// paving returns at each mouth instead. Constant grades span each step flight
// so walking height follows the stair smoothly.
import {ramp,lerp,profile} from './core.js'

const west=[[0,1.9],[2,1.53],[3,1.35],[5,1.24],[8.33,1.01],[12.33,.71],[20,0],[23.7,-.28],[29.4,-.70],[35.3,-1.06],[39.2,-1.18],[43.3,-1.15]]
export const linden=z=>profile(z,west)
export const diagonal=x=>-.4+(x+84)*10.9/16
const returnRoad=[[-78,-1.15],[-72,-1.02],[-65,-.91],[-52,-.81],[-47,-.92],[-41,-.83]]
const serviceLane=[[35,-.32],[45,-.83],[55,-.97],[59.2,-.98],[64,-1.03],[68,-.97],[71,-.9]]
const lane=[[-42,-.99],[-38,-.89],[-34,-.79],[-30,-.65],[-25,-.4],[-20,-.25],[-18.4,-.23],[-14,-.04],[-12,0],[-10,.38],[-8,.46],[-2,.69],[.5,.784]]
const southCourt=[[-11,.17],[-6,.29],[0,.34],[10,.34],[14,.46]]
const northCourt=[[-11,.17],[-8,.2],[0,.26],[8,.22],[13,.24]]
const passage=[[21,.11],[23.5,.15],[33,.28],[36,.29],[42,.33],[49,.29],[57,.24],[62,.22]]
export const patioHeight=x=>-.38+.55*ramp(x,-12.05,-10.95)
export function grade(x,z,original){
  if(x<-70){
    const pavement=lerp(original,linden(z),ramp(x,-70,-78))
    return lerp(pavement,profile(x,returnRoad),ramp(z,30,43))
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
    return lerp(street,turn,ramp(z,33,42))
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
  const high=lerp(.79,profile(x,[[12,.79],[14,.98],[19,1.92],[23,2.37],[28,2.55]]),ramp(x,11,13))
  const terrace=lerp(profile(x,lane),high,ramp(x,-2,.5))
  const level=lerp(court,terrace,ramp(z,69.5,74.2))
  const step=lerp(court,terrace,ramp(z,72.14,73.4))
  const streetEnd=lerp(.22,high,ramp(z,61.5,73.4))
  return lerp(lerp(level,step,ramp(x,-3,.45)),streetEnd,ramp(x,11.2,14.3))
}
