// Framptons' counter is built from reclaimed panelled doors, each with
// its knobs, loose pin hinges and escutcheons still attached. A dark
// slab follows the L plan around the three handpulls.
import * as T from 'three'
import {box,bar,cyl,mesh,paint,PI,sin,cos} from './core.js'
import {part,art,label,text,timber,turned,brass,ink,steel,elm,
  cast,fumed,mahogany,light,lamp} from './pubJoinery.js'
import {oak,ash,chrome,bottlesOn,flute,salt} from './dukeRoomsFit.js'
import {soft,plate} from './dukeFinish.js'
import {stop} from './dukeEntry.js'
import {masonry,honey,brick} from './masonry.js'
import {pale,linen,die} from './framptonsHouse.js'

const trim=ash.clone()
trim.color.setRGB(3.92,4.363,5.091)
const slab=oak.clone()
slab.color.setRGB(.911,.777,.748)
slab.roughness=.306
const old=paint(0x7b7168,.392,.694)
const washed=paint(0xe8ddc9,.61)
const crown=paint(0xfad995,.212,.792)
const gilt=paint(0xce9e54,.222,.637)
const groundCoffee=paint(0x3b2016,.666)
const vintage=paint(0xf4efe6,.224,.132)
const baked=paint(0xa84f1b,.45)
const milk=paint(0xffeecb,.433)
const orange=paint(0xdc8325,.387)
const scarlet=paint(0x9c3934,.301)
const sage=paint(0x1c5c3e,.619)
const turquoise=paint(0x3897a7,.308)
const sand=brick.clone()
sand.color.setRGB(1.732,1.567,1.359)
const opal=new T.MeshStandardMaterial({color:0xffffdd,roughness:.3,emissive:0xfff5cb,emissiveIntensity:.82})
opal.userData.indoorLamp=true

function door(g,x,z,w,a,id){
  const p=part(g,x,0,z,a)
  const wood=id%3===0?trim:linen
  timber(p,wood,0,.535,-.024,w-.008,1.029,.083,0,id)
  for(const s of [-1,1]){
    timber(p,trim,s*(w-.092)*.5,.538,.009,.094,.998,.041,0,id)
    timber(p,trim,0,.546+.452*s,.012,w-.183,.105,.041,0,8-id)
  }
  const n=id%3===1?1:2
  for(let i=0;i<n;i++){
    const u=(i+.5-n*.5)*(w-.136)/n
    timber(p,wood,u,.478,.006,(w-.153)/n-.056,.686,.017,0,i+id)
    for(const s of [-1,1]){
      const side=((w-.153)/n-.048)*.5
      timber(p,linen,u+s*side,.489,.024,.024,.648,.017)
      timber(p,linen,u,.487+s*.313,.023,(w-.153)/n-.046,.026,.021)
    }
  }
  timber(p,wood,0,.924,.019,w-.177,.181,.029)
  const X=id%2?.137:-.139,Y=.961+(id%3-.96)*.016
  cyl(p,gilt,X,Y,.049,.043,.043,.029,10).rotation.x=PI/2
  turned(p,crown,X,Y,.057,[[.026,0],[.023,.023],[.036,.036],[.039,.055],[.032,.078],[0,.084]],11).rotation.x=PI/2
  const key=box(p,old,X+(id%2?-.093:.092),Y,.038,.016,.032,.009)
  cyl(p,ink,key.position.x,Y+.008,.045,.006,.006,.01,6).rotation.x=PI/2
  for(const y of [.231,.895]){
    const u=-w/2+.073
    box(p,old,u,y,.038,.089,.129,.014)
    cyl(p,die,u-.048,y,.042,.009,.009,.138,7)
    for(const dy of [-.047,.047])cyl(p,die,u+.021,y+dy,.051,.005,.005,.009,7).rotation.x=PI/2
  }
}

