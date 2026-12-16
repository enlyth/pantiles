// No. 40 shares the crossfall and frame of the row. The vestibule sits
// to the left of the steel-framed window, so its doorway is at u ≈ -.88.
export const wineX=18.435,wineZ=-10.345563798219585,wineWidth=3.1301240190629707
export const wineLevel=2.092,wineDepth=15.44,wineYaw=.008901842008279608
const c=Math.cos(wineYaw),s=Math.sin(wineYaw)
export const winePoint=(u,v)=>[wineX+u*c+v*s,wineZ-u*s+v*c]
export function wineFloor(x,z){
  if(x<16.69||x>20.06||z> -10.288||z< -25.9)return
  const u=(x-wineX)*c-(z-wineZ)*s,v=(x-wineX)*s+(z-wineZ)*c
  if(Math.abs(u)>1.536||v>0||v< -wineDepth)return
  if(v<=-.642)return wineLevel
  const walk=2.1-(x-5)/300
  return walk+(wineLevel-walk)*(-v/.642)
}
export function wineInterior(x,z){
  const u=(x-wineX)*c-(z-wineZ)*s,v=(x-wineX)*s+(z-wineZ)*c
  if(v>-.00001||Math.abs(u)>1.537||v< -wineDepth)return 0
  const t=Math.max(0,Math.min(1,-v/1.51))
  return t*t*(3-2*t)
}
