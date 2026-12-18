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
import {diceTray} from './pubPlay.js'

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
  const p=part(g,1.085,0,8.894,PI/2-.116)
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
  const p=part(g,3.866,0,7.022)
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
  const p=part(g,10.476,0,11.394)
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
  const a=art('tap-toilets',176,68,(c,w,h)=>{
    c.fillStyle='#ddc48a';c.fillRect(0,0,w,h)
    text(c,'TOILETS',w/2,h/2,29,144,'#302c27')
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
  // The opening is off centre. The book shelf and the two end tables
  // run across the red end wall opposite that opening (photo 5).
  const back=part(g,2.44,0,7.022)
  const left=part(g,.501,0,8.67,PI/2),right=part(g,4.377,0,8.67,-PI/2)
  panelling(back,0,3.863)
  for(const wall of [left,right])panelling(wall,0,3.265)
  for(const [x,w,seed] of [[-1.72,.46,54],[-1.225,.88,3],[-.325,.55,65],[.281,.51,31]])
    paperbacks(back,x,w,seed)
  games(g)
  paperbacks(left,-.18,1.57,77)
  panel(left,flyer(3),.48,1.811,.003,.534,.598)
  stack(back,.984,1.142,.109,3)
  stack(right,-1.154,1.142,.102,4)
  for(let j=0;j<4;j++){
    const x=-1.91+.954*j
    string(back,[x,2.366,.082],[x+.954,2.366,.082],.067)
    string(back,[x,2.355,.119],[x+.954,2.355,.111],.117)
    light(back,x+.48,2.191,.144,.264)
  }
  sofa(g,2.388,7.538,2.085,0,false)
  sofa(g,3.87,8.841,1.60,-PI/2,true)
  clubChair(g)
  sideTable(g,3.829,7.534)
  sideTable(g,1.018,7.541,false)
  const p=part(g,2.408,0,8.889,PI/2)
  table(p,1.164,.653,.473,true)
  flowers(p,.171,.473,-.024,161)
  beerMat(p,-.371,.473,.122,-.45)
  beerMat(p,.411,.473,.095,-.883,1)
  // Small black stove against the short white return.
  stove(part(g,1.681,0,10.32,PI))
  panel(part(g,2.882,0,10.68,PI/2),flyer(1),0,1.686,.012,.421,.32)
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
// Tall upholstered, brass-studded seats at the brushed metal counter.
function chair(g,x,z,yaw,h=.745){
  const q=part(g,x,0,z,yaw)
  obstacle(q,0,-.022,.509,.536)
  for(const s of [-1,1]){
    for(const a of [-1,1])timber(q,fumed,s*.201,h*.5,a*.195,.044,h,.044)
    bar(q,steel,[s*.201,.247,-.195],[s*.201,.247,.195],.013)
    timber(q,mahogany,s*.201,h+.19,-.214,.039,.484,.048)
    for(let j=0;j<13;j++){
      const y=h+.051+.041*j
      const stud=mesh(q,globe,brass,s*.222,y,-.168-.122*(y-h))
      stud.scale.setScalar(.0067)
    }
  }
  bar(q,brass,[-.219,.246,.195],[.219,.246,.195],.019)
  pad(q,brown,0,h-.039,0,.485,.097,.473,.036)
  pad(q,brown,0,h+.267,-.242,.478,.579,.085,.042,.16).rotation.x=-.119
  pad(q,brown,0,h+.516,-.271,.388,.151,.088,.053).rotation.x=-.119
  for(let j=0;j<13;j++){
    const stud=mesh(q,globe,brass,(j-6)*.035,h+.541+.04*Math.cos((j-6)*.31),-.222)
    stud.scale.setScalar(.0068)
  }
}
function pipeBench(g,x,z,w,rot,seed){
  const q=part(g,x,0,z,rot)
  obstacle(q,0,0,w,1.475)
  // Scaffold tube bases with tee fittings and pale plank tops.
  for(const a of [-1,0,1]){
    const h=a?.453:.746,d=a?.278:.612,t=a*.588
    const count=a?1:3
    for(let j=0;j<count;j++)timber(q,pine,0,h-.023,t+d*((j+.5)/count-.5),w,.046,d/count-.003,0,j+seed)
    for(const b of [-1,1]){
      const u=b*(w/2-.118)
      const span=d/2-.061
      for(const side of [-1,1]){
        const v=t+side*span
        cyl(q,pewter,u,h/2-.023,v,.018,.018,h-.046,8)
        for(const level of [.018,.124,h-.071])cyl(q,steel,u,level,v,.026,.026,.043,8)
        cyl(q,pewter,u,.007,v,.045,.045,.014,10)
      }
      bar(q,pewter,[u,.127,t-span],[u,.127,t+span],.017)
    }
    bar(q,pewter,[-w/2+.118,.127,t],[w/2-.118,.127,t],.016)
  }
  flowers(q,seed===45?.287:.021,.746,-.03,seed)
  beerMat(q,-.424,.746,.126,.125,seed%16)
  beerMat(q,.411,.746,-.141,.217)
}
function stove(q){
  obstacle(q,0,.156,.629,.33)
  box(q,cast,0,.278,.158,.592,.468,.286)
  box(q,ink,0,.525,.166,.631,.047,.34)
  box(q,steel,0,.298,.304,.477,.29,.021)
  box(q,ink,0,.301,.318,.447,.262,.011)
  for(const s of [-1,1]){
    box(q,cast,.235*s,.036,.242,.044,.072,.047)
    cyl(q,brass,s*.206,.104,.318,.015,.015,.023,8).rotation.x=PI/2
    for(let i=0;i<3;i++)timber(q,mahogany,.078*s,.191+.036*i,.332,.167,.031,.027,.031*i,i)
  }
  for(let i=-5;i<=5;i++)box(q,cast,.037*i,.198,.351,.011,.09,.013)
}
function inglenook(g){
  // Looking along the length of the counter, the deep hearth sits
  // between the toilet return and the green performance alcove.
  const p=part(g,13.68,0,13.311,-PI/2)
  obstacle(p,0,.349,2.59,.716)
  masonry(p,blockStone,0,.895,.041,1.34,1.828,.11,1.424)
  for(const s of [-1,1])masonry(p,brick,s*.949,.948,.344,.677,1.914,.699,1.88)
  masonry(p,brick,0,2.142,.344,2.576,.574,.699,1.88)
  // Irregular edge to the old oak bressummer.
  timber(p,mahogany,0,1.836,.561,2.59,.181,.309)
  for(let j=0;j<8;j++){
    const a=part(p,(j-3.5)*.321,1.775+.021*Math.cos(j*1.9),.657)
    a.rotation.z=.092*Math.sin(j*1.9)
    timber(a,mahogany,0,0,0,.332,.116,.147,0,j)
  }
  timber(p,fumed,1.216,1.977,.733,.087,.86,.07)
  for(let i=0;i<4;i++){
    const x=-1.276+i*.636
    string(p,[x,2.179,.733],[x+.636,2.179,.73],.052)
    string(p,[x,2.092,.755],[x+.636,2.092,.746],.087)
    light(p,x+.297,2.172,.846,.288)
  }
  string(p,[1.187,2.342,.786],[1.17,1.682,.777],.023)
  stove(part(p,0,0,.105))
  light(p,0,.429,.553,.216)
  const hop=art('mad-hearth-hop',238,255,(c,w,h)=>{
    c.fillStyle='#181b1c';c.fillRect(0,0,w,h)
    c.strokeStyle='#f4eada';c.lineWidth=4
    for(let i=-1;i<=1;i++)for(let k=0;k<3-Math.abs(i);k++){
      const a=i*42+119,b=k*29+118-Math.abs(i)*2
      c.beginPath();c.moveTo(a-31,b);c.quadraticCurveTo(a-29,b+34,a,b+51)
      c.quadraticCurveTo(a+29,b+34,a+31,b);c.stroke()
    }
    text(c,'PROUDLY',119,44,30,182,'#f4eada','Arial')
    text(c,'INDEPENDENT',119,86,31,219,'#f4eada','Arial')
  })
  label(p,hop,-.914,1.487,.706,.384,.42)
  const side=part(g,13.695,0,15.466,-PI/2)
  cyl(side,lamp,0,1.564,.049,.348,.348,.082,36).rotation.x=PI/2
  const badge=emblem(side,0,1.564,.094,.325)
  badge.material=badge.material.clone()
  badge.material.emissiveMap=badge.material.map
  badge.material.emissive.set(0x99ccff);badge.material.emissiveIntensity=.87
  light(side,0,1.596,.305,.663)
  const couch=part(side,0,0,.438)
  obstacle(couch,0,0,1.446,.801)
  pad(couch,ink,0,.218,0,1.434,.414,.778,.078)
  pad(couch,ink,0,.588,-.275,1.423,.596,.251,.111,.633)
  for(const s of [-1,1])pad(couch,ink,s*.352,.4,.061,.691,.142,.588,.055,.886)
}
export function tapSeats(g){
  // The old entrance photo places the chiller across from the door.
  // Keep the opening into the snug clear on its left.
  const wall=part(g,2.895,0,12.491,PI/2)
  const shelf=part(wall,0,0,.139)
  obstacle(shelf,0,0,2.773,.339)
  timber(shelf,wax,0,.789,0,2.782,.055,.34)
  for(const x of [-1.227,0,1.227]){
    timber(shelf,mahogany,x,.377,0,.058,.757,.061)
    bar(shelf,cast,[x,.74,.115],[x,.5,-.116],.015)
  }
  stool(g,3.395,13.363)
  for(const x of [-1.607,.308])for(let i=0;i<2;i++)
    string(wall,[x+i*.986,2.323,.069],[x+(i+1)*.986,2.323,.069],.084)
  beerMat(shelf,-.911,.818,0,.124,3)
  diceTray(shelf)
  pint(shelf,-.916,.823,0)
  extinguisher(wall,-1.596,.257)
  obstacle(wall,-1.601,.105,.26,.273)
  chair(g,7.571,14.043,PI+.163)
  chair(g,8.271,13.882,PI+.224)
  pipeBench(g,5.674,15.451,1.266,0,45)
  pipeBench(g,10.944,15.378,1.952,0,61)
  pipeBench(g,11.499,12.354,1.557,-PI/2,62)
  backDoor(g)
  inglenook(g)
  const east=part(g,8.991,0,16.218,PI)
  panel(east,flyer(0),-.155,1.635,0,.399,.548)
  panel(east,flyer(1),.311,1.626,0,.412,.506)
}
