// The long side counter runs down the right side from the Pantiles.
// Local +z faces the customer and +x points towards the front windows.
import {box,bar,paint,random,PI,sin,cos} from './core.js'
import {part,timber,turned,ring,mahogany,elm,fumed,oxblood,brass,cast,steel,ink,lamp,light} from './pubJoinery.js'
import {bottle} from './pubFurniture.js'
import {pin,padded,wire} from './hattonsMaterials.js'
import {print,label,type} from './camerasGraphics.js'
import {cream,copper,glaze,mirror,candle,tumbler} from './raggedFit.js'
import {frame,menu} from './raggedArt.js'
import {draught} from './pubDrinks.js'

const granite=paint(0x282421,.236,.207),rubber=paint(0x221f1c,.739)
const bronze=paint(0xc89055,.269,.742),chrome=paint(0xe3e1d9,.126,.955)
const black=paint(0x171a19,.324,.382)
const bright=paint(0xced4cb,.297,.599)
const Z=-6.971,W=5.584
function joinery(q){
  timber(q,fumed,0,.481,-.337,W-.063,.963,.61)
  for(let j=0;j<49;j++){
    const x=(j-24)*.111
    timber(q,j%9===1?elm:mahogany,x,.558,-.026,.107,.862,.064,0,j)
  }
  for(const e of [-1,1]){
    const side=part(q,e*W/2,0,-.948,e*PI/2)
    timber(side,fumed,0,.488,-.078,1.907,.973,.133)
    for(let j=0;j<17;j++)timber(side,mahogany,(j-8)*.109,.531,-.027,.105,.886,.054,0,j)
    timber(side,fumed,0,.096,-.019,1.914,.151,.056)
    box(side,granite,0,1.024,-.338,1.948,.074,.776)
    for(let k=0;k<3;k++)timber(side,mahogany,(k-1)*.887,.542,.016,.073,.888,.042)
    timber(side,elm,0,.922,.013,1.923,.067,.061)
    bar(side,brass,[-.89,.14,.143],[.911,.14,.143],.017,9)
    for(const v of [-.889,.003,.896])bar(side,brass,[v,.139,.142],[v,.066,.02],.014)
  }
  timber(q,fumed,0,.093,-.013,W,.139,.059)
  timber(q,elm,0,.934,.005,W,.072,.042)
  box(q,granite,0,1.026,-.315,W+.121,.075,.762)
  box(q,cast,0,1.002,.066,W+.117,.027,.021)
  bar(q,brass,[-2.889,.143,.146],[2.888,.143,.146],.019,10)
  for(let k=-4;k<=4;k++){
    const x=.689*k
    timber(q,mahogany,x,.542,.014,.07,.849,.039,0,k+4)
    bar(q,brass,[x,.142,.145],[x,.062,.008],.012,7)
    pin(q,copper,x,.143,.145,.026,.046).rotation.z=PI/2
  }
}
function stool(room,z,x=-.194,angle=z*.612){
  const {g,solid}=room
  const q=part(g,x,0,z,angle)
  solid(x,z,.453,.454)
  for(const s of [-1,1]){
    for(const v of [-1,1]){
      const foot=part(q,s*.15,0,v*.15)
      foot.rotation.set(-v*.068,0,s*.068)
      turned(foot,elm,0,0,0,[[.022,.007],[.026,.043],[.018,.16],[.026,.292],
        [.019,.326],[.018,.411],[.032,.533],[.026,.634]],7)
      pin(foot,brass,0,.014,0,.025,.026)
    }
    bar(q,elm,[-.13,.234,s*.136],[.13,.234,s*.136],.013,6)
    bar(q,elm,[s*.137,.243,-.134],[s*.137,.243,.134],.014,6)
  }
  pin(q,mahogany,0,.645,0,.169,.05)
  turned(q,oxblood,0,0,0,[[.166,.652],[.194,.67],[.198,.699],[.183,.729],[.108,.739],[.001,.742]],16)
  ring(q,copper,0,.677,0,.194,.002,18)
}
const badges=new Map()
function clip(g,x,y,z,name,tone,r,cask=false){
  const q=part(g,x,y,z)
  pin(q,bronze,0,0,0,r,.043,true)
  pin(q,cream,0,0,.023,r*.941,.013,true)
  const badge=print(q,'ragged badge '+name,0,0,.032,1.818*r,1.818*r,109,109,(c,w,h)=>{
    c.fillStyle=tone;c.beginPath();c.arc(54.5,54.5,54,0,2*PI);c.fill()
    c.strokeStyle='#eacb8e';c.lineWidth=2;c.beginPath();c.arc(54.5,54.5,48,0,2*PI);c.stroke()
    type(c,cask?'KENT':'★',55,25,15,'#f3d796',54,'Georgia','bold')
    type(c,name,55,52,22,'#ffeed7',97,'Georgia','bold')
    type(c,cask?'CASK ALE':'DRAUGHT',55,77,11,'#f7dfb7',74,'Georgia','bold')
  })
  if(!cask){
    const m=badge.material
    if(!badges.has(m)){
      const glow=m.clone()
      glow.emissiveMap=m.map;glow.emissive.set(0xffdda8)
      glow.emissiveIntensity=.826
      glow.userData.indoorLamp=true
      badges.set(m,glow)
    }
    badge.material=badges.get(m)
  }
}
function drip(q,x,z,w){
  box(q,black,x,.01,z,w,.02,.18)
  for(let i=0;i<8;i++)box(q,i%2?bright:steel,x,.022,z+(i-3.5)*.02,w-.017,.006,.007)
}
function engine(g,x,name,tone){
  const q=part(g,x,0,-.411)
  timber(q,elm,0,.047,0,.211,.092,.276)
  box(q,brass,0,.099,0,.207,.018,.264)
  pin(q,bronze,0,.147,.051,.059,.088)
  const handle=part(q,0,.158,.064)
  handle.rotation.x=.173
  pin(handle,brass,0,.072,0,.019,.134)
  turned(handle,ink,0,.106,0,[[.021,0],[.037,.027],[.033,.077],[.019,.143],
    [.029,.176],[.021,.199],[.009,.217]],9)
  pin(handle,brass,0,.302,0,.029,.023)
  clip(handle,0,.112,.051,name,tone,.079,true)
  wire(q,chrome,[[0,.115,-.055],[0,.139,-.188],[0,.083,-.276],[0,-.144,-.276]],.012,9)
}
function bank(g,x,k){
  const q=part(g,x,0,-.363),m=k?chrome:steel
  const names=k?['PILS','STOUT','ESTRELLA','IPA']:['LAGER','CIDER','PALE','STOUT','ESTRELLA']
  const w=names.length*.145+.047
  for(const e of [-1,1]){
    const u=e*(w/2+.043)
    pin(q,m,u,.223,0,.045,.402)
    pin(q,steel,u,.039,0,.069,.077)
    pin(q,copper,u,.079,0,.052,.017)
    pin(q,m,u,.37,0,.06,.026)
    wire(q,m,[[u,.381,0],[u,.475,0],[u-e*.025,.531,0],[u-e*.115,.552,0]],.046,7)
  }
  bar(q,m,[-w/2+.05,.551,0],[w/2-.05,.551,0],.047,12)
  const tones=['#bd842a','#8d302d','#143d43','#b02b25','#cb3e2f']
  for(const [i,name] of names.entries()){
    const x=.145*(i-(names.length-1)/2)
    pin(q,steel,x,.541,-.063,.026,.124,true)
    pin(q,m,x,.467,-.126,.014,.118)
    pin(q,cast,x,.407,-.126,.017,.043)
    const lever=part(q,x,.555,-.119)
    lever.rotation.x=-.117
    pin(lever,m,0,.057,0,.011,.142)
    pin(lever,k?m:black,0,.157,0,.017,.134)
    pin(lever,brass,0,.094,0,.018,.014)
    if(k&&i===1)draught(q,x,lever)
    clip(q,x,.53,.065,name,tones[i],.067)
  }
  drip(q,0,-.161,w-.033)
}
function trimmings(g){
  const q=part(g,0,1.064,0)
  for(const [i,name] of ['LONG MAN','FONTHILL','CREEDENCE'].entries()){
    engine(q,-2.041+.235*i,name,['#304235','#6f4429','#364061'][i])
  }
  bank(q,-.744,0)
  bank(q,.517,1)
  for(const [j,x] of [-1.718,-.486,.734,1.874].entries()){
    box(q,rubber,x,.003,-.091,.817,.007,.196)
    for(let i=0;i<16;i++){
      const f=(i-7.5)*.048
      box(q,0x484138,x+f,.008,-.091,.003,.004,.168)
    }
    label(q,j%2?'RAGGED TROUSERS':'TUNBRIDGE WELLS',x,.011,-.092,.505,.076,
      '#292825','#d0aa73','bold','Georgia',31).rotation.x=-PI/2
  }
  for(let j=0;j<4;j++)tumbler(q,-2.082+j*.107,.011,-.123)
  // Clean glasses, nozzles under the lever bank and a caddy for stirrers.
  for(let j=0;j<4;j++)tumbler(q,1.177+.118*j,0,-.306)
  for(const x of [1.727,1.895]){
    pin(q,copper,x,.061,-.327,.059,.122)
    for(let j=0;j<9;j++){
      const a=PI*2*j/9
      bar(q,j%2?ink:bronze,[x,.077,-.329],[x+.049*sin(a),.188+.018*sin(a*2),-.329+.04*cos(a)],.003,5)
    }
  }
  menu(q,2.431,0,-.172,-.114)
  menu(q,2.346,0,-.467,.199,true)
  tumbler(q,2.158,0,-.201,true)
  candle(q,-2.453,0,-.287,true)
  const jar=part(q,-2.34,0,-.463)
  pin(jar,glaze,0,.089,0,.078,.178)
  label(jar,'CHEERS',0,.09,.08,.121,.051,'#ddceaa','#584732','bold','Georgia')
  const terminal=part(q,1.926,.077,-.102,.146)
  terminal.rotation.x=-.736
  padded(terminal,black,0,0,0,.126,.182,.054)
  box(terminal,0x8fa8a1,0,.047,.028,.095,.064,.006)
  for(let j=0;j<9;j++)box(terminal,j===8?0x478651:0xb5ac91,(j%3-1)*.032,
    -.009-Math.floor(j/3)*.023,.027,.024,.017,.007)
}
function lettering(back){
  const q=frame(back,0,2.245,1.924,1.087,mahogany)
  q.position.z=.094
  box(q,mirror,0,0,.022,1.849,1.024,.018)
  print(q,'ragged bar mirror',0,0,.037,1.807,.995,555,297,(c,w,h)=>{
    c.strokeStyle='#b6894a';c.lineWidth=3;c.strokeRect(7,9,w-14,h-18)
    c.strokeStyle='#e6c68f';c.lineWidth=1.7;c.strokeRect(15,17,w-30,h-34)
    c.save();c.translate(w/2,h/2);c.rotate(-.098)
    for(const [t,x,y,s,b] of [['THE',-124,-99,26,111],['RAGGED',0,-32,97,462],['TROUSERS',0,47,72,431]]){
      type(c,t,x+3,y+3,s,'#22140a',b,'Georgia','bold italic')
      type(c,t,x,y,s,'#e9bb68',b,'Georgia','bold italic')
    }
    c.beginPath();c.moveTo(-159,86);c.bezierCurveTo(-52,122,134,62,183,98);c.stroke()
    c.restore()
  })
}
function shelving(g){
  const back=part(g,0,0,-1.934)
  timber(back,fumed,0,1.429,0,5.56,2.845,.077)
  timber(back,mahogany,0,.453,.18,5.497,.893,.519)
  box(back,granite,0,.911,.231,5.49,.057,.564)
  for(let i=0;i<8;i++)box(back,black,(i-3.5)*.676,.521,.451,.655,.641,.044)
  lettering(back)
  for(const x of [-2.581,-1.887,-.991,1.023,1.948,2.668]){
    timber(back,mahogany,x,1.946,.135,.069,1.928,.222)
  }
  timber(back,fumed,.017,2.933,.176,5.48,.117,.376)
  timber(back,elm,.017,2.865,.349,5.553,.061,.053)
  const r=random(478)
  for(const [x,w,rows] of [[-1.432,.82,5],[0,1.976,2],[1.494,.875,5],[2.307,.663,4]]){
    for(let j=0;j<rows;j++){
      const y=1.087+.359*j
      timber(back,elm,x,y,.139,w,.047,.287)
      box(back,brass,x,y+.051,.273,w,.012,.017)
      const count=Math.floor(w/.101)
      for(let k=0;k<count;k++){
        if((k===count-2&&j%2&&x>0)||r()<.061)continue
        const u=x+w*((k+.5)/count-.5)+.006*(r()-.5)
        bottle(back,u,y+.024,.14+.027*r(),k+j*5,r)
      }
      if((j===rows-1||j===1)&&x<1.997){
        box(back,lamp,x,y-.023,.161,w-.05,.015,.058)
        light(back,x,y-.118,.349,.279)
      }
    }
  }
  // Inverted stemware hangs from brass runners above the gilt mirror.
  for(const y of [2.828,2.857])box(back,brass,0,y,.227,1.923,.012,.073)
  for(let i=0;i<10;i++){
    const u=(i-4.5)*.177
    turned(back,glaze,u,2.841,.228,[[.031,0],[.031,-.007],[.004,-.009],[.005,-.067],
      [.029,-.077],[.039,-.092],[.033,-.149]],7)
  }
  light(back,0,2.477,.515,.237)
  // Glass-fronted cooler at the patio end.
  const fridge=part(back,-2.245,.953,.226)
  box(fridge,black,0,.866,0,.685,1.718,.377)
  box(fridge,0x4a655e,0,.856,.188,.577,1.513,.037)
  for(const e of [-1,1])box(fridge,lamp,e*.278,.86,.217,.014,1.439,.013)
  for(let i=0;i<4;i++){
    const y=.145+i*.349
    box(fridge,steel,0,y,.258,.569,.027,.151)
    for(let j=0;j<5;j++)bottle(fridge,(j-2)*.105,y+.016,.255,i*3+j,r,true)
  }
  light(fridge,0,1.039,.36,.276)
  box(fridge,chrome,.267,.764,.327,.017,.336,.029)
  // Till on the service shelf to the right of the central mirror.
  const till=part(back,2.307,.945,.379,-.331)
  box(till,black,0,.038,.009,.332,.074,.222)
  pin(till,cast,0,.154,-.026,.024,.176)
  const screen=part(till,0,.254,.044)
  screen.rotation.x=-.251
  padded(screen,black,0,0,0,.351,.238,.046)
  box(screen,0x6d8b91,0,.002,.025,.315,.199,.009)
  for(let i=0;i<15;i++){
    const tone=[0xa8885a,0x668281,0xe7dda6,0x68352b,0x394951][i%5]
    box(screen,tone,(i%5-2)*.059,.071-Math.floor(i/5)*.052,.032,.05,.043,.005)
  }
}
export function raggedBar(room){
  const {g,solid}=room
  const q=part(g,.165,0,Z,-PI/2)
  solid(1.095,Z,2.073,W+.157)
  joinery(q)
  trimmings(q)
  shelving(q)
  for(const z of [-4.605,-5.254,-8.819,-9.413])stool(room,z)
  stool(room,-8.061,-.318,PI/2-.388)
  stool(room,-6.959,-.318,PI/2+.37)
  for(const x of [-2.089,-.699,.702,2.101]){
    pin(q,brass,x,3.177,-.518,.086,.084)
    pin(q,lamp,x,3.131,-.518,.067,.014)
    light(q,x,3.044,-.518,1.192)
  }
  for(const x of [-1.317,0,1.368])light(q,x,1.974,-1.188,.524)
}