function counterFrame(g){
  const a=-2.072,b=3.38,v=-3.791,back=-6.402,w=b-a
  stop(g,(a+b)*.5,(v+back)*.5,w+.176,v-back+.225)
  stop(g,1.188,-6.64,5.017,.423)
  // The inset hardwood panels repeat along each side, under the live edge.
  timber(g,elm,(a+b)/2,.536,v-.291,w,1.055,.519)
  timber(g,elm,a+.26,.536,(back+v)/2,.483,1.031,v-back)
  timber(g,fumed,b-.131,.531,(v+back)/2,.242,1.059,v-back-.143)
  for(let i=0;i<7;i++)door(g,a+(i+.5)*w/7,v,w/7,0,i)
  for(const s of [-1,1]){
    const x=s<0?a:b
    for(let i=0;i<3;i++)door(g,x,back+(i+.5)*(v-back)/3,(v-back)/3,s*PI/2,i+(s===-1?7:10))
  }
  // Cut the corner with two short tapers. Vary the y of the exposed rim
  // very slightly to give the slab a hand-planed edge.
  const W=w+.173,D=.707
  const p=part(g,(a+b)*.5,1.094,v-.212)
  const shape=new T.BoxGeometry(W,.092,D,31,1,2)
  const {position,uv}=shape.attributes
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    const rim=z>.19?.008*sin(x*10)+.006*cos(x*24):0
    position.setXYZ(i,x,y+rim*.218,z+rim)
    uv.setXY(i,x*.571,(z+.2)*.78+y)
  }
  mesh(p,shape,slab)
  const run=v-.566-back+.106
  for(const x of [a+.212,b-.193])timber(g,slab,x,1.094,back+run/2-.106,.621,.092,run)
  box(g,ink,.71,.101,v+.031,w-.113,.09,.016)
  // Brass butt straps protect the outer arrises.
  for(const x of [a+.012,b-.012])box(g,old,x,.54,v+.037,.051,1.031,.023)
}

function beerEngine(g,x,key,id){
  const p=part(g,x,1.137,-4.103)
  turned(p,brass,0,0,0,[[.058,0],[.065,.019],[.046,.054],[.034,.063],
    [.034,.139],[.047,.157],[.044,.171],[.027,.188],[.017,.226]],10)
  const shaft=part(p,0,.22,0)
  shaft.rotation.x=-.088
  turned(shaft,mahogany,0,0,0,[[.019,0],[.023,.054],[.031,.174],[.038,.223],[.031,.244],[.018,.259],[0,.262]],9)
  cyl(shaft,crown,0,.045,0,.024,.025,.029,9)
  bar(p,brass,[0,.142,-.024],[0,.237,-.11],.014,7)
  bar(p,chrome,[0,.237,-.11],[0,.11,-.153],.011,7)
  const q=part(p,0,.203,.041)
  const tile=art('bank/engine/'+key,119,122,(c,w,h)=>{
    const bg=['#1b544c','#efa444','#e5e3d8'][id],fg=id===0?'#e8e4d8':'#352724'
    c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=fg;c.lineWidth=3
    c.strokeRect(5,5,w-10,h-10)
    text(c,id===0?'SUSSEX':id===1?'KENT':'ST AUSTELL',w/2,25,14,93,fg,'Georgia')
    text(c,key,w/2,56,22,99,fg,'Georgia')
    text(c,'CASK ALE',w/2,85,13,81,fg,'Arial')
    text(c,'★ ★ ★',w/2,99,10,63,fg,'Arial')
  })
  soft(q,id%2?crown:washed,0,0,.018,.113,.125,.026,.011)
  label(q,tile,0,0,.033,.108,.118)
}
function font(g,x){
  const p=part(g,x,1.137,-4.092)
  turned(p,die,0,0,0,[[.092,.002],[.091,.033],[.054,.052],[.049,.279],[.069,.31],[.065,.368]],9)
  for(const s of [-1,1]){
    bar(p,die,[s*.003,.333,0],[s*.216,.333,0],.056,10)
    bar(p,die,[s*.201,.333,0],[s*.24,.303,0],.051,8)
    bar(p,chrome,[s*.039,.041,.036],[s*.039,.279,.036],.006,5)
  }
  for(let i=-1;i<=1;i++){
    const u=i*.173
    const a=part(p,u,.335,.008)
    cyl(a,old,0,0,.053,.059,.059,.068,11).rotation.x=PI/2
    cyl(a,opal,0,0,.089,.048,.048,.009,11).rotation.x=PI/2
    cyl(a,i===0?sage:i<0?scarlet:orange,0,0,.096,.029,.029,.007,11).rotation.x=PI/2
    bar(a,chrome,[0,0,-.022],[0,.041,-.111],.022,6)
    bar(a,chrome,[0,.041,-.111],[0,-.131,-.142],.018,6)
    box(a,washed,0,.141,-.121,.024,.164,.036).rotation.x=-.163
    cyl(a,i===0?sage:ink,0,.231,-.133,.018,.017,.047,7)
  }
  box(p,die,0,.014,-.164,.611,.022,.127)
  for(let j=-5;j<=5;j++)box(p,steel,.051*j,.025,-.164,.021,.009,.118)
  light(p,0,.337,.247,.126)
}

