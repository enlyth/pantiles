import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {PI,cos,sin,mesh,box,cyl,bar,paint,random,textureFile} from './core.js'
import {part,art,label,panel,text,timber,obstacle,turned,ring,oxblood,elm,fumed,mahogany,
  ink,cast,brass,steel} from './pubJoinery.js'

const padded=new Map(),hide=paint(0x79283a,.41),seam=paint(0x462021,.457)
const studs=new T.SphereGeometry(.009,5,4),buttons=new T.SphereGeometry(.014,7,5)
function soft(p,m,x,y,z,w,h,d,r=.037){
  const k=[w,h,d,r].join('/')
  if(!padded.has(k)){
    const b=new RoundedBoxGeometry(w,h,d,1,r)
    const {position,normal,uv}=b.attributes
    for(let i=0;i<position.count;i++){
      const u=Math.abs(normal.getX(i))>.5?position.getZ(i):position.getX(i)
      const v=Math.abs(normal.getY(i))>.5?position.getZ(i):position.getY(i)
      uv.setXY(i,u*1.66+.5,v*1.66+.5)
    }
    padded.set(k,b)
  }
  return mesh(p,padded.get(k),m,x,y,z)
}
function turnedLeg(g,x,z,h,r){
  const post=turned(g,elm,x,0,z,[[.64,0],[.81,.043],[.81,.084],[.63,.119],[.59,.183],[.695,.226],
    [.571,.255],[.52,.414],[.612,.579],[.852,.654],[.829,.711],[.554,.744],[.586,.799],[.937,.847],[1,1]],9)
  post.scale.set(r,h,r)
}
// Diamond buttoning pushes the hide into the padding, with fine creases
// spreading out to either side. A rolled rail caps each row of buttons.
function tuft(p,x,y,z,w,h,angle=0){
  const a=part(p,x,y,z,angle)
  const cols=Math.max(3,Math.round(w/.173)),rows=3
  const geo=new T.PlaneGeometry(w,h,cols*9,rows*9)
  const {position:q,uv}=geo.attributes,shades=[]
  for(let i=0;i<q.count;i++){
    const px=q.getX(i),py=q.getY(i),v=(py/h+.5)*rows-.5,u=(px/w+.5)*cols
    let crease=0
    for(let r=0;r<rows;r++){
      const t=u-(r%2?.5:0)
      const dx=t-Math.round(t),dy=v-r
      const d=Math.hypot(dx,dy*.714)
      const pinch=Math.abs(Math.abs(dx)-Math.abs(dy)*.5)
      crease=Math.max(crease,Math.exp(-9*d*d)*.83+Math.exp(-17*pinch)*.24*Math.exp(-2*d))
    }
    const puff=Math.sin(PI*(py/h+.5))
    q.setZ(i,.036+.024*puff-.058*crease)
    uv.setXY(i,.5+px*1.58,.5+py*1.58)
    const intensity=(.99-crease*.627)*(.671+.397*puff)
    shades.push(intensity,intensity,intensity)
  }
  geo.computeVertexNormals()
  geo.setAttribute('color',new T.Float32BufferAttribute(shades,3))
  mesh(a,geo,oxblood)
  for(let j=0;j<rows;j++)for(let i=j%2?.5:1;i<cols;i++)
    mesh(a,buttons,seam,(i/cols-.5)*w,((j+.5)/rows-.5)*h,.009)
}
export function chesterfield(g,x,z,w,angle=0){
  const p=part(g,x,0,z,angle)
  obstacle(p,0,0,w-.034,.821)
  const units=w>1.725?3:2
  const d=(w-.427)/units
  soft(p,oxblood,0,.211,0,w-.045,.283,.811,.073)
  soft(p,oxblood,0,.521,-.301,w-.111,.645,.222,.08)
  tuft(p,0,.628,-.226,w-.289,.397)
  const top=cyl(p,oxblood,0,.786,-.283,.097,.097,w-.089,16)
  top.rotation.z=PI/2
  for(let i=0;i<units;i++){
    const t=(i-(units-1)*.5)*d
    soft(p,oxblood,t,.369,.102,d-.006,.16,.637,.054)
    bar(p,seam,[t-d/2+.025,.375,.421],[t+d/2-.025,.375,.421],.0035,6)
  }
  for(const s of [-1,1]){
    const u=s*(w/2-.118)
    for(const v of [-1,1])turnedLeg(p,u,.33*v,.112,.049)
    soft(p,oxblood,u,.479,.02,.186,.431,.779,.065)
    tuft(p,u-s*.078,.546,.047,.68,.317,-s*PI/2)
    const arm=turned(p,oxblood,u,.709,.018,[[0,-.415],[.117,-.413],[.132,-.32],
      [.136,.039],[.132,.257],[.147,.349],[.149,.366],[.108,.398],[0,.396]],18)
    arm.rotation.x=PI/2
    const front=part(p,u,.709,.416)
    cyl(front,oxblood,0,0,.002,.111,.11,.018,20).rotation.x=PI/2
    ring(front,seam,0,0,.013,.107,.006,23).rotation.x=PI/2
    for(let i=0;i<15;i++){
      const a=(-.237+i*.105)*PI
      mesh(front,studs,brass,.098*cos(a),.098*sin(a),.017)
    }
    for(let j=0;j<6;j++)mesh(front,studs,brass,-s*.058,-.102-j*.052,-.001)
  }
}
export function stool(g,x,z,h=.719,r=.194,pad=true,a=0){
  const p=part(g,x,0,z,a)
  obstacle(p,0,0,r+.014)
  const seat=turned(p,pad?hide:elm,0,h,0,[[0,-.089],[.826,-.083],[.984,-.066],
    [1,-.037],[.978,-.013],[.904,-.003],[.463,.006],[0,.005]],18)
  seat.scale.x=seat.scale.z=r
  ring(p,pad?seam:mahogany,0,h-.057,0,r-.003,.004,18)
  cyl(p,mahogany,0,h-.105,0,r*.814,r*.888,.044,15)
  const b=r*.774,t=r*.543,l=h-.107
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const leg=part(p,sx*b,0,sz*b)
    const lean=(b-t)/l
    leg.rotation.set(-sz*lean,0,sx*lean)
    turnedLeg(leg,0,0,l,.035)
  }
  for(const s of [-1,1]){
    const k=b*.9
    bar(p,fumed,[k*s,l*.36,-k],[k*s,l*.36,k],.014,7)
    bar(p,fumed,[-k,l*.379,k*s],[k,l*.379,k*s],.014,7)
    if(h>.68)bar(p,elm,[-k*.846,l*.704,k*s*.84],[k*.846,l*.704,k*s*.84],.014,7)
  }
}
export function chair(g,x,z,a=0){
  const p=part(g,x,0,z,a)
  obstacle(p,0,-.027,.415,.474)
  soft(p,elm,0,.453,0,.419,.048,.421,.024)
  for(const s of [-1,1]){
    turnedLeg(p,s*.174,.151,.435,.026)
    bar(p,fumed,[s*.184,0,-.167],[s*.183,.829,-.248],.021)
    bar(p,elm,[s*.178,.183,-.184],[s*.175,.183,.16],.013)
    bar(p,elm,[-.18,.22,.16*s],[.18,.22,.16*s],.013)
  }
  for(let i=-2;i<=2;i++)bar(p,elm,[i*.056,.465,-.189],[i*.071,.787,-.244],.011,7)
  soft(p,mahogany,0,.799,-.239,.41,.107,.05,.021)
  bar(p,elm,[-.195,.851,-.239],[.195,.851,-.239],.013,8)
}
export function banquette(g,x,z,w,a=0){
  const p=part(g,x,0,z,a)
  obstacle(p,0,0,w,.579)
  timber(p,fumed,0,.191,-.043,w,.385,.468)
  for(let j=0;j<5;j++)timber(p,elm,0,.424,-.202+j*.107,w,.064,.102,0,j)
  for(let j=0;j<6;j++)timber(p,mahogany,0,.492+j*.097,-.173-j*.009,w,.09,.037,0,j)
  for(const s of [-1,1])timber(p,fumed,s*(w/2-.063),.672,-.23,.069,.755,.059)
  timber(p,elm,0,1.031,-.221,w+.02,.049,.081)
}
function coaster(g,x,y,z,a,i){
  const color=['#702e25','#315046','#b57c41'][i]
  const tile=art('coaster'+i,137,137,(c,w,h)=>{
    c.fillStyle='#e9d8b5';c.fillRect(0,0,w,h)
    c.fillStyle=color;c.beginPath();c.arc(68,68,61,0,PI*2);c.fill()
    text(c,'KENT',68,42,21,102,'#fff9dc')
    text(c,['ALE','FONTHILL','CASK'][i],68,69,27,114,'#fff9dc')
    text(c,'TUNBRIDGE',68,95,12,119,'#fff9dc')
  })
  const p=part(g,x,y,z,a)
  box(p,0x887256,0,.001,0,.104,.002,.104)
  label(p,tile,0,.0021,0,.104,.104).rotation.x=-PI/2
}
const vase=paint(0x9aa6a4,.154,.784),water=paint(0x91b4b4,.108,.678)
const petal=new T.SphereGeometry(1,7,5)
export function flowers(g,x,y,z,seed=14){
  const p=part(g,x,y,z),r=random(seed)
  turned(p,vase,0,0,0,[[0,.001],[.043,.002],[.044,.012],[.035,.15],[.032,.15],[.039,.014]],14)
  cyl(p,water,0,.064,0,.034,.033,.082,12)
  ring(p,steel,0,.152,0,.033,.0023)
  for(let j=0;j<3;j++){
    const l=part(p,0,.064,0,j*2.14)
    l.rotation.z=.106+r()*.177
    const h=.21+r()*.098
    cyl(l,0x719141,0,h/2,0,.0035,.0027,h,6)
    const leaf=mesh(l,petal,0x598341,.031,.151,0)
    leaf.scale.set(.012,.084,.003)
    leaf.rotation.z=-.46
    for(let k=0;k<4;k++){
      const bud=part(l,0,h,0,k*PI/2)
      const u=mesh(bud,petal,[0xe7c154,0x902938,0xf7ecde][j],.011,.017,0)
      u.scale.set(.011,.027,.017);u.rotation.z=-.24
    }
  }
}
export function coffee(g,x,z,w,d){
  const p=part(g,x,0,z)
  obstacle(p,0,0,w,d)
  const n=Math.round(w/.131)
  for(let i=0;i<n;i++)
    timber(p,i%2?elm:mahogany,(i-(n-1)/2)*w/n,.435,0,w/n-.003,.059,d,0,i+2)
  for(const s of [-1,1]){
    timber(p,fumed,s*(w/2-.059),.368,0,.043,.094,d-.148)
    timber(p,fumed,0,.368,s*(d/2-.058),w-.102,.091,.046)
    for(const v of [-1,1])turnedLeg(p,s*(w/2-.066),v*(d/2-.067),.403,.041)
  }
  coaster(p,w*.24,.466,-d*.204,.236,0)
  coaster(p,-w*.212,.466,d*.193,-.128,2)
}
export function dining(g,x,z,w,d){
  const p=part(g,x,0,z)
  obstacle(p,0,0,d?w:w/2,d)
  if(d){
    timber(p,elm,0,.734,0,w,.061,d)
    for(const s of [-1,1]){
      const a=part(p,0,0,s*d*.315)
      box(a,cast,0,.681,0,w*.746,.031,.056)
      for(const v of [-1,1]){
        bar(a,cast,[0,.533,0],[v*w*.376,.028,0],.022)
        bar(a,cast,[0,.399,0],[v*w*.356,.661,0],.016)
        box(a,cast,v*w*.369,.017,0,.082,.029,.097)
      }
      bar(a,cast,[0,.251,0],[0,.624,0],.035)
    }
    bar(p,cast,[0,.294,-d*.315],[0,.294,d*.315],.021)
  }else{
    cyl(p,elm,0,.738,0,w/2-.009,w/2,.048,28)
    ring(p,mahogany,0,.726,0,w/2,.011,28)
    turned(p,fumed,0,0,0,[[.144,.046],[.143,.069],[.093,.087],[.078,.17],[.055,.212],[.05,.437],
      [.097,.526],[.109,.548],[.107,.58],[.061,.603],[.068,.678],[.145,.71]],14)
    for(let i=0;i<4;i++){
      const leg=part(p,0,0,0,i*PI/2+.27)
      timber(leg,fumed,0,.089,.15,.076,.076,.25).rotation.x=.285
      box(leg,mahogany,0,.026,.261,.076,.049,.064)
    }
    flowers(p,-.074,.766,.006,Math.round(Math.abs(z)*262))
  }
  coaster(p,w*.252,.766,.085,.12,Math.abs(Math.round(z))%3)
}

