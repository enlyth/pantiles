import {registerAction} from './actions.js'
import {voices} from './propSound.js'

// One-shot mechanisms. Drive the moving parts and the corresponding
// resonances from the same timings, without a permanent audio loop.
export function exhibit(parent,model,{map,point,radius,reach=2.45,front=[0,0,1],duration,sound,move}){
  let t=0,reverse=true
  registerAction(parent,{
    map,point,radius,reach,front,model,label:map[0],
    use({play}){
      t=0;reverse=!reverse
      play((ctx,to)=>sound(voices(ctx,to),reverse))
    },
    update(dt,{reduce}){
      t=Math.min(duration,t+dt)
      move(t,reverse,reduce)
      return t<duration
    }
  })
}
