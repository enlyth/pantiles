// Sunken terrace and cellar are nearly level. The red quarry tiles land
// 18 mm above the neighbouring setts at the chamfer of the old Gloster.
export const tapLevel=-.462
const chamfer=(x,z)=>(x-z+12.019)*Math.SQRT1_2
function cellar(x,z){
  return x>=2.716&&x<=13.81&&z>=10.8&&z<=16.373&&(x<4.6||z>=11.25)
}
export function tapFloor(x,z){
  if(!cellar(x,z))return null
  const d=chamfer(x,z)
  return d<0?null:Math.min(tapLevel,-.48+d*.09)
}
export function tapInterior(x,z){
  if(!cellar(x,z)&&!(x>2.3&&x<4.77&&z>14.6&&z<16.5))return 0
  const t=Math.min(1,Math.max(0,(chamfer(x,z)+.325)/.966))
  return t*t*(3-2*t)
}
