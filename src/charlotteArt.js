import {box,PI} from './core.js'
import {print,type} from './camerasGraphics.js'
import {part,timber} from './pubJoinery.js'
import {gold,midnight,plum,milk} from './charlotteMaterials.js'

// Back-to-back Cs recall the lettering of the former Cadena Café. The
// curved glass lettering and the menus are separate objects in the room.
function monogram(c,x,y,h,ink){
  c.save();c.translate(x,y);c.scale(h/100,h/100)
  c.strokeStyle=c.fillStyle=ink
  for(const k of [-1,1]){
    c.save();c.scale(k,1)
    c.beginPath()
    c.moveTo(-67,-37);c.bezierCurveTo(-41,-61,13,-52,13,-1)
    c.bezierCurveTo(13,43,-32,67,-68,38)
    c.lineTo(-66,16);c.bezierCurveTo(-50,70,4,43,4,0)
    c.bezierCurveTo(4,-44,-48,-68,-66,-16);c.fill()
    c.restore()
  }
  c.restore()
}
function orbit(c,s,x,y,r,sz,arc,ink,bottom=false){
  const a=sz/(r*1.191)
  for(let i=0;i<s.length;i++){
    const t=(i-(s.length-1)/2)*a*arc
    c.save();c.translate(x,y);c.rotate(bottom?-t:t);c.translate(0,bottom?r:-r)
    type(c,s[i],0,0,sz,ink,sz,'Georgia')
    c.restore()
  }
}
export function mark(g,x,y,z,size){
  const draw=(c,w,h)=>{
    const ink='#e3be7b'
    monogram(c,w/2,h/2,145,ink)
    orbit(c,'CHARLOTTE’S',235,235,185,44,.973,ink)
    orbit(c,'THE PANTILES',235,235,173,26,1.244,ink,true)
    c.strokeStyle=ink;c.lineWidth=2.4
    for(const k of [-1,1]){
      c.beginPath();c.moveTo(235+k*144,235);c.lineTo(235+k*195,235);c.stroke()
      c.beginPath();c.arc(235+k*157,235,4,0,2*PI);c.stroke()
    }
  }
  const m=print(g,'cc-glass',x,y,z,size,size,470,470,draw)
  const inner=m.clone();inner.position.z-=.038;inner.rotation.y=PI;inner.scale.x=-size;g.add(inner)
}
function logo(c,w,h,ink){
  monogram(c,w*.5,h*.247,h*.244,ink)
  type(c,'Charlotte’s',w*.5,h*.566,h*.119,ink,w*.845,'Georgia','italic')
  type(c,'I N   T H E   P A N T I L E S',w*.5,h*.681,h*.041,ink,w*.738,'Georgia')
}
export function fascia(g){
  print(g,'cc-header',0,3.059,.134,2.147,.363,768,126,(c,w,h)=>{
    type(c,'C H A R L O T T E ’ S',w*.5,h*.461,h*.594,'#ebd7aa',w*.91,'Georgia')
  })
  print(g,'cc-number',0,2.542,.032,.398,.118,216,68,(c,w,h)=>{
    type(c,'26   –   28',w*.5,h*.531,46,'#e3be7b',204,'Georgia')
  })
  print(g,'cc-exit',0,2.836,-.214,.391,.139,186,66,(c,w,h)=>{
    c.fillStyle='#2e7157';c.fillRect(0,0,w,h)
    type(c,'↓   EXIT',w/2,h/2,44,'#f4fff9',158,'Arial','bold')
  }).rotation.y=PI
}
export function tent(g,x,y,z,a,red=false){
  const p=part(g,x,y,z,a)
  const m=red?plum:midnight
  for(const s of [-1,1]){
    const q=part(p,0,0,0,s===1?0:PI)
    const panel=part(q,0,.104,.013)
    panel.rotation.x=-.124
    box(panel,m,0,0,0,.153,.207,.006)
    print(panel,'cc-drinks'+red,0,0,.004,.15,.205,174,237,(c,w,h)=>{
      c.fillStyle=red?'#a84e40':'#202338';c.fillRect(0,0,w,h)
      logo(c,w,h,'#d9b679')
      type(c,red?'COFFEE & BRUNCH':'COCKTAILS',w/2,h*.874,13,'#e7d2aa',w*.77,'Georgia')
    })
  }
  box(p,m,0,.001,0,.147,.002,.047)
}
export function welcome(g){
  const p=part(g,1.62,0,.106)
  box(p,gold,0,1.414,0,.515,.726,.053)
  box(p,midnight,0,1.414,-.028,.484,.699,.011)
  print(p,'cc-menu-back',0,1.414,-.035,.483,.695,164,232,(c,w,h)=>logo(c,w,h,'#e7c186')).rotation.y=PI
  print(p,'cc-menu',0,1.414,.028,.486,.692,292,413,(c,w,h)=>{
    c.fillStyle='#f5efdf';c.fillRect(0,0,w,h)
    monogram(c,146,45,43,'#865238')
    type(c,'CHARLOTTE’S',146,95,23,'#533933',254,'Georgia')
    for(const [i,[head,sub]] of [['BRUNCH','Coffee • Tea • Fresh juices'],['SMALL PLATES','Seasonal dishes to share'],
      ['COCKTAILS','Classics • Signatures'],['WINE','Organic and natural wines']].entries()){
      type(c,head,146,141+i*59,16,'#80503d',227,'Georgia','bold')
      type(c,sub,146,164+i*59,15,'#463734',227,'Georgia')
    }
    type(c,'26  –  28    THE PANTILES',w/2,388,12,'#544331',252,'Georgia')
  })
}
export function gallery(p,x,y,z,i){
  const q=part(p,x,y,z)
  timber(q,midnight,0,0,0,.687,.888,.042)
  box(q,milk,0,0,.024,.631,.829,.012)
  box(q,gold,0,0,.032,.517,.682,.006)
  print(q,'cc-portrait'+i,0,0,.036,.495,.658,253,337,(c,w,h)=>{
    c.fillStyle=i?'#bb4f2b':'#203055';c.fillRect(0,0,w,h)
    const colors=['#deb057','#407c79','#9f342e','#f1d9ae','#27375e','#8b4652']
    for(let j=0;j<10;j++){
      c.fillStyle=colors[(j+3*i)%6];c.beginPath()
      c.ellipse(132+68*Math.sin(j*2.4),153+142*Math.cos(j*.697),22+j*1.96,89,j*.78,0,2*PI);c.fill()
    }
    c.strokeStyle='#181e28';c.lineWidth=5;c.beginPath()
    c.moveTo(23,331);c.bezierCurveTo(117,176,28,134,121,76)
    c.bezierCurveTo(208,47,219,250,127,235);c.bezierCurveTo(48,213,150,63,200,8);c.stroke()
    c.lineWidth=3;c.beginPath();c.moveTo(72,172);c.lineTo(177,172);c.lineTo(125,219);c.lineTo(125,285)
    c.moveTo(93,285);c.lineTo(154,285);c.stroke()
    c.fillStyle='#ef9770';c.beginPath();c.arc(151,158,14,0,2*PI);c.fill()
  })
}
