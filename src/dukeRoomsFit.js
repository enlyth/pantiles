import {soft,champagne,tableSteel} from './dukeFinish.js'
import {stop} from './dukeEntry.js'
// Small fittings shared by the two rooms at the end of the arcade.
// All object coordinates use the existing frontage frame, with +Z outdoors.
import * as T from 'three'
import {bar,box,cyl,mesh,paint,PI,sin,cos,random} from './core.js'
import {lamp,part,light,turned,art,label,text,brass,cast,ink} from './pubJoinery.js'
import {oak,ash,cream,chrome} from './mottramFit.js'

export const walnut=paint(0x562d1d,.37),saddle=paint(0x874528,.36)
export const teal=paint(0x265155,.255,.17),salt=paint(0xf0eee6,.25)
const neck=paint(0xdfbb71,.288,.44)
const bottles=[0x15332c,0x66431f,0x836225,0x172d1c,0x142422,0x4d2013,0x899c84,0x312226].map(c=>paint(c,.184,.174))
const decals=new Map()
const labels=[0xb44335,0xeaddc8,0xffdda6,0xede6dd,0xd3b173,0x204958,0xfee7c3,0xf2efe5]

// Curve each small printed label round the front of its bottle, keeping
// the geometry and UV rectangle common to all examples of that vintage.
function bottleLabel(g,id,h,y,fizz){
  const key=id+(fizz?8:0)
  if(!decals.has(key)){
    const tile=art('york/bottle'+key,74,82,(c,w,h)=>{
      const bg='#'+labels[id].toString(16)
      const ink=[0,5].includes(id)?'#f8e5ba':'#3a2d23'
      c.fillStyle=bg;c.fillRect(0,0,w,h)
      c.strokeStyle=ink;c.strokeRect(5,6,w-10,h-12)
      c.fillStyle='#a07543'
      c.beginPath();c.ellipse(w/2,25,9,12,.4,0,PI*2);c.fill()
      text(c,fizz?'BRUT':id===2?'OLIO':'RESERVE',w/2,48,13,w-17,ink)
      text(c,'•  20 18  •',w/2,64,7,w-20,ink)
    })
    const uv=tile.geo.attributes.uv
    const shape=new T.CylinderGeometry(.0415,.0415,1,5,1,true,-1.03,2.06)
    const to=shape.attributes.uv
    for(let i=0;i<to.count;i++){
      to.setXY(i,uv.getX(0)+(uv.getX(1)-uv.getX(0))*to.getX(i),
        uv.getY(2)+(uv.getY(0)-uv.getY(2))*to.getY(i))
    }
    decals.set(key,[shape,tile.m])
  }
  mesh(g,...decals.get(key),0,y,0).scale.y=h
}

// Origin at the counter. Scale the same silhouette to make quart bottles,
// wine, sherry and the little olive-oil flasks on the pub tables.
export function bottle(g,x,y,z,id=0,h=1,fizz=false){
  const q=part(g,x,y,z)
  const i=id%8
  q.scale.set(fizz?1.17:1,h,fizz?1.17:1)
  turned(q,bottles[i],0,0,0,[[.036,0],[.039,.015],[.039,.183],[.033,.202],[.016,.225],[.013,.299]],7)
  const labelHeight=id%3===0?.055:.081,labelY=id%3===2?.103:.088
  cyl(q,labels[i],0,labelY,0,.0401,.0401,labelHeight,7)
  bottleLabel(q,i,labelHeight,labelY,fizz)
  cyl(q,fizz?neck:i%3===0?brass:ink,0,fizz?.261:.291,0,fizz?.024:.016,fizz?.017:.015,fizz?.096:.031,7)
}
export function bottlesOn(g,x,y,z,count,seed=8,fizz=false,dx=.104){
  const r=random(827+seed)
  for(let i=0;i<count;i++){
    const id=fizz?(i%6===2?4:3):Math.floor(r()*8)
    bottle(g,x+dx*(i-(count-1)*.5),y,z+r()*.021,id,fizz?1:.72+r()*.37,fizz)
  }
}
export const flute=champagne
export function setting(g,x,y,z,a){
  const p=part(g,x,y,z,a)
  turned(p,teal,0,0,0,[[.08,.001],[.126,.019],[.126,.024],[.084,.015],[0,.014]],14)
  tableSteel(p)
  flute(p,.188,0,-.141)
}

