// Survey coordinates of the middle of No. 37 and its alignment along the
// Lower Walk. Facing the windows, local x is right and negative z is inside.
export const mottramAngle=Math.PI-Math.atan2(1.38,27.35)
export const mottramX=8.55,mottramZ=3.22+(mottramX+3.25)*1.38/27.35
export const cookshop=1.24,china=1.606,showroom=1.336
const c=Math.cos(mottramAngle),s=Math.sin(mottramAngle)
export const shopLeft=(24.1-mottramX)/c,shopRight=(4.8-mottramX)/c
export const shopPoint=(x,z)=>[mottramX+c*x+s*z,mottramZ-s*x+c*z]
const localX=(x,z)=>c*(x-mottramX)-s*(z-mottramZ)
const depth=(x,z)=>-s*(x-mottramX)-c*(z-mottramZ)
const ramp=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)))
export function mottramInterior(x,z){
  if(x<4.4||x>24.16||z<3.1||z>11.6)return 0
  const u=localX(x,z),v=depth(x,z)
  if(u<shopLeft||u>shopRight||v>7)return 0
  if(Math.abs(u)<.94){
    const t=ramp(v,-.32,.79)
    return t*t*(3-2*t)
  }
  return v>0?1:0
}
export function mottramFloor(x,z){
  if(x<4.4||x>24.16||z<3.1||z>11.6)return
  const u=localX(x,z),v=depth(x,z)
  if(u<shopLeft||u>shopRight||v>7)return
  if(Math.abs(u)<.92&&v>=-.205&&v<.19)return 1.18+(cookshop-1.18)*ramp(v,-.205,.19)
  if(v<0)return
  // Three oak risers up to the mug wall, then two down into the room
  // beneath the double bow. Blend foot height across each short flight.
  if(u> -7)return cookshop+(china-cookshop)*ramp(u,-4.823,-5.673)
  return showroom+(china-showroom)*ramp(u,-9.616,-9.014)
}
