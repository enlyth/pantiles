import {PI,sin,cos,group,paint,bar,box,cyl} from './core.js'
import {part,brass,turned} from './pubJoinery.js'
import {registerAction} from './actions.js'
import {voices} from './propSound.js'

// The clapper strikes opposite lips half a period apart. The upper
// partials die out quickly, leaving a slow beat between the two main modes.
const half=.264
function chime(ctx,to){
  const {tone}=voices(ctx,to)
  const first=half/2
  for(const [time,strength] of [[first,1],[first+half,.68]]){
    for(const [hz,level,duration] of [
      [484,.044,2.1],[967,.096,1.86],[970.4,.048,1.53],[1164,.045,1.3],
      [1931,.038,.68],[2749,.033,.36],[3914,.019,.18],[5228,.014,.06]
    ])tone(time,hz,hz,duration,strength*level)
  }
}

export function lastOrders(back){
  const bracket=part(back,.991,2.166,.253)
  box(bracket,brass,-.187,-.012,-.154,.083,.143,.017)
  bar(bracket,brass,[-.187,-.058,-.15],[-.081,0,-.066],.008)
  bar(bracket,brass,[-.187,0,-.15],[0,0,-.066],.013)
  cyl(bracket,brass,0,0,-.021,.01,.01,.116).rotation.x=PI/2
  cyl(bracket,brass,0,0,.031,.016,.016,.009).rotation.x=PI/2

  // Keep only the three moving pieces out of the static town batches.
  const model=group()
  const bell=turned(model,brass,0,0,0,[
    [0,-.052],[.031,-.055],[.043,-.068],[.057,-.123],[.079,-.155],
    [.097,-.172],[.099,-.179],[.105,-.179],[.109,-.175],[.107,-.17],
    [.098,-.166],[.093,-.159],[.094,-.155],[.088,-.151],[.071,-.127],
    [.061,-.102],[.052,-.065],[.055,-.062],[.055,-.057],[.037,-.042],
    [.019,-.038],[.016,-.025],[.022,-.02],[.022,.007],[.016,.017],[0,.02]
  ],32)
  const clapper=turned(model,paint(0x644229,.27,.66),0,0,0,[
    [0,-.215],[.009,-.214],[.009,-.202],[.019,-.195],[.024,-.182],
    [.02,-.169],[.007,-.16],[.006,-.04]
  ],16)
  const pull=turned(clapper,paint(0xffdf9e,.87),0,-.212,0,[
    [0,-.195],[.016,-.195],[.022,-.184],[.021,-.172],[.012,-.164],
    [.015,-.16],[.014,-.154],[.009,-.152],[.008,-.022],[.012,-.018],
    [.012,-.007],[.008,-.003],[.005,.006]
  ],12)

  const duration=2.2
  let elapsed=duration
  registerAction(bracket,{
    map:['Ring the bell',-23.163,67.16,PI/2,.154,'Inside the Sussex Arms'],
    point:[0,-.194,0],front:[0,0,1],radius:.31,reach:3.35,label:'Ring the last-orders bell',model,
    use({play}){
      elapsed=0
      play(chime)
    },
    update(dt,{reduce}){
      elapsed+=dt
      const moving=elapsed<duration
      const phase=PI*elapsed/half
      const swing=moving?Math.exp(-Math.max(0,elapsed-1.5*half)*2.8)*(reduce?.17:1):0
      // The clapper leads, then the shell rocks on its pin after impact.
      const recoil=Math.max(0,phase-PI/2)
      bell.rotation.z=.155*swing*sin(.79*recoil)
      clapper.rotation.z=bell.rotation.z+.41*swing*sin(phase)
      pull.rotation.z=swing*(.37*sin(phase*.84)-.23*sin(phase))
      pull.rotation.x=-.26*swing*(1-cos(phase))
      return moving
    }
  })
}
