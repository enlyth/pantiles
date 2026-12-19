// Shared construction of the two Upper Walk bars. Each room has its own
// measured frontage and obstacles. Positive z points back out to the street.
import {coverRect} from './shelter.js'
import * as T from 'three'
import {box,bar,cyl,mesh,paint,textureFile,clamp,PI,sin,cos} from './core.js'
import {upper,hit} from './ground.js'
import {masonry,render,plate} from './masonry.js'
import {part,turned,brass,ink,steel,cast,elm,light,lamp} from './pubJoinery.js'
import {oval,pin,clear} from './hattonsMaterials.js'
import {label} from './camerasGraphics.js'

export const cream=paint(0xefe8db,.632),green=paint(0x435749,.531),jade=paint(0x203b37,.415)
export const liquor=paint(0xb08345,.251,.264),merlot=paint(0x523237,.218,.381)
export const glaze=paint(0x777264,.146,.82),glass=paint(0xa6b7b9,.086,.803)
export const copper=paint(0xb48461,.204,.844),white=paint(0xffedc6,.774)
export const mirror=paint(0x777c7c,.102,.916)
export const timberTop=elm.clone()
timberTop.color.setRGB(1.557,2.236,2.125);timberTop.roughness=.364
const pane=clear.clone()
pane.color.set(0x758385);pane.opacity=.151
export const windowGlass=(g,x,y,z,w,h)=>plate(g,pane,x,y,z,w,h)
function floorSurface(isWine){
  const m=new T.MeshStandardMaterial({map:textureFile('sussex/wood_floor_d.webp'),
    normalMap:textureFile('sussex/wood_floor_n.webp',false),normalScale:new T.Vector2(.34,.34),
    roughnessMap:textureFile('sussex/wood_floor_rough.webp',false),roughness:isWine?.726:.641})
  m.color.setRGB(...isWine?[2.083,2.571,2.798]:[1.086,1.131,1.245])
  return m
}
const scrubbed=floorSurface(false),pale=floorSurface(true)
function boards(room){
  const {g,width,depth,level,point,shades,wine}=room
  const shape=new T.PlaneGeometry(width-.112,depth,Math.ceil(width/.091),Math.ceil(depth/.086))
  shape.rotateX(-PI/2);shape.translate(0,0,-depth/2)
  const {position:p,uv}=shape.attributes,col=[]
  for(let i=0;i<p.count;i++){
    const u=p.getX(i),v=p.getZ(i)
    const incline=upper(point(u,v)[0])-level
    p.setY(i,v>-.642?incline*(1+v/.642)+.004:0)
    if(wine)uv.setXY(i,v/1.769,u/1.769)
    else uv.setXY(i,u/1.952,-v/1.952)
    let nearest=.743
    for(const f of shades){
      const a=u-f.x,b=v-f.z,d=Math.max(Math.abs(a*f.c-b*f.s)-f.w,Math.abs(a*f.s+b*f.c)-f.d)
      if(d<nearest)nearest=d
    }
    const tone=.467+.536*(1-Math.exp(-7.5*clamp(nearest+.02)))
    col.push(tone,tone,tone)
  }
  shape.computeVertexNormals()
  shape.setAttribute('color',new T.Float32BufferAttribute(col,3))
  mesh(g,shape,wine?pale:scrubbed)
  box(g,0x524436,0,-.391,-depth/2,width-.063,.599,depth-.027)
}
export function premises(parent,X,Z,width,depth,level,yaw,point,wine=false){
  const g=part(parent,X,level,Z,yaw),shades=[]
  coverRect(g,-width/2,width/2,-depth,0)
  const solid=(x,z,w,d,r=0)=>{
    hit(...point(x,z),w,d,yaw+r,false)
    shades.push({x,z,c:cos(r),s:sin(r),w:w/2,d:d/2})
  }
  const room={g,width,depth,level,yaw,point,solid,shades,wine}
  room.finish=()=>boards(room)
  return room
}
export function envelope(room,wainscot,wall,ceiling){
  const {g,width:w,depth:d,wine,solid}=room
  const t=wine?.139:.159,a=w/2-t
  const lime=render.clone()
  lime.color.set(wall)
  lime.color.multiplyScalar(wine?1.736:1.399)
  for(const s of [-1,1]){
    const ix=s*(a+t/2),v=-d/2-.042
    masonry(g,lime,ix,1.581,v,t,4.463,d-.084)
    solid(ix,v,t+.015,d-.068)
    const q=part(g,s*a,0,v,-s*PI/2)
    const span=d-.152
    box(q,wainscot,0,.523,.017,span,1.056,.037)
    for(const [y,h,u] of [[.08,.161,.037],[.153,.041,.051],[.209,.027,.04],
      [1.021,.088,.051],[1.081,.044,.077],[1.107,.014,.058]]){
      box(q,y<.22?ink:wainscot,0,y,.041,span-.018,h,u)
    }
    if(wine){
      for(let j=0;j<12;j++){
        const x=(j-5.5)*(span/12)
        for(const e of [-1,1]){
          box(q,wainscot,x+e*(span/24-.093),.597,.044,.025,.601,.021)
          box(q,wainscot,x,.597+e*.301,.044,span/12-.16,.024,.021)
        }
      }
    }
    for(const [y,h,b] of [[3.082,.076,.048],[3.129,.069,.083],[3.173,.048,.114],[3.215,.067,.147]]){
      box(q,wine?ceiling:wainscot,0,y,b/2,span,h,b)
    }
  }
  box(g,ceiling,0,3.519,-d/2,w-.093,.594,d+.079)
  box(g,ceiling,0,3.52,-.084,w,.792,.325)
  for(const [y,h,u] of [[3.12,.098,.166],[3.196,.077,.211],[3.245,.041,.219],
    [3.387,.059,.22],[3.44,.057,.187]]){
    box(g,cream,0,y,.009,w-.009,h,u)
  }
}
export function mat(room,x,width,depth,z){
  const {g,point,level}=room
  box(g,ink,x,.007,z,width,.018,depth)
  box(g,0x685244,x,.018,z,width-.047,.011,depth-.052)
  for(let j=0;j<21;j++)box(g,0x554535,x,.024,z+(j-10)*(depth-.093)/21,width-.077,.002,.009)
  const rise=level-upper(point(x,0)[0])
  const sill=box(g,brass,x,-rise*(1-.143/.642)+.003,-.143,width+.056,.015,.129)
  sill.rotation.set(Math.atan(rise/.642),0,-.0026)
  for(const s of [-1,0,1]){
    const u=s*width*.375
    pin(g,ink,x+u,-rise*(1-.143/.642)+.011-.0026*u,-.143,.006,.004)
  }
}
export function doorHandle(g,x,y,z){
  for(const t of [-1,1])bar(g,brass,[x,y+.144*t,z],[x,y+.144*t,z+.061],.012,7)
  pin(g,brass,x,y,z+.062,.015,.333)
}
export function radiator(g,x,y,w,h){
  const p=part(g,x,y,0)
  const n=Math.ceil(w/.068)
  for(let j=0;j<n;j++){
    const u=((j+.5)/n-.5)*w
    box(p,cast,u,0,.095,.037,h-.021,.099)
    box(p,cast,u,.009,.146,.023,h-.078,.017)
  }
  for(const t of [-1,1]){
    bar(p,ink,[-w/2,t*(h/2-.046),.078],[w/2,t*(h/2-.046),.078],.036,9)
    pin(p,steel,t*(w/2-.036),-h/2-.023,.097,.012,.149)
  }
}
export function exitPanel(g,x,y,z){
  const q=part(g,x,y,z)
  box(q,cream,0,0,0,.266,.142,.046)
  box(q,0x0e7e61,0,0,.027,.25,.121,.012)
  label(q,'EXIT   ↑',0,0,.035,.223,.079,null,'#f9fcf1','bold','Arial',49)
  light(q,0,-.033,.094,.086)
}
export function sconce(g,x,y,z,r=0,wine=false){
  const q=part(g,x,y,z,r)
  box(q,cast,0,-.018,.042,.126,.214,.054)
  bar(q,brass,[0,.009,.046],[0,-.111,.141],.011,6)
  for(const a of [-1,1])pin(q,brass,0,a*.152,.145,.1,.019)
  pin(q,lamp,0,0,.145,.068,.281)
  for(let i=0;i<8;i++){
    const u=i*PI/4
    pin(q,wine?brass:cast,.086*sin(u),0,.145+.086*cos(u),.007,.298)
  }
  light(q,0,-.039,.321,wine?.753:.471)
}
// The public side uses glazed tumblers and open stemware, with narrow
// turned profiles so the glasses retain their rims at normal eye height.
const thin=clear.clone()
thin.opacity=.348;thin.roughness=.132
export function wineGlass(g,x,y,z,red=true,empty=false){
  const q=part(g,x,y,z)
  turned(q,glass,0,0,0,[[.001,.001],[.041,.002],[.039,.006],[.006,.012],
    [.003,.093],[.007,.109],[.02,.115]],10)
  turned(q,thin,0,0,0,[[.001,.108],[.024,.116],[.046,.136],[.047,.164],[.035,.221]],12)
  turned(q,glass,0,.221,0,[[.034,-.001],[.036,.001],[.034,.002]],12)
  if(!empty)turned(q,red?merlot:liquor,0,0,0,[[.001,.109],[.018,.113],[.041,.132],
    [.045,.155],[.001,.155]],12)
}
export function tumbler(g,x,y,z,ale=false){
  const q=part(g,x,y,z)
  const h=ale?.157:.086
  pin(q,glass,0,.006,0,.034,.01)
  turned(q,thin,0,0,0,[[.034,.007],[.038,h*.68],[.043,h*.91],[.04,h]],10)
  turned(q,glass,0,h,0,[[.038,0],[.041,0],[.039,.002]],11)
  if(ale){
    cyl(q,liquor,0,h*.47,0,.031,.037,h*.881,10)
    pin(q,white,0,h*.945,0,.039,.012)
  }
}
const wax=paint(0xddd3ba,.781)
export function candle(g,x,y,z,metal=false){
  const q=part(g,x,y,z)
  if(metal){
    box(q,brass,0,.006,0,.093,.009,.093)
    for(const s of [-1,1]){
      for(const j of [-1,1])bar(q,brass,[s*.044,.01,j*.044],[s*.031,.119,j*.031],.002,4)
      box(q,brass,0,.118,s*.032,.069,.006,.004)
      box(q,brass,.032*s,.118,0,.004,.006,.063)
    }
  }else pin(q,copper,0,.009,0,.041,.016)
  pin(q,wax,0,.028,0,.029,.036)
  pin(q,ink,0,.049,0,.002,.011)
  oval(q,lamp,0,.061,0,.007,.016,.007,true)
  light(q,0,.108,0,.063)
}
