// Bentwood chairs, cast-iron pedestal tables, and the stand for menus and
// clean cutlery opposite the bar. The aisle leads through to the rear nook.
import {box,cyl,bar,paint,random,PI,cos,sin} from './core.js'
import {part,timber,turned,ring,cast,ink,lamp,mahogany,elm,fumed,brass,steel,light} from './pubJoinery.js'
import {extinguisher} from './pubFurniture.js'
import {pin,oval,padded,wire,porcelain} from './hattonsMaterials.js'
import {tulips} from './hattonsFood.js'
import {jade,green,cream,copper,timberTop,candle,tumbler,radiator} from './raggedFit.js'
import {menu,gallery,chalkboard} from './raggedArt.js'

const roast=paint(0x6d3623,.691),bun=paint(0xc27537,.534),potato=paint(0xe7b954,.677)
function chair(room,x,z,a){
  const {g,solid}=room,q=part(g,x,0,z,a)
  solid(x,z,.45,.489,a)
  for(const s of [-1,1]){
    for(const j of [-1,1])bar(q,elm,[s*.173,.007,j*.168],[s*.123,.442,j*.115],.018,7)
    bar(q,mahogany,[s*.118,.382,-.128],[s*.167,.772,-.154],.019,7)
    bar(q,elm,[s*.056,.392,-.142],[s*.066,.754,-.203],.011,6)
  }
  ring(q,elm,0,.213,0,.187,.009,12)
  cyl(q,elm,0,.419,0,.191,.206,.046,15)
  cyl(q,timberTop,0,.446,0,.198,.176,.015,15)
  // Bent hoop and a wider curved rail form the back.
  const pts=[]
  for(let j=0;j<9;j++){
    const u=(j-4)*.467
    pts.push([.209*sin(u),.759-.109*(Math.abs(u)/1.868)**3,-.216*cos(u)])
  }
  wire(q,elm,pts,.023,10)
  for(const s of [-1,1])bar(q,elm,[s*.198,.659,.067],[s*.179,.447,.039],.017,7)
  for(let j=0;j<6;j++){
    const u=(j-2.5)*.286
    timber(q,elm,.213*sin(u),.755,-.213*cos(u),.062,.064,.028,-u,j)
  }
}
function pedestal(g,w){
  const n=w>1.14?2:1
  for(let j=0;j<n;j++){
    const x=(j-(n-1)*.5)*w*.593
    turned(g,cast,x,0,0,[[.084,.037],[.091,.079],[.049,.124],[.039,.236],
      [.052,.265],[.034,.312],[.034,.601],[.059,.654],[.104,.708]],8)
    for(const t of [-1,1]){
      bar(g,ink,[x,.139,0],[x,.052,t*.249],.024,6)
      bar(g,cast,[x,.062,t*.25],[x,.021,t*.263],.032,7)
      pin(g,cast,x,.017,t*.261,.038,.031)
      if(n===1)bar(g,cast,[x,.122,0],[x+.238*t,.022,0],.022,6)
    }
    box(g,cast,x,.694,0,.281,.042,.387)
  }
  if(n===2)bar(g,cast,[-.29*w,.187,0],[.29*w,.187,0],.026,7)
}
function seasonings(g,x,y,z){
  const q=part(g,x,y,z,.15)
  timber(q,elm,0,.014,0,.274,.027,.099)
  for(let i=0;i<4;i++){
    const p=part(q,(i-1.5)*.061,.027,0)
    if(i<2){
      const m=i?roast:porcelain
      turned(p,m,0,0,0,[[.019,0],[.024,.014],[.016,.059],[.022,.089]],7)
      oval(p,m,0,.102,0,.023,.017,.023,true)
      pin(p,steel,0,.12,0,.006,.007)
    }else{
      const m=i===3?0xac351c:0x723126
      turned(p,m,0,0,0,[[.024,.001],[.028,.116],[.013,.144],[.014,.179]],7)
      pin(p,cream,0,.184,0,.015,.018)
      pin(p,0xe7d9b1,0,.072,0,.029,.048)
    }
  }
}
function burger(g,x,y,z){
  const q=part(g,x,y,z,-.14)
  turned(q,porcelain,0,0,0,[[.067,.001],[.118,.009],[.15,.026],[.148,.034],
    [.126,.02],[.085,.011],[.001,.009]],16)
  pin(q,bun,-.042,.033,0,.071,.041)
  pin(q,0x492b1d,-.042,.069,0,.076,.033)
  box(q,0xe6a435,-.042,.087,0,.119,.006,.119,.228)
  for(let j=0;j<7;j++){
    const a=PI*2*j/7
    oval(q,j%2?0x719142:0x98b34e,-.041+.058*sin(a),.091,.058*cos(a),.023,.01,.026,true)
  }
  pin(q,0x99401d,-.041,.099,0,.069,.012)
  oval(q,bun,-.043,.123,0,.079,.037,.078)
  pin(q,0xe1ad73,-.044,.16,0,.0025,.087)
  const r=random(44)
  for(let k=0;k<12;k++){
    const f=box(q,potato,.081+r()*.033,.026+k*.004,.031-r()*.062,.011,.008,.086)
    f.rotation.set(.114-r()*.244,.732-r()*1.35,0)
  }
}
function table(room,x,z,w,d,a,id){
  const {g,solid}=room,q=part(g,x,0,z,a)
  solid(x,z,w+.017,d+.015,a)
  pedestal(q,w)
  for(let j=0;j<4;j++)timber(q,timberTop,0,.737,(j-1.5)*d/4,w,.055,d/4-.002,0,id+j)
  for(const s of [-1,1])timber(q,mahogany,0,.687,s*(d/2-.082),w-.112,.061,.026)
  const y=.766
  if(id===1){
    burger(q,-.309,y,.061)
    tumbler(q,-.307,y,-.189,true)
    seasonings(q,.468,y,-.234)
    menu(q,.368,y,.053,-.198)
    tumbler(q,.208,y,-.189)
    menu(q,.661,y,.159,-.363,true)
    candle(q,.022,y,.107)
  }else if(id===3||id===5){
    tulips(q,0,y,-.117,4,id)
    menu(q,-.191,y,.107,.163)
    candle(q,.208,y,-.079)
    if(id===5){
      tumbler(q,.379,y,.196,true)
      menu(q,.42,y,-.112,.094,true)
    }
  }else{
    // Keep the near edges clear for the window table's two pints.
    menu(q,-.289,y,-.049,.121,true)
    candle(q,-.193,y,.093)
  }
}
function bench(room){
  const {g,solid}=room
  const q=part(g,1.875,0,-2.237,-PI/2)
  solid(1.867,-2.237,.49,2.737)
  timber(q,elm,0,.437,.018,2.748,.059,.437)
  timber(q,timberTop,0,.757,-.156,2.744,.114,.042)
  for(const x of [-1.196,0,1.196]){
    timber(q,elm,x,.461,-.143,.06,.788,.061)
    for(const s of [-1,1])timber(q,elm,x,.207,s*.147,.048,.415,.051)
    bar(q,cast,[x,.139,-.184],[x,.411,.122],.019,6)
  }
  for(const [j,x] of [-.956,-.304,.859].entries()){
    padded(q,j===1?0x6f6549:0x864839,x,.491,.04,.391,.066,.357).rotation.y=(j-1)*.143
  }
  table(room,1.337,-2.126,1.736,.661,PI/2,1)
  chair(room,.767,-1.698,PI/2-.11)
  chair(room,.758,-2.514,PI/2+.176)
  chair(room,1.247,-3.234,.08)
}
function highTable(room){
  const {g,solid}=room
  const q=part(g,-1.281,0,-12.786)
  solid(-1.281,-12.786,1.416,.918)
  for(const s of [-1,1]){
    timber(q,elm,0,.942,.348*s,1.28,.091,.049)
    for(const t of [-1,1])timber(q,elm,t*.589,.487,.343*s,.071,.971,.062)
  }
  timber(q,timberTop,0,1.019,0,1.402,.066,.888)
  candle(q,.406,1.053,-.254)
  menu(q,-.473,1.053,.04,-.217)
  tulips(q,-.104,1.053,.119,4,27)
  for(const x of [-1.714,-1.267,-.826]){
    const p=part(g,x,0,-12.119,.019*x)
    solid(x,-12.119,.399,.417)
    for(const s of [-1,1]){
      for(const t of [-1,1])bar(p,cast,[.166*s,.013,.169*t],[.139*s,.696,.134*t],.019,5)
      box(p,copper,s*.161,.232,0,.021,.039,.325)
      box(p,cast,0,.231,s*.159,.326,.039,.021)
    }
    box(p,ink,0,.682,0,.312,.048,.309)
    timber(p,elm,0,.727,0,.347,.051,.351)
  }
}
function dresser(room){
  const {g,solid}=room
  const q=part(g,-2.081,0,-7.245,PI/2)
  solid(-1.911,-7.244,.479,4.527)
  timber(q,mahogany,0,.946,.192,4.479,.084,.431)
  timber(q,fumed,0,.768,.132,4.397,.279,.208)
  for(const s of [-1,1]){
    radiator(q,s*.971,.417,1.078,.389)
    for(const t of [.471,2.113]){
      timber(q,elm,s*t,.517,.137,.041,.779,.053)
      bar(q,cast,[s*t,.512,.141],[s*t,.939,.373],.015,6)
    }
  }
  gallery(q,.729,1.936,2.014,1.123,10)
  gallery(q,-1.199,2.115,1.138,.726,6)
  gallery(q,-1.446,1.47,.617,.428,1)
  gallery(q,-.797,1.491,.542,.463,4)
  for(let i=0;i<3;i++){
    const u=-1.901+.412*i
    timber(q,elm,u,1.031,.199,.368,.101,.313)
    for(let j=0;j<5;j++){
      const m=part(q,u,1.198,.143+.019*j)
      m.rotation.x=-.138
      box(m,j===4?jade:cream,0,0,0,.301,.347,.017)
      if(j===4){
        menu(m,0,.056,.012,0,true)
      }
    }
  }
  for(const x of [-.624,-.417]){
    pin(q,porcelain,x,1.076,.206,.08,.177)
    for(let j=0;j<6;j++){
      pin(q,steel,x+.03*sin(2.36*j),1.214,.206+.042*cos(2.36*j),.007,.157)
      oval(q,steel,x+.03*sin(2.36*j),1.291,.206+.042*cos(2.36*j),.017,.023,.006,true)
    }
  }
  candle(q,.114,.99,.187,true)
  tulips(q,.727,.99,.181,6,18)
  const r=random(923)
  for(const x of [1.34,1.774]){
    const basket=part(q,x,.991,.21)
    box(basket,0x845332,0,.091,0,.381,.181,.296)
    for(let j=0;j<12;j++)box(basket,j%2?0xac7247:0xbe8a5c,0,.013+j*.014,.147,.389,.009,.011)
    for(let j=0;j<7;j++)box(basket,0x754f34,(j-3)*.056,.09,.153,.009,.168,.006)
    for(let j=0;j<5;j++)box(basket,cream,0,.179+j*.012,0,.322,.016,.24,(r()-.5)*.123)
  }
  const side=part(g,-2.07,0,-4.791,PI/2)
  extinguisher(side,0,.219)
  solid(-1.989,-4.792,.351,.329)
}
function pendant(g,x,z,y,power){
  const q=part(g,x,y,z)
  pin(q,cast,0,(3.221-y)/2,0,.006,3.221-y)
  pin(q,ink,0,3.195-y,0,.073,.056)
  turned(q,jade,0,0,0,[[.19,.001],[.194,.014],[.174,.028],[.077,.12],
    [.054,.167],[.037,.177]],16)
  pin(q,lamp,0,.001,0,.171,.009)
  ring(q,brass,0,.008,0,.193,.005,21)
  pin(q,brass,0,.201,0,.027,.064)
  oval(q,lamp,0,.011,0,.04,.046,.041)
  light(q,0,-.099,0,power)
}
function art(room){
  const {g}=room
  const left=part(g,-2.127,0,0,PI/2),right=part(g,2.127,0,0,-PI/2)
  gallery(left,.751,2.201,.614,.747,2)
  chalkboard(left,2.54,2.013,2.537,1.244)
  chalkboard(left,4.411,2.07,.701,1.145,true)
  gallery(right,-1.096,2.061,.643,.519,4)
  gallery(right,-1.089,1.497,.661,.45,10)
  gallery(right,-2.039,2.082,1.022,1.606,8)
  gallery(right,-3.009,2.361,.661,.429,7)
  gallery(right,-3.034,1.799,.474,.488,2)
  for(const s of [-1,1]){
    const wall=s===1?right:left
    gallery(wall,-10.159*s,2.303,.849,.568,s===1?2:0)
    gallery(wall,-10.179*s,1.633,.649,.485,s===1?4:5)
    gallery(wall,-11.49*s,1.977,1.343,.891,s===1?6:7)
    gallery(wall,-12.826*s,2.041,.795,1.128,s===1?9:10)
  }
}
export function raggedRoom(room){
  const {g}=room
  bench(room)
  table(room,-1.536,-1.267,.899,.718,.044,2)
  chair(room,-1.489,-.632,PI+.102)
  chair(room,-1.482,-1.882,-.052)
  table(room,-1.61,-3.511,.849,.729,.009,3)
  chair(room,-1.434,-2.892,PI+.079)
  chair(room,-1.469,-4.123,-.054)
  table(room,1.373,-11.319,1.236,.743,-PI/2,5)
  chair(room,.745,-11.067,PI/2+.087)
  chair(room,.718,-11.648,PI/2-.102)
  chair(room,1.363,-12.129,-.128)
  highTable(room)
  dresser(room)
  art(room)
  for(const [x,z,y,power] of [[1.196,-1.954,2.379,1.419],[-1.478,-1.389,2.414,1.11],
    [-1.503,-3.564,2.389,1.682],[-.934,-5.33,2.507,1.051],[-.923,-8.941,2.514,1.062],
    [1.31,-11.296,2.319,1.665],[-1.297,-12.836,2.434,1.651]])pendant(g,x,z,y,power)
  for(const z of [-3.951,-9.936]){
    timber(g,fumed,0,3.121,z,4.401,.218,.176)
    for(const s of [-1,1]){
      box(g,green,s*2.092,1.582,z,.147,3.237,.177)
      box(g,jade,s*2.011,2.988,z,.312,.127,.211)
      box(g,cream,s*2.014,2.918,z,.319,.033,.201)
    }
  }
}
