import {ground,hit,disc} from './ground.js'
import {railing,planter} from './furniture.js'
import {place,lerp} from './core.js'

export function marketStreet(g){
  for(const [x,z,X,Z] of [[50.14,33.06,50.78,36.92],[50.78,36.92,55.77,36.78],
    [55.77,36.78,56.18,28.853],[56.18,28.853,68.91,31.846]]){
    const length=Math.hypot(X-x,Z-z),n=Math.ceil(length/2),a=-Math.atan2(Z-z,X-x)
    hit((x+X)/2,(z+Z)/2,length+.081,.119,a)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,u=lerp(x,X,t),v=lerp(z,Z,t)
      const h=ground(u,v)
      place(g,railing(length/n),u,h,v,a)
    }
  }
  for(const [i,x,z] of [[3,51.04,36.48],[8,55.25,36.31],[17,55.764,30.013],[18,56.621,28.404],[9,66.52,30.827]]){
    place(g,planter({seed:i}),x,ground(x,z),z)
    disc(x,z,.385)
  }
}
