// The snug beyond the passage. The battered button-back chair, reading
// lamps and mismatched throws are specific to photos of this little room.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {PI,random,paint,mesh,bar,box,cyl} from './core.js'
import {part,art,panel,label,text,timber,turned,ring,bulb,light,string,ink,cast,steel,brass,lamp,mahogany,fumed,oxblood} from './pubJoinery.js'
import {stack,flowers,extinguisher} from './pubFurniture.js'
import {masonry,brick,blockStone} from './masonry.js'
import {pine,wax,pewter,enamel,panelling,obstacle} from './tapSurface.js'
import {emblem,flyer} from './tapGraphics.js'
import {beerMat,pint} from './tapBar.js'

const claret=oxblood.clone(),slate=oxblood.clone(),brown=oxblood.clone(),gold=oxblood.clone()
claret.color.setRGB(1.06,.116,.221);slate.color.setRGB(.053,.098,.151)
brown.color.setRGB(.456,.242,.211);gold.color.setRGB(2.313,1.342,.395)
claret.roughness=slate.roughness=gold.roughness=.884
brown.roughness=.354
const warm=new T.MeshStandardMaterial({color:0xd21d31,roughness:.642,emissive:0xd8182b,emissiveIntensity:1.19,side:T.DoubleSide})
warm.userData.indoorLamp=true
const shades=[0xa94330,0x2c3531,0x932d2b,0x3e5d68,0xd5a955,0x68878a,0xbab295,0x233547,0x724739,0x425e3c]
const check=(()=>{
  const canvas=document.createElement('canvas')
  canvas.height=canvas.width=128
  const c=canvas.getContext('2d')
  c.fillStyle='#f8e4c8';c.fillRect(0,0,128,128)
  c.fillStyle='#a32f37e5'
  for(let i=0;i<128;i++)c.fillRect(i%2,i,63,1)
  for(let j=0;j<128;j++)c.fillRect(j,0,1,63)
  c.fillStyle='#ebd4b777'
  for(let i=0;i<64;i+=2){
    c.fillRect(i,64,1,64);c.fillRect(64,i,64,1)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=6
  const m=slate.clone()
  m.map=map;m.color.set(0xffffff)
  return m
})()
const softShapes=new Map()
// Rolled edges, a slight slump in the covers, and wrinkles pinched into
// the seat fronts keep the upholstery distinct from rigid timber rails.
function pad(p,m,x,y,z,w,h,d,r,crease=0){
  const id=[w,h,d,r,crease].join('/')
  if(!softShapes.has(id)){
    const geo=new RoundedBoxGeometry(w,h,d,crease?3:1,r)
    const {position:v,normal:n,uv}=geo.attributes,shade=[]
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),y=v.getY(i),z=v.getZ(i)
      const u=x/w*2,b=y/h*2,a=z/d*2
      const folds=Math.sin(17*u+b*8)+.493*Math.sin(23*b-u*6+4*a)
      const pinch=(1-u*u)*Math.min(1,Math.max(0,a))
      const puff=(1-u*u)*(1-b*b)
      v.setXYZ(i,x+crease*.006*folds,y+crease*(.009*folds-.024*(1-u*u)*(1-a*a)),
        z+crease*(.052*puff+.007*folds)*a)
      uv.setXY(i,.5+(Math.abs(n.getX(i))>.5?z:x)*4.1,.5+(Math.abs(n.getY(i))>.5?z:y)*4.1)
      const k=.918+.151*b+.081*pinch+crease*folds*.046
      shade.push(k,k,k)
    }
    geo.computeVertexNormals()
    geo.setAttribute('color',new T.Float32BufferAttribute(shade,3))
    softShapes.set(id,geo)
  }
  return mesh(p,softShapes.get(id),m,x,y,z)
}
function sofa(g,x,z,w,rot,black){
  const p=part(g,x,0,z,rot),m=black?slate:claret
  obstacle(p,0,0,w-.036,.865)
  for(const a of [-1,1])for(const b of [-1,1])cyl(p,mahogany,a*(w/2-.174),.066,b*.311,.035,.046,.137,8)
  pad(p,m,0,.212,0,w-.057,.249,.864,.059)
  pad(p,m,0,.546,-.319,w-.133,.628,.224,.097,.63).rotation.x=-.107
  const cells=black?3:2,s=(w-.315)/cells
  for(let i=0;i<cells;i++){
    const u=s*(i+.5-cells*.5)
    pad(p,m,u,.369,.089,s-.006,.167,.662,.059,.58).rotation.z=.005*Math.sin(i+2)
    pad(p,m,u,.617,-.227,s-.006,.477,.186,.083,.683).rotation.x=-.118
  }
  for(const k of [-1,1]){
    const t=k*(w-.192)*.5
    pad(p,m,t,.388,.004,.217,.519,.838,.099,.492)
    const roll=cyl(p,m,t,.627,.013,.133,.127,.757,17)
    roll.rotation.x=PI/2
    pad(p,m,t,.623,.375,.234,.244,.1,.048)
    const q=part(p,k*(w*.266),.584,.032,-k*.221)
    const cushion=pad(q,black?check:gold,0,0,0,black?.404:.446,black?.382:.349,.165,.066,.85)
    cushion.rotation.x=black?-.358:-.217
    cushion.rotation.z=k>0?-.187:.112
  }
}
const globe=new T.SphereGeometry(1,9,6)
function clubChair(g){
  const p=part(g,11.673,0,12.447,-.244)
  obstacle(p,0,0,.904,.796)
  for(const s of [-1,1])for(const a of [-1,1])turned(p,mahogany,s*.344,0,a*.309,
    [[.038,0],[.032,.038],[.057,.08],[.051,.116],[.062,.151]],8)
  pad(p,brown,0,.223,0,.932,.248,.827,.07)
  pad(p,brown,0,.437,.064,.635,.159,.641,.065,.343)
  pad(p,brown,0,.553,-.303,.914,.725,.239,.074)
  const button=paint(0x451f12,.38)
  const geo=new T.PlaneGeometry(.748,.4,40,24)
  const {position:v}=geo.attributes,a=[]
  for(let i=0;i<v.count;i++){
    const x=v.getX(i)/.145,y=v.getY(i)/.121
    let d=0
    for(let k=-1;k<2;k++){
      const dx=x-.5*Math.abs(k)-Math.round(x-.5*Math.abs(k)),dy=y-k
      const seam=Math.abs(Math.abs(dx)-Math.abs(dy)*.511)
      d=Math.max(d,Math.exp(-11*(dx*dx+dy*dy))+.257*Math.exp(-21*seam))
    }
    const tone=1.02-.49*d
    v.setZ(i,.069-.052*d)
    a.push(tone,tone,tone)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(a,3));geo.computeVertexNormals()
  mesh(p,geo,brown,0,.687,-.185)
  for(let j=-1;j<2;j++)for(let i=-2;i<3;i++){
    const b=mesh(p,globe,button,(i+Math.abs(j)*.5)*.145,.687+j*.121,-.174)
    b.scale.set(.012,.012,.009)
  }
  cyl(p,brown,0,.885,-.229,.069,.069,.852,16).rotation.z=PI/2
  for(const s of [-1,1]){
    pad(p,brown,.392*s,.447,.045,.168,.367,.719,.059)
    cyl(p,brown,.387*s,.61,.07,.096,.096,.706,14).rotation.x=PI/2
    for(let j=0;j<8;j++){
      const b=mesh(p,globe,brass,s*.445,.264+.042*j,.401)
      b.scale.setScalar(.008)
    }
    ring(p,brown,s*.387,.609,.426,.083,.009,17).rotation.x=PI/2
  }
}
function sideTable(g,x,z,withLamp=true){
  const p=part(g,x,0,z)
  obstacle(p,0,0,.254)
  turned(p,mahogany,0,0,0,[[.207,.006],[.212,.032],[.168,.063],[.061,.096],[.041,.406],[.08,.562],[.131,.606]],12)
  cyl(p,wax,0,.616,0,.259,.263,.038,24)
  if(!withLamp)return
  turned(p,enamel,0,.636,0,[[.09,0],[.092,.019],[.064,.032],[.026,.051],[.028,.246],[.054,.258]],13)
  const a=part(p,0,.926,0)
  a.rotation.z=-.247
  turned(a,warm,0,0,0,[[.158,0],[.121,.193]],28)
  for(const [h,r] of [[0,.157],[.192,.122]])ring(a,brass,0,h,0,r,.0044,28)
  bulb(a,0,.087,0,.058)
  light(a,0,.057,0,1.48)
  light(a,0,.243,0,.348)
  bar(p,ink,[.061,.011,-.047],[.309,.011,.009],.004,5)
}
function paperbacks(p,x,w,seed){
  const r=random(seed)
  let a=x
  for(let i=0;a<x+w-.066;i++){
    const h=.173+r()*.117,b=.022+r()*.035,d=.112+r()*.067
    const k=Math.floor(r()*shades.length),m=shades[k]
    const q=part(p,a+b/2,1.142,.105+r()*.021)
    box(q,m,0,h/2,0,b,h,d)
    box(q,0xdbceab,0,h-.004,-.003,b-.007,.009,d-.017)
    const tile=art('mad-spine'+k,29,118,(c,w,h)=>{
      c.fillStyle='#'+m.toString(16).padStart(6,'0');c.fillRect(0,0,w,h)
      const col=k===4||k===6?'#222221':'#e9cf97'
      c.fillStyle=col
      for(const y of [7,96,103])c.fillRect(4,y,w-8,2)
      c.translate(16,54);c.rotate(PI/2)
      text(c,['KENT','THE COAST','LAGER','BRITAIN','WALKS','OLD INNS','BEER','THE WEALD','COOKERY','CASK'][k],0,0,12,78,col)
    })
    label(q,tile,0,h/2,d/2+.001,b-.001,h)
    a+=b+.002
    if(i%13===12)a+=.04
  }
}
function games(g){
  const p=part(g,13.694,0,15.427,-PI/2)
  let h=1.142
  for(const [i,v] of ['DRAUGHTS','CHESS','WORD PLAY','QUIZ NIGHT'].entries()){
    const width=.331+.043*Math.cos(i*3),depth=.179-i*.009,height=.056
    const q=part(p,.092*Math.sin(i*5),h+height/2,.094,(i-2)*.047)
    box(q,shades[2*i],0,0,0,width,height,depth)
    const t=art('mad-game'+i,189,41,(c,w,h)=>{
      c.fillStyle=['#47605e','#6a3221','#c59329','#1e4761'][i];c.fillRect(0,0,w,h)
      text(c,v,w/2,h/2,26,w-17,'#f6e4b5')
    })
    label(q,t,0,0,depth/2+.002,width-.007,height-.007)
    h+=height+.003
  }
}
function backDoor(g){
  const p=part(g,10.263,0,11.394)
  timber(p,enamel,0,1.011,.024,.863,2.028,.04)
  for(const k of [-1,1]){
    timber(p,fumed,k*.443,1.05,.053,.069,2.096,.097)
    for(const y of [.479,1.472]){
      timber(p,enamel,k*.188,y,.05,.288,.763,.024)
      for(const s of [-1,1]){
        box(p,cast,k*.188+s*.158,y,.056,.015,.804,.021)
        box(p,cast,k*.188,y+s*.39,.053,.327,.019,.028)
      }
    }
  }
  timber(p,fumed,0,2.087,.053,.965,.083,.097)
  box(p,brass,.324,.954,.084,.055,.17,.024)
  bar(p,brass,[.323,.983,.091],[.323,.983,.157],.016)
  bar(p,brass,[.352,.984,.154],[.201,.984,.154],.011)
  const a=art('tap-private',176,68,(c,w,h)=>{
    c.fillStyle='#ddc48a';c.fillRect(0,0,w,h)
    text(c,'PRIVATE',w/2,h/2,29,144,'#302c27')
  })
  label(p,a,0,1.566,.088,.225,.08)
  box(p,brass,0,1.566,.072,.226,.084,.023)
}
function table(p,w,d,h,rustic){
  const m=rustic?pine:wax
  obstacle(p,0,0,w,d)
  for(const k of [-1,1]){
    for(const s of [-1,1])
      timber(p,m,k*(w/2-.102),h/2-.014,s*(d/2-.095),.094,h-.034,.085,0,k+s+3)
    timber(p,m,k*(w/2-.115),h-.082,0,.048,.103,d-.111)
    timber(p,m,0,h-.106,k*(d/2-.134),w-.214,.102,.046)
  }
  const n=Math.ceil(d/.213)
  for(let i=0;i<n;i++){
    const z=d*((i+.5)/n-.5)
    timber(p,m,0,h-.024,z,w,.048,d/n-.0028,0,6-i)
    for(const a of [-1,1])cyl(p,pewter,a*(w/2-.097),h,z,.004,.004,.0016,7)
  }
}
export function snug(g){
  const back=part(g,13.7,0,13.81,-PI/2),side=part(g,11.548,0,16.222,PI)
  const returns=part(g,9.405,0,14.524,PI/2)
  panelling(back,0,4.844)
  panelling(side,.024,4.234)
  panelling(returns,0,3.348)
  panelling(part(g,12.26,0,11.394),0,2.743)
  for(const [x,w,seed] of [[-2.19,.42,54],[-1.518,.85,3],[-.591,.476,65],[.301,.741,31]])
    paperbacks(back,x,w,seed)
  games(g)
  for(const [x,n] of [[-.35,4],[1.156,3],[-1.023,2],[-1.848,4]])stack(side,x,1.142,.107,n)
  for(const [x,n] of [[-.041,4],[2.052,3]])stack(back,x,1.142,.109,n)
  for(let j=0;j<4;j++){
    const x=-2.285+1.131*j
    string(back,[x,2.366,.082],[x+1.13,2.366,.082],.067)
    string(back,[x+.051,2.355,.119],[x+1.178,2.355,.111],.13)
    light(back,x+.655,2.191,.144,.29)
  }
  // Low book shelf facing the entry, old enamel sign and brass accents.
  paperbacks(returns,.163,.765,77)
  paperbacks(returns,-1.342,.816,81)
  panel(returns,flyer(3),-.31,1.792,.002,.52,.659)
  backDoor(g)
  sofa(g,13.196,13.817,2.151,-PI/2,false)
  sofa(g,11.21,15.704,2.241,PI,true)
  clubChair(g)
  sideTable(g,13.133,15.702)
  sideTable(g,13.086,11.996,false)
  const p=part(g,11.493,0,14.183,.037)
  table(p,1.265,.707,.491,true)
  flowers(p,.171,.491,-.024,161)
  beerMat(p,-.371,.491,.122,-.45)
  beerMat(p,.451,.491,.095,-.883,1)
  pint(p,.462,.495,.108)
}
function stool(g,x,z,h=.465){
  const p=part(g,x,0,z,.448*z)
  obstacle(p,0,0,.185)
  for(const k of [-1,1])for(const t of [-1,1]){
    const a=part(p,.104*k,h*.5,.104*t)
    a.rotation.z=.089*k;a.rotation.x=-.089*t
    turned(a,mahogany,0,-h/2,0,[[.022,0],[.021,.066],[.026,.081],[.019,.109],
      [.018,h-.138],[.029,h-.125],[.021,h-.074],[.027,h-.054]],8)
    bar(p,mahogany,[.117*k,.157,.117*t],[.117*t,.157,-.117*k],.013,7)
  }
  cyl(p,wax,0,h-.053,0,.162,.177,.041,18)
  turned(p,brown,0,h-.038,0,[[.17,0],[.175,.017],[.158,.038],[.115,.043],[0,.046]],18)
  ring(p,brown,0,h-.019,0,.175,.003,18)
  if(h>.6)ring(p,brass,0,.245,0,.165,.013,20)
}
function booth(g){
  const p=part(g,6.427,0,15.932,PI)
  obstacle(p,0,0,1.361,.509)
  for(const s of [-1,1]){
    timber(p,mahogany,s*.647,.348,0,.066,.696,.481)
    timber(p,mahogany,s*.647,.732,-.202,.07,.472,.075)
    timber(p,wax,s*.646,.706,0,.097,.048,.535)
    timber(p,mahogany,0,.56+s*.365,-.179,1.323,.114,.089)
  }
  for(let i=0;i<17;i++)timber(p,wax,(i-8)*.072,.578,-.199,.069,.669,.057,0,i)
  timber(p,mahogany,0,.982,-.185,1.401,.065,.115)
  timber(p,wax,0,.38,.023,1.287,.072,.453)
  pad(p,brown,0,.455,.016,1.209,.093,.416,.044)
  const q=part(g,6.342,0,15.331,.016)
  table(q,1.112,.482,.724,false)
  beerMat(q,.319,.724,.083,.236,3)
  beerMat(q,-.427,.724,-.106,.336)
  pint(q,-.416,.729,-.098,true)
  stool(g,5.998,14.832)
  stool(g,6.65,14.846)
}
function keg(p,x,y,z,seed){
  const a=part(p,x,y,z,seed)
  turned(a,pewter,0,0,0,[[.177,.004],[.182,.088],[.173,.137],[.177,.459],
    [.182,.488],[.177,.547],[.163,.548],[.157,.508],[.147,.495],[0,.494]],17)
  for(const h of [.023,.128,.396,.539])ring(a,steel,0,h,0,.179,.009,17)
  cyl(a,chromeValve,0,.508,0,.041,.041,.039,11)
  for(const t of [-.489,1.082,2.65,4.224]){
    const grip=part(a,0,0,0,t)
    box(grip,ink,0,.519,.181,.095,.021,.003)
  }
  ring(a,seed>1?enamel:0xc18c37,0,.273,0,.179,.021,18)
  emblem(a,0,.239,.185,.062)
}
const chromeValve=paint(0xbbc2c3,.18,.739)
function windowLedge(g){
  const p=part(g,2.891,0,12.477,PI/2)
  obstacle(p,0,.162,2.765,.335)
  timber(p,wax,0,1.017,.166,2.79,.057,.351)
  timber(p,mahogany,0,.937,.302,2.775,.113,.061)
  for(const x of [-1.298,-.234,.852,1.313]){
    bar(p,cast,[x,.959,.309],[x,.638,.007],.013,8)
    timber(p,mahogany,x,.806,.043,.054,.364,.08)
  }
  for(const z of [11.638,13.184])stool(g,3.456,z,.738)
  const mirror=paint(0xe3e4e2,.087,.928)
  box(p,mirror,.057,1.681,.024,.523,.782,.037)
  for(const s of [-1,1]){
    timber(p,mahogany,.057+s*.273,1.681,.035,.076,.864,.064)
    timber(p,mahogany,.057,1.681+s*.415,.035,.599,.074,.064)
    box(p,brass,.057+s*.233,1.681,.053,.006,.747,.015)
    box(p,brass,.057,1.681+s*.376,.053,.474,.006,.015)
  }
  beerMat(p,-.871,1.046,.195,.217,9)
  pint(p,-.879,1.051,.192)
  for(const [i,x] of [[1,.372],[0,.791],[3,1.071]]){
    const a=part(p,x,1.046,.169,.059*Math.cos(x*9))
    box(a,0xc3b497,0,.017,0,.137,.034,.193)
    for(const h of [.011,.025])box(a,0xeae3cc,0,h,0,.141,.003,.195)
    label(a,flyer(i),0,.035,0,.136,.192).rotation.x=-PI/2
  }
  const q=part(g,4.114,0,11.224)
  obstacle(q,.057,.049,.583,.686)
  keg(q,-.089,0,-.072,.044)
  keg(q,-.089,.544,-.072,.291)
  keg(q,.177,0,.241,1.483)
  const a=part(g,3.719,0,10.91)
  panel(a,flyer(0),-.274,1.676,0,.439,.596)
  panel(a,flyer(2),.295,1.686,0,.492,.665)
}
function wallClock(p){
  const q=part(p,0,1.673,.219)
  cyl(q,ink,0,0,.054,.291,.291,.098,32).rotation.x=PI/2
  ring(q,brass,0,0,.105,.279,.013,32).rotation.x=PI/2
  const t=art('mad-clock',276,276,(c,w,h)=>{
    c.fillStyle='#ebe3c4';c.fillRect(0,0,w,h)
    for(let k=0;k<60;k++){
      const a=k*PI/30,x=Math.sin(a),y=-Math.cos(a)
      c.save();c.translate(138+x*122,138+y*122);c.rotate(a)
      c.fillStyle='#281816';c.fillRect(-1,-4,k%5?2:4,k%5?6:10);c.restore()
      if(k%5===0)text(c,String(k/5||12),138+x*101,138+y*101,25,38,'#211e18')
    }
    text(c,'GLOSTER',138,86,16,98,'#42352e')
    text(c,'TAVERN',138,102,10,64,'#42352e')
    text(c,'TUNBRIDGE WELLS',138,184,11,107,'#583c28')
  })
  const geo=new T.CircleGeometry(.271,32),uv=geo.attributes.uv,a=t.geo.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setXY(j,a.getX(0)+(a.getX(1)-a.getX(0))*uv.getX(j),a.getY(2)+(a.getY(0)-a.getY(2))*uv.getY(j))
  mesh(q,geo,t.m,0,0,.106)
  bar(q,ink,[0,0,.112],[.078,.168,.112],.006)
  bar(q,ink,[0,0,.119],[-.13,-.019,.119],.009)
  cyl(q,brass,0,0,.122,.016,.015,.011,8).rotation.x=PI/2
}
function mantel(g){
  const p=part(g,5.115,0,16.219,PI)
  obstacle(p,0,.215,1.032,.396)
  masonry(p,brick,0,1.671,.111,1.046,1.502,.233)
  for(const s of [-1,1])masonry(p,brick,s*.428,.471,.131,.192,.958,.343)
  box(p,ink,0,.412,.026,.678,.805,.061)
  for(let i=0;i<13;i++){
    const t=(i-6)*.114
    const voussoir=part(p,0,.339,.203)
    voussoir.rotation.z=t
    box(voussoir,[0x914637,0x7c3829,0xb0633d,0xae5237][i%4],0,.489,0,.054,.19,.216)
  }
  masonry(p,brick,0,.977,.151,1.032,.235,.308)
  masonry(p,blockStone,0,.061,.178,1.071,.112,.465)
  timber(p,mahogany,0,1.132,.217,1.164,.114,.423)
  timber(p,wax,0,1.184,.209,1.224,.051,.467)
  // A dormant hearth with a wrought basket and split logs.
  for(let i=0;i<5;i++){
    const y=.21+i*.054,z=.191+.049*Math.cos(i*4)
    const q=part(p,0,y,z,.066*Math.sin(i))
    cyl(q,mahogany,0,0,0,.053,.069,.452,9).rotation.z=PI/2
    cyl(q,pine,.229,0,0,.061,.058,.009,9).rotation.z=PI/2
  }
  for(const y of [.153,.262,.367])bar(p,cast,[-.298,y,.323],[.298,y,.323],.013)
  for(let i=-4;i<=4;i++)bar(p,cast,[i*.072,.105,.318],[i*.072,.407,.332],.01)
  wallClock(p)
  stack(p,.336,1.211,.336,3)
  const skull=part(p,-.364,1.211,.315,-.45),bone=paint(0xe2d2ab,.433)
  mesh(skull,globe,bone,0,.093,0).scale.set(.076,.09,.088)
  box(skull,bone,0,.042,.039,.109,.073,.078)
  for(const s of [-1,1])mesh(skull,globe,ink,s*.029,.089,.082).scale.set(.019,.021,.013)
  for(let i=-3;i<=3;i++)box(skull,bone,i*.013,.022,.082,.011,.022,.011)
  const hat=part(skull,0,.148,-.016)
  hat.rotation.z=.212
  cyl(hat,ink,0,0,0,.094,.093,.008,15)
  cyl(hat,ink,0,.053,0,.061,.067,.096,13)
  ring(hat,0x762932,0,.024,0,.061,.009,13)
}
function passage(g){
  const south=part(g,7.951,0,12.885,PI),north=part(g,7.406,0,11.394)
  panel(south,flyer(4),-.581,1.576,0,.449,.592)
  panel(south,flyer(1),.08,1.58,0,.448,.601)
  panel(south,flyer(0),.731,1.577,0,.451,.588)
  panel(north,flyer(3),.766,1.586,0,.546,.678)
  extinguisher(north,-1.284,.311)
  obstacle(north,-1.283,.121,.276,.244)
  // Round enamel badge on the wall beside the folded passage.
  cyl(north,cast,-.738,1.503,.053,.335,.335,.085,32).rotation.x=PI/2
  ring(north,lamp,-.738,1.503,.099,.326,.009,32).rotation.x=PI/2
  emblem(north,-.738,1.503,.105,.313)
  light(north,-.739,1.502,.272,.384)
  const board=art('mad-snug',248,74,(c,w,h)=>{
    c.fillStyle='#242325';c.fillRect(0,0,w,h)
    text(c,'THE SNUG   →',w/2,h/2,34,222,'#f4e0bc','Arial')
  })
  panel(north,board,-.058,1.468,.008,.513,.167)
  const q=part(g,6.344,0,16.213,PI)
  panel(q,flyer(2),-.324,1.615,.001,.472,.639)
  panel(q,flyer(4),.232,1.612,.001,.466,.623)
  const end=part(g,8.146,0,16.215,PI)
  for(const i of [0,1,2,3,4]){
    const u=-.701+i*.304
    cyl(end,brass,u,1.86,.029,.127,.128,.048,16).rotation.x=PI/2
    emblem(end,u,1.86,.055,.119,i)
  }
}
export function tapSeats(g){
  booth(g)
  windowLedge(g)
  mantel(g)
  passage(g)
}
