// No. 72. +u runs along the shopfront towards La Casa Vecchia, −v
// away from the arcade. The stair well is enclosed from the restaurant.
// The walk has only one accessible level at any point in plan.
export const loungeX=-80.5,loungeZ=-6.179545454545455,loungeYaw=Math.atan(1/44)
export const loungeLevel=6.111,threshold=2.152,steps=22,going=.264,porch=.948
export const flight=steps*going,rise=(loungeLevel-threshold)/steps
const c=Math.cos(loungeYaw),s=Math.sin(loungeYaw)
export const loungePoint=(u,v)=>[loungeX+c*u+s*v,loungeZ-s*u+c*v]
export function loungeFloor(x,z){
  const u=(x-loungeX)*c-(z-loungeZ)*s,v=(x-loungeX)*s+(z-loungeZ)*c
  if(v>=0||v< -13||u< -3.47||u>3.47)return
  if(u<1.645||v<=-porch-flight)return loungeLevel
  // Interpolate along the nosings to avoid snapping at every tread.
  if(v<=-porch)return threshold+(-v-porch)*rise/going
  const walk=2+(x+84)*.025
  return walk+(threshold-walk)*(-v/porch)
}
export function loungeInterior(x,z){
  const u=(x-loungeX)*c-(z-loungeZ)*s,v=(x-loungeX)*s+(z-loungeZ)*c
  if(v>=0||v< -13||u< -3.47||u>3.47)return 0
  if(u<1.645)return 1
  const t=Math.min(1,-v/1.463)
  return t*t*(3-2*t)
}
