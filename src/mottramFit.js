// Shared timber, glazing and shop fittings. Reuse the scanned boards and
// atlas used in the Sussex Arms to keep texture uploads low.
import * as T from 'three'
import {box,bar,cyl,mesh,paint,textureFile,clamp,random,PI} from './core.js'
import {part,timber,art,label,text,light,turned} from './pubJoinery.js'
import {hit} from './ground.js'
export {part,timber,label,text,light,turned}
export {face,brass,steel} from './pubJoinery.js'
export const green=paint(0x193831,.39,.11),edge=paint(0x315247,.49,.05)
export const dark=paint(0x192026,.39,.21),iron=paint(0x292b2c,.28,.62)
export const enamel=paint(0xfff4d8,.26),cream=paint(0xeae3d1,.53)
export const copper=paint(0xe19361,.29,.815),chrome=paint(0xe4e5de,.221,.795)
export const honey=paint(0xe6ae64,.61),white=paint(0xf9f2e6,.51)
export const glass=new T.MeshStandardMaterial({color:0xccd5ce,roughness:.088,metalness:.354,
  opacity:.217,transparent:true,depthWrite:false,envMapIntensity:1.36,side:T.DoubleSide})
glass.forceSinglePass=true
export const glow=new T.MeshStandardMaterial({color:0xfffada,roughness:.52,
  emissive:0xffe2b3,emissiveIntensity:2.74})
glow.userData.indoorLamp=true
const laminate=(rgb,roughness,power)=>{
  const map=textureFile('sussex/wood_floor_d.webp')
  const normalMap=textureFile('sussex/wood_floor_n.webp',false)
  const roughnessMap=textureFile('sussex/wood_floor_rough.webp',false)
  const m=new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(power,power),roughnessMap,roughness})
  m.color.setRGB(...rgb)
  return m
}
export const ash=laminate([1.76,1.615,1.37],.775,.313)
export const oak=laminate([1.26,.953,.69],.684,.31)
const boards=laminate([1.36,1.27,1.196],.884,.455)
const pine=laminate([2.24,2.32,2.48],.81,.38)
export const graphic=(key,w,h,draw)=>art('mottram/'+key,w,h,draw)
export function print(g,title,x,y,z,w,h,bg='#0c2220',fg='#f6dd99',font='Georgia',weight='normal'){
  const len=Math.min(794,Math.max(112,Math.ceil(w*288/8)*8))
  const t=graphic(title+bg+fg+font,len,Math.max(42,Math.min(115,Math.round(len*h/w))),(c,W,H)=>{
    c.fillStyle=bg;c.fillRect(0,0,W,H)
    text(c,title,W/2,H*.538,H*.633,W*.932,fg,font,weight)
  })
  return label(g,t,x,y,z,w,h)
}
function weave(){
  const el=document.createElement('canvas'),r=random(478)
  el.width=el.height=384
  const c=el.getContext('2d'),a=c.createImageData(384,384)
  for(let i=0;i<a.data.length;i+=4){
    const col=i/4%384,row=Math.floor(i/(4*384))
    const v=153+63*r()+29*Math.cos(col*PI)*Math.cos(row*PI*.5)
    a.data.set([v,v,v,255],i)
  }
  c.putImageData(a,0,0)
  const map=new T.CanvasTexture(el)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshStandardMaterial({map,color:0x6e7070,roughness:.976})
}
let carpet
const footprints=[]
export function reset(){footprints.length=0}
export function obstacle(g,x,z,w,d){
  g.updateWorldMatrix(true,false)
  const t=g.matrixWorld.elements
  const u=t[0]*x+t[8]*z+t[12],v=t[2]*x+t[10]*z+t[14]
  const a=Math.atan2(t[8],t[10])
  hit(u,v,w,d,a,false)
  footprints.push([u,v,Math.cos(a),Math.sin(a),w*.5,d*.5])
}
export function finishFloor(g,l,r,back,front,type){
  const surface=new T.PlaneGeometry(r-l,front-back,Math.ceil((r-l)/.094),Math.ceil((front-back)/.094))
  surface.rotateX(-PI/2);surface.translate((l+r)/2,0,(front+back)/2)
  g.updateWorldMatrix(true,false)
  const t=g.matrixWorld.elements,{position:p,uv}=surface.attributes
  const colors=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i)
    const X=t[0]*x+t[8]*z+t[12],Z=t[2]*x+t[10]*z+t[14]
    let nearest=.62
    for(const [u,v,c,s,w,d] of footprints){
      const a=X-u,b=Z-v
      if(Math.abs(a)>w+d+nearest||Math.abs(b)>w+d+nearest)continue
      const dx=Math.abs(a*c-b*s)-w,dz=Math.abs(a*s+b*c)-d
      nearest=Math.min(nearest,Math.max(dx,dz))
    }
    const shade=.277+.728*(1-Math.exp(-7*clamp(nearest+.032)))
    colors.push(shade,shade,shade)
    if(type===2)uv.setXY(i,x/1.27,z/1.27)
    else uv.setXY(i,z/2.065,x/2.065)
  }
  surface.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  mesh(g,surface,type===2?(carpet??=weave()):type?pine:boards)
  // A dark sill beneath the boards seals the sides above the sloping lane.
  box(g,0x3b352d,(l+r)/2,-.545,(front+back)/2,r-l,1.076,front-back)
}

