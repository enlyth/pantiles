// Small pieces of original artwork, patterns and lettering for the modelled
// shop rooms. Each material samples the same canvas. Leave a gutter around
// each tile so that filtering won't pick up text from the adjoining one.
import * as T from 'three'
import {random} from './core.js'

const S=144,N=10,pad=5
const sheet=document.createElement('canvas')
sheet.width=sheet.height=S*N
const brush=sheet.getContext('2d')
brush.fillStyle='#fff'
brush.fillRect(0,0,S*N,S*N)
export const roomArt=new T.CanvasTexture(sheet)
roomArt.colorSpace=T.SRGBColorSpace
roomArt.anisotropy=4
const tiles=new Map([['plain',0]])
export const tileScale=(S-2*pad)/(S*N)
export function tile(x){
  if(x==='plain')return [.05,.95]
  const k=tiles.get(x)
  return [(k%N+pad/S)/N,1-(Math.floor(k/N)+1-pad/S)/N]
}
function create(key,paint){
  if(tiles.has(key))return key
  const i=tiles.size
  if(i>=N*N)throw Error('Shop atlas full')
  tiles.set(key,i)
  const c=brush
  c.save()
  c.translate(i%N*S,Math.floor(i/N)*S)
  c.beginPath()
  c.rect(0,0,S,S)
  c.clip()
  c.scale(S/150,S/150)
  paint(c)
  c.restore()
  roomArt.needsUpdate=true
  return key
}
function rect(c,fill,x=0,y=0,w=150,h=150){
  c.fillStyle=fill;c.fillRect(x,y,w,h)
}
function line(c,color,x,y,X,Y,d=1){
  c.beginPath()
  c.strokeStyle=color;c.lineWidth=d
  c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
function circle(c,color,x,y,r){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2)
  c.fillStyle=color;c.fill()
}
function word(c,str,x,y,s,color,w=126,font='Georgia'){
  c.font=s+'px '+font
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
  c.fillText(str,x,y,w)
}
function patina(c,rnd,n=2300){
  for(let i=0;i<n;i++){
    const a=rnd()
    rect(c,a<.5?'#e0c07c17':'#46210d17',rnd()*149,rnd()*149,1.6,.6+rnd())
  }
}
const cream='#fcf1d6'
const colors=['#904332','#2a3b49','#546746','#e5a04c','#55989a','#c87869']
export function sign(title,bg='#252f33',ink=cream){
  return create(title+bg+ink,c=>{
    rect(c,bg)
    c.strokeStyle=ink
    c.lineWidth=1.6;c.strokeRect(8,12,134,126)
    word(c,title,75,79,72,ink,119)
  })
}
export function board(title,names){
  return create(title,c=>{
    const rnd=random(title.length*171)
    rect(c,'#252523')
    patina(c,rnd)
    word(c,title,75,23,21,cream)
    line(c,'#b4c07e',12,36,138,36,1.9)
    for(const [i,s] of names.entries()){
      const y=49+i*87/(names.length-1)
      const ink=i%2?'#dbe0c4':'#fff9e8'
      word(c,s,55,y,13,ink,85)
      for(let x=99;x<116;x+=5)rect(c,ink,x,y,1,1)
      word(c,(2.35+6*rnd()).toFixed(2),127,y,11,ink,22)
    }
  })
}
// Landscapes, prints and abstract canvases behind real mount boards.
export function painting(k){
  return create('art'+k,c=>{
    const rnd=random(30512+k*407)
    if(k<6){
      const hues=[
        ['#edf5f1','#86aec0','#b6a177','#506657','#4a4b3e','#ffecbb'],
        ['#fbe2c2','#c59180','#b75f43','#612f3f','#292434','#fff3cd'],
        ['#d8e1e8','#7389a6','#536b83','#354058','#342b24','#f6efd4'],
        ['#ffdc99','#e99464','#76725a','#4a553d','#3d4017','#fff3da'],
        ['#f8f9ef','#b0bac2','#828583','#3e4548','#191b20','#fff'],
        ['#f0dc9f','#ece7cf','#b49e42','#627c46','#32452d','#efe9c3']
      ][k]
      const sky=c.createLinearGradient(0,79,0,9)
      sky.addColorStop(0,hues[0]);sky.addColorStop(1,hues[1])
      rect(c,sky)
      for(let i=0;i<78;i++)rect(c,'#fff6ee46',rnd()*141-23,rnd()*54,18+42*rnd(),1+3*rnd())
      circle(c,hues[5],25+114*rnd(),28+28*rnd(),8)
      for(let j=0;j<3;j++){
        const p=rnd()*7
        for(let i=0;i<150;i++){
          const y=71+j*15+10*Math.sin(i/21+p)+4*Math.cos(i/9+j)+rnd()*4
          rect(c,hues[2+j],i,y,1.1,150-y)
        }
        if(j===1)rect(c,hues[1],0,92,150,22)
      }
      for(let i=0;i<116;i++)rect(c,i%2?'#fedd9966':'#526b7475',rnd()*148,91+25*rnd(),1+19*rnd(),.8)
      for(let i=0;i<11;i++){
        const x=(i/10)**1.7*55,h=14+58*rnd()
        line(c,hues[4],x,118,x,118-h,1+2*rnd())
        for(let a=0;a<17;a++)circle(c,hues[4],x-5+10*rnd(),118-h+19*rnd(),.8+6*rnd())
      }
      for(let i=0;i<130;i++)rect(c,i%2?'#ded8804c':'#ffb6834c',rnd()*148,113+35*rnd(),1+12*rnd(),.5+rnd())
    }else{
      rect(c,['#f9ecdc','#f8efc6','#202630'][k%3])
      for(let j=0;j<19;j++){
        const fill=colors[(j+k)%colors.length]+(j<10?'c7':'83')
        if(j%2===0)circle(c,fill,rnd()*150,rnd()*150,9+rnd()*36)
        else rect(c,fill,rnd()*150-17,rnd()*150-29,9+rnd()*61,9+rnd()*114)
      }
      for(let j=0;j<7;j++)line(c,'#22222499',rnd()*65,rnd()*148,79+rnd()*84,rnd()*148,1+rnd()*4)
    }
    patina(c,rnd,3600)
  })
}
export function print(k,listing=false){
  return create((listing?'listing':'leaflet')+k,c=>{
    const rnd=random(8312+k)
    const tone=listing?(k%4?'#222a31':'#944a34'):colors[k%colors.length]
    rect(c,k%2?'#eedfc8':'#fff')
    rect(c,tone,0,0,150,38)
    if(listing){
      word(c,'MADDISONS',75,14,14,'#fff')
      word(c,k%4?'FOR SALE':'SOLD',75,29,10,cream)
    }else word(c,['GAZETTE','WELLS','The Kent','Weekend','Homes','THE TIMES'][k%6],75,21,21,'#fff')
    rect(c,'#8fa5ac',12,44,126,61)
    const sx=19+rnd()*42
    rect(c,k%3?'#d1ae83':'#986957',sx,64,68,38)
    c.fillStyle='#37333a';c.beginPath()
    c.moveTo(sx-5,67);c.lineTo(sx+14,49);c.lineTo(sx+57,49);c.lineTo(sx+73,67);c.fill()
    for(let t=0;t<3;t++)for(let j=0;j<2;j++)rect(c,'#f8f0dd',sx+8+21*t,70+16*j,10,12)
    for(let i=0;i<9;i++)circle(c,i%3?'#454f30':'#778142',rnd()*18+(i%2?17:114),86+rnd()*11,6+rnd()*7)
    for(let i=0;i<6;i++){
      rect(c,'#413f3b',12,111+4*i,58-rnd()*14,1.6)
      rect(c,'#413f3b',78,111+4*i,58-rnd()*14,1.6)
    }
    patina(c,rnd,1250)
  })
}
// Textured panels and details. Modulate by a per-vertex tint and lighting.
create('plaster',c=>{
  const rnd=random(108)
  rect(c,'#fcfaf7')
  c.globalAlpha=.34
  for(let i=0;i<100;i++)circle(c,i%2?'#81695506':'#ffffff28',rnd()*150,rnd()*150,5+rnd()*23)
  patina(c,rnd,4401)
})
create('grain',c=>{
  const rnd=random(971)
  rect(c,'#edd8c2')
  for(let j=0;j<184;j++){
    const y=rnd()*157,x=rnd()*191-53
    c.beginPath();c.moveTo(x,y)
    c.quadraticCurveTo(x+53,y-4*rnd(),x+105,y+1-2*rnd())
    c.lineWidth=.34+rnd()*.89;c.strokeStyle=j%3?'#fff8dd25':'#66412747';c.stroke()
  }
  rect(c,'#5b3c2a44',0,0,150,9)
  rect(c,'#fff3ccae',0,9,150,1.2)
})
create('weave',c=>{
  rect(c,'#faf4e9')
  const rnd=random(510)
  for(let i=0;i<150;i+=3){
    rect(c,'#4a453a14',0,i,150,1)
    rect(c,'#302f2815',i,0,1,150)
  }
  patina(c,rnd,1704)
})
create('masonry',c=>{
  const rnd=random(5920)
  rect(c,'#e0cfb2')
  for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
    const x=i*20+10*(j%2),y=j*9.61
    const tint=['#c99776','#cca989','#e2ad8c','#deaf8b','#d19776'][Math.floor(5*rnd())]
    rect(c,tint,x,y,19,8.81)
    rect(c,'#562e1a4b',x,y,19,.91)
    rect(c,'#fff9d340',x,y+7.96,19,.74)
  }
  patina(c,rnd,3086)
})
create('ribbing',c=>{
  rect(c,'#ffeada')
  for(let y=0;y<150;y+=7){
    rect(c,'#73361d66',0,y,150,1.2)
    rect(c,'#ffffffb9',0,y+1,150,1.24)
  }
  patina(c,random(40),1240)
})
create('cane',c=>{
  rect(c,'#846141')
  for(let i=-24;i<28;i++){
    line(c,'#f0ce8e',i*9,0,150+i*9,150,2.9)
    line(c,'#e1be7f',i*9,0,-150+i*9,150,3.4)
    if(i%2)line(c,'#fff3bc',0,i*9,150,i*9,1.8)
  }
})
create('botanical',c=>{
  const rnd=random(942)
  rect(c,'#203631')
  for(let i=0;i<9;i++){
    const x=rnd()*150,y=87+rnd()*63
    const t=.82-rnd()*1.64
    const h=76+rnd()*63
    c.save()
    c.translate(x,y)
    c.rotate(t)
    line(c,'#b7ba93',0,0,0,-h,2)
    for(let j=0;j<18;j++){
      const a=j%2?1:-1
      const b=-h*j/18
      c.fillStyle=['#497465','#90a179','#2e6354','#4d7668'][(j+i)%4]
      c.beginPath()
      c.ellipse(a*9,b,15,3,-a*.485,0,Math.PI*2)
      c.fill()
    }
    c.restore()
  }
  for(let j=0;j<8;j++){
    const x=rnd()*140+5,y=rnd()*100+18
    for(let i=0;i<6;i++)circle(c,j%2?'#e8b88f':'#c37755',x+8*Math.sin(i),y+8*Math.cos(i),5)
    circle(c,'#f4da81',x,y,3.9)
  }
  patina(c,rnd)
})
create('boards',c=>{
  const rnd=random(871)
  rect(c,'#e3dbcf')
  for(let j=0;j<12;j++){
    const y=j*12.5
    rect(c,j%3?'#724d3729':'#7742200e',0,y,150,12.5)
    for(let i=0;i<54;i++)rect(c,i%2?'#fff7e01a':'#56200510',165*rnd()-37,y+12*rnd(),12+35*rnd(),.5)
    rect(c,'#4e383599',0,y,150,.8)
    rect(c,'#6154458f',19+rnd()*110,y,.7,12.5)
  }
})
create('checks',c=>{
  rect(c,'#efebe0')
  for(let i=0;i<14;i++)for(let j=0;j<14;j++)if((i+j)%2)rect(c,'#645e56',i*11,j*11,11,11)
})
create('tiles',c=>{
  const rnd=random(1665)
  rect(c,'#aca49b')
  for(let i=0;i<8;i++)for(let j=-1;j<12;j++){
    rect(c,rnd()>.2?'#f9f2e8':'#e6ded6',i*19,j*14+7*(i%2),18.2,13.4)
    rect(c,'#ffffffad',i*19,j*14+7*(i%2),18.2,1.8)
  }
})
create('mirror',c=>{
  const g=c.createLinearGradient(0,0,119,146)
  for(const [t,color] of [[0,'#7b9499'],[.24,'#b8d6e1'],[.29,'#ebf6fc'],[.4,'#bacdd1'],[.5,'#dce8ea'],[.64,'#839ba3'],[.87,'#b4cbce'],[1,'#ebebdb']])g.addColorStop(t,color)
  rect(c,g);rect(c,'#fffbda3c',12,26,29,81);rect(c,'#fffbda47',44,26,29,81)
})
create('eyeChart',c=>{
  rect(c,'#fffde8')
  const rows=[['E',33,45],['F P',69,26],['T O Z',93,20],['L P E D',111,12],['P E C F D',129,10]]
  for(const [text,y,h] of rows)word(c,text,75,y,h,'#242527',124,'Arial')
  line(c,'#9d402e',14,120,136,120,1.8)
})
create('clock',c=>{
  rect(c,'#332d21')
  circle(c,'#cda469',75,75,70);circle(c,'#eee5bd',75,75,66)
  for(let i=0;i<12;i++){
    const a=Math.PI*i/6
    word(c,String(i||12),75+54*Math.sin(a),75-54*Math.cos(a),14,'#24211e')
  }
  line(c,'#343428',75,75,49,62,4)
  line(c,'#343428',75,75,112,52,3)
})
