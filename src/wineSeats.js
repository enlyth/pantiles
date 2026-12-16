// Upholstered cocktail chairs and tables against the banquette.
// A separate higher variant with a brass foot-ring faces the bar.
import * as T from 'three'
import {bar,box,cyl,buffers,mesh,paint,random,PI,sin,cos} from './core.js'
import {part,brass,cast,ink,oxblood,mahogany,turned,ring,timber} from './pubJoinery.js'
import {oval,pin,padded,clear,porcelain} from './hattonsMaterials.js'
import {wineGlass,tumbler,candle,glass} from './raggedFit.js'
import {print,type} from './camerasGraphics.js'
const onyx=paint(0x29292a,.389,.207),band=paint(0x95764b,.247,.791)
const dry=paint(0xcad092,.226,.112),amber=paint(0xda8f3d,.274,.177)
const nut=paint(0xb18852,.711),olive=paint(0x7e7c38,.381)
function cloth(r,g,b){
  const m=oxblood.clone()
  m.color.setRGB(r,g,b);m.roughness=.552
  return m
}
const blue=cloth(.091,.177,.285),mocha=cloth(.257,.159,.075),lounge=cloth(.048,.085,.134)
// A curved, piped back with a higher central bolster and a descending
// pair of wings. Reuse the same 20-section mesh on every chair.
const wing=(()=>{
  const v=[],uv=[],idx=[]
  const profile=[[.186,.011],[.181,.27],[.196,.866],[.203,.962],[.218,1],
    [.239,.992],[.259,.94],[.251,.481],[.243,.018],[.186,.011]]
  const n=20,m=profile.length
  for(let j=0;j<=n;j++){
    const a=(j/n-.5)*3.781,h=.431-.206*(j/n-.5)**2*4
    for(let k=0;k<m;k++){
      const [r,t]=profile[k],i=v.length/3
      v.push(sin(a)*r,t*h,-cos(a)*r)
      uv.push(.184+j*.029,k/17)
      if(j&&k)idx.push(i-m-1,i-1,i,i-m-1,i,i-m)
    }
  }
  for(const j of [0,n])for(let k=1;k<m-2;k++){
    const t=j*m
    if(j)idx.push(t,t+k,t+k+1)
    else idx.push(t,t+k+1,t+k)
  }
  return buffers(v,idx,uv)
})()
const stud=new T.OctahedronGeometry(.0048)
function studs(q,y){
  for(let j=0;j<=20;j++){
    const a=(j/20-.5)*3.781
    mesh(q,stud,band,.23*sin(a),y+.43-.209*(j/20-.5)**2*4,-.23*cos(a))
  }
}
export function wineChair(room,x,z,a,type=0){
  const {g,solid}=room,q=part(g,x,0,z,a)
  const high=type===2,y=high?.747:.451,m=type===1?mocha:type===2?lounge:blue
  solid(x,z,.514,.502,a)
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const leg=part(q,s*.174,0,t*.17)
      leg.rotation.set(-t*.055/y,0,s*.054/y)
      cyl(leg,mahogany,0,(y-.046)/2,0,.014,.023,y-.049,7)
      pin(leg,band,0,.025,0,.015,.05)
    }
    bar(q,ink,[s*.135,y-.079,-.133],[s*.135,y-.079,.133],.012,6)
  }
  if(high){
    ring(q,band,0,.258,0,.221,.009,16)
    for(const s of [-1,1])bar(q,cast,[.178*s,.227,-.13],[.178*s,.227,.132],.011,7)
  }
  pin(q,ink,0,y-.073,0,.187,.042)
  turned(q,m,0,y,.014,[[.173,-.071],[.212,-.063],[.221,-.028],
    [.202,.013],[.124,.018],[.001,.016]],15)
  mesh(q,wing,m,0,y-.061,0)
  studs(q,y-.059)
}
function banquette(room,x,z,w,angle){
  const {g,solid}=room,q=part(g,x,0,z,angle)
  solid(x,z,w,.48,angle)
  box(q,ink,0,.226,0,w,.442,.454)
  box(q,band,0,.104,.224,w-.034,.02,.013)
  const n=Math.round(w/.721),e=w/n
  for(let j=0;j<n;j++){
    const u=e*(j-(n-1)/2)
    padded(q,lounge,u,.444,.019,e-.004,.098,.438)
    padded(q,lounge,u,.742,-.144,e-.007,.691,.159).rotation.x=-.087
    for(let k=0;k<3;k++){
      const a=u+(k-1)*.19
      pin(q,cast,a,.768,-.061,.012,.014,true)
      pin(q,band,a,.768,-.053,.005,.007,true)
    }
  }
}
function martini(g,x,y,z,dark){
  const q=part(g,x,y,z)
  turned(q,glass,0,0,0,[[.001,.001],[.046,.002],[.042,.007],[.007,.011],[.004,.092],
    [.008,.107]],11)
  turned(q,clear,0,0,0,[[.006,.103],[.078,.179],[.075,.182]],14)
  turned(q,dark?amber:dry,0,0,0,[[.005,.104],[.069,.169],[.001,.169]],14)
  ring(q,glass,0,.181,0,.076,.0015,14)
  if(dark)pin(q,porcelain,0,.17,0,.069,.003)
  else{
    bar(q,nut,[-.06,.129,.004],[.093,.199,.01],.0018,4)
    oval(q,olive,.05,.172,.009,.016,.013,.012,true)
  }
}
function cooler(g,x,y,z){
  const q=part(g,x,y,z,-.2)
  turned(q,clear,0,0,0,[[.036,.001],[.041,.037],[.051,.147],[.049,.149]],11)
  cyl(q,dry,0,.062,0,.035,.043,.116,11)
  pin(q,glass,0,.013,0,.041,.021)
  bar(q,ink,[0,.086,0],[.051,.221,.021],.0027,5)
  for(let k=0;k<4;k++){
    oval(q,0x628341,.019*cos(k*2.4),.15+.013*sin(k),.029*sin(k*2.4),.022,.007,.013,true).rotation.z=.315*k
    box(q,0xcae2dd,.025*sin(k*2),.121,.018*cos(k*2),.019,.025,.023,.181*k)
  }
  pin(q,0x98a943,-.046,.149,.009,.039,.012).rotation.z=PI/2
  pin(q,0xd5d97e,-.046,.149,.009,.033,.014).rotation.z=PI/2
}
function tastingMenu(g,x,y,z,a){
  const q=part(g,x,y,z,a)
  box(q,ink,0,.006,0,.139,.012,.207)
  const paper=print(q,'wine tasting card',0,.013,0,.128,.197,193,284,(c,W,H)=>{
    c.fillStyle='#eee5cb';c.fillRect(0,0,W,H)
    type(c,'WR',W/2,38,45,'#2a2721',133,'Georgia')
    type(c,'T H E   W I N E   R O O M S',W/2,69,12,'#624536',165,'Georgia')
    for(const [j,t] of ['BY THE GLASS','Champagne','Chardonnay','Pinot Gris','Provence Rosé','Merlot','Malbec'].entries()){
      type(c,t,W/2,101+j*24,j?16:14,j?'#352b21':'#694431',143,'Georgia',j?'normal':'bold')
    }
  })
  paper.rotation.x=-PI/2
}
function nibbles(g,x,y,z){
  const q=part(g,x,y,z,.124),r=random(834)
  timber(q,mahogany,0,.008,0,.325,.014,.224)
  bar(q,brass,[-.208,.009,0],[-.146,.009,0],.012)
  turned(q,porcelain,-.083,.015,.017,[[.024,.001],[.061,.042],[.059,.046],[.049,.034],[.021,.008]],11)
  for(let i=0;i<10;i++){
    const a=i*2.3995,d=Math.sqrt(i)*.011
    oval(q,i%3?olive:0x312926,-.084+d*cos(a),.055-r()*.011,.016+d*sin(a),.013,.01,.011,true)
  }
  for(let i=0;i<5;i++){
    const x=.022+i*.018,z=.027-i*.013
    pin(q,i%2?0xcba66b:0xf2d498,x,.021+.005*i,z,.047,.007)
    oval(q,i%2?0xac5648:0xca7460,x,.047+i*.004,z-.019,.031,.009,.036,true)
  }
  box(q,0xf8e4ae,.093,.043,.047,.082,.054,.055,-.13)
  box(q,porcelain,.093,.073,.047,.082,.005,.055,-.13)
}
function table(room,x,z,a,setting){
  const {g,solid}=room,q=part(g,x,0,z,a)
  solid(x,z,.668,.691,a)
  pin(q,cast,0,.018,0,.238,.031)
  cyl(q,cast,0,.058,0,.191,.048,.054,11)
  pin(q,ink,0,.381,0,.041,.618)
  pin(q,band,0,.092,0,.046,.031)
  pin(q,band,0,.666,0,.049,.031)
  box(q,ink,0,.697,0,.369,.048,.369)
  box(q,band,0,.719,0,.633,.009,.677)
  box(q,onyx,0,.741,0,.661,.039,.685)
  const y=.761
  candle(q,.136,y,-.21,true)
  if(setting===0){
    tastingMenu(q,-.046,y,.104,-.244)
    wineGlass(q,-.191,y,-.107,false)
  }else if(setting===1){
    martini(q,-.118,y,-.132,true)
    cooler(q,-.18,y,.091)
    martini(q,.124,y,.128,false)
    tumbler(q,.192,y,-.067)
  }else if(setting===2){
    wineGlass(q,-.192,y,.16)
    wineGlass(q,.169,y,.163,false)
    nibbles(q,-.013,y,-.027)
  }else{
    tastingMenu(q,.067,y,.15,.296)
    if(setting===4)wineGlass(q,-.113,y,-.118)
    else tumbler(q,-.148,y,-.052)
  }
}
export function wineSeats(room){
  banquette(room,1.108,-2.649,3.524,-PI/2)
  for(const [j,z] of [-1.47,-2.719,-3.858].entries()){
    table(room,.576,z,.006*j,j)
    wineChair(room,.018,z+.028,j===2?1.449:1.575+j*.153,j%2)
  }
  banquette(room,-1.099,-12.462,3.794,PI/2)
  for(const [j,z] of [-11.458,-13.192].entries()){
    table(room,-.542,z,PI-.018*j,3+j)
    wineChair(room,.031,z,-PI/2-.114*j,j)
  }
}
