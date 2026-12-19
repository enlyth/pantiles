import {cover} from './shelter.js'
// Upper and Lower Walk street furniture. Local front is +Z. All dimensions in metres.
import * as T from 'three'
import {artCanvas} from './mobile.js'
import {registerAction} from './actions.js'
import {letterSlot} from './postcard.js'
import {springCoin} from './springCoin.js'
import {windClock,foldParasol,turnMenu} from './streetActions.js'

const PI=Math.PI, TAU=2*PI
const cache=new Map()
function get(key,build) {
  if(!cache.has(key)) cache.set(key,build())
  return cache.get(key)
}
function random(seed) {
  let x=seed+583
  return ()=> ((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296)
}
function mat(color,roughness=.7,metalness=0) {
  if(color?.isMaterial) return color
  return get([color,roughness,metalness].join(),()=>new T.MeshStandardMaterial({color,roughness,metalness}))
}
function painted(name,w,h,draw,roughness=.78,options={}) {
  return get(name,()=>{
    if(typeof document==='undefined')return mat(0x666666)
    const canvas=artCanvas(w,h)
    draw(canvas.getContext('2d'),random(7))
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
    map.wrapS=map.wrapT=T.RepeatWrapping
    return new T.MeshStandardMaterial({map,roughness,...options})
  })
}
function group(name) {
  const obj=new T.Group()
  obj.name=name
  return obj
}
function add(g,geometry,color,x,y,z,w=1,h=1,d=1) {
  const o=new T.Mesh(geometry,mat(color))
  o.scale.set(w,h,d);o.position.set(x,y,z)
  o.castShadow=o.receiveShadow=true
  g.add(o)
  return o
}
const unitBox=new T.BoxGeometry()
const box=(g,m,x,y,z,w,h,d)=>add(g,unitBox,m,x,y,z,w,h,d)
const panel=(g,m,x,y,z,w,h,rot=0)=> {
  const obj=add(g,get('panel',()=>new T.PlaneGeometry()),m,x,y,z,w,h)
  obj.rotation.y=rot
  return obj
}
function cyl(g,m,x,y,z,r,h,top=r,n=12) {
  const ratio=top/r
  return add(g,get('c'+n+','+ratio,()=>new T.CylinderGeometry(ratio,1,1,n)),m,x,y,z,r,h,r)
}
function oval(g,m,x,y,z,w,h=w,d=w) {
  return add(g,get('globe',()=>new T.SphereGeometry(1,10,7)),m,x,y,z,w,h,d)
}
function rod(g,m,a,b,r=.01,n=6) {
  const dir=new T.Vector3(...b).sub(new T.Vector3(...a))
  const [x,y,z]=a.map((v,i)=>(v+b[i])/2)
  const o=cyl(g,m,x,y,z,r,dir.length(),r,n)
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
  return o
}
function turned(g,m,x,y,z,profile,n=16) {
  const geo=get('lathe'+n+':'+profile,()=>new T.LatheGeometry(profile.map(([h,r])=>new T.Vector2(r,h)),n))
  return add(g,geo,m,x,y,z)
}
function ring(g,m,x,y,z,r,t,n=24) {
  return add(g,get('ring'+[r,t,n],()=>new T.TorusGeometry(r,t,6,n)),m,x,y,z)
}
const iron=mat(0x212426,.38,.51),gold=mat(0xcf9f54,.31,.62),brass=mat(0x937345,.39,.46)
const white=mat(0xeeeae0,.6), cream=mat(0xdad5c9), charcoal=0x252323
const wood=painted('weathered teak',512,64,(c,r)=>{
  c.fillStyle='#956036';c.fillRect(0,0,512,64)
  for(let j=0;j<560;j++){
    c.fillStyle=r()<.5?'#f8ceb721':'#3116042e'
    c.fillRect(r()*600-100,r()*64,r()*120,r()*1.5)
  }
})
export function lamp() {
  const g=group('Cast iron lantern')
  turned(g,iron,0,0,0,[[0,.125],[.045,.125],[.06,.104],[.18,.1],[.2,.112],[.23,.111],[.25,.097],[.69,.093],[.73,.105],[.76,.1],[.78,.085],[.8,.108],[.84,.102],[.88,.065],[.91,.067],[.94,.052],[2.82,.04],[2.84,.055],[2.86,.055],[2.87,.046],[3.08,.047],[3.09,.061],[3.13,.061],[3.14,.048],[3.2,.067],[3.23,.094],[3.27,.094],[3.28,.056],[3.35,.051],[3.37,.106],[3.4,.095]])
  for(let j=0;j<10;j++){
    const a=j*TAU/10
    cyl(g,iron,.092*Math.cos(a),.475,.092*Math.sin(a),.007,.43,.007,5)
  }
  rod(g,iron,[-.263,2.91,0],[.263,2.91,0],.016)
  for(const s of [-1,1])oval(g,iron,s*.263,2.91,0,.026)
  const glass=get('opal',()=>new T.MeshStandardMaterial({color:0xe1d9c3,emissive:0x392c19,roughness:.27}))
  glass.userData.light='street'
  cyl(g,glass,0,3.59,0,.133,.38,.272,4).rotation.y=PI/4
  for(const a of [-1,1])for(const b of [-1,1])rod(g,iron,[a*.094,3.4,b*.094],[a*.193,3.78,b*.193],.011)
  box(g,iron,0,3.395,0,.213,.028,.213)
  box(g,iron,0,3.79,0,.438,.025,.438)
  cyl(g,iron,0,3.858,0,.302,.124,.072,4).rotation.y=PI/4
  turned(g,iron,0,3.917,0,[[0,.073],[.025,.075],[.034,.041],[.083,.025],[.113,.036],[.133,.033],[.165,0]])
  return g
}
export function bollard(){
  const g=group('Bollard')
  turned(g,iron,0,0,0,[[0,.093],[.06,.093],[.07,.081],[.62,.063],[.635,.078],[.66,.078],[.668,.062],[.708,.062],[.725,.077],[.747,.069],[.763,.043],[.775,.04],[.795,.056],[.832,.062],[.875,.04],[.888,0]])
  return g
}
const seatStop=['Take a seat',-48,7.94,-PI/2,-.55,'Upper Walk benches']
export function bench(){
  const g=group('Park bench')
  g.userData.feet=[.754,.222,0]
  for(const s of [-1,1]){
    const x=.754*s
    for(const t of [-1,1]){
      rod(g,iron,[x,.032,.23*t],[x,.397,.15*t],.028)
      box(g,iron,x,.019,t*.222,.081,.038,.12)
    }
    box(g,iron,x,.39,0,.062,.051,.445)
    rod(g,iron,[x,.396,-.198],[x,.92,-.32],.026)
    ring(g,iron,x,.514,.114,.1,.019).rotation.y=PI/2
    box(g,iron,x,.617,-.046,.055,.034,.48)
    rod(g,iron,[x,.4,-.18],[x,.61,.09],.015)
    for(const t of [-1,1])oval(g,iron,x,.617,t*.219-.046,.028)
  }
  for(let i=0;i<5;i++){
    box(g,wood,0,.433,.184-i*.091,1.8,.038,.083)
    box(g,wood,0,.52+i*.091,-.191-i*.021,1.8,.082,.036).rotation.x=-.229
    for(const x of [-.754,.754])cyl(g,brass,x,.52+i*.091,-.17-i*.021,.006,.007).rotation.x=PI/2
  }
  box(g,brass,0,.798,-.232,.214,.058,.006).rotation.x=-.229
  registerAction(g,{map:seatStop,point:[0,.54,.04],front:[0,0,1],label:'Sit on the bench',
    radius:.69,reach:2.55,use:({sit})=>sit()})
  return g
}
export function railing(width=2,ornate=false){
  const g=group('Spear railings')
  const count=Math.ceil(width/(ornate?.234:.15)),step=width/count
  for(const y of [.093,.87])box(g,iron,0,y,0,width,.036,.041)
  for(let i=0;i<=count;i++){
    const x=-width*.5+step*i
    const major=i%12===0 || i===count
    const r=major?.023:.013
    cyl(g,iron,x,.47,0,r,.94,r,6)
    cyl(g,iron,x,.916,0,.032,.037,.021,6)
    cyl(g,major?gold:iron,x,.99,0,.031,major?.165:.12,0,5)
    if(ornate){
      cyl(g,iron,x,.487,0,.027,.05,.016,6)
      if(i<count){
        const u=x+.5*step
        turned(g,iron,u,0,0,[[0,.013],[.165,.013],[.18,.026],[.206,.015],[.222,.023],[.305,0]],5)
      }
      for(const sign of [-1,1])ring(g,iron,x+sign*.037,.911,0,.031,.007,7)
    }
  }
  return g
}
function lines(ctx,labels,x,y,size,style='Georgia',step=1.4){
  ctx.textAlign='center'
  ctx.font=size+'px '+style
  labels.forEach((l,i)=>ctx.fillText(l,x,y+size*i*step))
}
export function postbox(){
  const g=group('Penfold pillar box')
  const red=mat(0xc51b23,.41,.23)
  for(const [y,r,h,t,m] of [[.078,.312,.156,.312,iron],[.173,.309,.036,.286,iron],[.195,.286,.016,.3,red],[.77,.294,1.142,.294,red],[1.344,.309,.04,.309,red],[1.4,.344,.072,.344,red],[1.49,.34,.12,.115,red],[1.559,.116,.019,.094,red]]){
    cyl(g,m,0,y,0,r,h,t,6).rotation.y=PI/6
  }
  turned(g,red,0,1.56,0,[[0,.098],[.025,.069],[.035,.03],[.072,.052],[.104,.049],[.155,0]])
  for(let i=0;i<6;i++){
    const wall=group('Cast panel')
    g.add(wall);wall.rotation.y=i*PI/3
    box(wall,red,-.143,.773,.251,.018,1.142,.017)
    for(let j=0;j<6;j++)oval(wall,red,-.134+j*.054,1.39,.3,.018,.021,.012)
    box(wall,red,0,1.148,.255,.293,.028,.015)
  }
  box(g,iron,0,1.258,.255,.194,.064,.008)
  box(g,red,0,1.306,.269,.222,.023,.061)
  box(g,red,0,.951,.259,.19,.25,.03)
  panel(g,painted('post',256,352,c=>{
    c.fillStyle='#f9f6ed';c.fillRect(0,0,256,352)
    c.fillStyle='#be1727';lines(c,['Royal Mail'],128,40,38)
    c.fillStyle='#23262d';lines(c,['Last collection times','Monday to Friday','9.00 am','Saturday','7.00 am','TN2   5TE'],128,95,23,'Arial',1.62)
  }),0,.951,.275,.163,.224)
  box(g,red,0,.738,.264,.156,.033,.034)
  letterSlot(g)
  return g
}
export function streetClock(){
  const g=group('The Pantiles Clock')
  const dial=painted('clock dial',768,768,c=>{
    c.fillStyle='#201715';c.fillRect(0,0,768,768)
    c.fillStyle='#e6b760';c.strokeStyle='#e6b760'
    c.translate(384,384)
    for(const radius of [339,321,212]){
      c.lineWidth=5;c.beginPath();c.arc(0,0,radius,0,TAU);c.stroke()
    }
    for(let i=0;i<60;i++){
      c.fillRect(-2,-338,4,15)
      if(i%5===0)lines(c,[['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'][i/5]],0,-236,80,'Times New Roman')
      c.rotate(PI/30)
    }
    c.beginPath();c.arc(0,0,21,0,TAU);c.fill()
  },.47)
  const label=painted('clock scroll',768,116,c=>{
    c.fillStyle='#161618';c.fillRect(0,0,768,116);c.fillStyle='#d4aa64'
    lines(c,['The Pantiles Clock'],384,88,87,'cursive')
  })
  // Both dials and both nameplates close the ends themselves. Remove
  // the metal backing faces so they never fight the lettering for depth.
  const sleeve=new T.BoxGeometry()
  sleeve.setIndex(new T.BufferAttribute(sleeve.index.array.slice(12),1))
  sleeve.clearGroups()
  add(g,sleeve,iron,0,4.26,.622,.34,.814,.826)
  for(const y of [3.825,4.68]){
    box(g,iron,0,y,.56,.425,.076,1.12)
    box(g,brass,0,y-.042,.56,.415,.012,1.11)
  }
  add(g,sleeve,iron,0,3.724,.56,.31,.147,1.12)
  box(g,iron,0,4.769,.622,.313,.12,.483)
  oval(g,iron,0,4.818,.624,.137,.098,.208)
  oval(g,gold,0,4.975,.624,.041,.063,.041)
  // The dial, turned bezel and square surround share both circular
  // edges. There is no layer of brass superimposed on a flat dial.
  const face=new T.CircleGeometry(.35,48)
  const uv=face.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(uv.getX(i)-.5)*.932,.5+(uv.getY(i)-.5)*.932)
  const frame=new T.Shape()
  frame.moveTo(-.413,-.407);frame.lineTo(-.413,.407);frame.lineTo(.413,.407)
  frame.lineTo(.413,-.407);frame.closePath()
  const bore=new T.Path()
  bore.absarc(0,0,.386,0,TAU,false);frame.holes.push(bore)
  const surround=new T.ShapeGeometry(frame,24)
  for(const sign of [-1,1]){
    add(g,face,dial,.171*sign,4.26,.622).rotation.y=sign*PI/2
    add(g,surround,iron,.171*sign,4.26,.622).rotation.y=sign*PI/2
    turned(g,brass,0,4.26,.622,[[.171,.386],[.192,.386],[.202,.38],
      [.207,.368],[.202,.356],[.192,.35],[.171,.35]],48).rotation.z=-sign*PI/2
    panel(g,label,sign*.156,3.724,.56,1.121,.149,sign*PI/2)
    ring(g,gold,.085*sign,3.506,.213,.132,.019).rotation.y=PI/2
    ring(g,iron,.085*sign,3.506,.213,.102,.025).rotation.y=PI/2
    rod(g,gold,[sign*.083,3.384,.26],[sign*.083,3.65,.92],.02)
  }
  box(g,iron,0,4.139,.027,.259,1.644,.063)
  windClock(g)
  return g
}