// These sepia snapshots are renders of the walk itself, in a 4×4 sheet.
// Crop each print to its real frame instead of stretching the architecture.
const photos=new T.MeshStandardMaterial({map:textureFile('sussex/wells.webp'),roughness:.72})
function postcard(i,w,h){
  const geo=new T.PlaneGeometry()
  const t=geo.attributes.uv,aspect=w/h
  const du=Math.min(.243,.239*aspect*.75),dv=Math.min(.243,.239*4/3/aspect)
  for(let k=0;k<t.count;k++)
    t.setXY(k,(i%4+.5)*.25+(t.getX(k)-.5)*du,1-(Math.floor(i/4)+.5)*.25+(t.getY(k)-.5)*dv)
  return {geo,m:photos}
}
export function printFrame(p,x,y,w,h,id){
  const picture=(id!==6&&id!==13)?postcard(id,w,h):art('print'+id,296,239,(c,w,h)=>{
    const r=random(id*4217+111)
    c.fillStyle=id%3?'#dbc9ac':'#b4976f';c.fillRect(0,0,w,h)
    const black='#3d352c'
    if(id===13){
      c.fillStyle='#201f1b';c.fillRect(14,13,w-28,h-26)
      for(let i=0;i<7;i++)for(let j=0;j<6;j++){
        c.fillStyle='#d0bc96'
        const a=22+i*36.4,b=17+j*34.3
        c.fillRect(a,b,30,30)
        c.fillStyle=black
        c.beginPath();c.ellipse(a+15,b+13,10.8,10.8,0,0,2*PI);c.fill()
        c.fillRect(a+8,b+17,14,10)
        c.fillStyle='#e3d6b7'
        for(const s of [-1,1]){
          c.beginPath();c.arc(a+15+s*4,b+13,r()*2+2,0,2*PI);c.fill()
        }
      }
      return
    }
    const sky='#a89473'
    c.fillStyle=sky;c.fillRect(16,16,w-32,h-54)
    c.strokeStyle=black;c.lineWidth=1.45;c.strokeRect(16,16,w-32,h-54)
    c.beginPath();c.rect(16,16,w-32,h-54);c.clip()
    if(id===6){
      c.fillStyle='#dfbf9d';c.fillRect(20,19,w-40,h-61)
      for(let i=0;i<60;i++){
        c.lineWidth=r()*1.9;c.strokeStyle=i%2?'#866f55':'#b28259'
        c.beginPath()
        const a=r()*w,b=r()*h
        c.moveTo(a,b);c.bezierCurveTo(a-8,b-55,a+41,b-20,a+77,b-108);c.stroke()
      }
      text(c,'KENT',94,106,26,122,'#442f22')
      text(c,'S U S S E X',123,173,16,143,'#653c2b')
      return
    }
  })
  panel(p,picture,x,y,.029,w,h,id%4===0?brass:fumed)
}
export function menu(p,x,height){
  const g=part(p,x,0,.363)
  obstacle(g,0,.022,.316)
  turned(g,elm,0,0,0,[[.131,.021],[.131,.047],[.091,.083],[.071,.224],[.036,.272],
    [.035,.584],[.064,.651],[.067,height-.052]],10)
  for(let i=0;i<3;i++){
    const k=part(g,0,0,0,i*PI*2/3)
    timber(k,fumed,0,.089,.11,.046,.055,.2).rotation.x=.458
    box(k,mahogany,0,.032,.208,.067,.061,.057)
  }
  cyl(g,mahogany,0,height-.029,0,.276,.292,.058,24)
  const stand=part(g,.089,height+.133,-.088,-.157)
  stand.rotation.x=-.213
  const notice=art('lobby',160,229,(c,w,h)=>{
    c.fillStyle='#eee0bd';c.fillRect(0,0,w,h)
    text(c,'ANGELO’S',80,32,28,150,'#8d2926','Arial')
    text(c,'P I Z Z E R I A',80,54,15,127,'#2b4a33')
    for(let i=0;i<7;i++){
      c.fillStyle='#5c3c29';c.fillRect(18,85+i*17,(7-i%4)*13,3)
      c.fillRect(119,85+i*17,22,3)
    }
  })
  box(stand,ink,0,0,0,.214,.291,.016)
  label(stand,notice,0,0,.009,.192,.272)
  for(let i=0;i<3;i++){
    const k=part(g,-.043,height+.014+i*.006,.086,.13-i*.23)
    box(k,0xdac7a7,0,0,0,.17,.006,.198)
    label(k,notice,0,.0031,0,.17,.198).rotation.x=-PI/2
  }
}
const library=[0x7a4733,0x244648,0x386069,0x853529,0xae864a,0x382923,0xad8664]
export function stack(g,x,y,z,n){
  const r=random(8182+Math.floor(x*100))
  for(let i=0;i<n;i++){
    const p=part(g,x,y,z,(r()-.5)*.43),h=.024+r()*.044
    const w=.168+r()*.055,d=.108+r()*.046,m=library[Math.floor(r()*library.length)]
    box(p,0xbca983,0,h/2,0,w,h,d)
    for(const s of [0,1])box(p,m,0,h*s,0,w+.012,.008,d+.012)
    box(p,m,0,h/2,d/2,w+.008,h,.018)
    for(const s of [-1,1])box(p,0xcbab60,s*w*.412,h/2,d/2+.01,.006,h-.003,.004)
    y+=h+.007
  }
}
export function extinguisher(g,x,y){
  const a=part(g,x,y,.164)
  const red=paint(0xad2421,.341,.22)
  turned(a,red,0,0,0,[[.043,0],[.081,.014],[.083,.401],[.075,.443],[.045,.462],[.027,.473]])
  cyl(a,cast,0,.493,0,.029,.022,.061)
  box(a,red,.043,.518,.023,.162,.014,.037)
  box(a,cast,.043,.556,.023,.156,.014,.034).rotation.z=.175
  bar(a,ink,[-.023,.481,.01],[-.113,.428,.002],.011)
  bar(a,ink,[-.113,.428,.002],[-.128,.113,.007],.013)
  const details=art('safety',103,178,(c,w,h)=>{
    c.fillStyle='#9e2824';c.fillRect(0,0,w,h)
    text(c,'WATER',w/2,22,22,w-6,'#ffffee','sans-serif')
    for(let i=0;i<9;i++){c.fillStyle='#dbd7ca';c.fillRect(8,55+i*12,w-18-(i%3)*11,6)}
  })
  label(a,details,0,.292,.084,.114,.226)
}

