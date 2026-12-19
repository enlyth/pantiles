import {coverRect} from './shelter.js'
import * as T from 'three'
import {box,bar,cyl,group,place,paint,pbr,mesh,PI,round,cos,sin,lerp} from './core.js'
import {disc,upper} from './ground.js'
import {hangingBasket} from './furniture.js'

const iron=paint(0x232626,.44,.47),porcelain=paint(0xfbf6ea,.54),trim=paint(0xece7db)
const plaster=pbr('white_plaster_02',0xffffff,.38)
plaster.color.setRGB(1.7,1.7,1.75)
const bulb=new T.MeshBasicMaterial({color:0xffefa2})
bulb.userData.light='festoon'
const globe=new T.SphereGeometry(.034,8,5)
const profile=[[.218,0],[.218,.037],[.187,.048],[.187,.075],[.202,.107],[.202,.13],[.184,.149],[.17,.17],[.157,.206],[.152,.246],[.156,.267],[.156,.31],[.143,.324],[.126,2.75],[.13,2.775],[.152,2.785],[.152,2.815],[.14,2.84],[.14,2.90],[.172,2.94],[.181,2.98],[.214,3.01],[.214,3.052],[.191,3.07],[.196,3.11]]
const shaft=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),24)
for(let i=0;i<shaft.attributes.uv.count;i++){
  shaft.attributes.uv.setY(i,shaft.attributes.position.getY(i)/1.8)
}
const petal=new T.SphereGeometry(1,7,5)
function column(g,x,y,z,h,type){
  const foot=type===2?.59:.365,w=type===2?.53:.46
  const o=place(g,group(),x,y,z)
  box(o,iron,0,.047,0,w+.06,.094,w+.06)
  box(o,iron,0,foot/2,0,w,foot,w)
  box(o,iron,0,foot-.021,0,w+.024,.061,w+.024)
  mesh(o,shaft,plaster,0,foot,0).scale.y=(h-foot-.08)/3.11
  box(o,trim,0,h-.081,0,.47,.073,.47)
  box(o,porcelain,0,h-.031,0,.53,.063,.53)
  if(type===1){
    for(let j=0;j<10;j++){
      const a=j*PI/5
      const p=mesh(o,petal,trim,.164*sin(a),h-.234,.164*cos(a),a)
      p.scale.set(.034,.106,.043);p.rotateX(.38)
    }
  }
}
export function balustrade(g,a,b,z,y,cross=false){
  const n=round((b-a)/(cross?1.06:.27))
  for(const dh of [.09,.81,.89])box(g,iron,(a+b)/2,y+dh,z,b-a,.043,.06)
  for(let i=0;i<=n;i++){
    const x=lerp(a,b,i/n),dx=(b-a)/n
    const w=i%5===0||cross?.045:.022
    box(g,iron,x,y+.455,z,w,.89,w)
    if(i===n)continue
    if(cross){
      for(const s of [-1,1])bar(g,iron,[x,y+.445+s*.36,z],[x+dx,y+.445-s*.36,z],.027,6)
    }else{
      for(const s of [-1,1])for(const t of [-1,1]){
        bar(g,iron,[x+dx*.5,y+.45+s*.35,z],[x+dx*(.5+.48*t),y+.45,z],.012,5)
      }
    }
  }
}
export function festoon(g,left,width,height,z,count=6,drop=.121){
  const y=t=>height-drop*sin(t*PI)
  for(let i=0;i<count;i++){
    const p=i/count,q=(i+1)/count,x=left+p*width
    bar(g,iron,[x,y(p),z],[left+q*width,y(q),z],.006,4)
    cyl(g,iron,x,y(p)-.018,z,.015,.016,.042,6)
    mesh(g,globe,bulb,x,y(p)-.058,z)
  }
}
export function arcade(g,x1,z1,x2,z2,bays,type=0,project=false,depth=3.3){
  const angle=-Math.atan2(z2-z1,x2-x1),w=Math.hypot(x2-x1,z2-z1)
  const y=upper((x1+x2)/2),o=place(g,group(),(x1+x2)/2,y,(z1+z2)/2,angle)
  const fascia=depth+.22
  coverRect(o,-w/2,w/2,-.34,fascia)
  box(o,trim,0,3.764,(depth-.12)/2,w,.36,depth+.56)
  box(o,0x958d7e,0,3.956,depth/2,w+.028,.045,depth+.24)
  for(const [h,d,size,c] of [[3.57,.08,.06,porcelain],[3.633,.044,.04,trim],[3.766,.012,.18,porcelain],[3.87,.054,.036,trim],[3.909,.112,.042,porcelain],[3.96,.158,.052,trim],[3.998,.186,.027,iron]]){
    box(o,c,0,h,fascia,w,size,d*2)
  }
  if(!project)balustrade(o,-w/2,w/2,depth+.13,3.99,type===3)
  for(let j=0;j<bays;j++){
    const u=(j+.5)/bays,x=(u-.5)*w,xx=lerp(x1,x2,u)+depth*sin(angle),zz=lerp(z1,z2,u)+depth*cos(angle)
    column(o,x,upper(xx)-y-.035,depth,3.59+y-upper(xx),type)
    disc(xx,zz,.292)
    box(o,trim,x,3.545,depth/2,.128,.095,depth+.33)
    if((j%3===0&&x1>0)||j%4===1) place(o,hangingBasket({seed:round(xx*17+1500)}),x+.49,3.55,depth+.19)
    festoon(o,x-w/bays/2,w/bays,3.568,depth+.28)
  }
  return o
}