function chair(variant) {
  const g=group('Woven bistro chair')
  const frame=[brass,iron,cream,iron,iron][variant]
  const cane=painted('rattan'+variant,256,256,c=>{
    c.fillStyle=['#ded0ac','#665140','#bead8d','#172641','#242021'][variant];c.fillRect(0,0,256,256)
    for(let y=0;y<256;y+=8)for(let x=0;x<256;x+=8){
      c.fillStyle=variant===4?((x+y)%16?'#393332':'#1e1919'):variant===3?((x+y)%16?'#1f3451':'#304465'):((x+y)%16?'#46301e':'#f3e6be')
      c.fillRect(x,y,7,5)
      c.fillStyle='#4a3c285e';c.fillRect(x,y+5,8,2)
    }
  })
  for(const x of [-1,1])for(const z of [-1,1]){
    rod(g,frame,[x*.185,.009,z*.184],[x*.133,.432,z*.134],.014)
    rod(g,frame,[x*.137,.365,z*.142],[x*.146,.23,-z*.139],.009)
  }
  for(const s of [-1,1])rod(g,frame,[s*.128,.428,-.141],[s*.135,.725,-.208],.014)
  cyl(g,frame,0,.43,0,.209,.027,.209,16)
  cyl(g,cane,0,.449,0,.201,.021,.199,16)
  const back=group('Bentwood hoop')
  back.position.set(0,.75,-.218);back.rotation.x=-.18;g.add(back)
  ring(back,frame,0,0,0,.167,.017,18).scale.y=1.135
  cyl(back,cane,0,0,0,.148,.023,.148,18).rotation.x=PI/2
  back.children[1].scale.z*=1.14
  ring(back,frame,0,0,0,.15,.008,18).scale.y=1.14
  return g
}
function umbrellaCloth(){
  // Each rib holds the canvas taut. The middle of each panel dips between ribs.
  const positions=[],uv=[],index=[]
  for(let i=0;i<8;i++){
    const a=i*PI/4,b=(i+1)*PI/4
    const offset=positions.length/3
    for(let j=0;j<6;j++){
      const r=[.006,.24,.60,.88,1,1][j]
      const y=[2.805,2.674,2.496,2.376,2.33,2.2][j]
      for(let k=0;k<=6;k++){
        const t=k/6,dip=Math.sin(t*PI)
        const x=1.415*r*(Math.cos(a)*(1-t)+Math.cos(b)*t)
        const z=1.415*r*(Math.sin(a)*(1-t)+Math.sin(b)*t)
        positions.push(x,y-dip*(j===5?.042:.022)*r,z)
        uv.push(t,[1,.83,.5,.27,.14,0][j])
        if(k&&j) {
          const p=offset+j*7+k
          index.push(p-8,p-7,p,p-8,p,p-1)
        }
      }
    }
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setIndex(index);geom.computeVertexNormals()
  return geom
}
export function parasol(g,color,folding=false) {
  const canvas=painted('linen'+color,256,512,(c,r)=>{
    const mid='#'+new T.Color(color).getHexString()
    const gradient=c.createLinearGradient(0,0,256,0)
    gradient.addColorStop(0,'#eadfcf');gradient.addColorStop(.015,mid)
    gradient.addColorStop(.985,mid);gradient.addColorStop(1,'#efe4d4')
    c.fillStyle=gradient;c.fillRect(0,0,256,512)
    c.fillStyle='#00000044';c.fillRect(0,440,256,2);c.fillRect(0,505,256,4)
    for(let i=0;i<9000;i++){
      c.fillStyle=r()<.5?'#00000009':'#ffffff0a'
      c.fillRect(r()*256,r()*512,1,4)
    }
  },.97,{side:T.DoubleSide})
  const cloth=add(g,get('parasolfabric',umbrellaCloth),canvas,0,0,0)
  cyl(g,wood,0,1.407,0,.033,2.81)
  cyl(g,brass,0,2.804,0,.066,.054,.061)
  if(folding)return foldParasol(g,cloth,iron,brass)
  cyl(g,iron,0,2.156,0,.05,.114)
  for(let i=0;i<8;i++){
    const a=i*PI/4,x=Math.cos(a),z=Math.sin(a)
    rod(g,brass,[0,2.774,0],[1.408*x,2.315,1.408*z],.014)
    rod(g,brass,[0,2.134,0],[x*.808,2.483,z*.808],.01)
  }
}
const pottery=painted('Weathered terracotta',512,256,(c,r)=>{
  const grad=c.createLinearGradient(0,0,0,256)
  for(const [p,col] of [[0,'#cf9566'],[.16,'#a45d3c'],[.29,'#81452c'],[.4,'#a66440'],[.74,'#af6d45'],[1,'#653c28']])grad.addColorStop(p,col)
  c.fillStyle=grad;c.fillRect(0,0,512,256)
  for(let i=0;i<39000;i++){
    c.fillStyle=r()<.55?'#e4cd9b19':'#33201a14'
    c.fillRect(r()*512,r()*256,r()*5,r()*2)
  }
  for(let i=0;i<120;i++){
    const x=r()*512,y=r()*256
    c.fillStyle='#eee3c114';c.fillRect(x,y,r()*80,1)
  }
},.91)
const tableCard=painted('Coffee card',256,384,c=>{
  c.fillStyle='#eee7d8';c.fillRect(0,0,256,384)
  c.fillStyle=c.strokeStyle='#315343';c.lineWidth=3;c.strokeRect(12,12,232,360)
  lines(c,['Café'],128,89,60,'cursive')
  c.fillRect(53,114,150,1)
  lines(c,['Full breakfast','Sweet pastries','Artisan coffee','Loose leaf tea'],128,164,24,'Georgia',1.55)
  lines(c,['THE PANTILES'],128,337,19)
})
const espresso=painted('Crema',128,128,(c,r)=>{
  const grad=c.createRadialGradient(64,64,4,64,64,64)
  grad.addColorStop(0,'#cc9764');grad.addColorStop(.88,'#9b6239');grad.addColorStop(1,'#f4d5b0')
  c.fillStyle=grad;c.fillRect(0,0,128,128)
  c.fillStyle='#f1e4c9'
  for(let i=0;i<5;i++){
    c.beginPath();c.ellipse(64,52+i*8,33-i*4,11,0,0,Math.PI)
    c.bezierCurveTo(61,67+i*8,68,67+i*8,97-i*4,52+i*8);c.fill()
  }
  c.fillRect(63,39,2,57)
  c.fillStyle='#eee0bc77'
  for(let i=0;i<75;i++)c.fillRect(r()*128,r()*128,1.5,1.5)
},.28)
const marble=painted('stone cafe top',256,256,(c,r)=>{
  c.fillStyle='#c9c6b9';c.fillRect(0,0,256,256)
  for(let i=0;i<14000;i++){
    c.fillStyle=r()>.45?'#edece72b':'#37363819'
    c.fillRect(r()*256,r()*256,r()*4+.5,r()*3+.5)
  }
},.4)
export function cafe({umbrella=true,seed=1,color=0xeeeecc,deli=false,pair,folding=false,dark=false}={}){
  const setting=group('Café table'),g=group('Pedestal')
  setting.userData.cafe=true
  setting.userData.pair=pair
  setting.userData.parasol=umbrella
  g.userData.feet=[.172,.172,.005]
  setting.add(g)
  const rand=random(seed)
  const variant=Math.abs(Math.floor(seed))%3
  const num=!deli&&seed%4===0?4:2
  for(let i=0;i<num;i++){
    const type=dark?4:deli?3:variant
    const o=get('chair'+type,()=>chair(type)).clone()
    const a=TAU*i/num+(rand()-.5)*.157
    const r=.58+rand()*.115
    o.position.set(r*Math.cos(a),0,r*Math.sin(a))
    // Pull both chairs a little to one side so the parasol post is
    // clear of the sightline between the two diners.
    if(pair!==undefined&&umbrella)o.position.z+=.104
    o.rotation.y=-a-PI/2+(rand()-.5)*.38
    o.userData.feet=[.185,.184,.005]
    setting.add(o)
  }
  turned(g,iron,0,0,0,[[.005,.243],[.031,.243],[.053,.219],[.076,.097],[.106,.069],[.134,.055],[.14,.073],[.165,.054],[.192,.044],[.564,.039],[.59,.058],[.617,.053],[.635,.043],[.699,.139],[.731,.143]],12)
  if(dark||deli||variant===0){
    box(g,dark?iron:marble,0,.743,0,.747,.041,.747)
  }else{
    cyl(g,variant===1?wood:marble,0,.743,0,.402,.041,.402,32)
    cyl(g,brass,0,.73,0,.405,.014,.405,32)
  }
  if(umbrella)parasol(g,color,folding)
  if(pair!==undefined)return setting // The customers supply their own cups and glasses.
  if(rand()<.65) {
    for(let j=0;j<2;j++){
      const x=.238*(j?-1:1),z=.215*(rand()-.5)
      cyl(g,white,x,.771,z,.069,.014,.085,14)
      cyl(g,white,x,.813,z,.031,.073,.049,14)
      cyl(g,espresso,x,.85,z,.043,.001,.043,14)
      ring(g,white,x+.046,.818,z,.018,.005,10)
    }
  } else {
    box(g,iron,.108,.77,0,.107,.012,.096)
    box(g,cream,.108,.853,0,.101,.162,.008)
    for(const s of [-1,1])panel(g,tableCard,.108,.853,s*.0045,.1,.158,s<0?PI:0)
    for(const z of [-.055,.055]){
      cyl(g,z>0?iron:white,-.088,.814,z,.023,.098,.019)
      cyl(g,brass,-.088,.868,z,.021,.012)
    }
  }
  return setting
}

export function menu({seed=1}={}){
  const g=group('Chalkboard')
  g.userData.feet=[.267,.224,-.005]
  const variant=Math.abs(Math.floor(seed))%3
  const board=get('menu'+variant,()=>menuBoard(variant))
  turnMenu(g,board.clone())
  return g
}
function menuBoard(variant){
  const face=variant=>painted('blackboard'+variant,384,576,(c,r)=>{
    c.fillStyle='#242729';c.fillRect(0,0,384,576)
    for(let j=0;j<12000;j++){
      c.fillStyle='#dde5de11';c.fillRect(r()*384,r()*576,2,2)
    }
    c.strokeStyle='#efe7cf';c.lineWidth=2;c.strokeRect(10,10,364,556)
    c.fillStyle='#f1e8be'
    lines(c,[['Brunch','Coffee','Aperitivo'][variant]],192,99,65,'cursive')
    c.fillRect(103,129,178,2)
    c.fillStyle='#e7e6e1'
    lines(c,[['Full English','Smoked Salmon','Eggs Benedict','Avocado Toast'],['Flat White','Espresso','Cappuccino','Hot Chocolate'],['Wine by the glass','Cocktails','Craft Beer','Tapas']][variant],192,204,34,'Georgia',1.96)
    c.fillStyle='#f6d491';lines(c,['•   OPEN   •'],192,510,36)
  })
  const model=group('Reversible chalkboard')
  for(const s of [-1,1]){
    const side=group('Frame')
    const board=face((variant+(s<0?1:0))%3)
    side.position.set(0,.51,.111*s)
    side.rotation.x=-.217*s
    model.add(side)
    for(const x of [-.267,.267])box(side,wood,x,0,0,.043,1.05,.032)
    for(const y of [-.297,.482])box(side,wood,0,y,0,.513,.053,.032)
    box(side,iron,0,.092,0,.51,.73,.023)
    panel(side,board,0,.092,s*.013,.503,.73,s<0?PI:0)
    box(model,brass,.267*s,.425,0,.013,.018,.268)
  }
  return model
}

// Trailing bedding plants in pots and hanging baskets.
function shrub(g,rand,y,radius){
  const p=[],uv=[],indices=[],colors=[]
  const leafMat=get('shrub',()=>new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.64}))
  function leaf(x,h,z,theta,v,s,w,tint){
    const dx=Math.sin(theta)*s,dz=Math.cos(theta)*s
    const wx=Math.cos(theta)*w,wz=-Math.sin(theta)*w
    const start=p.length/3
    p.push(x,h,z, x+dx*.53+wx,h+v*.66+.004,z+dz*.53+wz, x+dx,h+v,z+dz, x+dx*.53-wx,h+v*.66-.004,z+dz*.53-wz)
    uv.push(0,.5,.5,1,1,.5,.5,0)
    for(const light of [.56,1,1.2,.86])colors.push(tint.r*light,tint.g*light,tint.b*light)
    indices.push(start,start+1,start+2,start+2,start+3,start)
  }
  const bloom=new T.Color([0xe73954,0xffc2ae,0xe54b88,0xfffde9][Math.floor(rand()*4)])
  for(let i=0;i<145;i++){
    const t=rand()*TAU,d=rand()*2-1
    const r=radius*(.72+rand()*.28)*Math.sqrt(1-d*d)
    const x=Math.sin(t)*r,z=Math.cos(t)*r
    const h=y+d*radius*.52
    for(let j=0;j<6;j++){
      const tint=new T.Color().setHSL(.19+rand()*.11,.51+rand()*.26,.18+rand()*.25,T.SRGBColorSpace)
      const angle=t+j*2.4
      leaf(x,h,z,angle,(rand()-.34)*.147,.07+rand()*.054,.018+rand()*.015,tint)
    }
    if(rand()<.29 && d>-.4){
      for(let j=0;j<6;j++)leaf(x,h+.058,z,j*PI/3,rand()*.051,.038,.023,bloom)
    }
  }
  for(let i=0;i<19;i++){
    const t=rand()*TAU,h=.06+rand()*.39
    for(let j=0;j<12;j++){
      const m=t+.078*Math.sin(j*.33+t*1.32)
      const x=Math.sin(m)*(radius+.03),z=Math.cos(m)*(radius+.03)
      leaf(x,y-j*h/12,z,m+Math.cos(j*PI)*1.2+rand()-.5,-.048-rand()*.029,.043,.018,new T.Color(j%2===1?0x42762d:0x668f35))
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices);geo.computeVertexNormals()
  add(g,geo,leafMat,0,0,0)
}

