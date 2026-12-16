import * as T from 'three'
import {PI,pbr,mesh} from './core.js'

// Rounded-cut rails. Each board takes its own strip of the scan, with the
// grain running from end to end, including the edges and the underside.
const tones=[2.15,2.84,2.51,1.78].map(f=>{
  const m=pbr('weathered_planks',0xffffff,.42)
  m.color.setRGB(1.24*f,f,.87*f);m.roughness=.67
  return m
})
const geometry=new Map()
export function plank(g,x,y,z,width,height,length,seed=1,yaw=0){
  const k=(seed+1000)%9,key=[width,height,length,k].join()
  if(!geometry.has(key)){
    const a=width*.5,b=height*.5,r=Math.min(a,b,.006)
    const shape=new T.Shape()
    shape.moveTo(-a+r,-b)
    shape.lineTo(a-r,-b);shape.lineTo(a,-b+r);shape.lineTo(a,b-r);shape.lineTo(a-r,b)
    shape.lineTo(-a+r,b);shape.lineTo(-a,b-r);shape.lineTo(-a,-b+r);shape.closePath()
    const geo=new T.ExtrudeGeometry(shape,{depth:length,bevelEnabled:false})
    geo.translate(0,0,-length*.5)
    const {position:p,uv,normal:n}=geo.attributes
    for(let i=0;i<p.count;i++){
      const u=Math.abs(n.getX(i))>.84?p.getY(i)/height:p.getX(i)/width
      const v=Math.abs(n.getZ(i))>.8?p.getY(i):p.getZ(i)
      uv.setXY(i,.116+k*.1118+u*.094,.484+v*.528)
    }
    geometry.set(key,geo)
  }
  return mesh(g,geometry.get(key),tones[Math.abs(seed)%4],x,y,z,yaw)
}
