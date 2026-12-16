// Original small prints, chalk lettering and tabletop cards in the bar.
// The gallery wall borrows the colours and proportions of the pub photos.
import {box,random,PI,sin} from './core.js'
import {part,brass,timber,fumed,elm} from './pubJoinery.js'
import {print,type,label,photograph} from './camerasGraphics.js'
import {cream,mirror} from './raggedFit.js'

const gold='#d4a764',bone='#ede8d8'
export function frame(g,x,y,w,h,m=fumed){
  const q=part(g,x,y,0)
  box(q,m,0,0,.012,w,h,.024)
  const d=Math.min(.044,w*.072)
  for(const s of [-1,1]){
    timber(q,m,(w-d)*s/2,0,.036,d,h,.031)
    timber(q,m,0,(h-d)*s/2,.036,w-d,d,.031)
    box(q,brass,s*(w/2-d),0,.031,.006,h-2*d,.009)
    box(q,brass,0,s*(h/2-d),.031,w-2*d,.006,.009)
  }
  return q
}
function star(c,x,y,r){
  c.beginPath();c.moveTo(x,y-r)
  c.lineTo(x+r*.229,y-r*.233);c.lineTo(x+r,y);c.lineTo(x+r*.224,y+r*.287)
  c.lineTo(x,y+r);c.lineTo(x-r*.241,y+r*.244);c.lineTo(x-r,y);c.lineTo(x-r*.21,y-r*.231)
  c.closePath();c.fill()
}
function songbird(c,W,H){
  const r=random(351)
  c.fillStyle='#f0e4c9';c.fillRect(0,0,W,H)
  c.strokeStyle='#1b1a20';c.lineWidth=4;c.lineCap='round'
  c.fillStyle='#e0a18c';c.beginPath();c.arc(155,205,135,0,2*PI);c.fill()
  c.fillStyle='#272127'
  for(let i=0;i<11;i++)star(c,38+234*r(),32+227*r(),6+r()*12)
  c.beginPath();c.moveTo(0,332)
  c.bezierCurveTo(122,367,205,335,308,283);c.stroke()
  c.lineWidth=2
  for(let i=0;i<7;i++){
    const x=202+14*i,y=342-i*8
    c.beginPath();c.ellipse(x,y,22,7,.767,0,2*PI);c.stroke()
  }
  c.lineWidth=5
  c.beginPath();c.moveTo(9,303);c.quadraticCurveTo(100,236,145,158)
  c.bezierCurveTo(176,91,233,97,252,148);c.lineTo(284,163);c.lineTo(249,166)
  c.bezierCurveTo(233,283,145,332,81,275);c.closePath();c.fill();c.stroke()
  c.fillStyle='#be3f39';c.beginPath();c.ellipse(186,229,46,72,.681,0,2*PI);c.fill();c.stroke()
  c.fillStyle='#f7e4c8';c.beginPath();c.arc(214,138,8,0,PI*2);c.fill()
  c.beginPath();c.moveTo(185,228);c.lineTo(176,337);c.moveTo(148,251);c.lineTo(125,346);c.stroke()
  for(let i=0;i<5;i++){
    c.save();c.translate(142-11*i,193+14*i);c.rotate(-.66)
    c.beginPath();c.ellipse(0,0,47,13,0,0,PI*2);c.fill();c.stroke();c.restore()
  }
  c.fillStyle='#a63635';c.fillRect(0,394,W,H-394)
  type(c,'S O N G B I R D',W/2,426,31,bone,261,'Georgia','bold')
  type(c,'T U N B R I D G E   W E L L S',W/2,463,15,bone,223,'Georgia')
}
function coast(c,W,H){
  c.fillStyle='#c9d7d0';c.fillRect(0,0,W,H)
  c.fillStyle='#e56642';c.beginPath();c.arc(201,105,61,0,PI*2);c.fill()
  for(const [i,tone] of ['#738990','#495754','#173032'].entries()){
    c.fillStyle=tone;c.beginPath();c.moveTo(0,190+80*i)
    for(let j=0;j<=17;j++)c.lineTo(j*20,176+i*75+24*sin(j*.43-.78*i))
    c.lineTo(W,H);c.lineTo(0,H);c.fill()
  }
  c.strokeStyle='#f4d99c';c.lineWidth=4
  c.beginPath();c.moveTo(0,236);c.lineTo(W,208);c.stroke()
  for(let i=0;i<6;i++){
    c.fillStyle='#e8c88b';c.fillRect(28+42*i,179-4*i,36,34)
    c.fillStyle='#28302b';c.fillRect(25+42*i,166-4*i,43,16)
    c.fillRect(33+42*i,186-4*i,9,14)
  }
  type(c,'THE WEALD',W/2,H-77,31,bone,263,'Georgia','bold')
  type(c,'K E N T   •   E N G L A N D',W/2,H-41,17,gold,213,'Georgia')
}
export function gallery(g,x,y,w,h,id){
  const f=frame(g,x,y,w,h,id%3?fumed:elm)
  if(id===8||id===9){
    print(f,'ragged linocut '+id,0,0,.027,w-.058,h-.061,302,496,id===8?songbird:coast)
  }else if(id===10){
    box(f,mirror,0,0,.023,w-.061,h-.061,.013)
  }else{
    box(f,cream,0,0,.027,w-.058,h-.065,.008)
    photograph(f,0,.008,.034,w-.118,h-.124,id,false)
  }
}
const dishes=[['SMALL PLATES',['Sourdough & butter','Garlic prawns','Fried olives','Mussels']],
  ['FROM THE GRILL',['Ragged burger','Grilled squash','Half chicken','Steak for two']],
  ['SUNDAY LUNCH',['Sirloin of beef','Porchetta','Hispi cabbage','Cauliflower cheese']]]
