// Original illustrations for the stair, the walls between the steel
// windows and the corner café board. No reference photograph is shipped.
import {box,bar,paint,PI,random} from './core.js'
import {part,timber,brass,elm,art,label,text,fumed} from './pubJoinery.js'
import {stop} from './dukeEntry.js'

const mould=paint(0x423522,.367,.457),jet=paint(0x211f22,.498)
const page='#eee0cc'
function engraving(id){
  const W=id%2?204:272,H=id%2?231:191
  const sheet=art('bank/town'+id,W,H,(c,w,h)=>{
    const r=random(id+38)
    const cream=id%2?'#d5c4b0':'#cec4b5',dark=id%2?'#302721':'#24262b'
    const stroke=(x,y,X,Y,width=1,color=dark)=>{
      c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
    }
    const town=(x,y,u,height,style)=>{
      c.fillStyle=['#d5cac0','#b1a699','#7f766b','#d9c5aa'][style]
      c.fillRect(x,y,u,height);c.lineWidth=1;c.strokeStyle=dark;c.strokeRect(x,y,u,height)
      c.fillStyle='#534a42'
      c.beginPath();c.moveTo(x-2,y);c.lineTo(x+7,y-16);c.lineTo(x+u-8,y-18);c.lineTo(x+u+1,y);c.fill()
      for(let i=2;i<u-3;i+=7){
        stroke(x+i,y,x+i+4,y-13,.4)
      }
      const n=Math.max(2,Math.floor(u/15)),m=Math.max(1,Math.floor(height/16))
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){
        const a=x+(i+.5)*u/n,b=y+5+j*height/m
        c.fillStyle='#47413f';c.fillRect(a-4,b,8,8)
        stroke(a-6,b-1,a+5,b-1,.9)
        stroke(a,b,a,b+8,.6,cream)
        stroke(a-4,b+4,a+4,b+4,.55,cream)
      }
    }
    c.fillStyle=page;c.fillRect(0,0,W,H)
    c.strokeStyle=dark;c.lineWidth=1;c.strokeRect(9,9,W-18,H-18)
    c.save();c.beginPath();c.rect(17,17,W-34,H-54);c.clip()
    const sky=c.createLinearGradient(0,17,0,H)
    sky.addColorStop(0,'#6a6564');sky.addColorStop(.61,'#e5e0cf');sky.addColorStop(.62,'#988e7e');sky.addColorStop(1,'#afa191')
    c.fillStyle=sky;c.fillRect(0,0,W,H)
    for(let i=0;i<84;i++){
      const x=r()*W,y=r()*89
      stroke(x,y,x+r()*55,y,.51+r(),i%2?'#ede2d74a':'#e6ddd745')
    }
    let x=-4
    const street=H*.618+2
    if(id%3===1){
      // King Charles the Martyr and its clock.
      town(18,street-39,104,41,1)
      town(134,street-56,48,56,2)
      town(83,street-77,55,77,1)
      c.fillStyle='#eee2cf'
      c.beginPath();c.arc(110,street-61,14,0,PI*2);c.fill();c.strokeStyle=dark;c.lineWidth=3;c.stroke()
      stroke(110,street-61,110,street-69,1.4)
      stroke(110,street-61,117,street-58,1.4)
      stroke(110,street-94,110,street-113,1.35)
      stroke(106,street-107,114,street-107,1.13)
      c.fillStyle='#705d4b';c.fillRect(61,street-22,23,22)
      for(let i=0;i<30;i++)stroke(i*7,street-8,i*7,street+11,.83)
      stroke(0,street-6,W,street-6,2)
      stroke(0,street+7,W,street+7,1.5)
    }else{
      while(x<W){
        const u=31+r()*42,n=31+r()*23
        town(x,street-n,u,n,Math.floor(r()*4));x+=u
      }
      for(let i=0;i<16;i++){
        const u=14+i*17
        stroke(u,street-25,u,street+13,2.2)
        c.fillStyle=cream;c.fillRect(u-3,street+7,7,7)
        stroke(u-2,street-29,u+4,street-29,2)
      }
      stroke(0,street-29,W,street-29,4)
      stroke(0,street-32,W,street-32,1.7,page)
      stroke(0,street-44,W,street-44,2)
      for(let i=0;i<90;i++)stroke(i*3,street-44,i*3,street-30,.77)
    }
    for(let k=0;k<4;k++){
      const u=r()*W
      stroke(u,street+25,u-8,street-47,2.8,dark)
      for(let i=0;i<21;i++){
        const X=u+r()*53-39,Y=street-r()*38-36
        stroke(u-8,street-36,X,Y,.6,dark)
        c.fillStyle=['#3136346a','#524e419c','#373630a5'][i%3]
        c.beginPath();c.arc(X,Y,.4+r()*6,0,PI*2);c.fill()
      }
    }
    for(let i=0;i<1854;i++){
      const X=r()*W,Y=r()*H
      c.fillStyle=i%2?'#00000019':'#ffffff32';c.fillRect(X,Y,1+r()*3,.8)
    }
    c.restore()
    text(c,['THE  PANTILES','KING CHARLES','ROYAL TUNBRIDGE WELLS','THE  WALK','NEVILL  STREET','THE PARADE'][id],
      W/2,H-24,id%2?10:11,W-47,dark,'Georgia')
  })
  return sheet
}

