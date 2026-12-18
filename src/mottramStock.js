// Goods are made from shared profiles. Instances of the same lathe, box,
// or printed card are combined by batch() across an entire bank of shelves.
import * as T from 'three'
import {box,cyl,bar,mesh,paint,PI,sin,cos,random} from './core.js'
import {part,graphic,label,text,turned,chrome,copper,brass,iron,honey,dark,enamel} from './mottramFit.js'

export const reds=[0xbc3528,0xca782e,0xecc665,0x1d655a,0x3a7983,0x364355,0xf7edd7]
export const glazes=[0x89b0b2,0x2c5151,0x9d3b33,0xf7f1de,0xe9b554,0x343d61,0xd0917b,0xe3e5db]
const coat=color=>paint(color,.252,.047)
const profile=new Map(),rims=new Map()
function lathe(points,n=12){
  return new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),n)
}
const stock={
  mug:lathe([[0,0],[.84,0],[.971,.083],[1,.97],[.913,1],[.862,.93],[.784,.16],[0,.11]],13),
  plate:lathe([[0,0],[.57,.11],[.979,.821],[1,.98],[.88,.865],[.588,.35],[0,.302]],16),
  bowl:lathe([[0,0],[.453,0],[.664,.14],[.844,.472],[1,.935],[.976,1],[.909,.937],[.742,.487],[.496,.207],[0,.142]],16),
  stack:lathe([[0,.02],[.768,0],[.895,.169],[.994,.954],[.999,1],[0,1]],12),
  tiffin:lathe([[0,0],[.964,0],[1,.11],[1,.941],[.948,1],[0,1]],12),
  bottle:lathe([[0,0],[.845,0],[1,.061],[.982,.801],[.684,.87],[.634,.997],[0,.997]],14),
  stem:lathe([[0,0],[.82,.015],[.84,.049],[.116,.073],[.113,.342],[.894,.585],[1,.784],[.821,1],[.774,.979],[.747,.723],[0,.452]],10),
  carafe:lathe([[.9,0],[1,.09],[.914,.55],[.376,.733],[.316,.956],[.376,1],[.254,.97],[.248,.819]],12),
  tin:lathe([[0,0],[.927,0],[.98,.885],[1,.96],[.954,1],[.896,.085],[0,.085]],16),
  bell:lathe([[0,0],[.795,0],[1,.094],[.996,.326],[.87,.586],[.59,.88],[.412,.957],[0,1]],16),
  band:lathe([[1,0],[1,1]],16)
}
function pot(p,key,m,x,y,z,r,h){
  const o=mesh(p,stock[key],m,x,y,z)
  o.scale.set(r,h,r)
  return o
}
function handle(p,m,x,y,z,rx,ry,t=.119,n=9){
  const key=t+'-'+n
  if(!rims.has(key)){
    const ring=new T.TorusGeometry(1,t,4,n,PI*1.2)
    ring.rotateZ(-PI*.6);rims.set(key,ring)
  }
  const o=mesh(p,rims.get(key),m,x,y,z)
  o.scale.set(rx,ry,(rx+ry)*.5)
  return o
}
function disk(c,x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
}
const patterns=[
  ['#f7f4d8','#3e5c97','#37534c'],['#a42c2a','#fff5dc','#c66d42'],['#f4eacf','#d29b16','#34624c'],
  ['#364d71','#f4e3bc','#ecac77'],['#edddc4','#ae5942','#374662'],['#428a8a','#f5edd5','#eebb84'],
  ['#ffefdf','#3a5546','#bb6257'],['#eee4c7','#437682','#c4a853']
]
// Ceramic motifs are wrapped round the cups and radiate out across
// the china plates in the small No. 35 window.
function pattern(id,plate=false){
  return graphic((plate?'plate':'mug')+id,plate?158:208,plate?158:84,(c,w,h)=>{
    const [bg,col,accent]=patterns[id]
    c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=col
    if(plate){
      for(const [r,colour] of [[.476,col],[.445,bg],[.42,col],[.407,bg],[.343,col],[.296,bg],[.291,accent],[.278,bg]])disk(c,w/2,h/2,w*r,colour)
      c.translate(w/2,h/2)
      for(let i=0;i<18;i++){
        disk(c,0,h*.392,h*.013,col)
        c.rotate(PI/9)
      }
      for(let i=0;i<5+(id%3);i++){
        c.rotate(PI*2/(5+id%3))
        c.fillStyle=col;c.beginPath();c.ellipse(0,h*.152,w*.041,h*.095,.34,0,2*PI);c.fill()
        disk(c,w*.068,h*.189,h*.032,accent)
      }
      disk(c,0,0,h*.079,col);disk(c,0,0,h*.045,bg)
      return
    }
    if(id===0||id===7){
      for(let i=0;i<30;i+=2)c.fillRect(i*w/30,0,w/30,h)
      c.globalAlpha=.64
      for(let i=0;i<12;i+=2)c.fillRect(0,i*h/12,w,h/12)
    }else if(id===1||id===5){
      for(let i=0;i<10;i++)for(let j=0;j<4;j++)disk(c,((i+.3+(j%2)*.464)/10)*w,(j+.57)*h/4,5.1,col)
    }else{
      for(let i=0;i<6;i++)for(let j=0;j<2;j++){
        c.save();c.translate((i+.3+.39*j)*w/6,(j+.47)*h/2)
        c.rotate((i+j)*.92)
        if(id===2){
          c.fillStyle=col;c.beginPath();c.ellipse(0,0,12,9,0,0,PI*2);c.fill()
          c.fillStyle=accent;c.beginPath();c.ellipse(11,-7,7,2.5,-.52,0,PI*2);c.fill()
        }else{
          for(let k=0;k<5;k++){c.rotate(PI*.4);disk(c,9,0,4.73,col)}
          disk(c,0,0,4.5,accent)
        }
        c.restore()
      }
    }
    c.globalAlpha=1;c.fillStyle=col;c.fillRect(0,0,w,3);c.fillRect(0,h-3,w,3)
  })
}
function chinaWare(g,key,id,r,h){
  const tile=pattern(id,key==='plate'),cache=key+'-'+id
  if(!profile.has(cache)){
    const shape=stock[key].clone(),a=shape.attributes.uv,p=shape.attributes.position
    const t=tile.geo.attributes.uv
    const u=t.getX(0),v=t.getY(2),w=t.getX(1)-u,d=t.getY(0)-v
    for(let i=0;i<a.count;i++){
      const s=key==='plate'?.5+p.getX(i)*.5:a.getX(i)
      const j=key==='plate'?.5-p.getZ(i)*.5:p.getY(i)
      a.setXY(i,u+s*w,v+j*d)
    }
    profile.set(cache,shape)
  }
  const o=mesh(g,profile.get(cache),tile.m)
  o.scale.set(r,h,r)
  return o
}
export function mug(g,x,y,z,id,angle=0,h=.104){
  const p=part(g,x,y,z,angle)
  const m=coat(glazes[Math.abs(id)%glazes.length]),r=h*.447
  if(id>=0)chinaWare(p,'mug',id%patterns.length,r,h)
  else pot(p,'mug',m,0,0,0,r,h)
  handle(p,id>=0?enamel:m,r*1.035,.55*h,0,h*.294,h*.292,.192,8)
  return p
}
export function saucer(g,x,y,z,id,r=.129,stand=false){
  const p=part(g,x,y,z)
  if(stand)p.rotation.x=PI*.457
  if(id>=0)chinaWare(p,'plate',id%patterns.length,r,r*.224)
  else pot(p,'plate',coat(glazes[-id%8]),0,0,0,r,r*.22)
  return p
}
const scalloped=lathe([[0,0],[.48,.02],[.742,.36],[1,.947],[.947,1],[.68,.42],[.435,.139],[0,.11]],44)
{
  const p=scalloped.attributes.position
  for(let i=0;i<p.count;i++){
    const k=(Math.floor(i/8)%2)*.065*p.getY(i)
    p.setXYZ(i,p.getX(i)*(1-k),p.getY(i)*(1-k*.67),p.getZ(i)*(1-k))
  }
  scalloped.computeVertexNormals()
}
export function bowls(g,x,y,z,r,h,color,count=1,fluted=false){
  for(let i=0;i<count;i++){
    const q=1-i*.147
    const p=mesh(g,fluted?scalloped:stock.bowl,coat(color),x,y+i*h*.232,z)
    p.scale.set(r*q,h*q,r*q)
  }
}
export function plates(g,x,y,z,r,n,id=0){
  const m=coat(glazes[id%8])
  pot(g,'stack',m,x,y,z,r*.971,n*.013)
  for(let j=0;j<n;j++)pot(g,'band',m,x,y+.013*j,z,r,.0095)
  saucer(g,x,y+.013*n,z,id,r)
}
export function drink(g,x,y,z,h,id){
  const r=h*.202,m=coat(reds[id%7])
  if(id%2){
    pot(g,'tiffin',m,x,y,z,r,h*.914)
    pot(g,'tiffin',id%3===1?chrome:dark,x,y+h*.893,z,r*1.06,h*.115)
    box(g,dark,x,y+h*1.011,z,r*.61,.009,r)
  }else{
    pot(g,'bottle',m,x,y,z,r,h*.931)
    pot(g,'tiffin',id%3===0?chrome:dark,x,y+h*.868,z,r*.745,h*.132)
    pot(g,'band',chrome,x,y+h*.712,z,r*.999,.013)
  }
}
export function ware(g,x,y,z,kind,id=0){
  const r=id%2?.057:.049,h=id%3===0?.16:.194
  if(kind==='goblet'){
    pot(g,'stem',paint(id%2?0xc0ccc7:0xc5beae,.137,.75),x,y,z,r,h)
  }else if(kind==='jug'){
    const q=part(g,x,y,z,id*.81)
    const m=coat(glazes[id%8])
    pot(q,'carafe',m,0,0,0,r,h)
    handle(q,m,r*.722,.602*h,0,r*.761,r*.842,.152)
  }else if(kind==='mill'){
    const m=id%2?oakTurned:dark
    turned(g,m,x,y,z,[[0,0],[.051,.01],[.05,.05],[.032,.136],[.047,.18],[.042,.194],[.019,.197],[.049,.214],[.045,.246],[0,.268]],10)
    cyl(g,chrome,x,y+.269,z,.009,.009,.012,6)
  }else if(kind==='pot'){
    const q=part(g,x,y,z,id%2===0?.23+(id%3)*.32:2.74-(id%3)*.229)
    const m=id===3?copper:coat(reds[id%7])
    pot(q,'bell',m,0,0,0,.096,.128)
    cyl(q,chrome,0,.126,0,.046,.046,.013,14)
    cyl(q,iron,0,.138,0,.012,.017,.013,10)
    handle(q,iron,.004,.121,0,.082,.078,.134).rotation.z=PI/2
    for(const s of [-1,1]){
      box(q,chrome,.075*s,.093,0,.023,.028,.025)
      box(q,iron,s*.075,.117,0,.014,.047,.014)
    }
    const spout=cyl(q,m,.116,.078,0,.026,.013,.122,10)
    spout.rotation.z=-.741
    const lip=cyl(q,chrome,.158,.124,0,.014,.015,.012,10)
    lip.rotation.z=-.741
    cyl(q,dark,.162,.129,0,.012,.012,.008,10).rotation.z=-.741
  }else if(kind==='coffee'){
    const m=[chrome,dark,copper,chrome][id%4]
    const q=part(g,x,y,z,id%2?.37:-.21)
    cyl(q,m,0,.045,0,.064,.046,.09,8)
    cyl(q,chrome,0,.09,0,.044,.044,.019,8)
    cyl(q,m,0,.146,0,.047,.068,.108,8)
    cyl(q,m,0,.204,0,.069,.006,.023,8)
    cyl(q,dark,0,.222,0,.007,.013,.018,8)
    const lip=cyl(q,m,-.065,.189,0,.018,.011,.048,5)
    lip.rotation.z=.91
    box(q,brass,0,.063,.05,.014,.012,.007)
    handle(q,dark,.065,.158,0,.044,.047,.196,5)
  }
}
const oakTurned=paint(0x996638,.393)
export function pan(g,x,y,z,r,style=0,id=0,lid){
  const p=part(g,x,y,z)
  const m=style===1?dark:style===2?coat(reds[id%7]):style===3?copper:chrome
  const h=r*(style===1?.336:style===2?.87:.73)
  if(style===4){
    for(let j=0;j<3;j++){
      const k=1-j*.2
      pot(p,'tin',id%2?chrome:iron,0,j*.021,0,r*k,h)
    }
    return p
  }
  pot(p,'tin',m,0,0,0,r,h)
  if(style!==1){
    pot(lid??p,'bell',style===0?chrome:m,0,h,0,r*1.035,.19*r)
    cyl(lid??p,dark,0,h+r*.258,0,.066*r,.185*r,.16*r,9)
  }
  if(style===1||style===0){
    const length=r*1.414
    bar(p,iron,[r*.91,h*.51,0],[r*1.46,h*.71+.014,0],r*.082,6)
    const o=box(p,style===1?dark:iron,r+length*.74,h+.019,0,length,.021,r*.225)
    o.rotation.z=.14
    cyl(p,chrome,r*2.29,h+.03,0,.005,.005,.024,7)
  }else{
    for(const s of [-1,1]){
      const hoop=handle(p,m,s*r,h*.79,0,r*.308,r*.31,.178)
      hoop.rotation.set(PI/2,s===-1?PI:0,0)
    }
  }
  return p
}
// Printed sleeves and small hanging packets. The illustrations are drawn
// here in canvas coordinates so the labels remain legible at close range.
const packs=[
  ['HARTLEY','Classic cafetière','#eee8dc','#1a2226','#a02f21'],
  ['OXO','Good grips','#23272b','#ebeae5','#dc3b25'],
  ['KITCHEN','Digital scales','#f5efdf','#3b3e37','#be4733'],
  ['Dexam','Cooks & Co','#a84b35','#fff2cf','#eaaf5f'],
  ['MASON','Original mixing bowl','#ece3ce','#254969','#c99351'],
  ['Bake','Set of 6 cutters','#dfd8b8','#902d22','#efbd57'],
  ['TAYLOR','Precision kitchenware','#222225','#eeeadd','#c12822'],
  ['F O R M','Stainless steel','#d7dbd4','#182634','#83664d'],
  ['La Cucina','Stovetop espresso','#f7ebcf','#72352d','#448076'],
  ['SAGE','Measuring spoons','#586336','#fff9d9','#d7c37a'],
  ['MILL','Salt & pepper','#d6c7ab','#2a251c','#f7ede6'],
  ['ÉMILE','Cocotte ronde','#c8411a','#f8eccc','#2f2b2a']
]
function sleeve(i){
  const [title,caption,bg,ink,accent]=packs[i]
  return graphic('pack'+i,142,172,(c,w,h)=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    c.fillStyle=accent
    c.fillRect(0,h-18,w,18)
    if(i===1)disk(c,70,22,21,accent)
    text(c,title,w/2,25,title.length<6?23:17,w-22,ink,i%3?'Helvetica':'Georgia')
    text(c,caption,w/2,49,11,w-13,ink,'Helvetica','normal')
    c.fillStyle=ink;c.strokeStyle=ink;c.lineWidth=5
    c.beginPath()
    const chrome=c.createLinearGradient(25,0,115,0)
    ;['#34383a','#b1b2ad','#f7f6ec','#585854','#bcc0ba'].forEach((col,j)=>chrome.addColorStop(j/4,col))
    c.fillStyle=chrome
    if(i===8||i===0||i===10){
      c.moveTo(42,138);c.lineTo(49,106);c.lineTo(45,67);c.lineTo(89,67);c.lineTo(84,106);c.lineTo(91,138);c.fill()
      c.beginPath();c.arc(91,89,18,-PI/2,PI/2);c.stroke()
      c.fillStyle=ink;c.fillRect(46,64,45,5);c.fillRect(46,101,42,4)
    }else if(i===2||i===4||i===11){
      c.moveTo(23,81);c.lineTo(115,81);c.lineTo(90,125);c.lineTo(44,125);c.closePath()
      c.fillStyle=i===11?'#cc5521':chrome;c.fill()
      c.fillStyle=ink;c.fillRect(28,126,84,9)
      c.fillStyle=accent;c.fillRect(59,128,24,5)
    }else{
      for(let j=0;j<3;j++){
        c.fillStyle=chrome;c.fillRect(31+j*31,71,16,44)
        c.fillStyle=ink;c.fillRect(36+j*31,112,6,26)
        c.fillStyle=accent;c.fillRect(36+j*31,132,6,6)
      }
    }
    text(c,'QUALITY   •   KITCHEN   •   HOME',w/2,h-8,8,w-14,bg,'Helvetica')
    c.fillStyle='#ffffff73';c.fillRect(w-5,0,2,h)
    c.fillStyle='#00000026';c.fillRect(2,0,3,h)
  })
}
export function packet(g,x,y,z,id,w,h,d,angle=0){
  const p=part(g,x,y,z,angle)
  const i=id%packs.length,bg=packs[i][2]
  box(p,paint(bg,.66),0,h/2,0,w,h,d)
  label(p,sleeve(i),0,h/2,d/2+.0018,w*.996,h*.996)
  if(w>.159)box(p,paint(packs[i][4]),w*.38,h*.6,d/2+.003,.022,.009,.003)
  if(d>.116)label(p,sleeve(i),0,h/2,-d/2-.002,w*.996,h*.996).rotation.y=PI
  return p
}
export function price(g,x,y,z,n){
  const value=['4.95','6.50','14.95','28','12.50','18.95','5.99','8.95','19.99','24','49.95','2.95'][n%12]
  const t=graphic('price'+value,91,56,(c,w,h)=>{
    c.fillStyle='#f4efd9';c.fillRect(0,0,w,h)
    text(c,'TREVOR MOTTRAM',w/2,11,9,w-7,'#263e32','Helvetica')
    text(c,'£'+value,w/2,35,21,w-9,'#34302b','Georgia','normal')
    c.fillStyle='#214238';c.fillRect(2,h-5,w-4,3)
  })
  label(g,t,x,y,z,.078,.048)
}
export function cartons(g,x,y,z,w,seed,scale=1){
  const r=random(691+373*seed)
  let u=x-w*.5
  while(u+.087<x+w*.5){
    const n=Math.min(x+w*.5-u,(.115+r()*.19)*scale),h=(.119+r()*.148)*scale
    const id=Math.floor(r()*12),cnt=1+Math.floor(r()*3)
    for(let j=0;j<cnt&&u+n<=x+w*.5+.001;j++){
      packet(g,u+n*.5,y,z+r()*.031,id,n-.004,h,.145*scale,r()*.041-.021)
      u+=n
    }
    u+=.007
  }
}
const hoop=new T.TorusGeometry(1,.066,3,12)
const spoonHead=new T.SphereGeometry(1,7,5)
export function tool(g,x,y,z,i,angle=0){
  const p=part(g,x,y,z)
  p.rotation.z=angle
  const m=i%6===2?honey:i%7===1?coat(reds[i%7]):chrome
  const grip=i%6===2?honey:i%4===3?coat(reds[i%7]):dark
  cyl(p,grip,0,-.077,0,.013,.015,.129,7)
  cyl(p,m,0,-.181,0,.006,.006,.11,6)
  if(i%3===0){
    box(p,m,0,-.258,0,.067,.081,.012)
    for(let k=-1;k<=1;k++)box(p,0x394445,k*.014,-.271,.0062,.006,.047,.002)
  }else if(i%3===1){
    const q=mesh(p,spoonHead,m,0,-.253,.006)
    q.scale.set(.034,.055,.014)
    q.rotation.x=-.21
  }else{
    for(let j=0;j<2;j++){
      const q=mesh(p,hoop,m,0,-.257,0)
      q.scale.set(.034,.047,.034)
      q.rotation.y=j*PI/2
    }
  }
  mesh(p,hoop,chrome,0,-.008,0).scale.setScalar(.013)
  bar(p,iron,[0,.007,-.048],[0,-.002,.012],.003,5)
  return p
}
export function toolboard(g,x,y,z,w,n=14,seed=0){
  box(g,iron,x,y,z-.049,w,.022,.029)
  const r=random(169+seed)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    const a=tool(g,u,y,z,i+seed,(r()-.55)*.175)
    a.rotation.y=(r()-.5)*.65
    a.scale.setScalar(.781+r()*.24)
    if(i%3===0){
      const tag=packet(g,u,y-.113,z-.029,(i+3)%12,.063,.135,.008)
      tag.rotation.z=.034
    }
  }
}
const sieveWire=new T.TorusGeometry(1,.014,3,9,PI)
const sieveRim=new T.TorusGeometry(1,.014,3,12)
export function strainer(g,x,y,z,r,angle=0){
  const p=part(g,x,y,z)
  p.rotation.z=angle
  const bowl=part(p,0,-r-.149,0)
  mesh(bowl,hoop,chrome).scale.setScalar(r)
  for(let j=0;j<7;j++){
    const rim=mesh(bowl,sieveWire,chrome)
    rim.scale.set(r,.644*r,r)
    rim.rotation.set(PI/2,0,PI*j/7,'ZXY')
  }
  for(const v of [.173,.326,.476,.587]){
    const ring=mesh(bowl,sieveRim,chrome,0,0,r*v)
    ring.scale.setScalar(r*Math.sqrt(1-(v/.664)**2))
  }
  bowl.rotation.y=angle*4
  cyl(p,chrome,0,-.096,0,.005,.005,.12,6)
  cyl(p,iron,0,-.051,0,.011,.011,.106,7)
}
export function rollingPin(g,x,y,z,rot=0){
  const p=part(g,x,y,z,rot)
  cyl(p,honey,0,0,0,.036,.036,.261,11).rotation.z=PI/2
  for(const s of [-1,1]){
    cyl(p,oakTurned,s*.164,0,0,.014,.014,.071,8).rotation.z=PI/2
    cyl(p,honey,s*.201,0,0,.016,.016,.016,8).rotation.z=PI/2
  }
  return p
}
const dishcloth=id=>graphic('cloth'+id,116,154,(c,w,h)=>{
  const [col,bg]=patterns[id%8]
  c.fillStyle=col;c.fillRect(0,0,w,h);c.fillStyle=bg
  if(id%2)for(let i=7;i<w;i+=18)c.fillRect(i,0,9,h)
  else for(let i=0;i<h;i+=24)for(let j=0;j<w;j+=23)disk(c,j+6,i+6,5,bg)
  c.globalAlpha=.39
  for(let j=0;j<h;j+=7)c.fillRect(0,j,w,1)
  c.globalAlpha=1
  const shade=c.createLinearGradient(0,0,w,0)
  ;[.0,.21,.45,.67,.89,1].forEach((k,j)=>shade.addColorStop(k,j%2?'#ffffff25':'#110d0950'))
  c.fillStyle=shade;c.fillRect(0,0,w,h)
})
export function textiles(g,x,y,z,count,offset=0){
  const w=count*.186
  bar(g,iron,[x-w/2,y,z-.017],[x+w/2,y,z-.017],.009,7)
  for(let i=0;i<count;i++){
    const u=x+(.5+i-count/2)*.186,h=.277+.035*(i%3)
    const p=part(g,u,y,z,-.056)
    p.rotation.z=sin(i*81)*.066
    box(p,coat(glazes[i%8]),0,-h/2,0,.176,h,.028)
    label(p,dishcloth(i+offset),0,-h/2,.0155,.175,h*.998)
    label(p,sleeve(3+i%6),.04,-.046,.018,.059,.083).rotation.z=-.14
    bar(p,chrome,[0,.005,-.035],[0,.004,.012],.007,5)
  }
}
export function basket(g,x,y,z,r=.155){
  const m=paint(0xac8252)
  const p=part(g,x,y,z)
  pot(p,'tin',m,0,0,0,r,r*1.06)
  for(let i=0;i<9;i++)pot(p,'band',i%2?oakTurned:honey,0,i*.114*r,0,r*(.945+i*.009),r*.071)
  for(let i=0;i<15;i++)bar(p,honey,[.92*r*cos(i*.419),0,.92*r*sin(i*.419)],[r*cos(i*.419),r,r*sin(i*.419)],.004,4)
  for(let i=0;i<4;i++)rollingPin(p,.3*r*cos(i*1.56),r*1.11,.3*r*sin(i*1.56),i*1.57).rotation.z=PI/2+i*.098
  return p
}
