import {ramp,lerp} from './core.js'

const inBar=(x,z)=>x>=-30.4&&x<=-18.4&&z>=62.9&&z<=70.7
const inAnnexe=(x,z)=>x>=-33.7&&x< -30.4&&z>=62.06&&z<=68.28
const inPorch=(x,z)=>x> -18.4&&x<=-16.76&&Math.abs(z-66.8)<1.01
const onSteps=(x,z)=>x>=-32.83&&x<=-30.4&&z>68.28&&z<=69.66
function smooth(t){return t*t*(3-2*t)}

// The stair sits behind the servery. Its lower end is a level landing
// in front of the WC door. Local -Z points towards the back of the pub.
export const wcFlight={left:2.573,right:3.641,top:-8.787,bottom:-4.206,n:13,run:.258,drop:2.496}
export function onWcStair(x,z){
  const {left,right,top,bottom}=wcFlight,u=66.8-z,v=x+18.4
  return u>left&&u<right&&v>=top-.31&&v<=bottom
}

// Once below the return wall the fire and mirror are out of sight.
export function belowReturn(x,z){
  return x> -18.4+wcFlight.top+.38&&onWcStair(x,z)
}

// Both entrances fade into the interior over the length of the approach.
export function pubInterior(x,z){
  if(inBar(x,z)||inAnnexe(x,z))return 1
  if(inPorch(x,z))return smooth(ramp(x,-16.76,-18.4))
  if(onSteps(x,z))return smooth(ramp(z,69.62,68.28))
  return 0
}

// The bar, annexe and terrace are at three different levels. Interpolate
// within the doorways so the camera does not jump at either threshold.
export function pubFloor(x,z,lower){
  if(onWcStair(x,z)){
    const {top,n,run,drop}=wcFlight
    return -.318-drop*ramp(x+18.4,top-run*.5+.025,top+(n-.5)*run+.025)
  }
  if(inBar(x,z)||inAnnexe(x,z))return lerp(-.318,-.372,ramp(x,-30.23,-30.57))
  if(inPorch(x,z))return lerp(-.318,-.38,ramp(x,-17.11,-16.76))
  if(onSteps(x,z))return lerp(-.372,lower(x,z),ramp(z,68.71,69.58))
}