export function cup(g,x,y,z,dark=false){
  const p=part(g,x,y,z)
  turned(p,vintage,0,0,0,[[.041,0],[.077,.005],[.078,.009],[.049,.011],[0,.009]],10)
  turned(p,dark?turquoise:vintage,0,.011,0,[[.027,0],[.035,.006],[.053,.052],[.055,.061],[.049,.064],[.047,.057]],11)
  cyl(p,dark?groundCoffee:milk,0,.069,0,.046,.046,.003,10)
  if(!dark)for(let i=0;i<3;i++)cyl(p,0xcd9760,.001+(i-1)*.01,.072,0,.017,.017,.0028,7).scale.x=.392
  const h=part(p,.056,.048,.007)
  bar(h,vintage,[-.012,.008,0],[.009,.017,0],.0057,5)
  bar(h,vintage,[.009,.017,0],[.019,.006,0],.0059,5)
  bar(h,vintage,[.019,.006,0],[-.009,-.013,0],.0057,5)
}

function espresso(g){
  const p=part(g,1.005,.977,-6.009)
  soft(p,die,0,.193,0,.967,.374,.457,.041)
  box(p,old,0,.288,.152,.932,.156,.219)
  box(p,ink,0,.147,.188,.913,.146,.133)
  box(p,chrome,0,.035,.237,.867,.056,.164)
  for(const x of [-.278,0,.269]){
    cyl(p,chrome,x,.213,.221,.044,.052,.081,8)
    box(p,die,x,.187,.289,.027,.022,.126)
    cyl(p,brass,x,.27,.264,.037,.037,.018,10).rotation.x=PI/2
    cyl(p,milk,x,.27,.276,.029,.029,.007,10).rotation.x=PI/2
    bar(p,ink,[x,.27,.28],[x+.019,.287,.28],.002,4)
    for(let i=-2;i<=2;i++)box(p,i===0?opal:die,x+i*.029,.334,.268,.018,.017,.009)
    cup(p,x,.059,.239,true)
  }
  for(const s of [-1,1]){
    const x=s*.454
    bar(p,chrome,[x,.23,.23],[x+s*.057,.159,.287],.011,6)
    bar(p,chrome,[x+s*.057,.159,.287],[x+s*.071,.062,.286],.009,6)
  }
  for(let j=-3;j<=3;j++)for(const dz of [-.081,.067]){
    turned(p,salt,.122*j,.378,dz,[[.028,0],[.046,.007],[.046,.013],[.031,.071],[.019,.073],[0,.071]],7)
  }
  const mill=part(g,1.692,.977,-6.031)
  soft(mill,ink,0,.168,.039,.216,.331,.281,.017)
  cyl(mill,chrome,0,.341,0,.081,.082,.077,9)
  turned(mill,groundCoffee,0,.371,0,[[.064,0],[.106,.077],[.107,.214],[.096,.221]],10)
  cyl(mill,die,0,.601,0,.118,.122,.029,9)
  plate(mill,0,.204,.191,.147,.049,'COFFEE')
}