// One gently folded, pointed laurel leaf shared by every bay standard.
function bayLeaf(){
  const blade=new T.PlaneGeometry(1,1,2,2)
  const {position:p,uv}=blade.attributes
  for(let i=0;i<p.count;i++){
    const u=uv.getX(i)-.5,v=uv.getY(i)
    p.setXYZ(i,u,.105*Math.sin(v*PI)+.087*Math.abs(u)+.12*u*v,v)
  }
  blade.computeVertexNormals()
  const material=painted('sweet bay',96,256,c=>{
    c.beginPath()
    c.moveTo(48,249)
    c.bezierCurveTo(3,222,-19,122,49,4)
    c.bezierCurveTo(64,55,142,187,48,249)
    const green=c.createLinearGradient(0,235,28,2)
    green.addColorStop(0,'#526742')
    green.addColorStop(.56,'#93ac63')
    green.addColorStop(1,'#bfcd79')
    c.fillStyle=green;c.fill()
    c.strokeStyle='#c8c885';c.lineWidth=3
    c.moveTo(48,256);c.lineTo(49,18);c.stroke()
    c.clip()
    c.fillStyle='#152e263d';c.fillRect(0,0,47,256)
    c.lineWidth=1.2;c.strokeStyle='#dfec9766'
    for(let i=0;i<11;i++)for(const side of [-1,1]){
      const y=233-17*i+side*3
      c.beginPath();c.moveTo(48,y)
      c.quadraticCurveTo(48+side*30,y-18,48+side*45,y-57)
      c.stroke()
    }
  },.48,{alphaTest:.45,side:T.DoubleSide,shadowSide:T.DoubleSide})
  return {blade,material}
}

