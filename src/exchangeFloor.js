// The two Corn Exchange approaches share dimensions with the visible
// masonry. A ramp between the tread centres keeps the eye moving smoothly.
export const shoppingSteps={start:-35.5,run:.336,count:6,top:.23}
export const serviceSteps={
  x:-12.61,z:63.014,X:-8.77,Z:61.604,
  back:1.673,landing:2.811,run:.26,count:5,top:.852,depth:1.449
}
const {x,z,X,Z}=serviceSteps
const length=Math.hypot(X-x,Z-z),c=(X-x)/length,s=(z-Z)/length
const rise=(low,high,t)=>low+(high-low)*Math.max(0,Math.min(t,1))

export function exchangeFloor(x,z,base){
  if(x>=-35.7&&x< -32&&z>=44.95&&z<=50.36){
    const {start,run,count,top}=shoppingSteps
    const foot=start-.5*run
    return rise(base(x,z),top,(x-foot)/(run*count))
  }
  if(x< -11.3||x> -8.25||z<61.59||z>64.12)return null
  const {x:a,z:b,back,landing,run,count,top,depth}=serviceSteps
  const u=(x-a)*c-(z-b)*s,v=(x-a)*s+(z-b)*c
  const foot=landing+run*(count-.5)
  if(u<back||u>foot||v<.024||v>depth)return null
  return rise(base(x,z),top,(foot-u)/(run*count))
}
