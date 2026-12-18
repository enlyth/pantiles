// The back bar uses horizontal steel rods and individual bottle tickets.
// The vertical lights sit just outside the grid, as seen from the tables.
import {bar,box,paint,random,PI,sin,cos} from './core.js'
import {part,brass,ink,steel,mahogany,fumed,timber,turned,ring,light} from './pubJoinery.js'
import {pin,padded,porcelain,spot} from './hattonsMaterials.js'
import {print,type,label} from './camerasGraphics.js'
import {candle,glass,wineGlass,tumbler} from './raggedFit.js'
import {wineChair} from './wineSeats.js'
import {sparkling} from './pubDrinks.js'

const leading=paint(0x282628,.401,.498),stone=paint(0x252427,.289,.156)
const bronze=paint(0x856747,.253,.817),graphite=paint(0x222629,.462)
const pewter=paint(0x8f8170,.187,.8)
const bottles=[0x344232,0x462920,0x3d4437,0x262938,0x2a312a].map(c=>paint(c,.167,.323))
const capsules=[0xa27b41,0x52191d,0x2d2932,0xe1c7a3,0x782837].map(c=>paint(c,.254,.35))
function bottle(g,x,y,z,k){
  const q=part(g,x,y,z)
  turned(q,bottles[k],0,0,0,[[.001,.002],[.038,.003],[.041,.014],
    [.041,.19],[.036,.214],[.015,.246],[.014,.301]],9)
  pin(q,capsules[k],0,.289,0,.016,.051)
  // A thin metal retaining band wraps the coloured capsule. Leave the
  // foil end uncovered, including on bottles stored horizontally.
  ring(q,pewter,0,.309,0,.016,.0028,12)
  pin(q,[0xe5d8b7,0x482a28,0xdcb988,0x263933,0xf5e4cd][k],0,.112,0,.042,.097)
  return q
}
function tag(g,x,y,z,k,i){
  const q=part(g,x,y,z)
  q.rotation.z=.161*sin(i*4.33)
  bar(q,brass,[0,.034,0],[.002,.002,0],.0019,4)
  print(q,'wine rack ticket '+k,0,-.014,.004,.063,.071,64,81,(c,W,H)=>{
    c.fillStyle='#f2e7d9';c.beginPath();c.roundRect(2,1,W-4,H-2,[14,14,5,5]);c.fill()
    c.fillStyle='#8c7661';c.beginPath();c.arc(31,9,3,0,PI*2);c.fill()
    type(c,'WR',W/2,34,22,'#2c2331',47,'Georgia')
    type(c,['2012','2014','2015','2016','2018'][k],W/2,61,17,'#583b2f',49,'Georgia')
  })
}
function rack(g,x,index){
  const q=part(g,x,1.932,0)
  box(q,ink,0,0,0,1.35,1.519,.069)
  box(q,graphite,0,0,.04,1.244,1.392,.019)
  for(const s of [-1,1]){
    box(q,pewter,s*.641,0,.097,.04,1.474,.129)
    box(q,pewter,0,s*.739,.097,1.341,.04,.129)
    box(q,spot,s*.61,0,.137,.015,1.407,.014)
    box(q,spot,0,s*.704,.137,1.231,.018,.014)
    light(q,s*.48,.112,.403,.556)
  }
  for(let i=0;i<=8;i++)box(q,steel,(i-4)*.141,0,.189,.008,1.406,.009)
  for(let j=0;j<=6;j++){
    const y=(j-3)*.196
    bar(q,steel,[-.616,y,.187],[.616,y,.187],.004,5)
    bar(q,steel,[-.616,y,.139],[.616,y,.139],.004,5)
  }
  const rng=random(342+index)
  for(let j=0;j<6;j++)for(let i=0;i<8;i++){
    if(rng()<.156)continue
    const u=(i-3.5)*.141,y=(j-3)*.196+.046
    const k=(i+j*6+index)%5
    const wine=bottle(q,u,y,-.034,k)
    wine.rotation.x=PI/2-.069
    for(const e of [-1,1])bar(q,steel,[u+.025*e,y-.037,.047],[u+.025*e,y-.037,.22],.003,4)
    const ticket=y-.021
    tag(q,u,ticket,.274,k,i+j*8+index)
  }
}
function signs(q,x,t){
  box(q,ink,x,1.911,.073,.742,1.341,.094)
  print(q,'wine bar '+t,x,1.911,.123,.683,1.287,213,424,(c,W,H)=>{
    c.fillStyle='#202127';c.fillRect(0,0,W,H)
    c.strokeStyle='#aa8954';c.lineWidth=3;c.strokeRect(7,7,W-14,H-14)
    type(c,'WR',W/2,54,52,'#ece3c9',139,'Georgia')
    const list=t?['BY THE GLASS','Sauvignon','Chardonnay','Provence Rosé','Merlot','Pinot Noir','Shiraz','Malbec']:
      ['SMALL PLATES','House olives','Smoked almonds','Sourdough','Cheese selection','Salumi','Truffle crisps','Salted chocolate']
    for(const [j,item] of list.entries())type(c,item,W/2,111+36*j,j?19:22,j?'#f5ebd8':'#c1a36d',178,'Georgia',j?'italic':'bold')
    type(c,'THE PANTILES',W/2,392,14,'#c1a36d',146,'Georgia')
  })
}
function iceBucket(g,x,z){
  const q=part(g,x,0,z)
  turned(q,steel,0,0,0,[[.082,.003],[.086,.019],[.125,.193],[.12,.205],
    [.112,.185],[.097,.126]],16)
  ring(q,bronze,0,.201,0,.121,.007,16)
  for(const e of [-1,1])pin(q,brass,.123*e,.166,0,.016,.052).rotation.z=PI/2
  const p=bottle(q,0,.021,0,0)
  p.rotation.z=.221
  sparkling(q)
  for(let i=0;i<8;i++){
    const t=i*2.399
    padded(q,i%3?glass:0xc0cfcc,.067*cos(t),.156+.017*cos(i),.069*sin(t),.053,.046,.049).rotation.y=t
  }
}
function tools(q){
  const g=part(q,0,1.082,1.05)
  iceBucket(g,-1.629,0)
  wineGlass(g,-1.279,-.001,-.066,false)
  wineGlass(g,-1.086,-.001,-.062,true,true)
  candle(g,-1.951,0,.021,true)
  // A tasting flight on a slim oak board.
  timber(g,mahogany,.336,.013,.076,.679,.026,.165)
  for(let i=0;i<3;i++){
    const x=.101+.221*i
    wineGlass(g,x,.027,.07,i===2)
    const ticket=label(g,['1','2','3'][i],x,.027,.141,.031,.037,'#f3e8cf','#211c21','normal','Georgia',30)
    ticket.rotation.x=-PI/2
    bottle(g,x,.003,-.138,1+i)
    label(g,['SANCERRE','CHABLIS','MALBEC'][i],x,.116,-.094,.061,.036,null,
      i===1?'#2e3127':'#ede5cd','normal','Georgia',23)
  }
  candle(g,.842,0,-.035,true)
  for(let i=0;i<3;i++)tumbler(g,1.092+.114*i,0,.084)
  const napkins=part(g,1.367,0,-.098,.236)
  for(let i=0;i<3;i++)box(napkins,porcelain,0,.009+i*.013,0,.176,.012,.14)
  for(const x of [1.709,1.842]){
    turned(g,pewter,x,0,-.067,[[.037,.002],[.055,.178],[.039,.218],[.021,.227]],12)
    pin(g,steel,x,.241,-.067,.023,.031)
  }
  const till=part(g,2.026,0,-.075,.126)
  box(till,ink,0,.018,0,.271,.033,.164)
  pin(till,steel,0,.063,0,.02,.112)
  const display=part(till,0,.161,.007)
  display.rotation.x=.243
  padded(display,graphite,0,0,0,.297,.214,.029)
  box(display,ink,0,0,-.018,.283,.196,.012)
  label(display,'WR',0,0,.017,.094,.065,null,'#e9d59e','normal','Georgia')
}
export const wineStools=[
  [.389,-6.555,-PI/2-.26,1],
  [.388,-7.48,-PI/2+.27,-1]
]
export function wineCounter(room){
  const {g,solid}=room
  const q=part(g,-1.248,0,-7.719,PI/2),w=4.56
  solid(-.601,-7.719,1.572,w+.164)
  rack(q,-.721,0)
  rack(q,.72,1)
  signs(q,-1.863,false)
  signs(q,1.863,true)
  timber(q,fumed,0,.433,.133,w,.869,.33)
  box(q,stone,0,.893,.178,w,.036,.37)
  for(let i=0;i<9;i++){
    box(q,graphite,(i-4)*.497,.446,.306,.474,.719,.027)
    box(q,brass,(i-4)*.497,.674,.336,.109,.016,.042)
  }
  for(const e of [-1,1]){
    const x=e*2.179
    box(q,leading,x,.511,.733,.198,1.017,1.035)
    box(q,stone,x,1.045,.741,.239,.063,1.142)
    for(let i=0;i<4;i++)bottle(q,x*.801+i*.086,.916,.179,(i+2)%5)
  }
  // Recess the panelling below the stone lip so knees fit under the
  // counter without pushing the stools back into the narrow aisle.
  const inset=.15,front=part(q,0,0,-inset)
  box(front,graphite,0,.569,1.052,w,.903,.451)
  box(front,ink,0,.08,1.013,w-.039,.158,.458)
  for(let i=0;i<9;i++){
    const x=(i-4)*.501
    box(front,ink,x,.563,1.285,.476,.749,.018)
    box(front,graphite,x,.573,1.305,.414,.68,.023)
    box(front,bronze,x,.223,1.297,.462,.012,.013)
  }
  box(front,brass,0,.957,1.278,w,.017,.024)
  box(q,stone,0,1.048,1.039,w+.066,.067,.597)
  box(q,bronze,0,1.015,1.325,w+.051,.029,.015)
  bar(q,brass,[-2.26,.193,1.405],[2.263,.193,1.405],.019,9)
  for(let i=-3;i<4;i++)bar(q,bronze,[i*.742,.126,1.279-inset],[i*.742,.193,1.405],.014,7)
  tools(q)
  for(const [x,z,a] of [[.361,-5.823,-PI/2-.056],...wineStools,[.361,-9.197,-PI/2+.112]]){
    wineChair(room,x,z,a,2)
  }
  for(const x of [-1.871,0,1.871]){
    pin(q,ink,x,3.188,.707,.079,.057)
    pin(q,spot,x,3.154,.707,.066,.014)
    light(q,x,3.061,.707,.597)
  }
}