function brickBack(g){
  // The returns are exposed stock brick, with a pipe rack bolted to the
  // faces. The dark service passage continues below a gold letter F.
  // Finish at the party wall, clear of the stair handrail around the pier.
  masonry(g,sand,.205,1.676,-6.593,3.349,3.489,.381,1.76)
  for(const u of [-1.618,1.876]){
    masonry(g,sand,u,1.707,-6.317,.38,3.538,.572,1.768)
    masonry(g,honey,u,2.83,-6.053,.411,.487,.15,1.788)
  }
  timber(g,fumed,.148,.441,-6.177,3.498,.936,.566)
  timber(g,slab,.167,.936,-6.074,3.533,.089,.719)
  box(g,die,-1.932,1.029,-6.234,.791,2.058,.274)
  timber(g,elm,-1.971,.93,-6.037,.805,.071,.397)
  for(const y of [1.223,1.677])timber(g,elm,-2.06,y,-6.099,.831,.05,.371)
  for(let k=0;k<5;k++)flute(g,-2.341+k*.128,1.644,-6.03,true)
  const letter=part(g,-2.073,2.111,-5.781)
  box(letter,washed,0,0,-.092,.681,.421,.162)
  for(const [x,y,w,h] of [[-.047,0,.047,.317],[.018,.145,.231,.033],[-.049,-.144,.122,.032],
    [.017,.027,.104,.028],[.074,.028,.018,.083],[.123,.118,.023,.067]]){
    box(letter,gilt,x,y,.01,w,h,.036)
  }
  for(const u of [-1.421,-.273,.864,1.602]){
    cyl(g,die,u,2.243,-5.986,.022,.023,2.344,8)
    for(const y of [1.354,1.89,2.312,2.764,3.21]){
      cyl(g,old,u,y,-5.992,.031,.032,.051,8)
      bar(g,die,[u,y,-6.381],[u,y,-6.005],.017,7)
      cyl(g,die,u,y,-6.339,.043,.043,.039,8).rotation.x=PI/2
    }
  }
  for(const y of [1.89,2.312,2.764,3.208]){
    timber(g,elm,.075,y,-6.183,3.012,.056,.396)
    box(g,crown,.055,y-.011,-5.971,3.005,.013,.009)
    if(y===1.89||y===2.764){
      bottlesOn(g,.079,y+.029,-6.107,24,Math.floor(y*100),false,.121)
      box(g,lamp,.079,y-.043,-6.048,2.683,.022,.024)
      light(g,.31,y-.126,-5.849,1.176)
    }
  }
  // Upturned glasses in two sliding rails below the middle shelf.
  for(const z of [-6.044,-6.206]){
    box(g,chrome,.096,1.839,z,2.794,.015,.044)
    for(let i=0;i<14;i++)flute(g,-1.302+i*.199,1.822,z,true)
  }
  for(let i=0;i<6;i++){
    const u=-1.136+i*.471
    const y=2.435
    timber(g,i%2?oak:ash,u,y,-6.15,.414,.183,.276,0,i)
    plate(g,u,y,-6.007,.317,.111,['CLARET','MERLOT','VINTAGE','RIOJA','CHABLIS','BRUT'][i],'#b49966','#553112')
    for(let j=0;j<3;j++)cyl(g,[old,sage,crown][j],u+.111*(j-1),2.592,-6.123,.032,.032,.128,7)
  }
  // Coffee tins and handwritten tea codes on the lower ledge.
  timber(g,elm,-.669,1.074,-6.22,1.376,.064,.301)
  for(let k=0;k<6;k++){
    const v=-1.194+.211*k
    box(g,[sage,orange,turquoise,scarlet,milk,old][k],v,1.223,-6.242,.167,.235,.21)
    box(g,die,v,1.343,-6.242,.176,.027,.222)
    plate(g,v,1.217,-6.129,.12,.085,['TEA','LEAF','MINT','CHAI','EARL','COCOA'][k])
  }
  bottlesOn(g,-.692,.982,-5.947,8,331)
  espresso(g)
}
function pastries(g,x,z){
  const p=part(g,x,1.143,z,-.106)
  const top=paint(0xdb8734,.768)
  turned(p,oak,0,.012,0,[[.191,0],[.206,.015],[.207,.034],[.172,.022],[0,.022]],15)
  for(let k=0;k<4;k++){
    const q=part(p,k%2===0?-.084:.074,k===3?.073:.042,k<2?-.057:.059,-.23*k)
    for(let j=-3;j<=3;j++){
      const r=.042-.007*Math.abs(j)
      cyl(q,j%2?top:baked,.019*j,r*.79,.006*j*j,r,r*.77,.027,7).rotation.z=PI/2
    }
  }
}
function register(g,x,z){
  const p=part(g,x,1.146,z)
  soft(p,die,0,.059,0,.36,.117,.241,.011)
  soft(p,cast,0,.18,.013,.294,.194,.042,.009).rotation.x=-.308
  box(p,ink,0,.18,.04,.271,.16,.009).rotation.x=-.308
  plate(p,0,.183,.059,.197,.062,'GROUND BAR')
  const menu=art('bank/daily',166,242,(c,w,h)=>{
    c.fillStyle='#212627';c.fillRect(0,0,w,h)
    c.strokeStyle='#dcce97';c.lineWidth=2;c.strokeRect(6,6,w-12,h-12)
    const lines=['TODAY','Freshly baked','Butter','croissant','Pain au','chocolat','Tea & coffee']
    for(let j=0;j<lines.length;j++)text(c,lines[j],83,31+j*30,j?18:24,w-27,j?'#ffffff':'#fadde4','Georgia','normal')
  })
  const card=part(p,-.318,0,.016,-.43)
  timber(card,elm,0,.019,0,.247,.035,.078)
  box(card,ink,0,.163,0,.194,.29,.025).rotation.x=-.103
  label(card,menu,0,.165,.018,.187,.287).rotation.x=-.103
}
function water(g){
  const p=part(g,-1.707,1.136,-3.949,.028)
  timber(p,oak,0,.06,0,.416,.127,.326)
  plate(p,0,.064,.168,.306,.082,'SPRING WATER','#b99052','#543721')
  for(const s of [-1,1])box(p,cast,s*.187,.062,.167,.036,.129,.019)
  const sea=paint(0x779599,.105,.347)
  turned(p,sea,0,.137,0,[[.091,.001],[.103,.02],[.105,.211],[.087,.24],[.083,.289],[0,.289]],13)
  cyl(p,chrome,0,.44,0,.092,.094,.027,12)
  cyl(p,milk,0,.207,.108,.021,.022,.026,9).rotation.x=PI/2
  bar(p,brass,[0,.208,.105],[0,.208,.166],.013,6)
  cyl(p,crown,0,.196,.164,.017,.014,.042,9)
  const q=part(p,.352,0,.058,-.191)
  timber(q,elm,0,.083,0,.166,.153,.169)
  plate(q,0,.086,.087,.139,.066,'SUGAR')
  for(let i=0;i<7;i++)box(q,i%2?milk:0xceb697,(i-3)*.021,.163,.003,.013,.105,.084).rotation.z=(3-i)*.073
}

