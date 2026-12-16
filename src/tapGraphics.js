// Hand-lettered drinks boards, pump clips, print and beer mats. Independent
// illustrations share the pub's small atlas and the same sixteen tap IDs.
import * as T from 'three'
import {PI,box,cyl,mesh,random} from './core.js'
import {art,text,part,label,brass,timber,fumed} from './pubJoinery.js'

export const taps=[
  ['Marmalade','IPA','4.5','6.25','#ed7027'],
  ['Born Sippy','Lager','5.5','6.50','#7655ae'],
  ['Now in a Minute','Welsh Red','4.2','6.10','#bc301e'],
  ['Stouty McStout Face','Stout','4.5','6.00','#3a3537'],
  ['Hair of the Dog','APA','4','6.00','#b65290'],
  ['Third Eye Blind','East Coast Pale','3.8','5.80','#689d5e'],
  ['Apollo Galaxy','NEIPA','6.8','7.00','#264856'],
  ['Bramble Tart','Blackberry Sour','5.5','6.75','#ab3157'],
  ['Yma O Hyd','Black IPA','5.5','6.65','#dc7325'],
  ['Bara Brith','Spiced Ale','4.3','6.30','#a82a21'],
  ['All Golds','NZ Golden Ale','4.3','5.50','#815e2f'],
  ['Underworld','Black Kölsch','5.1','6.50','#28564e'],
  ['Ticket to Rye','Rye IPA','5.5','6.50','#927f5b'],
  ['Great Scott','Extra Pale','6.7','6.65','#217098'],
  ['Uncommon Ground','Coffee Stout','4.5','6.30','#632f32'],
  ['Class Act','Belgian Ale','5','6.60','#be9f35']
]
function disk(c,x,y,r,fill){
  c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()
}
function dog(c,x,y,r){
  c.save();c.translate(x,y);c.scale(r/100,r/100)
  c.lineCap=c.lineJoin='round'
  function shape(color,width,path){
    const p=new Path2D(path)
    c.strokeStyle='#171820';c.lineWidth=width
    c.fillStyle=color;c.fill(p);if(width)c.stroke(p)
  }
  shape('#dc7327',7,'M-76 -60 L-81 -97 Q-54 -90 -39 -69 Q-2 -86 34 -71 L77 -99 Q88 -71 73 -37 Q92 -16 71 23 L80 49 L56 47 Q49 82 8 88 Q-30 93 -53 58 Q-85 61 -88 32 L-75 8 Q-89 -11 -76 -60Z')
  shape('#6d2c25',0,'M48 -59 L72 -85 L65 -46 Z M-67 -50 L-71 -83 L-49 -62Z')
  for(const k of [-1,1]){
    c.save();c.scale(k,1)
    shape('#fff3d9',5,'M7 -21 Q39 -26 52 -46 Q54 -6 32 -4 Q13 -1 7 -21Z')
    disk(c,23,-14,9,'#54241f');disk(c,22,-16,6,'#161718');disk(c,21,-19,2.3,'white')
    c.restore()
  }
  shape('#14171c',5,'M-57 16 Q-10 40 47 14 Q56 61 13 68 Q-41 75 -57 16Z')
  for(let i=0;i<6;i++){
    c.save();c.translate(i*13-39,27-Math.pow(i-2.5,2)*1.2)
    shape('#fff9dd',2,'M-7 0 L6 0 L0 12Z');c.restore()
  }
  shape('#d33a35',4,'M-31 53 Q-3 38 8 52 Q-8 111 -36 89 Q-48 79 -31 53Z')
  shape('#f4e6c9',4,'M-11 19 Q-54 34 -58 15 Q-60 -4 -28 -4 Q1 -10 25 3 Q41 16 26 23 Q12 31 -11 19Z')
  shape('#161920',3,'M-32 -1 Q-30 -10 -3 -9 Q17 -8 6 6 L-10 17 Q-19 16 -32 -1Z')
  for(const k of [-42,-33,10,18])disk(c,k,13-3*(k%3),2.1,'#43342c')
  c.restore()
}
function slate(c,w,h){
  const r=random(w*7+h)
  c.fillStyle='#222426';c.fillRect(0,0,w,h)
  for(let i=0;i<180;i++){
    c.strokeStyle=i%2?'rgba(255,239,202,.023)':'rgba(0,0,0,.036)'
    const y=r()*h,x=r()*w,u=.4*w*r()
    c.lineWidth=.7+r()*13
    c.beginPath();c.moveTo(x-u,y+9);c.quadraticCurveTo(x+7,y-6,x+u,y);c.stroke()
  }
}
function chalk(c,s,x,y,h,w,color='#fffbdf'){
  c.save();c.translate(x,y);c.transform(1,-.02,-.048,1,0,0)
  c.textAlign='left';c.textBaseline='middle'
  c.font=h+'px "Chalkboard SE","Comic Sans MS",Arial'
  c.fillStyle=color
  const scale=Math.min(.72,w/c.measureText(s).width)
  c.scale(scale,1)
  const r=random(y*19+s.length)
  for(const ch of s){
    c.save();c.rotate((r()-.5)*.06)
    c.globalAlpha=.84+.16*r();c.fillText(ch,0,h*(r()-.5)*.055)
    c.restore();c.translate(c.measureText(ch).width,0)
  }
  c.restore()
}
export function menuBoard(p,x,y,z,index,w=.655,h=.523){
  const q=part(p,x,y,z)
  timber(q,fumed,0,0,0,w,h,.047,0,index)
  const tile=art('mad-menu'+index,444,352,(c,W,H)=>{
    slate(c,W,H)
    taps.slice(index*4,index*4+4).forEach(([name,style,abv,price],j)=>{
      const s=(name+'  – '+style).toUpperCase(),y=53+j*65
      chalk(c,s,18,y,40,293)
      chalk(c,abv+'%',319,y,34,51,'#b9f1d7')
      chalk(c,'£'+price,376,y,32,57)
    })
    chalk(c,['BREWED IN WALES','ALL BEERS ARE VEGAN','IECHYD DA !','ASK FOR A TASTER'][index],18,310,24,345,'#b5d2ec')
  })
  label(q,tile,0,0,.025,w-.039,h-.039)
  for(const s of [-1,1])for(const a of [-1,1])
    cyl(q,brass,s*(w/2-.039),a*(h/2-.031),.026,.0045,.0045,.004,6).rotation.x=PI/2
}
export function doorway(p){
  const mat=art('mad-door-mat',364,207,(c,w,h)=>{
    const r=random(187)
    c.fillStyle='#382e29';c.fillRect(0,0,w,h)
    for(let j=0;j<7200;j++){
      c.fillStyle=r()>.5?'rgba(255,225,196,.136)':'rgba(0,0,0,.26)'
      c.fillRect(w*r(),h*r(),r()*2,2+r()*4)
    }
    c.strokeStyle='#876643';c.lineWidth=4;c.strokeRect(9,9,w-18,h-18)
    text(c,'MAD DOG',182,79,69,294,'#d8b680','Arial')
    text(c,'B R E W E R Y  C O .',182,138,29,269,'#d2b182','Arial')
  })
  box(p,0x262322,.899,-.458,-.563,1.136,.011,.686)
  label(p,mat,.899,-.451,-.563,1.101,.658).rotation.x=-PI/2
  const exit=art('tap-exit',188,74,(c,w,h)=>{
    c.fillStyle='#22744e';c.fillRect(0,0,w,h)
    text(c,'EXIT    ↓',w/2,h/2,42,155,'#ffffff','Arial')
  })
  box(p,0xe8e1d6,.899,1.855,-.236,.366,.136,.091)
  label(p,exit,.899,1.855,-.285,.333,.119).rotation.y=PI
}
export function terraceBoard(q){
  const tile=art('mad-terrace',704,869,(c,w,h)=>{
    slate(c,w,h)
    chalk(c,'MAD DOG  BREWERY  TAPROOM',39,72,53,555)
    dog(c,638,59,38)
    for(let i=0;i<16;i++){
      const [name,style,abv]=taps[i],x=i<8?29:364,y=159+i%8*43
      chalk(c,(name+' – '+style).toUpperCase(),x,y,29,248)
      chalk(c,abv+'%',x+257,y,24,47,'#94dabb')
    }
    chalk(c,'CHARINGTON’S PRIVATE BIN    ~    THISTLY CROSS WHISKY CASK',26,531,27,637)
    for(const [i,s] of ['Picpoul de Pinet','Sauvignon Blanc','Côtes de Provence Rosé','Merlot','Pinot Noir','Prosecco'].entries())
      chalk(c,s,41,602+i*36,27,236)
    chalk(c,'COMING UP',401,608,35,204)
    chalk(c,'THURSDAY    ~   PUB QUIZ',368,682,30,289)
    chalk(c,'LIVE MUSIC AND OPEN MIC',368,732,30,271)
    chalk(c,'FOLLOW  @MADDOGBREWCO',368,784,26,267,'#b5d2ec')
    c.strokeStyle='#32ac79';c.lineWidth=6
    c.beginPath();c.moveTo(303,830);c.bezierCurveTo(234,733,394,692,289,606);c.quadraticCurveTo(355,577,344,649);c.stroke()
    c.beginPath();c.moveTo(655,684);c.quadraticCurveTo(659,614,624,600);c.stroke()
    for(let i=0;i<6;i++)disk(c,624+15*Math.cos(i*PI/3),600+15*Math.sin(i*PI/3),12,'#efdb74')
    disk(c,624,600,9,'#e2962c')
  })
  timber(q,fumed,2.065,.752,.018,.744,.917,.04)
  label(q,tile,2.065,.752,.041,.734,.903)
}
const discs=new Map()
export function emblem(p,x,y,z,r,index=-1){
  if(!discs.has(index)){
    const n=index<0?336:144
    const tile=art('mad-clip'+index,n,n,(c,w)=>{
      const t=index<0?['MAD DOG','BREWERY CO.','','','#fff6e5']:taps[index]
      const paper=index<0?'#111b1e':'#fff5da'
      c.fillStyle=t[4];c.fillRect(0,0,w,w)
      c.strokeStyle=paper;c.lineWidth=w*.016
      c.beginPath();c.arc(w*.5,w*.5,w*.469,0,2*PI);c.stroke()
      text(c,t[0].toUpperCase(),w*.5,w*.231,w*.122,w*.684,paper,'Arial')
      dog(c,w*.5,w*.493,w*.196)
      text(c,t[1].toUpperCase(),w*.5,w*.765,w*.103,w*.636,paper,'Arial')
      if(index>=0)text(c,t[2]+'%',w*.5,w*.862,w*.071,w*.377,paper,'Arial')
    })
    const geo=new T.CircleGeometry(1,32),uv=geo.attributes.uv,t=tile.geo.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,t.getX(0)+(t.getX(1)-t.getX(0))*uv.getX(i),t.getY(2)+(t.getY(0)-t.getY(2))*uv.getY(i))
    discs.set(index,{geo,m:tile.m})
  }
  const {geo,m}=discs.get(index)
  const o=mesh(p,geo,m,x,y,z)
  o.scale.setScalar(r)
  return o
}
export function flyer(index){
  return art('mad-print'+index,216,296,(c,w,h)=>{
    const [name,l2,l3,bg,ink]=[
      ['OPEN MIC','LIVE AT THE TAP','THURSDAYS   /   8 PM','#17474e','#f1ce87'],
      ['MARMALADE','INDIA PALE ALE','MAD DOG   •   CARDIFF','#d84b29','#ffedba'],
      ['PUB QUIZ','JOIN US DOWNSTAIRS','BRING YOUR TEAM','#592e42','#f6dfca'],
      ['THE PANTILES','JAZZ ON THE BANDSTAND','ROYAL TUNBRIDGE WELLS','#30365e','#e5d8a2'],
      ['BORN SIPPY','BREWED IN WALES','LAGER    /    5.5%','#635294','#f6efca']
    ][index]
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(9,9,w-18,h-18)
    text(c,name,108,42,36,183,ink,'Arial')
    if(index===3||index===0){
      for(let j=0;j<7;j++){
        c.fillStyle=j%2===1?ink:'#c45734'
        c.beginPath();c.moveTo(108,142);c.lineTo(33+j*23,82);c.lineTo(52+j*23,82);c.fill()
      }
      disk(c,108,151,61,'#161a21')
      for(let j=0;j<4;j++){
        c.strokeStyle='#5a5357';c.lineWidth=1;c.beginPath();c.arc(108,151,34+j*5,0,PI*2);c.stroke()
      }
      disk(c,108,151,20,ink);disk(c,108,151,5,bg)
    }else if(index===2){
      disk(c,108,142,66,ink)
      disk(c,108,142,58,bg)
      text(c,'?',108,151,109,88,ink,'Georgia')
      for(const x of [29,186])text(c,'✧',x,143,21,21,ink)
    }else dog(c,108,141,68)
    text(c,l2,108,234,23,164,ink,'Arial')
    text(c,l3,108,264,15,178,ink,'Arial')
  })
}