const leaves=new T.OctahedronGeometry(1),seedShapes=new T.IcosahedronGeometry(1),petals=[0xffffda,0xff5658,0xead9e7,0xfec447,0xad527e]
export function flowers(g,x,y,z,amount=1,id=0){
  const q=part(g,x,y,z)
  const large=amount>4
  q.scale.setScalar(large?1.42:1)
  turned(q,paint(0x64795b,.149,.42),0,0,0,[[.039,0],[.053,.055],[.032,.131],[.039,.149],[.029,.149]],9)
  for(let i=0;i<amount;i++){
    const a=2.4*i+.716,b=amount===1?.055:.129*Math.sqrt(i/amount)
    const X=b*cos(a),Z=b*sin(a),Y=.293-.059*b/.13+.012*sin(17*a)
    bar(q,0x47692a,[0,.078,0],[X,Y,Z],.004,4)
    if(i%2===0){
      const leaf=mesh(q,leaves,0x636b2a,X*.85,.19,Z*.85,a)
      leaf.scale.set(.028,.063,.013)
      leaf.rotation.z=-.55
    }
    const bloom=mesh(q,seedShapes,petals[(i+id)%petals.length],X,Y,Z,a)
    bloom.scale.set(.04,.024,.036)
    bloom.rotation.z=.33*sin(a)
    if(large){
      for(let k=0;k<3;k++){
        const b=2*PI*k/3
        mesh(q,leaves,petals[(i+id)%petals.length],X+.024*cos(b),Y+.009,Z+.024*sin(b),-b).scale.set(.029,.013,.017)
      }
    }else{
      for(let j=0;j<8;j++){
        const e=2*PI*j/8
        mesh(q,seedShapes,petals[(i+id)%petals.length],X+.032*cos(e),Y,Z+.032*sin(e),-e).scale.set(.027,.009,.014)
      }
      cyl(q,0xe59c2d,X,Y+.024,Z,.015,.009,.009,7)
    }
  }
}

export function tableCard(g,x,y,z,id=0){
  const t=part(g,x,y,z,.257+id*.239)
  const tile=art('duke/card',94,124,(c,w,h)=>{
    c.fillStyle='#273a38';c.fillRect(0,0,w,h)
    c.strokeStyle='#d5b872';c.strokeRect(4,4,w-8,h-8)
    text(c,'The',w/2,34,12,63,'#e6dbb2')
    text(c,'DUKE of YORK',w/2,53,11,78,'#fff9df')
    text(c,'Summer',w/2,76,9,65,'#e6dbb2')
    text(c,'M E N U',w/2,92,11,47,'#e6dbb2')
  })
  for(const s of [-1,1]){
    const f=part(t,0,.132,s*.034,s===1?0:PI)
    f.rotation.x=-.231
    box(f,ink,0,0,0,.195,.266,.011)
    label(f,tile,0,0,.007,.187,.26)
  }
  flowers(t,-.161,0,.043,1,id)
  bottle(t,.151,0,.013,2,.802)
  for(const i of [-1,1]){
    const u=i<0?-.056:.006
    cyl(t,i<0?salt:walnut,u,.043,.111,.024,.019,.086,7)
    cyl(t,chrome,u,.089,.111,.022,.014,.013,7)
  }
}

// The high stools are ply with bent legs. Low tables have spindle chairs.
export function chair(g,x,z,a,{height=.472,back=true,wood=walnut,ply=false,radius}={}){
  const c=part(g,x,.048,z,a)
  if(radius)stop(c,0,0,radius)
  else stop(c,0,.012,.464,.459)
  const r=ply?.168:.195
  for(const s of [-1,1])for(const t of [-1,1]){
    box(c,ply?cast:wood,s*r,height*.5,t*r,ply?.022:.037,height,.029).rotation.z=s*.044
  }
  if(ply){
    for(const side of [-1,1]){
      box(c,cast,side*r,.235,0,.022,.027,.33)
      box(c,cast,0,.229,r*side,.323,.022,.023)
    }
    cyl(c,wood,0,height,0,.215,.209,.045,10)
  }else{
    soft(c,wood,0,height,0,.451,.058,.426,.022)
    for(const s of [-1,1]){
      box(c,wood,s*.182,height*.372,0,.024,.021,.395)
      box(c,wood,0,height*.447,s*.187,.398,.02,.022)
      box(c,wood,s*.163,height-.061,0,.037,.064,.371)
    }
  }
  if(!back)return
  for(const s of [-1,1])box(c,ply?cast:wood,s*r,height+.188,.181,.029,.384,.027).rotation.x=.078
  if(!ply){
    for(const k of [-1,0,1])box(c,wood,k*.093,height+.212,.183,.033,.382,.017).rotation.x=.071
  }
  soft(c,wood,0,height+.365,.195,.457,ply?.153:.089,.046,.017).rotation.x=.074
  for(const s of [-1,1]){
    cyl(c,brass,s*.166,height+.374,.222,.009,.009,.012,7).rotation.x=PI/2
  }
}

export function downlight(g,x,y,z,depth=.5,power=.9,shell=cast,wide=false){
  const p=part(g,x,y-depth,z)
  cyl(p,ink,0,depth*.5,0,.008,.008,depth,5)
  cyl(p,brass,0,.147,0,.035,.031,.111,7)
  const r=wide?.28:.152
  turned(p,shell,0,0,0,[[r,.004],[r,.027],[.075,.126],[.047,.14],[0,.14]],14)
  cyl(p,lamp,0,0,0,r*.9,r*.9,.009,14)
  light(p,0,-.118,0,power)
}

// Reuse the art atlas and photograph-derived floorboards already present
// in the Sussex Arms and Trevor Mottram rather than loading extra maps.
export function boards(g,x,y,z,w,d,top=false,m=oak){
  const geo=new T.PlaneGeometry(w,d,top?1:Math.ceil(w/.098),top?1:Math.ceil(d/.098))
  const uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/(top?1.21:2.01),uv.getY(i)*d/2.01)
  const q=mesh(g,geo,m,x,y,z)
  q.rotation.x=top?PI/2:-PI/2
  if(!top)q.userData.dukeFloor=true
}
export {oak,ash,cream,chrome}