// Uprights, cross-braces and thick oiled pine shelves. The clear heights
// in 'heights' are the finished top surfaces used by the merchandise.
export function rack(g,x,z,a,w,d,heights,{back=false,solid=false,frame=green,wood=oak,rise=0}={}){
  const p=part(g,x,0,z,a)
  const H=Math.max(heights.at(-1)+.064,rise)
  obstacle(p,0,0,w+.015,d+.036)
  for(const s of [-1,1]){
    const X=s*(w/2-.032)
    for(const t of [-1,1]){
      box(p,frame,X,H/2,t*(d/2-.032),.059,H,.059)
      box(p,iron,X,.03,t*(d/2-.032),.071,.06,.071)
    }
    for(const y of [.135,H-.05])box(p,frame,X,y,0,.062,.059,d)
    if(back)bar(p,frame,[X,.14,-d*.46],[-X,H-.102,-d*.46],.012,5)
  }
  if(solid)box(p,frame,0,H/2,-d*.475,w,H,.04)
  heights.forEach((y,i)=>{
    timber(p,wood,0,y-.036,0,w-.069,.072,d-.026,0,i)
    box(p,0x4a3525,0,y-.071,d/2-.035,w-.124,.011,.031)
  })
  return p
}
export function strip(g,x,z,y,width,angle=0,power=2.42){
  const p=part(g,x,y,z,angle)
  box(p,0x7d7c72,0,-.052,0,width,.094,.139)
  for(const s of [-1,1]){
    cyl(p,glow,0,-.102,s*.029,.017,.017,width-.1,8).rotation.z=PI/2
    box(p,cream,s*(width/2-.019),-.094,0,.051,.058,.16)
    light(p,s*width*.288,-.185,0,power*.5)
  }
}
export function spotRail(g,x,z,y,n,d,angle=0,power=1.5,col=cream){
  const p=part(g,x,y,z,angle)
  box(p,col,0,-.023,0,n*d,.045,.045)
  for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*d
    box(p,col,u,-.068,0,.095,.091,.053)
    const m=part(p,u,-.137,0)
    m.rotation.x=i%2?.48:-.345
    cyl(m,col,0,0,0,.057,.044,.158,12)
    cyl(m,glow,0,-.081,0,.049,.049,.017,12)
    light(m,0,-.157,0,power)
  }
}
export function pendant(g,x,z,top,bottom,finish=chrome,power=1.94){
  const p=part(g,x,bottom,z)
  cyl(p,dark,0,(top-bottom)/2,0,.006,.006,top-bottom,6)
  cyl(p,finish,0,.204,0,.048,.032,.142,10)
  turned(p,finish,0,0,0,[[.216,0],[.225,.005],[.186,.063],[.126,.12],[.059,.151],[.02,.154],[.148,.029],[.216,0]],22)
  turned(p,glow,0,0,0,[[.002,-.053],[.04,-.042],[.062,.006],[.051,.051],[.002,.09]],15)
  light(p,0,-.124,0,power)
}