function bayStandard(g,rand){
  const soil=painted('bark mulch',256,256,(c,r)=>{
    c.fillStyle='#2b2119';c.fillRect(0,0,256,256)
    const chips=['#493829','#624633','#31251a','#191612','#786043']
    for(let i=0;i<5500;i++){
      c.fillStyle=chips[i%chips.length]
      c.beginPath();c.ellipse(r()*256,r()*256,.6+r()*3,.4+r(),r()*PI,0,TAU);c.fill()
    }
    const shade=c.createRadialGradient(128,128,0,128,128,128)
    shade.addColorStop(0,'#100800ed');shade.addColorStop(.39,'#10080020')
    shade.addColorStop(.83,'#10080020');shade.addColorStop(1,'#100800bf')
    c.fillStyle=shade;c.fillRect(0,0,256,256)
  },.95)
  cyl(g,soil,0,.518,0,.303,.015,.303,32)
  const bark=painted('bay bark',64,256,(c,r)=>{
    c.fillStyle='#65513d';c.fillRect(0,0,64,256)
    for(let j=0;j<1200;j++){
      c.fillStyle=r()<.5?'#31261945':'#c8b6913b'
      c.fillRect(r()*64,r()*278-22,1+r(),1+r()*21)
    }
  },.89)
  const trunk=turned(g,bark,0,0,0,[[.519,.061],[.549,.038],[.617,.031],[.81,.028],[1.01,.025],[1.1,.024],[1.22,.017],[1.46,.009]],12)
  trunk.rotation.z=-.016
  const {blade,material}=get('bay blade',bayLeaf)
  const stems=23,shoots=6,count=8
  const crown=new T.InstancedMesh(blade,material,stems*shoots*count)
  const twig=get('bay twig',()=>new T.CylinderGeometry(.51,1,1,5,1,true))
  const branches=new T.InstancedMesh(twig,bark,stems*(1+shoots))
  const branch=new T.Object3D(),up=new T.Vector3(0,1,0),delta=new T.Vector3()
  let branchIndex=0
  function stem(from,to,r){
    delta.subVectors(to,from)
    branch.position.lerpVectors(from,to,.5)
    branch.scale.set(r,delta.length(),r)
    branch.quaternion.setFromUnitVectors(up,delta.normalize())
    branch.updateMatrix()
    branches.setMatrixAt(branchIndex++,branch.matrix)
  }
  const leaf=new T.Object3D(),tint=new T.Color()
  const center=new T.Vector3(.022,1.421,0)
  let index=0
  // Spread the main forks over a sphere. Alternate the leaves up each
  // secondary shoot, with lighter, more upright new growth at its tip.
  for(let i=0;i<stems;i++){
    const t=2*(i+.5)/stems-1,a=i*2.4,r=Math.sqrt(1-t*t)
    const fork=center.clone().addScaledVector(new T.Vector3(r*Math.cos(a),t,r*Math.sin(a)),.16)
    const y=1.22+.18*t
    stem(new T.Vector3(.016*y,y,0),fork,.011)
    for(let j=0;j<shoots;j++){
      const b=j*2.4+a
      const dir=fork.clone().sub(center)
      dir.add(new T.Vector3(.073*Math.cos(b),.145*(rand()-.5),.073*Math.sin(b))).normalize()
      const tip=fork.clone().addScaledVector(dir,.137+.077*rand())
      stem(fork,tip,.0034)
      for(let k=0;k<count;k++){
        const f=(k+1)/count
        leaf.position.lerpVectors(fork,tip,f)
        const length=.095+.058*rand()-.019*f
        leaf.scale.set(length*(.29+.16*rand()),length,length)
        leaf.rotation.set(.51-.87*rand()-.48*f,b+2.4*k,.62*(rand()-.5),'YXZ')
        leaf.updateMatrix()
        tint.setRGB(.28+f*.23,.45+f*.18,.27+.14*rand())
        tint.multiplyScalar((.46+.71*f+.18*t)*(.61+rand()*.71))
        crown.setMatrixAt(index,leaf.matrix)
        crown.setColorAt(index++,tint)
      }
    }
  }
  crown.castShadow=crown.receiveShadow=branches.castShadow=branches.receiveShadow=true
  g.add(crown,branches)
}
export function planter({seed=1}={}){
  const g=group('Planter')
  g.userData.feet=[.15,.15,0]
  const rand=random(seed)
  const bay=seed%3===0
  const finish=seed%2?pottery:mat(0x454943,.5,.13)
  turned(g,finish,0,0,0,[[0,.212],[.04,.232],[.057,.228],[.068,.216],[.438,.323],[.45,.335],[.458,.326],[.482,.332],[.492,.351],[.564,.352],[.573,.338],[.573,.306],[.519,.301]],24)
  if(bay)bayStandard(g,rand)
  else{
    cyl(g,0x342820,0,.518,0,.307,.015,.307,20)
    shrub(g,rand,.645,.324)
  }
  return g
}
export function hangingBasket({seed=1}={}){
  const g=group('Hanging basket')
  cyl(g,iron,0,-.924,0,.13,.226,.295,16)
  for(let i=0;i<3;i++)rod(g,iron,[0,0,0],[.294*Math.sin(TAU*i/3),-.817,.294*Math.cos(TAU*i/3)],.005)
  shrub(g,random(seed),-.752,.285)
  return g
}