function gallery(g,x,y,z,w,id){
  const h=w*(id%2?1.129:.702)
  const p=part(g,x,y,z)
  const m=id%3===2?mould:jet
  timber(p,elm,0,0,.022,w,h,.046)
  label(p,engraving(id),0,0,.047,w-.049,h-.048)
  for(const s of [-1,1]){
    box(p,m,s*(w-.029)/2,0,.052,.031,h,.043)
    box(p,m,0,s*(h-.031)/2,.052,w-.058,.031,.043)
    box(p,brass,s*(w-.067)/2,0,.062,.006,h-.053,.006)
    box(p,brass,0,s*(h-.066)/2,.062,w-.058,.006,.007)
  }
}
function menu(g){
  const tile=art('bank/board',209,357,(c,w,h)=>{
    c.fillStyle='#222629';c.fillRect(0,0,w,h)
    c.strokeStyle='#ead4b6';c.lineWidth=1.62;c.strokeRect(9,9,w-18,h-18)
    text(c,'Welcome',w/2,54,37,162,page,'Georgia','italic')
    text(c,'to Framptons',w/2,94,21,163,page,'Georgia','normal')
    const lines=['•  •  •','BRUNCH','COFFEE','COCKTAILS','CASK ALE']
    for(let i=0;i<5;i++)text(c,lines[i],w/2,131+i*32,20,163,i===0?'#ccc582':page,'Arial')
    text(c,'COME IN  →',w/2,309,24,159,'#f8cf93','Georgia')
  })
  for(const s of [-1,1]){
    const p=part(g,0,.54,0,s===1?0:PI)
    p.rotation.x=-.22
    timber(p,elm,0,.018,.088,.632,.941,.053)
    label(p,tile,0,.026,.116,.518,.834)
    for(const t of [-1,1])timber(p,fumed,t*.297,.018,.115,.051,1.112,.072)
  }
  bar(g,brass,[-.306,1.029,0],[.309,1.029,0],.016,7)
  stop(g,0,0,.67,.522)
}

function specials(g){
  const chalk=art('bank/clipboard',243,334,(c,w,h)=>{
    c.fillStyle='#222925';c.fillRect(0,0,w,h)
    c.strokeStyle='#add5b7';c.lineWidth=2.1;c.strokeRect(12,13,w-24,h-26)
    text(c,'This week',w/2,58,34,174,'#eedfc5','Georgia','italic')
    for(const [i,line] of ['DRINKS','Happy hours','NEGRONI','ESPRESSO MARTINI','—','SUNDAY ROASTS'].entries()){
      text(c,line,w/2,113+i*32,17,174,i===1?'#f3cb78':'#ddd6c1','Arial')
    }
  })
  const q=part(g,-3.237,.598,-5.564,-.318)
  q.rotation.x=-.134
  timber(q,fumed,0,0,0,.786,1.144,.066)
  label(q,chalk,0,0,.04,.712,1.079)
  for(const s of [-1,1])timber(q,elm,s*.354,.018,.018,.046,1.237,.096)
  stop(q,0,0,.809,.244)
}

export function wallArt(g){
  const left=part(g,-5.681,0,-3.57,PI/2)
  for(const [x,y,w,id] of [[-2.41,1.943,.803,1],[-2.391,1.214,.379,0],
    [-.743,1.971,.711,3],[.233,2.178,.924,2],[.191,1.517,.779,4],
    [.998,1.698,.381,5],[2.031,1.861,.471,0]]){
    gallery(left,x,y,0,w,id)
  }
  const east=part(g,5.702,0,0,-PI/2)
  for(const [x,y,w,id] of [[-3.964,1.884,.683,5],[-6.523,2.17,.66,0],[-6.523,1.511,.652,4]]){
    gallery(east,x,y,0,w,id)
  }
  gallery(g,-4.144,2.568,-7.062,.718,1)
  gallery(g,-3.348,2.804,-7.063,.519,2)
  const last=part(g,-2.051,0,-.237,PI)
  gallery(last,0,2.147,0,.834,4)
  gallery(last,0,1.419,0,.538,3)
  specials(g)
  menu(part(g,3.275,-.146,.682,.347))
}
