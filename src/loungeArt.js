// Original printed ephemera. The notices use genres, rather than specific
// bookings, so that visitors never encounter a fictional line-up or date.
import {PI,box,bar,random} from './core.js'
import {ink,brass,part,light,bulb,timber,fumed} from './pubJoinery.js'
import {print,type} from './camerasGraphics.js'

const paper='#f5ead0',night='#19171d',gold='#d6ae6c'
const palettes=[
  [night,paper,'#df6640','JAZZ','QUARTET'],
  ['#302134','#eac689','#ac4f74','LATE','LOUNGE'],
  ['#1f3538','#f5e8be','#e7945a','ACOUSTIC','SESSIONS'],
  ['#241f29','#e7b370','#438ba7','BLUES','& SOUL'],
  ['#d49b5a','#2b2426','#9e3529','VINYL','NIGHTS'],
  ['#ded3bc','#263348','#b54d44','SWING','CLUB']
]
function disk(c,x,y,r,f){
  c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
}
function paperStock(c,w,h){
  const rng=random(143)
  for(let i=0;i<9754;i++){
    c.fillStyle=rng()<.3?'#0502061f':'#fff5b817'
    c.fillRect(rng()*w,rng()*h,.42+rng()*1.2,1.1+rng()*1.9)
  }
}
function playbill(c,w,h,id){
  const [bg,txt,accent,a,b]=palettes[id%palettes.length]
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  c.strokeStyle=txt;c.lineWidth=2;c.strokeRect(11,11,w-22,h-22);c.strokeRect(16,16,w-32,h-32)
  type(c,'THE   GREY   LADY',w/2,42,22,txt,w-58,'Georgia','bold')
  type(c,'T U N B R I D G E    W E L L S',w/2,65,10,txt,w-70)
  c.save();c.translate(w/2,193);c.rotate(id%2?-.317:.287)
  disk(c,0,0,103,accent)
  c.beginPath();c.arc(0,0,103,0,PI*2);c.clip()
  if(id%3===0){
    for(let k=-11;k<=11;k++){
      c.fillStyle=k&1?bg:txt;c.fillRect(k*10-1,-113,3,230)
    }
    c.rotate(.414)
    for(let j=0;j<6;j++){
      const x=-54+j*20
      c.fillStyle=accent;c.fillRect(x,-86,18,172)
      disk(c,x+9,-86,9,accent);disk(c,x+9,86,9,accent)
      c.fillStyle=bg;c.fillRect(x+1,-77,16,155)
      disk(c,x+9,-77,8,bg);disk(c,x+9,78,8,bg)
    }
    for(let j=0;j<12;j++){
      c.fillStyle=txt;c.fillRect(-52,j*12-68,113,3)
    }
    c.fillStyle=accent;c.fillRect(-51,12,111,17)
  }else if(id%3===1){
    for(let i=0;i<11;i++){
      disk(c,0,0,94-i*5,i%2?accent:bg)
    }
    disk(c,0,0,42,txt);disk(c,0,0,8,bg)
    c.fillStyle=txt;c.fillRect(44,-100,7,95)
    c.rotate(.531);c.fillRect(37,-32,8,65);c.fillRect(31,24,21,32)
  }else{
    c.rotate(.53)
    for(let i=0;i<9;i++){
      c.fillStyle=txt;c.fillRect(-108+i*25,-101,23,221)
      if(i!==0&&i!==3&&i!==7){c.fillStyle=bg;c.fillRect(-116+i*25,-102,16,121)}
    }
    disk(c,-2,51,23,accent)
  }
  c.restore()
  type(c,a,w/2,348,71,txt,w-48,'Arial','900')
  type(c,b,w/2,396,47,accent,w-54,'Georgia','italic bold')
  type(c,'M U S I C   L O U N G E   •   U P S T A I R S',w/2,442,12,txt,w-49)
  type(c,'70 – 72    T H E    P A N T I L E S',w/2,463,10,txt,w-46)
  paperStock(c,w,h)
}
export function bill(g,x,y,z,w,id,bare=false){
  const h=w*1.42
  if(!bare){
    box(g,fumed,x,y,z+.019,w+.12,h+.12,.042)
    box(g,brass,x,y,z+.041,w+.083,h+.083,.009)
    box(g,ink,x,y,z+.046,w+.076,h+.076,.008)
    box(g,0xe4dcca,x,y,z+.052,w+.059,h+.059,.006)
  }
  print(g,'lounge poster '+id,x,y,z+(bare?.001:.056),w,h,344,489,(c,W,H)=>playbill(c,W,H,id))
}
export function logo(g,x,y,z,w,h,reverse=false){
  print(g,'grey lady '+reverse+String(w),x,y,z,w,h,772,Math.round(772*h/w),(c,W,H)=>{
    const fg=reverse?night:paper,bg=reverse?'#efece1':night
    c.fillStyle=bg;c.fillRect(0,0,W,H)
    const line=reverse?'#795f43':gold
    type(c,'the  grey  lady',W/2,H*.385,H*.667,fg,W*.749,'Georgia','italic')
    type(c,'M  U  S  I  C      L  O  U  N  G  E',W/2,H*.823,H*.117,line,W*.44,'Arial','bold')
    c.fillStyle=line
    for(const s of [-1,1])for(const t of [0,1])c.fillRect(W*(s<0?.043:.768),H*.812+t*4,W*.189,t?1.1:1.93)
    paperStock(c,W,H)
  })
}
export function pictureLight(g,x,y,z){
  const q=part(g,x,y,z)
  box(q,brass,0,0,.029,.082,.09,.038)
  bar(q,ink,[0,0,.038],[0,.057,.179],.009)
  bar(q,brass,[-.106,.032,.182],[.106,.032,.182],.031,12)
  bulb(q,0,.006,.177,.012)
  light(q,0,-.084,.239,.625)
}
export function wayfinding(g,x,y,z){
  timber(g,fumed,x,y,z,.986,.642,.085)
  box(g,brass,x,y,z+.041,.954,.608,.017)
  print(g,'lounge this way',x,y,z+.052,.93,.58,472,295,(c,w,h)=>{
    c.fillStyle=night;c.fillRect(0,0,w,h)
    type(c,'the grey lady',w/2,73,63,paper,w-62,'Georgia','italic')
    type(c,'M U S I C     L O U N G E',w/2,134,21,gold,w-122,'Arial','bold')
    c.strokeStyle=paper;c.lineWidth=10
    c.beginPath();c.moveTo(322,213);c.lineTo(154,213);c.moveTo(201,171);c.lineTo(150,213);c.lineTo(201,254);c.stroke()
    paperStock(c,w,h)
  })
}