export function chalkboard(g,x,y,w,h,small=false){
  const f=frame(g,x,y,w,h,elm)
  const r=random(264)
  print(f,'ragged chalk '+small,0,0,.028,w-.061,h-.067,small?293:734,small?459:358,(c,W,H)=>{
    c.fillStyle='#232a27';c.fillRect(0,0,W,H)
    for(let i=0;i<5400;i++){
      c.fillStyle=r()>.526?'#ffffff0b':'#00000012'
      c.fillRect(r()*W,r()*H,1+r()*8,1+r())
    }
    const title=small?'At the pumps':'Today’s Specials'
    type(c,title,W/2,48,small?41:56,bone,W*.754,'Georgia','italic')
    c.strokeStyle=gold;c.lineWidth=2.21
    c.beginPath();c.moveTo(W*.119,76);c.lineTo(W*.889,74);c.stroke()
    if(small){
      for(const [i,v] of ['Long Man','Best Bitter','Fonthill','Good Morning Captain','Fonthill','Creedence'].entries()){
        const red=i%2===0
        type(c,v,W/2,115+Math.floor(i/2)*101+(i%2)*43,red?33:26,red?'#eeb37b':bone,W*.881,'Georgia',red?'bold':'italic')
      }
      type(c,'LOCAL CASK ALES',W/2,422,19,'#a7c2a9',W*.861,'Georgia','bold')
    }else{
      for(const [i,[name,items]] of dishes.entries()){
        const x=(i+.5)*W/3
        type(c,name,x,115,22,gold,W*.29,'Georgia','bold')
        for(const [j,word] of items.entries()){
          c.save();c.translate(x,158+j*39+r()*3);c.rotate(.018*(r()-.5))
          type(c,word,0,0,25,bone,W*.297,'Georgia','italic');c.restore()
        }
      }
      type(c,'Sticky toffee pudding    •    Local ice cream',W/2,325,24,'#a9ccb6',W*.73,'Georgia','italic')
    }
  })
}
export function menu(g,x,y,z,rot,folded=false){
  const q=part(g,x,y,z,rot)
  if(folded){
    const s=part(q,0,.077,0)
    box(s,0x385949,0,0,0,.113,.155,.009)
    label(s,'RAGGED',0,.021,.005,.099,.037,null,bone,'bold','Georgia',46)
    label(s,'TROUSERS',0,-.012,.005,.094,.029,null,bone,'bold','Georgia',46)
    box(q,0x223b2d,0,.006,0,.119,.012,.078)
    return
  }
  box(q,0x354734,0,.002,0,.156,.004,.219)
  const card=print(q,'ragged paper menu',0,.005,0,.149,.21,221,306,(c,W,H)=>{
    c.fillStyle='#ebdec0';c.fillRect(0,0,W,H)
    type(c,'THE RAGGED TROUSERS',W/2,21,17,'#273a33',W*.896,'Georgia','bold')
    for(const [i,[title,items]] of dishes.entries()){
      type(c,title,W/2,i*86+47,12,'#6e3829',174,'Georgia','bold')
      for(const [j,t] of items.entries())type(c,t,W/2,63+i*86+j*15,13,'#312c22',179,'Georgia')
    }
  })
  card.rotation.x=-PI/2
}
