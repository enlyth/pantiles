// Trevor Mottram, 33–37 The Pantiles. The original dark-panelled cookshop,
// a raised section with glassware and the brighter room under the double
// bow are one continuous route. See data/architecture/mottram.md.
import * as T from 'three'
import {box,bar,cyl,paint,pbr,textureFile,PI,sin,cos} from './core.js'
import {mottramX,mottramZ,mottramAngle,cookshop,china,showroom,shopLeft,shopRight} from './mottramFloor.js'
import {part,light,timber,ash,oak,label,graphic,print,text,obstacle,green,dark,cream,
  brass,iron,edge,glow,chrome,turned,strip,spotRail,reset,finishFloor,rack} from './mottramFit.js'
import {shopfront} from './mottramFront.js'
import {chinaRoom,tableware} from './mottramRooms.js'
import {pan,drink,bowls,plates,saucer,ware,packet,cartons,price,toolboard,glazes,
  strainer,textiles,basket} from './mottramStock.js'

const wall=paint(0x273534,.75),lining=paint(0x283337,.59),orange=paint(0xb06028,.514)
const stucco=new T.MeshStandardMaterial({color:0xfff6df,map:textureFile('architecture/white_stucco_02.webp'),
  normalMap:textureFile('architecture/white_stucco_02_n.webp',false),roughness:.87})
const paving=pbr('stone_pavers',0xadaa9c,.264)

