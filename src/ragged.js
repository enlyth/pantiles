// The Ragged Trousers, 44 The Pantiles. The main entrance, through bar
// and rear seating fit a single narrow bay opening onto a walled patio.
import * as T from 'three'
import {bar,box,cyl,mesh,paint,random,PI,sin,cos} from './core.js'
import {masonry,brick,blockStone} from './masonry.js'
import {part,ink,brass,cast,elm,mahogany,light,lamp,timber,string} from './pubJoinery.js'
import {pin,oval} from './hattonsMaterials.js'
import {label,print,type} from './camerasGraphics.js'
import {raggedX,raggedZ,raggedWidth,raggedLevel,raggedDepth,raggedPoint,raggedYaw} from './raggedFloor.js'
import {premises,envelope,cream,green,jade,windowGlass,doorHandle,mat,radiator,exitPanel} from './raggedFit.js'
import {raggedRoom} from './raggedRoom.js'
import {raggedBar} from './raggedBar.js'
import {suspend} from './gust.js'

const wall=paint(0xede5d3,.784),pearl=paint(0xf6eddb,.423)
const dark=paint(0x172b27,.421)
function sign(g){
  // The hanging board faces pedestrians walking along the arcade.
  const q=part(g,-.084,3.655,4.116,PI/2)
  const panel=new T.Group()
  box(panel,dark,0,0,0,.735,.981,.055)
  for(const e of [-1,1]){
    bar(q,ink,[.714,.731,e*.036],[-.41,.731,e*.036],.017,7)
    bar(q,ink,[.714,.505,e*.036],[.111,.731,e*.036],.017,7)
    pin(panel,ink,e*.223,.603,0,.012,.257)
    const s=part(panel,0,0,.029*e,e>0?0:PI)
    print(s,'ragged sign',0,0,0,.7,.947,279,372,(c,w,h)=>{
      c.fillStyle='#263f3d';c.fillRect(0,0,w,h)
      c.strokeStyle='#dbc69e';c.lineWidth=2;c.strokeRect(11,11,w-22,h-22)
      c.save();c.translate(w/2,75)
      for(let k=0;k<7;k++){
        c.beginPath();c.ellipse(0,-24,11,18,.052,0,PI*2);c.stroke()
        c.rotate(PI*2/7)
      }
      c.restore()
      for(const [word,y,size] of [['THE',146,25],['RAGGED',184,34],['TROUSERS',226,34],
        ['BRASSERIE   •   BAR',271,18],['44',324,46]]){
        type(c,word,w/2,y,size,'#f2e8d9',w*.862,'Georgia','bold')
      }
    })
  }
  suspend(q,panel,.731,PI/2)
}
function lantern(g,x){
  const q=part(g,x,2.139,.131)
  box(q,ink,0,0,0,.097,.193,.061)
  bar(q,ink,[0,-.077,.018],[0,-.167,.129],.016)
  const p=part(q,0,.01,.12,.781)
  for(const k of [-1,1]){
    for(const s of [-1,1])bar(p,cast,[k*.073,-.139,s*.073],[k*.097,.149,s*.097],.009,5)
    box(p,cast,0,k*.146,0,.19+.035*k,.034,.19+.035*k)
  }
  cyl(p,ink,0,.19,0,.157,.041,.069,4)
  oval(p,brass,0,.236,0,.018,.024,.019,true)
  pin(p,lamp,0,-.029,0,.036,.153)
  light(q,0,-.168,.247,.354)
}
function sash(g,x,w,b,h,cols,rows,z=0){
  const y=b+h/2,q=part(g,x,y,z)
  windowGlass(q,0,0,-.01,w,h)
  for(const e of [-1,1]){
    box(q,cream,0,e*h/2,0,w+.086,.079,.136)
    box(q,cream,e*w/2,0,0,.081,h,.155)
    box(q,pearl,e*(w/2+.049),0,.035,.023,h+.154,.059)
  }
  for(let i=1;i<cols;i++)box(q,pearl,(i/cols-.5)*w,0,-.007,.023,h,.048)
  for(let i=1;i<rows;i++){
    const cross=i===rows/2
    box(q,cream,0,(i/rows-.5)*h,0,w,cross?.069:.024,cross?.103:.043)
  }
  timber(q,elm,0,-h/2-.053,.018,w+.127,.049,.252)
  box(q,pearl,0,h/2+.063,.013,w+.169,.05,.177)
  for(const e of [-1,1])box(q,brass,.211*e,.035,-.053,.072,.018,.033)
}
function notice(g,x){
  const q=part(g,x,1.519,.144)
  timber(q,mahogany,0,0,0,.29,.628,.045)
  print(q,'ragged notice'+x,0,0,.024,.247,.596,152,353,(c,w,h)=>{
    c.fillStyle='#f7eacf';c.fillRect(0,0,w,h)
    type(c,'The Ragged',76,26,19,'#19332b',w*.86,'Georgia')
    type(c,'Trousers',76,48,18,'#19332b',w*.86,'Georgia')
    const r=random(271)
    for(const [i,heading] of (x<0?['Lunch','Sunday roast','Pudding']:['Local ales','Wines','Spirits']).entries()){
      type(c,heading,76,81+i*90,14,'#6d261b',126,'Georgia','bold')
      for(let j=0;j<5;j++){
        c.fillStyle='#594f3c';c.fillRect(14,96+90*i+11*j,63+r()*34,2)
        c.fillRect(122,96+90*i+11*j,13,2)
      }
    }
  })
}
function entrance(room){
  const {g,width:w,solid}=room
  for(const s of [-1,1]){
    const x=s*1.471
    solid(s*1.445,-.041,w/2-.569,.398)
    box(g,jade,x,.227,-.051,1.703,1.238,.249)
    box(g,green,x,.428,-.181,1.683,.822,.038)
    for(const [u,d] of [[.756,.331],[2.174,.265]])box(g,jade,u*s,1.943,-.059,d,2.453,.246)
    for(const [y,h] of [[2.991,.259],[3.092,.142]])box(g,jade,x,y,-.029,1.719,h,.314)
    box(g,dark,x,.066,.079,1.711,.177,.084)
    box(g,green,x,.25,.073,1.657,.021,.026)
    sash(g,x,1.169,.847,2.045,4,4,.078)
    lantern(g,s*.772)
    notice(g,s*.772)
    radiator(part(g,x,0,-.167,PI),0,.414,1.122,.558)
    solid(x,-.218,1.181,.248)
  }
  // Timber porch, folded outer leaves and the open white inner door.
  for(const s of [-1,1]){
    const x=s*.574
    box(g,cream,x,1.46,-.021,.116,3.054,.273)
    box(g,pearl,x,2.891,.082,.206,.132,.256)
    for(const j of [0,1,2])box(g,cream,x,2.912+.048*j,.086,.261+.044*j,.037,.238)
    box(g,cream,.578*s,1.449,-.532,.11,2.959,.852)
    box(g,green,.523*s,1.183,-.413,.042,2.355,.557)
    box(g,jade,.496*s,.45,-.413,.023,.564,.429)
    box(g,glassPane,.498*s,1.516,-.411,.024,.861,.387)
    for(const y of [.822,2.032,2.2])box(g,jade,.485*s,y,-.407,.014,.022,.428)
    box(g,cream,.503*s,1.319,-.883,.143,2.669,.158)
    solid(.571*s,-.437,.204,1.131)
  }
  box(g,cream,0,3,-.214,1.318,.276,.753)
  box(g,cream,0,2.456,-.044,1.142,.118,.244)
  windowGlass(g,0,2.681,.042,1.092,.423)
  box(g,cream,0,2.76,-.496,1.18,.659,.771)
  box(g,cream,0,2.411,-.881,1.178,.182,.207)
  box(g,cream,0,2.332,-.428,1.018,.067,.921)
  box(g,dark,0,2.672,.05,.235,.148,.034)
  label(g,'44',0,2.676,.068,.186,.129,null,'#f9ede1','bold','Georgia')
  const q=part(g,-.446,0,-1.364,-PI/2)
  solid(-.467,-1.364,.983,.181,-PI/2)
  for(const e of [-1,1])box(q,pearl,e*.384,1.151,0,.094,2.302,.053)
  for(const [y,h] of [[.407,.827],[1.698,.115],[2.191,.224]])box(q,pearl,0,y,0,.707,h,.051)
  windowGlass(q,0,1.241,0,.695,.839)
  windowGlass(q,0,1.919,0,.689,.359)
  for(const e of [-1,1])box(q,cream,0,.411,e*.027,.553,.557,.022)
  box(q,brass,0,.069,.039,.821,.086,.013)
  doorHandle(q,-.367,1.029,.027)
  pin(q,brass,.372,.964,-.028,.036,.069,true)
  for(const e of [-1,1])pin(q,steelHinge,.435,1.196+e*.881,-.03,.012,.09)
  exitPanel(part(g,0,0,-.989,PI),0,2.564,0)
  mat(room,0,.774,.915,-1.274)
  sign(g)
}
const glassPane=paint(0x384a45,.218,.704),steelHinge=paint(0x8a846e,.274,.718)
function ivy(g){
  const shape=new T.OctahedronGeometry(1)
  const r=random(7164)
  for(let k=0;k<12;k++){
    const x=(k-5.5)*.376,h=.63+r()*1.41
    const u=x+.13*(r()-.5)
    bar(g,0x474637,[x,2.632,.103],[u,2.623-h,.138],.008,5)
    for(let j=0;j<12;j++){
      const y=2.642-h*r(),v=.114+.132*r(),w=.075+.081*r()
      const f=mesh(g,shape,[0x485428,0x414f2d,0x366238,0x839647][j%4],x+.398*(r()-.5),y,v,.78*r())
      f.rotation.z=r()*2-1;f.scale.set(w,.087+.094*r(),.038)
    }
  }
}
function rearPatio(room){
  const {g,width:w,depth:d,solid}=room
  const back=part(g,0,0,-d+.179)
  solid(0,-d+.102,w,.369)
  for(const [x,W] of [[-.664,2.994],[1.998,.393]]){
    box(back,green,x,.285,-.051,W,1.24,.188)
    box(back,wall,x,2.82,-.051,W,.823,.188)
  }
  for(const x of [-2.075,.711,1.949])box(back,wall,x,1.746,-.044,.285,2.211,.178)
  box(back,wall,0,2.94,-.055,w,.702,.182)
  sash(back,-.714,2.586,.935,1.545,3,2,.067)
  radiator(back,-.66,.474,2.331,.657)
  solid(-.67,-d+.245,2.538,.289)
  string(back,[-2.038,.959,.186],[.63,.962,.186],.105)
  const door=part(back,1.348,0,0)
  for(const s of [-1,1])box(door,cream,.452*s,1.297,.023,.105,2.591,.147)
  for(const [y,h] of [[.371,.749],[2.131,.097],[2.572,.091]])box(door,cream,0,y,.006,.911,h,.141)
  windowGlass(door,0,1.417,0,.842,1.385)
  windowGlass(door,0,2.351,0,.864,.392)
  box(door,green,0,.359,.082,.598,.526,.037)
  doorHandle(door,.374,1.047,.102)
  label(door,'CLOSED',0,1.526,.054,.342,.103,'#233a31','#fff8eb','bold','Georgia')
  for(const u of [-.11,.11])bar(door,brass,[u,1.569,.051],[0,2.11,.035],.002,4)
  exitPanel(door,0,2.74,.068)
  // Beyond the glass, real geometry for the strip of yard, its stairs
  // and garden door. The road beyond the top landing is out of sight.
  const patio=part(back,0,0,-3.915)
  masonry(patio,blockStone,0,-.119,1.942,w+.06,.194,4.057,2.135)
  for(const e of [-1,1])masonry(patio,brick,e*2.258,1.706,1.949,.218,3.99,4.191)
  masonry(patio,brick,0,1.231,-.076,4.64,2.979,.218)
  masonry(patio,blockStone,0,2.689,-.044,4.682,.126,.29)
  for(let j=0;j<15;j++)box(patio,j%3?jade:green,.311*(j-7),3.597,-.061,.307,1.865,.058)
  for(const y of [2.781,3.896,4.54])box(patio,jade,0,y,.009,4.682,.097,.163)
  ivy(patio)
  const steps=part(patio,1.441,0,0)
  pin(steps,ink,-.483,1.986,.487,.021,1.042)
  for(let i=0;i<8;i++){
    const y=i*.192+.157
    masonry(steps,blockStone,0,y/2-.017,2.564-.29*i,1.062,y+.034,.311)
    box(steps,0xd4c8ab,0,y-.014,2.709-.29*i,1.082,.037,.043)
    if(i%2===0)pin(steps,ink,-.483,y+.483,2.584-.29*i,.021,.981)
  }
  bar(steps,ink,[-.483,1.068,2.633],[-.483,2.497,.488],.03,8)
  masonry(steps,blockStone,0,.697,.293,1.081,1.599,.571)
  for(let i=0;i<10;i++)timber(steps,elm,(i-4.5)*.115,2.437,.353,.112,1.883,.045,0,i)
  for(const y of [1.618,3.216])timber(steps,mahogany,0,y,.388,1.156,.114,.075)
  bar(steps,cast,[-.54,1.668,.434],[.54,3.197,.434],.037)
  pin(steps,brass,-.438,2.336,.434,.058,.066,true)
  for(const x of [-1.549,-.769,.096]){
    cyl(patio,0x985331,x,.222,.566,.196,.264,.449,13)
    pin(patio,0x462f23,x,.451,.57,.238,.042)
    for(let j=0;j<8;j++){
      oval(patio,[0x495e31,0x54773b,0x827e45][j%3],x+.141*sin(2.4*j),.618+.109*cos(3.1*j),
        .569+.144*cos(2.4*j),.144,.238,.112,true)
    }
  }
  string(patio,[-2.143,2.813,1.465],[2.146,2.796,1.505],.398)
}
export function ragged(g){
  const room=premises(g,raggedX,raggedZ,raggedWidth,raggedDepth,raggedLevel,raggedYaw,raggedPoint)
  envelope(room,green,0xf0e8d2,cream)
  entrance(room)
  rearPatio(room)
  raggedRoom(room)
  raggedBar(room)
  room.finish()
  return room.g
}