function clippedRect(x,z,c){
  return [[-x+c,z],[x-c,z],[x,z-c],[x,-z+c],[x-c,-z],[-x+c,-z],[-x,-z+c],[-x,z-c]]
}
function octagon(g,m,x,z,c,y,h){
  const loop=clippedRect(x,z,c)
  const vertices=[],uv=[],indices=[]
  for(const height of [y,y+h])for(const [u,v] of loop){
    vertices.push(u,height,v);uv.push((u+x)/(x*2),(v+z)/(z*2))
  }
  for(let i=0;i<8;i++){
    const j=(i+1)%8
    if(i>=2)indices.push(0,i,i-1,8,8+i-1,8+i)
    const [a,b]=loop[i],[u,v]=loop[j]
    const k=vertices.length/3
    vertices.push(a,y,b,u,y,v,u,y+h,v,a,y+h,b)
    const scale=Math.hypot(a-u,b-v)/3
    uv.push(0,0,scale,0,scale,1,0,1)
    indices.push(k,k+1,k+2,k,k+2,k+3)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices);geo.computeVertexNormals()
  return add(g,geo,m,0,0,0)
}
function roofing(g) {
  // The Hip roof's four corners split into pairs of curved lead hips at the eaves.
  const slate=painted('bandstand tiles',1024,512,(c,r)=>{
    c.fillStyle='#151717';c.fillRect(0,0,1024,512)
    for(let j=0;j<12;j++){
      const y=j*512/12
      for(let i=-1;i<16;i++){
        const x=i*64+32*(j%2)
        const s=52+r()*34
        const grad=c.createLinearGradient(0,y,0,y+41)
        grad.addColorStop(0,'rgb('+(s*.71)+','+(s*.73)+','+(s*.76)+')')
        grad.addColorStop(1,'rgb('+s+','+(s+3)+','+(s+6)+')')
        c.fillStyle=grad;c.fillRect(x,y,62,39+r()*2)
        c.fillStyle='#ffffff30';c.fillRect(x,y+38,62,1.5)
      }
    }
    for(let j=0;j<80000;j++){
      c.fillStyle=r()>.45?'#10060918':'#f2f1ed17'
      c.fillRect(r()*1024,r()*512,2,2)
    }
  })
  const lead=mat(0x9c9d99,.47,.38)
  const v=[],uv=[],index=[]
  function points(t) {
    const s=1-t
    const y=3.564+.19*t+.988*t*t
    return clippedRect(1.579+s*2.509,1.022+s*1.937,.003+1.382*s).map(([x,z])=>[x,y,z])
  }
  for(let i=0;i<8;i++){
    const next=(i+1)%8
    let last=points(0)[i]
    for(let l=0;l<=14;l++){
      const t=l/14, row=points(t),a=row[i],b=row[next]
      const k=v.length/3
      const width=Math.hypot(a[0]-b[0],a[2]-b[2])/6
      v.push(...a,...b)
      uv.push(.5-width/2,t,.5+width/2,t)
      if(l>0) {
        index.push(k-2,k-1,k+1,k-2,k+1,k)
        rod(g,lead,[last[0],last[1]-.012,last[2]],[a[0],a[1]-.012,a[2]],.061,8)
      }
      last=a
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(index);geo.computeVertexNormals()
  add(g,geo,slate,0,0,0)
  box(g,lead,0,4.736,0,3.247,.085,2.118)
  for(const x of [-1.574,1.574])for(const z of [-1.02,1.02]){
    box(g,lead,x,4.79,z,.159,.085,.159)
    turned(g,gold,x,4.82,z,[[0,.067],[.032,.067],[.05,.041],[.068,.041],[.11,.106],[.169,.136],[.194,.136],[.228,.109],[.237,.066],[.624,0]],10)
  }
}
function backdrop(g){
  const fabric=painted('Live at The Pantiles',1536,1024,(c,r)=>{
    c.fillStyle='#1b1c22';c.fillRect(0,0,1536,1024)
    c.translate(768,512)
    for(let i=0;i<96;i++) {
      c.rotate(PI/48)
      c.fillStyle=i%2?'#61392e':'#9c462d'
      c.beginPath();c.moveTo(0,0);c.lineTo(-13,1090);c.lineTo(13,1090);c.closePath();c.fill()
    }
    c.fillStyle='#191c21';c.fillRect(-592,-352,1184,704)
    for(const m of [0,14,41,58]){
      c.strokeStyle=m>40?'#986437':'#d5b26c';c.lineWidth=m%2?11:5
      c.strokeRect(-589+m,-349+m,1178-2*m,698-2*m)
    }
    c.fillStyle='#cfb076'
    lines(c,['•   M U S I C   •'],0,-161,61)
    c.fillStyle='#f5e8d1'
    lines(c,['L I V E'],0,101,252,'Georgia')
    c.fillStyle='#cfb076'
    lines(c,['T H E    P A N T I L E S'],0,229,53)
    c.fillStyle='#00000010'
    for(let i=0;i<50000;i++)c.fillRect(r()*1536-768,r()*1024-512,2,4)
  })
  // Backing boards form three faces of the stage enclosure.
  box(g,white,0,1.973,-2.483,4.355,2.855,.158)
  panel(g,fabric,0,1.973,-2.398,4.349,2.844)
  for(const s of [-1,1]){
    const side=group('Side panel')
    g.add(side);side.position.set(2.885*s,1.973,-2.092);side.rotation.y=-s*.503
    box(side,white,0,0,0,1.665,2.855,.155)
    panel(side,charcoal,0,0,.083,1.632,2.84)
    if(s<0){
      // Defibrillator on the splayed face beside the stair.
      box(side,iron,0,-.481,-.092,.759,.949,.036)
      box(side,0xe6b11e,0,-.579,-.209,.594,.572,.224)
      panel(side,painted('AED',256,256,c=>{
        c.fillStyle='#f6cb34';c.fillRect(0,0,256,256)
        c.fillStyle='#165942';c.fillRect(37,32,182,180)
        c.fillStyle='#fff';lines(c,['AED'],128,191,34,'bold Arial')
        c.beginPath();c.moveTo(128,144);c.bezierCurveTo(-6,57,108,22,128,72)
        c.bezierCurveTo(148,22,262,57,128,144);c.fill()
        c.fillStyle='#165942';c.beginPath();c.moveTo(144,61);c.lineTo(106,106)
        c.lineTo(127,103);c.lineTo(117,133);c.lineTo(151,89);c.lineTo(132,92);c.fill()
      }),0,-.579,-.323,.576,.554,PI)
      box(side,iron,-.257,-.579,-.337,.041,.17,.034)
    }
    cyl(g,white,s*2.144,1.99,-2.58,.046,2.809)
    box(g,iron,s*1.864,3.183,-2.66,.218,.141,.154).rotation.x=-.35
    for(let i=-1;i<=1;i++){
      box(side,brass,0,.866*i,.091,1.188,.61,.022)
      box(side,charcoal,0,.866*i,.105,1.104,.531,.019)
      box(side,brass,0,.866*i,.117,.898,.401,.012)
      box(side,charcoal,0,.866*i,.126,.876,.373,.011)
      panel(side,painted('jazz'+i,512,192,c=>{
        c.fillStyle='#252323';c.fillRect(0,0,512,192)
        c.fillStyle='#ddc990';lines(c,[['J A Z Z','The Pantiles','S W I N G'][i+1]],256,124,73)
      }),0,.866*i,.134,.838,.326)
    }
  }
}
export function bandstand(shadeDeck){
  const g=group('The Pantiles Bandstand')
  const block=painted('Whitewashed plinth',1024,192,(c,r)=>{
    c.fillStyle='#b0a998';c.fillRect(0,0,1024,192)
    for(let j=0;j<3;j++)for(let i=-1;i<6;i++){
      const b=212+23*r()
      c.fillStyle='rgb('+b+','+(b-4)+','+(b-13)+')'
      c.fillRect((i+(j%2)*.5)*1024/6,j*64,168,62)
    }
    for(let i=0;i<23000;i++){
      const h=192*Math.sqrt(r())
      c.fillStyle=h<160?'#29252110':'#4437161a'
      c.fillRect(r()*1024,h,1+r()*4,1+r()*5)
    }
  })
  const stage=painted('Stage',1024,1024,(c,r)=>{
    c.fillStyle='#59534f';c.fillRect(0,0,1024,1024)
    for(let i=0;i<99000;i++){
      c.fillStyle=r()>.43?'#b2a69b24':'#171a1a1e'
      c.fillRect(r()*1024,r()*1024,r()*11,r()*5)
    }
    shadeDeck(c)
  })
  octagon(g,block,3.883,2.632,.994,0,.474)
  octagon(g,stage,3.9,2.65,1,.473,.077)
  for(let i=0;i<3;i++){
    const x=4.575-i*.27
    box(g,block,x,.069+i*.069,1,.272,.138+i*.138,.864)
    box(g,stage,x,.12+i*.138,1,.29,.041,.88)
  }
  const sign=painted('The Upper Walk',768,224,c=>{
    c.fillStyle='#25242a';c.fillRect(0,0,768,224)
    c.strokeStyle=c.fillStyle='#eee7d0';c.lineWidth=4
    c.strokeRect(12,12,744,200)
    lines(c,['THE  UPPER','WALK'],384,96,91,'Georgia',1)
  })
  box(g,iron,-3.397,.265,2.149,1.109,.303,.027).rotation.y=-PI/4
  panel(g,sign,-3.408,.265,2.16,1.097,.299,-PI/4)
  backdrop(g)
  for(const s of [-1,1])for(const [x,z] of [[2.136,-2.288],[3.528,-1.576],[3.528,.546]]){
    turned(g,white,s*x,.55,z,[[0,.157],[.119,.157],[.133,.149],[.141,.127],[.166,.125],[.179,.095],[2.714,.083],[2.728,.118],[2.763,.124],[2.769,.158],[2.815,.158]],8)
  }
  octagon(g,white,4.11,2.983,1.397,3.353,.18)
  octagon(g,cream,4.134,3.004,1.413,3.533,.051)
  cover(g,clippedRect(4.134,3.004,1.413))
  box(g,cream,0,3.35,0,3.589,.041,2.749)
  const lens=new T.MeshStandardMaterial({color:0xffefcf,emissive:0xffd08d})
  lens.userData.light='sconce'
  const gels=[0x6747ff,0xff4f8d].map(gel=>{
    const m=lens.clone()
    m.userData={light:'stage',gel}
    return m
  })
  for(const s of [-1,1]){
    box(g,white,1.789*s,3.319,0,.103,.1,2.83)
    box(g,white,0,3.319,1.368*s,3.539,.1,.103)
    for(const t of [-1,1]){
      cyl(g,white,s*.959,3.3,t*.774,.143,.058,.143,20)
      cyl(g,iron,s*.959,3.269,t*.774,.105,.01,.105,20)
      cyl(g,gels[s>0?0:1],s*.959,3.26,t*.774,.068,.012,.068,20)
      const light=group('Stage downlight')
      light.position.set(s*.959,2.86,t*.774)
      light.userData.intensity=2.9
      g.add(light)
    }
    box(g,iron,s*2.595,3.289,2.836,.049,.141,.05)
    box(g,iron,s*2.595,3.192,2.836,.222,.132,.12).rotation.x=.613
    box(g,lens,s*2.595,3.151,2.893,.187,.096,.012).rotation.x=.613
  }
  roofing(g)
  return g
}

const waterTime={value:0}
export function updateSpring(elapsedSeconds){waterTime.value=elapsedSeconds}
function waterMaterial(spout){
  // Drive the water from mesh UVs so the animation survives static world-space batching.
  const water=new T.MeshStandardMaterial({color:spout?0xb5cbc8:0x876138,roughness:.085,metalness:.16})
  water.userData.spring=true
  water.customProgramCacheKey=()=>spout?'spring plume':'spring pool'
  water.onBeforeCompile=shader=>{
    shader.uniforms.waterTime=waterTime
    shader.vertexShader='uniform float waterTime; varying vec2 flow;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',
      ['#include <begin_vertex>','flow=uv;',spout?
        'transformed+=normal*(0.009*sin(50.265*uv.x+uv.y*21.0+waterTime*14.0)+0.008*sin(25.1327*uv.x-uv.y*15.0+waterTime*8.0));':''].join('\n')
    )
    shader.fragmentShader='uniform float waterTime; varying vec2 flow;\n'+shader.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      `#include <normal_fragment_maps>
       vec2 p=(flow-.5);
       float ray=length(p)*112.0-waterTime*8.2;
       float h=sin(p.x*92.+sin(p.y*19.+waterTime*1.9)-waterTime*3.7);
       float k=cos(p.y*105.+sin(p.x*30.-waterTime)-waterTime*6.2);
       ${spout?
       'normal=normalize(normal+vec3(h*k,k,-h)*.6); diffuseColor.rgb+=.35*smoothstep(.0,.8,sin(h+k+flow.y*57.+waterTime*12.));':
       'normal=normalize(normal+vec3(p.x*sin(ray),p.y*sin(ray),.07*k)*.34+.02*vec3(h,k,k*h));'}
      `
    )
  }
  return water
}
function fountain(g) {
  const tile=painted('Mineral deposit',512,512,(c,r)=>{
    c.fillStyle='#a18456';c.fillRect(0,0,512,512)
    for(let i=0;i<18000;i++){
      c.fillStyle=r()>.48?'#f6d9871f':'#43170819'
      c.fillRect(r()*512,r()*512,r()*8+.6,r()*7+.5)
    }
    const grad=c.createRadialGradient(256,256,40,256,256,240)
    grad.addColorStop(0,'#662b1faa');grad.addColorStop(.48,'#96472349');grad.addColorStop(1,'#b17e4b00')
    c.fillStyle=grad;c.fillRect(0,0,512,512)
  },.3)
  box(g,tile,0,.038,1.127,1.971,.075,1.54)
  const oxidized=mat(0x874626,.49,.26)
  cyl(g,oxidized,0,.094,1.157,.579,.042,.579,48)
  ring(g,oxidized,0,.111,1.157,.531,.061,48).rotation.x=PI/2
  const pond=waterMaterial(false)
  const basin=cyl(g,waterMaterial(false),0,.126,1.157,.5,.012,.5,48)
  springCoin(g,basin,painted('Copper penny',96,96,c=>{
    c.fillStyle='#e49454';c.fillRect(0,0,96,96)
    c.strokeStyle='#ffd595';c.lineWidth=3
    c.beginPath();c.arc(48,48,44,0,TAU);c.stroke()
    c.setLineDash([2,3])
    c.beginPath();c.arc(48,48,39,0,TAU);c.stroke()
    c.font='bold 58px Georgia';c.textAlign='center'
    c.fillStyle='#97471f';c.fillText('2',49,69)
    c.fillStyle='#ffdb9b';c.fillText('2',48,67)
  },.23,{metalness:.68,emissive:0x4f1f09}))
  rod(g,oxidized,[0,.247,.369],[0,.247,.712],.039,12)
  cyl(g,pond,0,.198,.709,.019,.134,.016)
  box(g,iron,0,.078,1.816,.16,.021,.169)
  for(let i=0;i<7;i++)box(g,oxidized,0,.09,1.751+i*.022,.165,.008,.011)
  box(g,tile,2.83,.046,1.126,1.94,.075,1.569)
  box(g,tile,2.83,.093,1.126,.744,.032,1.085)
  box(g,pond,2.83,.109,1.126,.74,.008,1.08)
  const profile=[]
  for(let j=0;j<=32;j++){
    const t=j/32
    const r=.087+.06*Math.exp(-t*16)-.087*Math.pow(t,11)
    profile.push([t*.324,r])
  }
  const plume=turned(g,waterMaterial(true),2.83,.105,1.126,profile,32)
  plume.castShadow=false
  for(let i=0;i<6;i++){
    const a=TAU*i/6
    oval(g,plume.material,2.83+.098*Math.sin(a),.191,1.126+.098*Math.cos(a),.014,.093,.015).rotation.z=.19*Math.sin(a)
  }
}
function bathHouseWindow(g,x) {
  const tint=painted('Fanlight',512,256,c=>{
    c.fillStyle='#34312b';c.fillRect(0,0,512,256)
    c.translate(256,256)
    c.strokeStyle='#121516';c.lineWidth=7
    for(const rad of [113,128,194,242]){
      c.beginPath();c.arc(0,0,rad,PI,TAU);c.stroke()
    }
    c.rotate(-PI/2)
    for(let i=0;i<11;i++){
      c.fillStyle='#977e4866';c.fillRect(-11,-182,22,45)
      c.beginPath();c.moveTo(0,-113);c.lineTo(0,-250);c.stroke()
      c.rotate(PI/10)
    }
  },.21)
  const pane=painted('Reeded glass',512,512,(c,r)=>{
    const edge=c.createLinearGradient(0,0,0,512)
    edge.addColorStop(0,'#524434');edge.addColorStop(.71,'#99896a');edge.addColorStop(1,'#7a705e')
    c.fillStyle=edge;c.fillRect(0,0,512,512)
    for(let x=0;x<512;x+=4){
      c.fillStyle=r()<.6?'#00000014':'#ffe9cd13';c.fillRect(x,0,2,512)
    }
    for(let i=0;i<30000;i++){
      c.fillStyle=r()<.5?'#0000000c':'#ffffff0a';c.fillRect(r()*512,r()*512,3,7)
    }
  },.28,{metalness:.19})
  box(g,pane,x,1.448,.301,1.551,1.932,.077)
  const fan=new T.CircleGeometry(.777,36,0,PI)
  const st=fan.attributes.uv
  for(let i=0;i<st.count;i++)st.setY(i,st.getY(i)*2-1)
  add(g,fan,tint,x,2.411,.332)
  const frame=get('arch',()=>new T.TorusGeometry(.856,.078,10,40,PI))
  add(g,frame,white,x,2.411,.357,1,1,.866)
  for(const sign of [-1,1]){
    box(g,white,x+sign*.857,1.401,.36,.154,2.02,.153)
    box(g,cream,x+sign*.857,2.401,.364,.214,.065,.219)
  }
  box(g,white,x,.457,.374,1.991,.106,.218)
  box(g,white,x,.217,.337,1.957,.434,.144)
  for(let i=0;i<=6;i++)box(g,iron,x-.762+i*.254,1.458,.344,.014,1.926,.017)
  for(let i=0;i<=5;i++)box(g,iron,x,.516+i*.378,.344,1.521,.015,.018)
  box(g,iron,x,2.403,.36,1.56,.05,.058)
}
function historyBoard(g) {
  const inscription=painted('Spring history',768,930,c=>{
    c.fillStyle='#20201f';c.fillRect(0,0,768,930)
    c.strokeStyle=c.fillStyle='#e0d7bd';c.lineWidth=2;c.strokeRect(24,24,720,882)
    c.save()
    const title='THE CHALYBEATE SPRING'
    c.translate(384,734);c.rotate(-.49)
    for(const a of title){
      lines(c,[a],0,-603,43,'Times New Roman')
      c.rotate(.049)
    }
    c.restore()
    lines(c,['DISCOVERED CIRCA 1606'],384,213,28)
    c.fillRect(301,259,166,2)
    lines(c,['Dudley, Lord North, noticed the red water','welling up in Waterdown Forest on his','journey to London. Word of his discovery','spread and visitors travelled here to','take the waters.'],384,340,33,'Times New Roman',1.47)
    lines(c,['Iron in the spring gives the water its','distinctive colour. Dippers once served','the water from the basin below. The','Bath House dates from 1804.'],384,634,33,'Times New Roman',1.47)
  })
  box(g,iron,0,1.46,.379,1.557,1.824,.052)
  panel(g,inscription,0,1.46,.407,1.5,1.787)
  const bronze=mat(0x4c5147,.53,.43)
  for(const x of [-1.405,1.405]){
    box(g,bronze,x,1.466,.333,.378,.491,.088)
    oval(g,bronze,x,1.682,.335,.188,.121,.041)
    for(const h of [1.22,1.303,1.674])box(g,bronze,x,h,.377,.424,.029,.035)
    for(const dx of [-.169,.169])box(g,bronze,x+dx,1.49,.371,.025,.38,.031)
    oval(g,bronze,x,1.491,.379,.085,.117,.023)
    oval(g,bronze,x,1.374,.379,.139,.053,.024)
    const name=painted('Dudley',384,72,c=>{
      c.fillStyle='#3c4038';c.fillRect(0,0,384,72);c.fillStyle='#bfad87'
      lines(c,['DUDLEY LORD NORTH','1606'],192,31,28,'Georgia',1.08)
    })
    panel(g,name,x,1.263,.383,.354,.063)
  }
}
function bathColumn(g,x){
  const z=2.1
  turned(g,white,x,0,z,[[.61,.145],[.646,.145],[.654,.13],[.688,.12],[.699,.098],[1.481,.096],[1.503,.109],[1.527,.1],[1.534,.076],[3.392,.068],[3.408,.083],[3.431,.086],[3.456,.113],[3.482,.117],[3.507,.142],[3.529,.14],[3.531,.106],[3.583,.111]],16)
  for(let i=0;i<12;i++){
    const a=i*PI/6,dx=Math.cos(a),dz=Math.sin(a)
    cyl(g,white,x+.096*dx,1.089,z+.096*dz,.012,.791,.012,5)
    if(i%2===0){
      oval(g,white,x+.098*dx,1.479,z+.098*dz,.023,.059,.025)
      oval(g,white,x+.104*dx,3.464,z+.104*dz,.021,.054,.026)
    }
  }
  box(g,white,x,3.575,z,.285,.067,.285)
  box(g,cream,x,3.818,2.187,.172,.433,.318)
  box(g,white,x,3.644,2.209,.214,.033,.337)
  oval(g,white,x,3.984,2.354,.066,.069,.042)
}
function bathRail(g,x,width){
  box(g,iron,x,.608,2.1,width,.029,.041)
  box(g,iron,x,.078,2.1,width,.027,.037)
  for(let j=0;j<9;j++){
    const u=x+(j-4)*(width-.24)/8
    box(g,iron,u,.35,2.1,.017,.614,.019)
    cyl(g,gold,u,.685,2.1,.029,.107,0,6)
    for(const s of [-1,1]){
      for(const h of [.191,.497])ring(g,iron,u+s*.057,h,2.1,.049,.009,10)
      rod(g,iron,[u+s*.054,.244,2.1],[u-s*.054,.445,2.1],.008)
    }
  }
}
export function spring(){
  const g=group('Bath House and Chalybeate Spring')
  const stucco=painted('Bath House stucco',1024,512,(c,r)=>{
    const shade=c.createLinearGradient(0,0,0,512)
    shade.addColorStop(0,'#cebda7');shade.addColorStop(.11,'#e4d7bf')
    shade.addColorStop(.83,'#e4d7bf');shade.addColorStop(1,'#b3a086')
    c.fillStyle=shade;c.fillRect(0,0,1024,512)
    for(let i=0;i<62000;i++){
      c.fillStyle=r()<.5?'#614f400b':'#fff9ec1a'
      c.fillRect(r()*1024,r()*512,r()*7,r()*6)
    }
  },.85)
  box(g,stucco,0,1.808,.129,8.982,3.619,.266)
  for(const x of [-2.827,0,2.827])bathHouseWindow(g,x)
  historyBoard(g)
  fountain(g)
  for(const x of [-4.114,-1.453,1.453,4.114]){
    box(g,stucco,x,.308,2.1,.74,.616,.479)
    box(g,white,x,.102,2.1,.756,.204,.495)
    box(g,white,x,.587,2.1,.78,.071,.536)
    for(const s of [-1,1])bathColumn(g,x+s*.206)
  }
  for(const x of [-2.78,0,2.78])bathRail(g,x,x===0?2.181:1.935)
  box(g,stucco,0,3.818,1.15,9,.431,2.297)
  box(g,white,0,3.712,2.304,9,.048,.061)
  for(let i=0;i<94;i++)box(g,cream,-4.417+.095*i,4.061,2.306,.051,.088,.068)
  for(const [y,w,h,d] of [[4.126,9.035,.066,2.424],[4.19,9.103,.063,2.513],[4.364,8.967,.292,2.344],[4.526,9.042,.033,2.444]]){
    box(g,white,0,y,d/2,w,h,d)
  }
  const name=painted('Chalybeate Spring',1536,288,c=>{
    c.fillStyle='#e4d7bf';c.fillRect(0,0,1536,288)
    c.fillStyle='#302920'
    lines(c,['THE CHALYBEATE SPRING'],768,124,102,'Times New Roman')
    c.fillRect(0,168,1536,3)
    lines(c,['DISCOVERED CIRCA 1606'],768,249,56,'Times New Roman')
  })
  panel(g,name,0,3.829,2.341,2.158,.405)
  return g
}
