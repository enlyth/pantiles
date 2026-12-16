// No. 48 sits on the shallower stretch of the Upper Walk. Metres along
// the frontage are positive to the right; negative v is into the shop.
export const odeyX=3.2,odeyZ=-9.961864406779661,odeyYaw=Math.atan(1.7/26.55)
export const odeyWidth=9.018430488744798,odeyLevel=2.217,odeyDepth=5.846
const c=Math.cos(odeyYaw),s=Math.sin(odeyYaw)
export const odeyPoint=(u,v)=>[odeyX+c*u+s*v,odeyZ-s*u+c*v]
export function odeyFloor(x,z){
  const u=(x-odeyX)*c-(z-odeyZ)*s,v=(x-odeyX)*s+(z-odeyZ)*c
  if(v>=0||v< -odeyDepth||u< -4.423||u>3.138)return
  if(v<=-.642)return odeyLevel
  const street=x<5?2.1+(5-x)*.015:2.1+(5-x)/300
  return street+(odeyLevel-street)*(-v/.642)
}
export function odeyInterior(x,z){
  const u=(x-odeyX)*c-(z-odeyZ)*s,v=(x-odeyX)*s+(z-odeyZ)*c
  if(v>=-.00001||v< -odeyDepth||u< -4.423||u>3.138)return 0
  const t=Math.min(1,-v/1.347)
  return t*t*(3-2*t)
}