function blackboard(g){
  const p=part(g,2.979,1.925,-6.582)
  timber(p,elm,0,0,.043,1.19,2.012,.092)
  for(const s of [-1,1]){
    timber(p,brass,s*.546,0,.101,.029,1.871,.029)
    timber(p,brass,0,s*.923,.101,1.115,.033,.031)
  }
  const board=art('bank/coffee',274,462,(c,w,h)=>{
    c.fillStyle='#1b2022';c.fillRect(0,0,w,h)
    const lines=['CARAVAN COFFEE','—','ESPRESSO','AMERICANO','FLAT WHITE','CAPPUCCINO','LATTE','HOT CHOCOLATE','MOCHA','FILTER COFFEE','HERBAL TEAS']
    for(let k=0;k<lines.length;k++)text(c,lines[k],w/2,43+k*37.8,k?18:26,w-32,'#f5cd76','Arial')
  })
  label(p,board,0,0,.113,1.067,1.81)
  box(g,die,2.159,1.188,-6.462,.616,2.463,.117)
  box(g,pale,2.152,2.346,-6.38,.741,.203,.276)
  for(const x of [1.866,2.472])box(g,linen,x,1.408,-6.376,.085,2.151,.136)
  box(g,elm,2.159,1.142,-6.429,.519,2.339,.092)
  plate(g,2.158,1.623,-6.375,.206,.073,'STORE')
}

export function bankBar(g){
  counterFrame(g)
  brickBack(g)
  blackboard(g)
  for(const [i,key] of ['BEST','GEM','PROPER JOB'].entries())beerEngine(g,-1.228+i*.252,key,i)
  water(g)
  font(g,.825)
  font(g,2.728)
  register(g,3.055,-4.74)
  pastries(g,-1.891,-4.664)
  pastries(g,-1.892,-5.131)
  const p=part(g,1.711,1.142,-3.964)
  timber(p,oak,0,.059,-.047,.446,.114,.233)
  for(let i=-3;i<=3;i++){
    const x=.057*i
    turned(p,[milk,sage,turquoise][(i+3)%3],x,.089,-.062,[[.021,0],[.024,.102],[.011,.14],[.009,.179]],7)
    cyl(p,chrome,x,.271,-.062,.012,.012,.011,7)
  }
  // Jiggers and mixing cups share a rubber bar mat.
  box(g,ink,2.019,1.148,-3.842,.344,.013,.139)
  for(let i=0;i<3;i++){
    const x=1.919+i*.095
    turned(g,chrome,x,1.153,-3.841,[[.026,0],[.041,.109+i*.011],[.038,.112+i*.011],[.031,.056]],8)
  }
  stop(g,2.889,-6.716,1.739,.321)
}
