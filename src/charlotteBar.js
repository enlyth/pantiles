// The rounded red marble bar is on the left as you walk in from the clock.
// Its local x axis runs away from the front windows, +z faces the customer.
import * as T from 'three'
import {PI,box,cyl,bar,mesh,paint,random} from './core.js'
import {masonry} from './masonry.js'
import {part,timber,light,ink,lamp,brass,cast,steel,ring,turned} from './pubJoinery.js'
import {bottle} from './pubFurniture.js'
import {print,type} from './camerasGraphics.js'
import {red,redEdge,midnight,milk,whiteLight,marble,glow,gold,bright,glass,zellige,
  darkOak,coral,obstacle,oval} from './charlotteMaterials.js'
import {shellChair,pot,drink,tumbler} from './charlotteObjects.js'
import {tent} from './charlotteArt.js'

const cx=-1.301,cz=1.574,end=2.901,barTop=1.116
const mirror=paint(0xb69774,.137,.798),chrome=paint(0xd8d6d0,.134,.851)
const archWidth=.914
function arc(path,r,reverse=false){
  for(let k=0;k<=24;k++){
    const a=(reverse?24-k:k)*PI/48
    path.lineTo(cx-r*Math.cos(a),-cz-r*Math.sin(a))
  }
}
// Use a continuous slab for both the front and the return. The polished
// eased edge has the same vein placement as the upper surface.
function curve(p,m,y,r,depth,tall,inner=0){
  const s=new T.Shape()
  s.moveTo(cx-r,-depth);arc(s,r)
  s.lineTo(end,-cz-r)
  if(inner>0){
    s.lineTo(end,-cz-inner);arc(s,inner,true);s.lineTo(cx-inner,-depth)
  }else s.lineTo(end,-depth)
  s.closePath()
  const geo=new T.ExtrudeGeometry(s,{depth:tall,bevelEnabled:true,bevelSegments:2,
    bevelSize:.009,bevelThickness:.008,curveSegments:18})
  const {uv,position:v}=geo.attributes
  for(let i=0;i<uv.count;i++)uv.setXY(i,v.getX(i)*.392,-v.getY(i)*.418+v.getZ(i)*.297)
  const o=mesh(p,geo,m,0,y,0)
  o.rotation.x=-PI/2
}
function frontage(p){
  curve(p,redEdge,.056,.953,.157,.966)
  curve(p,gold,.039,.965,.171,.031)
  curve(p,marble,1.026,1.083,.174,.081,.353)
  curve(p,red,2.797,1.147,-.076,.717)
  const ridge=(x,z)=>{
    cyl(p,red,x,.547,z,.0215,.0215,.952,8)
  }
  for(let i=0;i<96;i++)ridge(cx+i*(end-cx)/96,cz+.955)
  for(let i=0;i<34;i++){
    const a=i*PI/68
    ridge(cx-.955*Math.cos(a),cz+.955*Math.sin(a))
  }
  for(let i=0;i<31;i++)ridge(cx-.955,cz-(i+1)*.045)
  for(let i=0;i<4;i++){
    const x=-1.328+i*1.267
    cyl(p,gold,x,2.786,2.281,.049,.049,.01,10)
    cyl(p,whiteLight,x,2.779,2.281,.036,.036,.012,10)
    light(p,x,2.58,2.286,.767)
  }
  // Brass speed rail with glasses suspended upside down in paired slots.
  const q=part(p,1.018,2.491,2.208)
  for(const x of [-1.57,-.523,.523,1.57])for(const z of [-.302,.302]){
    box(q,gold,x,.151,z,.028,.312,.024)
    box(q,gold,x,.289,z,.104,.013,.083)
    box(q,gold,x,.012,0,.022,.025,.611)
  }
  for(const s of [-1,1]){
    box(q,brass,0,.012,s*.296,3.183,.024,.026)
    box(q,gold,0,.182,s*.299,3.126,.017,.017)
  }
  const glasses=[[],[],[]]
  for(let i=0;i<24;i++){
    const x=(i-11.5)*.127,j=Math.floor(i/5)%3
    for(const s of [-1,1]){
      const X=x+s*.026
      box(q,gold,X,-.031,0,.005,.006,.591)
      for(const t of [-1,1])box(q,gold,X,-.016,t*.245,.006,.039,.006)
    }
    for(let k=0;k<5;k++){
      if((i*19+k*31)%7===2)continue
      const z=(k-2)*.106
      glasses[j].push([x,z])
      cyl(q,steel,x,-.07,z,.0024,.0024,.085,5)
      ring(q,mirror,x,-.024,z,.03,.0017,10)
    }
  }
  const clear=glass.clone();clear.opacity=.378;clear.roughness=.094
  const profiles=[[[.003,-.099],[.029,-.119],[.039,-.163],[.033,-.204]],
    [[.003,-.114],[.048,-.155],[.052,-.173]],[[.003,-.108],[.016,-.124],[.025,-.183],[.022,-.229]]]
  for(let i=0;i<glasses.length;i++){
    const geo=new T.LatheGeometry(profiles[i].map(v=>new T.Vector2(...v)),10)
    const objects=new T.InstancedMesh(geo,clear,glasses[i].length)
    glasses[i].forEach(([x,z],j)=>{
      objects.setMatrixAt(j,new T.Matrix4().makeTranslation(x,0,z))
      const [r,y]=profiles[i].at(-1)
      ring(q,chrome,x,y,z,r,.00125,10)
    })
    q.add(objects)
  }
}
function niche(p,x,index,r){
  const q=part(p,x,0,.008),w=archWidth/2
  box(q,mirror,0,1.697,0,archWidth+.038,1.655,.017)
  for(const h of [.955,1.345,1.824]){
    const m=h===.955?darkOak:mirror
    box(q,m,0,h,.159,archWidth+.072,.028,.311)
    box(q,gold,0,h,.313,archWidth+.061,.013,.009)
    box(q,glow,0,h-.018,.064,archWidth-.075,.013,.021)
  }
  for(let i=0;i<3;i++){
    const h=[.974,1.364,1.843][i]
    for(let j=0;j<9;j++){
      const x=(j-4)*.094
      if(i||index===2)bottle(q,x,h,.17+.072*r(),index*13+j+i*6,r,i===2&&j%4===0)
      else{
        turned(q,chrome,x,h,.128,[[.033,0],[.029,.117],[.019,.154]],8)
        ring(q,brass,x,h+.024,.128,.032,.0022,9)
      }
    }
    light(q,.046,h+.186,.306,.274)
  }
  const at=a=>[w*Math.cos(a),1.945+w*Math.sin(a),.243]
  for(let i=1;i<=21;i++)bar(q,glow,at((i-1)*PI/21),at(i*PI/21),.011,5)
  for(const s of [-1,1])bar(q,glow,[s*w,.958,.242],[s*w,1.947,.242],.009,6)
  box(q,redEdge,0,.48,.162,.926,.942,.328)
  for(const s of [-1,1]){
    box(q,darkOak,s*.228,.487,.332,.444,.842,.036)
    box(q,gold,s*.055,.783,.36,.018,.19,.023)
  }
}
function backbar(p){
  const r=random(11287),shape=new T.Shape()
  shape.moveTo(-1.618,.886);shape.lineTo(-1.618,2.814)
  shape.lineTo(1.491,2.814);shape.lineTo(1.491,.886);shape.closePath()
  for(let j=0;j<3;j++){
    const x=-1.083+1.023*j,d=archWidth*.5
    const cut=new T.Path()
    cut.moveTo(x-d,.947);cut.lineTo(x+d,.947);cut.lineTo(x+d,1.945)
    cut.absarc(x,1.945,d,0,PI,false);cut.closePath();shape.holes.push(cut)
    niche(p,x,j,r)
  }
  mesh(p,new T.ExtrudeGeometry(shape,{depth:.267,bevelEnabled:false,curveSegments:15}),red,0,0,-.006)
  const tile=part(p,-1.794,0,.156)
  masonry(tile,zellige,0,1.406,.032,.351,2.809,.199,.837)
  masonry(p,zellige,2.197,1.418,.063,1.412,2.853,.128,.846)
  for(const y of [1.051,1.604,2.109]){
    timber(p,darkOak,2.181,y,.196,1.349,.041,.259)
    box(p,gold,2.181,y+.018,.335,1.38,.009,.018)
    for(let j=0;j<11;j++){
      if(y>1.2&&j%4===0)continue
      bottle(p,1.593+j*.116,y+.023,.178+r()*.083,j*3+Math.floor(18*y),r)
    }
    light(p,2.119,y+.314,.472,.556)
  }
  box(p,midnight,2.183,.498,.186,1.346,1.017,.473)
  for(let i=0;i<3;i++){
    box(p,mirror,1.745+i*.43,.485,.433,.4,.889,.026)
    bar(p,gold,[1.568+i*.43,.537,.469],[1.568+i*.43,.826,.469],.009)
  }
  // Left plant stand and back of the polished cocktail station.
  for(const y of [.961,1.664])timber(p,milk,-2.449,y,.144,.91,.041,.335)
  pot(p,-2.488,1.686,.149,.169,53)
  pot(p,-2.204,.983,.143,.131,1)
}
function fountain(p,x,z,count,index){
  const q=part(p,x,barTop,z)
  for(let j=0;j<count;j++){
    const k=j+index,a=(j-count*.5+.5)*.158
    cyl(q,chrome,a,.244,0,.043,.043,.487,11)
    for(const y of [.014,.431,.489])ring(q,steel,a,y,0,.046,.005,11)
    const b=part(q,a,.437,.052)
    cyl(b,brass,0,0,0,.051,.051,.053,16).rotation.x=PI/2
    const color=[0x7a3833,0x2f5667,0xfcda76,0x193833,0x913833,0xe0d6b1,0x283951][k]
    cyl(b,color,0,0,.028,.044,.044,.007,16).rotation.x=PI/2
    print(b,'cc-beer'+k,0,0,.033,.066,.037,77,45,(c,w,h)=>{
      type(c,['CIDER','IPA','PALE','LAGER','KENT','STOUT','PILS'][k],38,24,19,
        k===2||k===5?'#28232a':'#fff7de',73,'Georgia','bold')
    })
    cyl(q,steel,a,.435,-.063,.024,.024,.114,9).rotation.x=PI/2
    cyl(q,ink,a,.518,-.074,.009,.014,.127,8)
    bar(q,chrome,[a,.44,-.106],[a,.357,-.124],.011,8)
  }
}
function staging(p){
  // Recessed drip trays with punched slots, straw pots and steel shakers.
  const tray=part(p,1.779,barTop+.001,1.994)
  box(tray,bright,0,.003,0,1.833,.007,.133)
  for(let i=0;i<62;i++)for(const k of [-1,0,1])
    box(tray,ink,(i-30.5)*.029,.007,k*.031,.009,.003,.009)
  fountain(p,-1.964,1.762,4,0)
  fountain(p,.334,2.056,3,4)
  for(const [x,z,k] of [[1.278,2.338,1],[1.392,2.349,2],[1.508,2.304,3],[2.393,2.041,4]]){
    const a=part(p,x,barTop,z)
    if(k===1||k===4){
      const q=part(a,0,.101,0);q.rotation.z=k===1?.133:-.075
      turned(q,chrome,0,0,0,[[.047,-.101],[.034,.095],[0,.095]],14)
      ring(q,chrome,0,-.089,0,.046,.003,14)
    }else{
      turned(a,steel,0,0,0,[[.043,0],[.041,.014],[.032,.019],[.041,.114],[.047,.119]],12)
      ring(a,brass,0,.118,0,.045,.003)
      if(k===2)for(let i=0;i<18;i++){
        const q=part(a,0,.044,0,i*2.408)
        q.rotation.x=.066+(i%5)*.037
        cyl(q,0xe9c38c,0,.121,.012,.003,.003,.233,5)
      }
      else for(let i=0;i<12;i++){
        const q=part(a,0,.115,0,i*2.399)
        const m=oval(q,i%2?0x568132:0x405e30,0,.037,.034,.018,.048,.007)
        m.rotation.x=.661
      }
    }
  }
  for(let i=0;i<5;i++)cyl(p,milk,.949,barTop+.003+i*.007,2.327,.062,.062,.006,15)
  tent(p,-1.129,barTop,2.155,-.423,true)
  drink(p,-.558,barTop,2.39,0)
  tumbler(p,-.747,barTop,2.352,true)
  drink(p,2.238,barTop,2.37,1)
}
// Two stools swivel towards one another, with space for knees between them.
export const charlotteStools=[
  [-1.495,-3.466,-PI/2-.33,1],
  [-1.492,-4.321,-PI/2+.29,-1]
]
export function counter(g){
  const p=part(g,-4.586,0,-3.675,PI/2)
  frontage(p)
  backbar(p)
  staging(p)
  obstacle(-3.316,-4.774,2.735,5.284)
  obstacle(-3.853,-1.773,1.567,1.009)
  obstacle(-2.955,-2.162,.885)
  for(let i=0;i<7;i++){
    const [x,z,a]=charlotteStools[i-2]??[-1.458,-2.335-i*.629,-PI/2+.065*Math.sin(i*17)]
    shellChair(g,x,z,a,coral,true)
  }
}
