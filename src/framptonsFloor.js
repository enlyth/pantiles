// No. 2 occupies the south-east corner of the raised footway. The
// diagonal main door is next to the gates on the Nevill Street side.
export const bankYaw=-Math.atan2(6.3,10.1)
export const bankHalf=Math.hypot(10.1,6.3)*.5,bankCut=1.564
export const bankRise=.077
export const bankLevel=-.46-.11*1.35/3.5+bankRise
const c=Math.cos(bankYaw),s=Math.sin(bankYaw),m=Math.SQRT1_2
const scale=(x,a,b)=>Math.min(1,Math.max(0,(x-a)/(b-a)))
const step=x=>x*x*(3-2*x)
export const bankPoint=(u,v)=>[104.55+c*u+s*v,15.85-s*u+c*v]
export const bankDoor=(a,b)=>bankPoint(bankHalf-bankCut/2+(a+b)*m,-bankCut/2+(b-a)*m)
// Two equal straight flights run side by side. A solid central wall
// separates the different heights. At its end both paths meet the level
// half landing, so turning in place never changes the visitor's elevation.
export const bankStairs={
  start:-4.682,going:.244,rise:.1886,count:10,
  left:-5.691,right:-1.478,front:-5.933,spine:-7.495,rear:-8.67
}
const {start,going,rise,count,left,right,front,spine,rear}=bankStairs
export const bankTurn=start+(count-1)*going
export function bankReturn(x,z){
  const u=(x-104.55)*c-(z-15.85)*s,v=(x-104.55)*s+(z-15.85)*c
  return u>left&&u<bankTurn-.37&&v<spine&&v>rear
}
export function framptonsFloor(x,z){
  if(x<99||x>114.84||z<4.97||z>19.43)return null
  const u=(x-104.55)*c-(z-15.85)*s,v=(x-104.55)*s+(z-15.85)*c
  const door=(u+v-bankHalf+bankCut)*m
  if(Math.abs(u-v-bankHalf)<1.438&&door>-.21&&door<.684){
    // Two adjacent stone nosings bridge the sloping brick pavement.
    const outside=z<18?-.46-.11*(z-14.5)/3.5:-.57-.03*(z-18)/3
    return bankLevel+(outside-bankLevel)*step(scale(door,-.21,.684))
  }
  if(Math.abs(u)>bankHalf||v>0||v< -9||door>0)return null
  if(v<front&&v>rear-.08&&u>=left&&u<=right){
    // Interpolate at tread centres. The first and last half-treads blend
    // into the level landings, including the apron at the bar entrance.
    const up=Math.min(count,Math.max(0,(u-start)/going+.5))
    return bankLevel+rise*(v>spine?up:2*count-up)
  }
  return bankLevel
}
export function framptonsInterior(x,z){
  if(x<99||x>114.84||z<4.97||z>19.43)return 0
  const u=(x-104.55)*c-(z-15.85)*s,v=(x-104.55)*s+(z-15.85)*c
  const door=(u+v-bankHalf+bankCut)*m
  if(Math.abs(u-v-bankHalf)<1.611&&door> -1.22)return step(scale(-door,-.638,1.22))
  return Math.abs(u)<bankHalf&&v<=0&&v> -9&&door<0?1:0
}

// The Nevill Street grade rises across the bank footprint. Keep those
// pavers below the interior slab, without changing the street elevation.
export function framptonsBed(x,z,y){
  if(x<99||x>114.84||z<4.97||z>19.43||y<bankLevel-.061)return y
  const u=(x-104.55)*c-(z-15.85)*s,v=(x-104.55)*s+(z-15.85)*c
  return Math.abs(u)<bankHalf&&v<0&&v> -9?Math.min(y,bankLevel-.139):y
}