const bottleGlass=[0x69503b,0x244638,0x162924,0x9d5a2d,0x58352b,0x849789,0x5d4534,0x603026,0x243334,0x5d493b]
const brands=['KENT','BEECH','DEAN','Sussex','ELM & CO.','DRY','NO. 6','BRIAR','ESTATE','Rye']
const wraps=['#e1c994','#e5cdab','#f2e9c8','#ebe1c4','#312323','#f4ece5','#bf3225','#c4a55d','#392d21','#efdbba']
const bottles=bottleGlass.map(hex=>paint(hex,.173,.467))
export function bottle(g,x,y,z,i,r,small=false){
  const k=i%bottleGlass.length
  const p=part(g,x,y,z,(r()-.5)*.819)
  const h=(small?.185:.213)*(.947+r()*.439)
  const diam=(small?.056:.075)*(.899+.325*r())
  p.scale.set(diam,h,diam)
  const shape=k%3===1?.099:.029
  const shoulder=[.623,.562,.553,.641,.591,.645,.613,.651,.514,.662][k]
  turned(p,bottles[k],0,0,0,[[.31,0],[.461,.017],[.487,.056],[.49,shoulder],[.457,shoulder+.038],
    [.197,.79-shape],[.164,.872],[.196,.892],[.196,.951],[.137,.972]],k%3===2?6:10)
  cyl(p,[brass,ink,steel,0x521c20,0xd9c3a7][k%5],0,.963,0,.192,.199,.073,9)
  if(k!==4&&k!==6){
    const accent=[0xede0c3,0x8e3521,0x2d3d2e,0x362728,0x842a24][k%5]
    cyl(p,accent,0,.869,0,.183,.187,.048,8)
    cyl(p,brass,0,.837,0,.182,.189,.01,8)
  }
  const tile=art('bottle'+k,84,95,(c,w,h)=>{
    c.fillStyle=wraps[k];c.fillRect(0,0,w,h)
    const ink=k===4||k===6||k===8?'#f0e2b7':'#41291c'
    c.fillStyle=ink;c.fillRect(6,8,w-12,k%3?4:13)
    text(c,k%3?'✧':'✦',42,24,16,57,ink)
    text(c,brands[k],42,46,k%3?22:26,w-7,ink)
    text(c,k%2?'SMALL BATCH':'B O T T L E D',42,68,10,w-12,ink,'Georgia','normal')
    c.fillStyle=ink;c.fillRect(27,78,32,3)
    c.strokeStyle=ink;c.strokeRect(3,4,78,87)
  })
  const height=k%2?.301:.366
  const wrap=new T.CylinderGeometry(.495,.495,height,7,1,true,-.999,1.998)
  const uv=wrap.attributes.uv,rect=tile.geo.attributes.uv
  for(let j=0;j<uv.count;j++){
    uv.setXY(j,rect.getX(0)+(rect.getX(1)-rect.getX(0))*uv.getX(j),
      rect.getY(2)+(rect.getY(0)-rect.getY(2))*uv.getY(j))
  }
  mesh(p,wrap,tile.m,0,.343,0)
}
export function locker(g,x,z,w,h,a){
  const p=part(g,x,0,z,a),r=random(Math.floor(z*73+141))
  obstacle(p,0,0,w,.345)
  box(p,ink,0,h/2,-.161,w,h,.026)
  const count=5,step=h/count
  for(let j=0;j<count;j++){
    const v=step*j
    box(p,cast,0,v+.032,0,w+.028,.019,.357)
    for(let i=0;i<Math.floor((w-.02)/.108);i++){
      bottle(p,-w/2+.067+i*.109,v+.045,.03-r()*.091,Math.floor(r()*10),r)
    }
    box(p,steel,0,v+step,.172,w+.016,.013,.015)
    box(p,brass,.043,v+step-.079,.201,.037,.056,.026)
    ring(p,steel,.043,v+step-.041,.197,.014,.003,8).rotation.x=PI/2
  }
  for(const s of [-1,1]){
    box(p,cast,s*w/2,h/2,0,.013,h,.355)
    for(const t of [-1,1])box(p,steel,s*w/2,h/2,t*.177,.016,h,.017)
  }
  for(let i=0;i<=14;i++)box(p,pewterWire,(i/14-.5)*w,h/2,.177,i===7?.011:.0037,h,.004)
  for(let i=0;i<=40;i++)box(p,pewterWire,0,i*h/40,.175,w,.0037,.005)
  for(const s of [-1,1])for(let j=0;j<5;j++)
    box(p,cast,s*w/2,(j+.5)*step,.014,.009,.258,.337)
}
const pewterWire=paint(0x9d9e93,.393,.572)