function outside(g){
  const a=shopLeft,b=shopRight
  // On the lane and on the return above the old cellar, deep footings
  // meet the paving where the street falls away behind No. 37.
  box(g,stucco,(a+b)/2,2.471,-6.831,b-a-.062,5.383,.304)
  obstacle(g,(a+b)/2,-6.828,b-a,.377)
  for(const x of [a+.115,b-.115]){
    box(g,stucco,x,2.36,-3.442,.201,5.621,7.078)
    obstacle(g,x,-3.442,.27,7.158)
  }
  const side=part(g,a,0,-3.389,-PI/2)
  box(side,stucco,0,2.408,.009,7.08,5.24,.034)
  box(side,paving,0,.199,.035,7.08,1.141,.079)
  box(side,cream,0,.786,.071,7.099,.071,.139)
  for(const x of [-2.74,.685,2.872]){
    cyl(side,iron,x,2.914,.109,.051,.051,4.516,9)
    for(let j=0;j<4;j++)cyl(side,iron,x,1.01+1.231*j,.109,.069,.069,.074,10)
    bar(side,iron,[x,.69,.109],[x,.527,.296],.057,10)
  }
  const back=part(g,0,0,-6.995,PI)
  for(let i=0;i<3;i++){
    const x=6.44+i*4.017
    box(back,paving,x,1.419,0,.157,3.247,.161)
    bar(back,iron,[x-.163,.276,.105],[x-.163,5.042,.105],.041,10)
  }
}
function ceiling(g,l,r,z,h,panel,finish){
  const w=r-l,d=6.942+z
  box(g,finish,(l+r)/2,h+.353,z-d/2,w+.041,.707,d)
  if(panel){
    const n=Math.round(w/.161)
    for(let i=0;i<n;i++){
      const x=l+w*(i+.5)/n
      box(g,i%4?lining:wall,x,h-.014,z-d/2,w/n-.004,.028,d)
      box(g,dark,x-w/(2*n),h-.012,z-d/2,.007,.023,d)
    }
  }
  for(const x of [l+.094,r-.094])box(g,finish,x,h-.067,z-d/2,.172,.163,d)
}
function arch(g,x,start,end,height,color){
  for(const [l,r] of [[-.137,start],[end,6.79]]){
    const z=-(l+r)*.5
    box(g,color,x,1.71,z,.243,4.278,r-l)
    obstacle(g,x,z,.268,r-l)
  }
  const z=-(start+end)/2,w=end-start
  box(g,color,x,(height+4.139)/2,z,.312,4.139-height,w+.078)
  for(const t of [start,end]){
    box(g,color,x,height/2,-t,.327,height,.115)
    box(g,edge,x,height/2,-t,.363,height*.994,.056)
  }
  box(g,edge,x,height+.054,z,.361,.136,w+.196)
  for(let i=0;i<3;i++){
    const q=z+(i-1)*w*.304
    cyl(g,brass,x,height-.01,q,.049,.049,.026,8)
    cyl(g,glow,x,height-.026,q,.034,.034,.01,8)
    light(g,x,height-.097,q,.253)
  }
}
// Each tread is a separate pine board over a dark riser. The camera follows
// the gradient in mottramFloor.js so looking along a shelf stays comfortable.
function steps(g,x,run,z,width,dy,count,striped){
  const dir=Math.sign(run)
  for(let i=0;i<count;i++){
    const y=(i+1)*dy/count,w=Math.abs(run/count)
    const mid=x+(i+.5)*run/count
    box(g,green,mid,(y-.429)/2,z,w+.003,y+.422,width)
    timber(g,ash,mid,y-.026,z,w+.008,.052,width,0,i)
    const toe=mid-dir*w*.456
    box(g,edge,toe,y-.021,z,.027,.041,width)
    if(striped){
      box(g,0xe4b629,toe,y+.001,z,.047,.003,width)
      for(let j=0;j<18;j++)box(g,iron,toe,y+.003,z-width/2+(j+.5)*width/18,.034,.002,.059,.32)
    }else box(g,brass,toe,y+.001,z,.019,.002,width)
  }
  for(const side of [-1,1]){
    const v=z+side*(width/2-.094)
    bar(g,brass,[x-dir*.13,.883,v],[x+run+dir*.13,.883+dy,v],.021,8)
    for(const t of [.28,.605]){
      const u=x-dir*.13+(run+dir*.26)*t,y=.883+t*dy
      const pillar=(count===3?-5.264:-9.156)
      bar(g,brass,[u,y,v],[pillar,y-.064,v+side*.146],.011,6)
      cyl(g,brass,pillar,y-.054,v+side*.085,.031,.031,.017,9).rotation.x=PI/2
    }
    obstacle(g,x+run*.5,v,Math.abs(run)+.28,.07)
  }
}
function structure(main,middle,bow){
  ceiling(main,-5.281,shopRight,.024,3.004,true,wall)
  ceiling(middle,-9.197,-5.245,.063,2.63,true,wall)
  ceiling(bow,shopLeft,-9.16,.455,3.046,false,cream)
  // The windows wrap around both ends of the main fascia.
  for(const [first,last] of [[-5.342,-2.632],[2.632,shopRight]]){
    box(main,green,(first+last)/2,3.241,.218,last-first,.552,.432)
  }
  // Under the original cast-iron gallery, a deep painted soffit and
  // cantilever brackets sit clear of the sign below.
  box(main,cream,0,3.695,.432,6.247,.068,.841)
  for(const x of [-2.54,-1.389,1.389,2.54]){
    box(main,dark,x,3.618,.455,.081,.094,.793)
    bar(main,dark,[x,3.377,.166],[x,3.644,.773],.049,7)
    bar(main,iron,[x,3.414,.264],[x,3.601,.398],.024,6)
  }
  // Returns outside the stair openings continue beneath the shelving.
  for(const [a,b,c,d] of [[-4.702,-5.301,2.519,4.693],[-9.457,-9.158,2.132,4.494]]){
    const p=a< -8?bow:main
    for(const [l,r] of [[0,c],[d,6.762]]){
      box(p,oak,(a+b)/2,-.069,-(l+r)*.5,Math.abs(b-a),.134,r-l)
      const left=p===bow?-9.012:-5.433
      box(middle,oak,left,-.067,-(l+r)*.5,.376,.133,r-l)
    }
  }
  box(main,wall,shopRight-.249,1.516,-3.354,.064,3.049,6.937)
  box(main,wall,-.782,1.516,-6.575,8.84,3.07,.164)
  box(middle,wall,-7.287,1.372,-6.58,4.085,2.839,.154)
  box(bow,cream,-12.373,1.542,-6.58,6.334,3.182,.156)
  box(bow,cream,shopLeft+.25,1.556,-3.169,.044,3.173,7.071)
  arch(main,-5.264,2.518,4.694,2.686,green)
  arch(bow,-9.156,2.136,4.492,2.591,paint(0x1d2b46,.47))
  steps(main,-4.702,-.848,-3.606,2.191,china-cookshop,3,true)
  steps(bow,-9.454,.567,-3.314,2.358,china-showroom,2,false)
  for(const z of [-.884,-4.598]){
    box(main,green,-.734,2.889,z,8.877,.241,.165)
    box(main,edge,-.734,2.781,z,8.877,.042,.179)
  }
  for(const x of [-3.576,.014,2.414]){
    for(const z of [-1.619,-4.043])strip(main,x,z,2.96,1.27,PI/2,2.57)
  }
  strip(main,-1.254,-5.364,2.925,1.584,0,2.8)
  spotRail(main,1.663,-5.717,2.935,3,.684,0,1.17)
}
function stockRow(g,y,n,w,item,seed,z=0,ticket=true){
  for(let i=0;i<n;i++){
    const x=((i+.5)/n-.5)*w
    const j=i+seed
    if(item==='boxes')packet(g,x,y,z+.018*sin(j*13),j,.161,.204+.05*cos(j*13.2),.177,sin(j)*.048)
    else if(item==='sauce')pan(g,x,y,z,.109,j%2?0:2,j).rotation.y=-.417
    else if(item==='fruit')bowls(g,x,y,z,.116,.117,glazes[j%8],2)
    else if(item==='drink')drink(g,x,y,z,.189+j%3*.038,j)
    else ware(g,x,y,z+.021*sin(i*11.7),item,j)
    if(ticket&&(i+seed)%3===1)price(g,x,y-.034,.232,j+1)
  }
}
function unit(g,x,z,angle,w,classes,seed){
  const heights=[.145,.478,.821,1.17,1.542,1.915,2.275]
  const p=rack(g,x,z,angle,w,.47,heights,{solid:true})
  const W=w-.206
  classes.forEach((kind,j)=>{
    const y=heights[j]
    if(kind==='cartons')cartons(p,0,y,.091,W,seed+j)
    else if(kind==='textiles')textiles(p,0,y+.318,.107,Math.round(W/.195))
    else if(kind==='plates'){
      const count=Math.floor(W/.275)
      for(let i=0;i<count;i++)plates(p,W*((i+.5)/count-.5),y,.026,.116,6,(i+seed)%8)
    }else{
      const step={sauce:.388,fruit:.287,mill:.143,coffee:.207,pot:.33,jug:.16,drink:.125,boxes:.18}[kind]
      stockRow(p,y,Math.floor(W/step),W,kind,j+seed,.057,false)
    }
  })
  for(const y of heights){
    for(const side of [-1,1])price(p,side*W*.342,y-.034,.232,Math.round(y*117))
  }
  return p
}
function gondola(g,side){
  const x=1.345*side
  const p=rack(g,x,-3.019,-side*PI/2,2.575,.897,[.158,.546,.968],{rise:1.057})
  box(p,green,0,.082,0,2.495,.148,.829)
  for(const s of [-1,1]){
    const face=part(p,0,0,.205*s,s===1?0:PI)
    const seed=(s+2)*12+(side>0?19:0)
    if(side===1){
      stockRow(face,.158,6,2.36,'sauce',seed)
      cartons(face,0,.546,.048,2.437,seed*3)
      stockRow(face,.968,11,2.307,s>0?'coffee':'jug',seed)
    }else{
      cartons(face,0,.158,.054,2.426,seed+12)
      stockRow(face,.546,8,2.399,'fruit',seed)
      stockRow(face,.968,13,2.363,s>0?'boxes':'drink',seed)
    }
    for(const h of [.119,.51,.934])for(let j=0;j<4;j++)price(face,-.951+j*.625,h,.236,seed+j)
  }
  const end=part(p,side*1.286,0,0,side*PI/2)
  box(end,green,0,.578,.004,.886,1.104,.037)
  for(const y of [.413,.831]){
    if(side===1){
      for(let i=0;i<5;i++){
        const u=(i-2)*.153
        packet(end,u,y-.209,.062,1+2*i,.128,.263,.073)
        bar(end,chrome,[u,y+.061,.018],[u,y+.049,.083],.004,5)
      }
    }else textiles(end,0,y+.013,.053,4)
  }
  box(end,iron,0,.961,.029,.805,.093,.035)
  print(end,side>0?'B A K E W A R E':'C O O K S’   T O O L S',0,.963,.05,.783,.076)
  if(side===-1){
    for(const s of [-1,1])box(p,iron,s*1.246,1.575,0,.036,1.266,.035)
    for(const y of [1.274,1.642,2.025])box(p,iron,0,y,0,2.513,.02,.027)
    for(let j=0;j<16;j++)box(p,iron,-1.139+j*.152,1.64,0,.006,.745,.007)
    for(const s of [-1,1]){
      const q=part(p,0,0,s*.046,s===1?0:PI)
      toolboard(q,0,2.026,0,2.373,21,21+s)
      toolboard(q,0,1.641,0,2.373,18,10+s)
    }
  }else{
    for(const s of [-1,1])box(p,iron,s*1.223,1.341,0,.036,.784,.031)
    box(p,iron,0,1.719,0,2.456,.034,.025)
    for(let i=0;i<7;i++){
      const x=-1.044+i*.343
      if(i===1||i===4)toolboard(p,x,1.737,.046,.312,3,2*i)
      else strainer(p,x,1.714,.015,.086+.023*sin(i*3.4),sin(i*.7)*.138)
    }
  }
  // Pots, whisks and shallow flan rings hang from the ceiling, as in
  // the 2025 photograph looking back towards the Lower Walk.
  const top=part(p,0,2.64,0)
  for(const s of [-1,1]){
    for(const t of [-1,1])bar(top,iron,[s*.827,0,t*.226],[s*.827,.35,t*.226],.006,5)
    box(top,iron,0,0,s*.226,2.141,.029,.027)
    box(top,iron,s*1.05,0,0,.034,.033,.481)
  }
  for(let i=0;i<10;i++){
    const u=-.94+.208*i
    box(top,iron,u,0,0,.009,.009,.46)
    if(i%2){
      const q=part(top,u,0,-.191+.18*(i%3),.314)
      if(side===1){
        const ring=turned(q,chrome,0,-.193,0,[[.087,0],[.089,.052],[.092,.057],[.084,.057],[.086,0]],14)
        ring.rotation.x=PI/2
      }else strainer(q,0,-.019,.064,.093,-.11)
      bar(q,chrome,[0,.008,0],[0,-.12,.026],.003,5)
    }else{
      const v=i%4===0?.184:-.184
      const q=part(top,u,0,v,i*.718+PI/2)
      bar(q,chrome,[0,0,0],[0,-.121,0],.004,5)
      if(side>0&&i!==8){
        const o=pan(q,0,-.357,0,.102,i%4?3:1,i)
        o.rotation.set(0,.34,PI/2)
      }else{
        cyl(q,iron,0,-.234,0,.133,.147,.188,13)
        bar(q,chrome,[0,-.105,0],[.135,-.154,0],.006,6)
        bar(q,chrome,[0,-.105,0],[-.135,-.154,0],.006,6)
      }
    }
  }
}
function till(g){
  const p=part(g,-.311,0,-5.552)
  obstacle(p,0,-.339,3.245,1.481)
  box(p,green,0,.488,0,3.215,.963,.679)
  for(let i=0;i<30;i++)box(p,i%3===0?edge:green,(i-14.5)*.106,.476,.339,.102,.832,.039)
  timber(p,oak,0,.969,0,3.318,.089,.718)
  timber(p,ash,0,.907,.349,3.29,.032,.031)
  const sign=graphic('cashdesk',425,115,(c,W,H)=>{
    c.fillStyle='#e8d7b2';c.fillRect(0,0,W,H)
    c.lineWidth=3;c.strokeStyle='#16352d';c.strokeRect(5,5,W-10,H-10)
    text(c,'T R E V O R   M O T T R A M',W/2,44,27,W-33,'#1c3c35','Helvetica','normal')
    text(c,'•     ROYAL TUNBRIDGE WELLS     •',W/2,83,18,W-47,'#23443a')
  })
  label(p,sign,.176,.579,.361,1.084,.288)
  light(p,0,1.73,.203,.467)
  const terminal=part(p,.43,1.017,.031,-.31)
  box(terminal,iron,0,.032,0,.328,.062,.277)
  box(terminal,dark,0,.199,0,.062,.334,.067)
  const monitor=part(terminal,0,.296,0)
  monitor.rotation.x=.16
  box(monitor,dark,0,0,0,.448,.264,.048)
  box(monitor,iron,0,0,.026,.413,.232,.009)
  print(monitor,'TREVOR MOTTRAM',0,0,.033,.322,.083,'#142125','#d8bd78')
  for(const [x,z] of [[.826,.167],[-.015,.222]]){
    const pad=part(p,x,1.021,z,x-.55)
    box(pad,dark,0,.026,0,.108,.049,.169)
    box(pad,0x5b978b,0,.052,-.033,.082,.005,.067)
    for(let i=0;i<9;i++)box(pad,i===8?green:cream,(i%3-1)*.025,.053,.019+Math.floor(i/3)*.019,.017,.006,.012)
  }
  for(let i=0;i<3;i++){
    packet(p,-1.383+i*.159,1.016,.177,11-i,.138,.186,.131)
    ware(p,-.747+i*.193,1.016,.085,i===0?'jug':'mill',i)
  }
  const pad=part(p,-.284,1.015,.178,.136)
  box(pad,0xede3bd,0,.018,0,.236,.036,.154)
  for(let j=0;j<6;j++)box(pad,dark,0,.037,.055-j*.017,.177,.003,.002)
  bar(pad,0x822525,[-.078,.04,.014],[.073,.041,.073],.004,5)
  for(let j=0;j<6;j++){
    const q=part(p,1.192+.038*j,1.018,-.039*j,.06*j-.29)
    box(q,0xb8935b,0,.141,0,.287,.28,.027)
    print(q,'TREVOR MOTTRAM',0,.145,.015,.217,.048,'#ac8952','#1c2c22')
    for(const s of [-1,1])bar(q,dark,[s*.057,.271,0],[0,.347,0],.003,5)
  }
  const rear=part(p,0,0,-.886)
  box(rear,lining,0,1.433,0,3.353,2.839,.068)
  print(rear,'INSPIRING   YOU   TO   COOK    •    SINCE   1975',0,2.37,.038,3.05,.207,'#142a28','#d7be7e')
  for(let j=0;j<3;j++){
    const y=1.218+j*.337
    timber(rear,oak,0,y-.024,.187,3.08,.047,.287)
    for(let i=0;i<9;i++){
      const x=(i-4)*.331
      if(j===1)pan(rear,x,y,.181,.132-.026*(i%3),i%4===1?3:2,i)
      else if(j===0)ware(rear,x,y,.151,i%4===1?'coffee':'pot',i)
      else saucer(rear,x,y+.145,.124,i,.14,true)
    }
  }
}
function cookroom(g){
  unit(g,3.173,-1.576,-PI/2,2.242,['plates','cartons','fruit','cartons','sauce','boxes','cartons'],14)
  unit(g,3.173,-3.854,-PI/2,2.285,['cartons','textiles','drink','drink','boxes','pot','cartons'],8)
  unit(g,3.173,-5.578,-PI/2,1.122,['plates','cartons','sauce','cartons','mill','coffee','boxes'],1)
  unit(g,2.161,-6.201,0,1.589,['cartons','sauce','cartons','jug','fruit','mill','sauce'],19)
  unit(g,-3.501,-6.201,0,2.958,['plates','boxes','sauce','coffee','coffee','cartons','mill'],11)
  unit(g,-4.873,-5.427,PI/2,1.139,['fruit','plates','fruit','jug','textiles','drink','boxes'],3)
  unit(g,-4.873,-1.276,PI/2,2.191,['cartons','plates','cartons','coffee','coffee','pot','sauce'],15)
  gondola(g,-1)
  gondola(g,1)
  till(g)
  const p=rack(g,-3.252,-1.833,-.113,1.152,.819,[.127,.484,.867],{wood:ash})
  for(const s of [-1,1]){
    const m=part(p,0,0,.203*s,s===1?0:PI)
    cartons(m,0,.127,.064,1.029,55+s)
    stockRow(m,.484,5,.964,'jug',s+3)
    stockRow(m,.867,3,.973,s===1?'sauce':'fruit',6+s)
  }
  for(const s of [-1,1]){
    const x=s*2.633
    basket(g,x,.007,-.617,.152)
    obstacle(g,x,-.617,.304,.304)
  }
}

export function mottram(parent){
  reset()
  const shop=part(parent,mottramX,0,mottramZ,mottramAngle)
  shop.name='Trevor Mottram • 33–37 The Pantiles'
  const main=part(shop,0,cookshop),middle=part(shop,0,china),bow=part(shop,0,showroom)
  outside(shop)
  structure(main,middle,bow)
  shopfront(main,middle,bow)
  cookroom(main)
  chinaRoom(middle)
  tableware(bow)
  finishFloor(main,-4.705,shopRight-.045,-6.841,.061,0)
  finishFloor(middle,-8.887,-5.55,-6.821,.016,1)
  finishFloor(bow,shopLeft+.054,-9.453,-6.841,.037,2)
  return shop
}
