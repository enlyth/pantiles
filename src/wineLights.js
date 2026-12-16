// Four cascades of faceted prisms and the small pieces of original art
// along the lounge. The fittings are a defining feature of the bar.
import * as T from 'three'
import {mesh,box,bar,paint,random,PI,sin,cos} from './core.js'
import {artwork} from './masonry.js'
import {part,ring,ink,brass,cast,light,lamp} from './pubJoinery.js'
import {oval,pin} from './hattonsMaterials.js'
import {print,type,label} from './camerasGraphics.js'
import {frame} from './raggedArt.js'
import {mirror,sconce} from './raggedFit.js'

const prism=new T.CylinderGeometry(.958,1,1,6,1,false).toNonIndexed()
prism.computeVertexNormals()
const crystal=artwork(193,211,(c,w,h)=>{
  // Reflected bars and warm light inside each drop. The same small map
  // is shared, while cut angles and lengths vary around each hoop.
  const r=random(1986)
  c.fillStyle='#4a4139';c.fillRect(0,0,w,h)
  for(let j=0;j<6;j++){
    const x=w*j/6,X=w*(j+1)/6
    const grad=c.createLinearGradient(x,0,X,0)
    grad.addColorStop(0,'#fff1d9');grad.addColorStop(.077,'#524c46')
    grad.addColorStop(.141,'#ffffe7');grad.addColorStop(.241,'#776b5a')
    grad.addColorStop(.624,j%2?'#b1aa99':'#594e43')
    grad.addColorStop(.893,j%2?'#fffbe8':'#d0b48d')
    grad.addColorStop(1,'#716860')
    c.fillStyle=grad;c.fillRect(x,0,X-x,h)
    for(let n=0;n<4;n++){
      c.fillStyle=n%2?'#fff3cd7a':'#665d5a49'
      c.beginPath();c.moveTo(x,r()*h);c.lineTo(X,r()*h);c.lineTo(X,r()*h);c.fill()
    }
    c.fillStyle='#ffffebcd';c.fillRect(x,23+62*r(),X-x,9+r()*13)
    c.fillStyle='#422e1f7c';c.fillRect(x,171+23*r(),X-x,9+r()*17)
  }
})
crystal.color.set(0xf3e6d1);crystal.metalness=.613;crystal.roughness=.141
crystal.emissive.set(0xffe4c3);crystal.emissiveIntensity=1.266
crystal.emissiveMap=crystal.map;crystal.userData.indoorLamp=true
const spike=paint(0xb59a77,.226,.711)
export function chandelier(g,x,z,r){
  const q=part(g,x,2.916,z),rng=random(Math.abs(Math.round(z*1513)))
  pin(q,ink,0,.279,0,.063,.051)
  pin(q,spike,0,.155,0,.012,.27)
  pin(q,ink,0,.014,0,.063,.034)
  ring(q,ink,0,.001,0,r,.016,42)
  ring(q,spike,0,-.022,0,r,.005,43)
  for(const s of [0,1,2,3]){
    const a=s*PI/2+.847
    bar(q,cast,[0,0,0],[r*cos(a),0,r*sin(a)],.009,6)
    oval(q,lamp,.199*cos(a),-.131,.199*sin(a),.031,.039,.031,true)
  }
  // The prisms of each concentric tier hang from their own suspension.
  // The innermost cluster ends around 2.3 m above the floor.
  for(let k=0;k<4;k++){
    const d=r*(1-k*.257),n=Math.ceil(d*109),thick=.0293
    const top=-.014-k*.092
    if(k){
      ring(q,brass,0,top,0,d,.005,22)
      for(let i=0;i<4;i++){
        const a=i*PI/2+.847
        pin(q,spike,d*cos(a),top/2,d*sin(a),.003,-top)
      }
    }
    for(let j=0;j<n;j++){
      const a=PI*2*j/n+k*.428,h=.219+k*.034+.028*rng()
      const rod=mesh(q,prism,crystal,d*cos(a),top-h/2,d*sin(a),.542-a+rng()*.428)
      rod.scale.set(thick,h,thick)
      if((j+k*3)%11===0)oval(q,lamp,d*cos(a),top-h+.031,d*sin(a),.006,.009,.006,true)
    }
  }
  pin(q,lamp,0,-.461,0,.019,.167)
  light(q,0,-.686,0,1.376)
  for(const a of [-1,1])light(q,.469*a,-.151,0,.621)
}
function portrait(c,W,H){
  const rng=random(4756)
  const base=c.createLinearGradient(0,0,W,H)
  base.addColorStop(0,'#7f653f');base.addColorStop(.53,'#bb9661');base.addColorStop(1,'#5d6442')
  c.fillStyle=base;c.fillRect(0,0,W,H)
  function shape(color,...p){
    c.fillStyle=color;c.beginPath();c.moveTo(...p.shift())
    for(const a of p){if(a.length===2)c.lineTo(...a);else c.bezierCurveTo(...a)}
    c.closePath();c.fill()
  }
  shape('#302525',[84,64],[148,13,233,58,235,144],[201,286,165,172,99,265],
    [33,234,67,103,84,64])
  shape('#d3a477',[123,129],[163,122,186,91,192,83],[200,165],[214,188],[201,193],
    [183,252,148,208,136,232],[164,281],[72,244],[112,206,139,187,123,129])
  shape('#211a18',[131,131],[147,120,184,122,206,97],[202,66,129,21,82,101],[21,175,116,277,34,309],
    [186,284,72,142,131,131])
  shape('#ab4536',[9,342],[39,248,76,224,130,248],[176,265,200,295,245,318],[293,460],[0,455])
  shape('#6f2b2a',[106,244],[142,304,199,336,177,442],[272,430],[193,298])
  shape('#e2b773',[86,249],[121,288,131,352,105,447],[153,442],[160,302,110,249,86,249])
  c.lineWidth=2.34;c.strokeStyle='#302825'
  c.beginPath();c.moveTo(163,161);c.quadraticCurveTo(180,171,189,157);c.stroke()
  c.beginPath();c.moveTo(163,151);c.quadraticCurveTo(178,139,193,151);c.stroke()
  c.strokeStyle='#9d4b2e';c.beginPath();c.moveTo(183,203);c.lineTo(197,201);c.stroke()
  for(let j=0;j<5170;j++){
    c.fillStyle=['#e6c69c1c','#71372321','#dacc9214','#130c0a14'][j%4]
    c.fillRect(rng()*W,rng()*H,1+rng()*11,1+rng()*4)
  }
}
function stillLife(index){
  return (c,w,h)=>{
    const rng=random(400+index)
    c.fillStyle=['#86684e','#43575b','#93554b'][index];c.fillRect(0,0,w,h)
    c.fillStyle='#292e32';c.fillRect(0,h*.716,w,h*.284)
    c.fillStyle='#ab9361';c.beginPath();c.arc(w*.64,h*.413,w*.287,0,PI*2);c.fill()
    for(let n=0;n<3;n++){
      const x=33+74*n,y=41+71*rng(),d=36+rng()*18
      c.fillStyle=['#252726','#59413a','#182329'][(index+n)%3]
      c.beginPath();c.roundRect(x,y+44,d,279-y,d*.343);c.fill()
      c.fillRect(x+d*.351,y,d*.32,63)
      c.fillStyle='#eee1c2';c.fillRect(x+6,227,d-12,37+n*6)
    }
    for(let k=0;k<16;k++){
      c.fillStyle=k%2?'#632f3a':'#6d523d';c.beginPath();c.arc(109+45*rng(),311+22*rng(),7,0,2*PI);c.fill()
    }
    for(let j=0;j<1446;j++){
      c.fillStyle=j%2?'#e2c6941e':'#4d332629';c.fillRect(w*rng(),h*rng(),11,3)
    }
    type(c,['BOURGOGNE','BORDEAUX','CHAMPAGNE'][index],w*.5,h-26,20,'#d8bc82',w*.82,'Georgia')
  }
}
export function wineGallery({g}){
  const brick=part(g,-1.286,0,0,PI/2),rail=part(g,1.419,0,0,-PI/2)
  const painting=frame(brick,3.329,1.867,.878,1.319,brass)
  print(painting,'wine portrait',0,0,.03,.815,1.261,284,437,portrait)
  const plaque=part(brick,3.326,1.088,.022)
  box(plaque,brass,0,0,0,.271,.067,.025)
  label(plaque,'AT DUSK',0,0,.014,.184,.043,null,'#382c23','bold','Georgia')
  for(const [id,z] of [1.471,2.728,3.968].entries()){
    const q=frame(rail,-z,1.922,.741,1.055)
    print(q,'wine print '+id,0,0,.031,.691,1.007,252,395,stillLife(id))
  }
  for(const z of [6.189,7.953,9.765]){
    const q=frame(rail,-z,1.839,.823,1.237,ink)
    box(q,mirror,0,0,.029,.762,1.175,.016)
    for(const s of [-1,1])box(q,brass,0,s*.353,.041,.762,.011,.008)
  }
  for(const z of [-5.254,-7.073,-8.876,-10.627,-12.832])sconce(g,1.403,2.168,z,-PI/2,true)
  // One long vineyard panel on the quieter wall opposite the last tables.
  const picture=frame(rail,-11.776,1.923,1.519,.839)
  print(picture,'wine hills',0,0,.03,1.445,.763,454,246,(c,W,H)=>{
    c.fillStyle='#ded0af';c.fillRect(0,0,W,H)
    c.fillStyle='#d18e54';c.beginPath();c.arc(313,73,39,0,2*PI);c.fill()
    for(let i=0;i<3;i++){
      c.fillStyle=['#7e8583','#686c56','#3b4a43'][i]
      c.beginPath();c.moveTo(0,H)
      for(let x=0;x<=W;x+=6)c.lineTo(x,91+i*27+23*sin(.015*x+1.618*i))
      c.lineTo(W,H);c.fill()
    }
    c.fillStyle='#cdab7b';c.fillRect(168,94,89,37);c.fillRect(209,84,22,37)
    c.fillStyle='#89422f';c.fillRect(162,91,101,8);c.fillRect(204,77,32,9)
    c.fillStyle='#2f3438'
    for(let i=0;i<6;i++)c.fillRect(174+i*14,107,8,13)
    for(let j=0;j<6;j++){
      c.beginPath();c.ellipse(86+12*j,117-j%3*7,6,24+j%4*6,0,0,PI*2);c.fill()
    }
    for(let j=0;j<19;j++){
      const x=j*26
      c.beginPath();c.moveTo(x,H);c.lineTo(201+.41*(x-201),146+12*sin(j*.529))
      c.lineTo(x+16,H);c.fill()
    }
  })
  const back=part(g,-1.415,0,0,PI/2)
  for(const [j,x] of [11.338,13.376].entries()){
    sconce(g,-1.404,2.225,-x,PI/2,true)
    const q=frame(back,x,1.496,.652,.661,cast)
    print(q,'wine cellar sign '+j,0,0,.033,.603,.617,183,188,(c,W,H)=>{
      c.fillStyle='#19252c';c.fillRect(0,0,W,H)
      type(c,j?'RED':'WHITE',W/2,46,24,'#ddbd7b',164,'Georgia','bold')
      const words=j?['Malbec','Merlot','Pinot Noir']:['Pinot Gris','Sauvignon','Chardonnay']
      for(const [i,t] of words.entries())type(c,t,W/2,91+i*25,18,'#eadcc2',143,'Georgia','italic')
    })
  }
}
