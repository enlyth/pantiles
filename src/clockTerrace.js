// Loose furniture on the upper walk, from the paired August 2025 views
// of the clock. Each screen runs across the terrace, clear of the columns.
import * as T from 'three'
import {bar,box,buffers,cyl,group,mesh,paint,place,random,PI,sin,cos,lerp} from './core.js'
import {ground,hit} from './ground.js'
import {artwork} from './masonry.js'

const steel=paint(0xa19d93,.304,.766),dark=paint(0x272825,.4,.317)
const gilt=paint(0xad865a,.371,.562),oak=paint(0x905522,.64),olive=paint(0x5a6450,.493,.137)
const rattan=artwork(128,128,(c,w,h)=>{
  c.fillStyle='#191815';c.fillRect(0,0,w,h)
  for(let x=0;x<w;x+=8)for(let y=0;y<h;y+=8){
    c.fillStyle=(x+y)%16?'#484440':'#32302e'
    c.fillRect(x,y,7,6)
    c.fillStyle='#696761';c.fillRect(x,y,7,1)
  }
})
rattan.map.wrapS=rattan.map.wrapT=T.RepeatWrapping
rattan.map.repeat.set(4,4)
const screens=new Map()
function fabric(kind){
  if(screens.has(kind))return screens.get(kind)
  const sign=kind==='kumquat',cloth=kind==='white'||sign
  const mat=artwork(512,cloth?224:480,(c,w,h)=>{
    const rnd=random(3148)
    c.fillStyle=sign?'#465456':kind==='white'?'#f9f4ed':kind==='cream'?'#eee2cc':'#4b4b4f'
    c.fillRect(0,0,w,h)
    if(sign){
      c.fillStyle=c.strokeStyle='#e1bc84'
      for(const [x,y,a,size] of [[260,58,-.8,1],[255,67,-2,.94],[264,68,.551,.787],[258,78,2.674,.818]]){
        c.save();c.translate(x,y);c.rotate(a);c.scale(size,size)
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(3,-27,37,-33)
        c.quadraticCurveTo(24,-5,0,0);c.fill()
        c.strokeStyle='#465456';c.beginPath();c.moveTo(1,-1);c.lineTo(27,-24);c.stroke()
        c.restore()
      }
      for(const x of [244,270]){
        c.beginPath();c.ellipse(x,86,8,10,x===244?.31:-.38,0,2*PI);c.fill()
      }
      c.textAlign='center';c.letterSpacing='4px'
      c.font='46px Georgia,serif';c.fillText('KUMQUAT',256,148,363)
      c.font='11px Georgia,serif';c.fillText('TUNBRIDGE  WELLS',256,181)
    }
    const n=cloth?30:8
    for(let j=0;j<n;j++){
      const x=w*j/n
      c.fillStyle=cloth?'#2711160e':'#24191b48'
      c.fillRect(x,0,2,h)
      c.fillStyle=cloth?'#fffdfa12':'#fffdfa32'
      c.fillRect(x+2,0,1,h)
    }
    for(let i=0;i<19800;i++){
      c.fillStyle=rnd()>.47?'#f4f1e612':'#44281112'
      c.fillRect(w*rnd(),h*rnd(),3*rnd(),1)
    }
    c.strokeStyle=sign?'#ffffff48':'#38251444'
    c.setLineDash([2,3]);c.strokeRect(6,6,w-12,h-12)
    c.strokeRect(11,11,w-22,h-22)
  })
  mat.roughness=.938
  if(!cloth)mat.side=T.DoubleSide
  screens.set(kind,mat)
  return mat
}

function partition(g,x,z,X,Z,kind){
  const len=Math.hypot(X-x,Z-z),a=-Math.atan2(Z-z,X-x)
  const q=place(g,group(),(x+X)/2,ground((x+X)/2,(z+Z)/2),(z+Z)/2,a)
  q.name=kind==='white'?'Ivory canvas divider':'Kumquat windbreak'
  q.rotation.order='YXZ'
  q.rotation.z=Math.atan2(ground(X,Z)-ground(x,z),len)
  for(const u of [-len/2,0,len/2]){
    cyl(q,steel,u,.018,0,.145,.128,.038,16)
    cyl(q,steel,u,.057,0,.067,.031,.047,10)
    cyl(q,steel,u,.486,0,.021,.023,.862,10)
    cyl(q,dark,u,.879,0,.036,.036,.082,10)
    cyl(q,steel,u,.921,0,.031,.021,.017,10)
  }
  const mat=fabric(kind),reverse=paint(kind==='white'?0xece8e1:0x374143,.95).clone()
  reverse.side=T.BackSide
  for(const mid of [-len/4,len/4]){
    const w=len/2-.096
    const p=[],indices=[],uv=[]
    for(let j=0;j<=6;j++)for(let i=0;i<=40;i++){
      const k=p.length/3,u=i/40,v=j/6
      const bow=sin(PI*u)
      p.push(mid+w*(u-.5),.122+.742*v-.009*bow,bow*(.023*sin(PI*v)+.006*cos(91*u+.412*v)))
      uv.push(u,v)
      if(i&&j)indices.push(k-42,k-41,k,k-42,k,k-1)
    }
    const geo=buffers(p,indices,uv)
    mesh(q,geo,mat)
    mesh(q,geo,reverse,0,0,-.003)
    for(const y of [.112,.873]){
      bar(q,dark,[mid-w/2,y,0],[mid+w/2,y,0],y>.8?.022:.012,8)
      for(const s of [-1,1])bar(q,steel,[mid+s*w/2,y,0],[mid+s*len/4,y,0],.01)
    }
  }
  hit((x+X)/2,(z+Z)/2,len+.22,.213,a,false)
}

// Two layers of loose panels, with rolled seams and a separate storm vent.
// The lower points hang below the ribs and the fabric gathers at the crown.
function umbrella(cream){
  const g=group()
  g.name=cream?'Folded cream parasol':'Folded charcoal parasol'
  g.userData.feet=[.16,.16,0]
  const mat=fabric(cream?'cream':'charcoal'),staff=cream?oak:dark
  cyl(g,dark,0,.023,0,.238,.212,.046,18)
  cyl(g,dark,0,.082,0,.067,.041,.087,12)
  cyl(g,staff,0,1.286,0,.027,.022,2.532,12)
  cyl(g,gilt,0,.374,0,.029,.029,.054,10)
  for(const vent of [false,true]){
    const p=[],uv=[],idx=[]
    const spans=vent?[[2.277,.189],[2.293,.195],[2.406,.139],[2.575,.036]]:
      [[1.147,.264],[1.162,.267],[1.371,.235],[1.948,.161],[2.247,.129],[2.466,.063]]
    for(const [j,[h,width]] of spans.entries())for(let i=0;i<=64;i++){
      const a=i*PI/32,k=p.length/3,t=j/(spans.length-1)
      const fold=cos(a*8),tip=sin(4*a)
      const r=width*(1+.181*fold+.095*sin(16*a)+.05*cos(a*2+.765))
      const y=h+(.051*fold+.031*tip+.049*sin(2*a))*(vent?.44:1)*(1-t)
      p.push(r*sin(a),y,r*cos(a))
      uv.push(i/64,t)
      if(i&&j)idx.push(k-66,k-65,k,k-66,k,k-1)
    }
    mesh(g,buffers(p,idx,uv),mat)
  }
  for(let k=0;k<8;k++){
    const a=k*PI/4
    bar(g,staff,[.214*sin(a),1.168,.214*cos(a)],[.035*sin(a),2.479,.035*cos(a)],.008,5)
  }
  cyl(g,staff,0,2.587,0,.051,.044,.035,12)
  cyl(g,cream?gilt:steel,0,2.638,0,.029,.02,.072,10)
  return g
}

function table(tall,service){
  const g=group()
  g.name=tall?'Black woven poseur table':'Terrace bistro table'
  const h=tall?.99:.758
  g.userData.feet=[.273,.273,0]
  if(tall){
    for(const x of [-.273,.273])for(const z of [-.273,.273]){
      box(g,steel,x,.031,z,.061,.062,.061)
      box(g,dark,x,h*.505,z,.055,h-.062,.055)
    }
    for(const t of [-1,1]){
      box(g,rattan,.273*t,h-.057,0,.058,.076,.559)
      box(g,rattan,0,h-.057,.273*t,.603,.076,.058)
    }
    box(g,dark,0,h-.017,0,.615,.034,.615)
    box(g,paint(0x2c2c2d,.246,.194),0,h-.001,0,.579,.009,.579)
  }else{
    cyl(g,dark,0,h-.023,0,.354,.354,.047,24)
    cyl(g,dark,0,.389,0,.039,.039,.684)
    for(const s of [-1,1]){
      box(g,dark,0,.046,.158*s,.044,.038,.33)
      box(g,dark,.158*s,.046,0,.33,.038,.044)
      cyl(g,dark,s*.291,.017,0,.022,.022,.034,8)
      cyl(g,dark,0,.017,s*.291,.022,.022,.034,8)
    }
  }
  if(service){
    box(g,0xc2a578,.093,h+.008,.079,.154,.011,.203,.176)
    for(const y of [.012,.037])cyl(g,steel,-.074,h+y,.057,.042,.042,.021,10)
    cyl(g,paint(0x765235,.284),-.074,h+.09,.057,.046,.043,.087,12)
    cyl(g,0xe6d3ab,-.074,h+.138,.057,.043,.044,.011,12)
    cyl(g,dark,.09,h+.084,-.167,.051,.059,.162,10)
    for(const x of [-.017,.061,.103,.157]){
      bar(g,olive,[.092,h+.162,-.167],[x,h+.282,-.169],.004,4)
      cyl(g,x<.1?0xc78445:0xe6b67f,x,h+.284,-.169,.024,.016,.026,6)
    }
  }
  return g
}

function chairs(n){
  const chair=group()
  chair.name=n===1?'Olive terrace chair':'Stacked olive terrace chairs'
  chair.userData.feet=[.201,.192,0]
  for(let j=0;j<n;j++){
    const q=place(chair,group(),0,j*.063,-j*.03)
    const t=.197
    for(const s of [-1,1]){
      bar(q,olive,[t*s,.005,.186],[s*.161,.453,.148],.014)
      bar(q,olive,[t*s,.005,-.192],[s*.173,.473,-.139],.014)
      bar(q,olive,[s*.173,.473,-.139],[s*.206,.846,-.222],.014)
      bar(q,olive,[s*.203,.674,-.183],[s*.21,.659,.133],.015)
      bar(q,olive,[s*.21,.659,.133],[s*.157,.432,.153],.013)
    }
    bar(q,olive,[-.206,.846,-.222],[.206,.846,-.222],.017)
    box(q,olive,0,.439,0,.401,.038,.374)
    box(q,olive,0,.714,-.194,.376,.209,.019).rotation.x=-.22
  }
  return chair
}

function cypress(){
  const g=group(),rng=random(402)
  g.name='Bronze terrace planter'
  g.userData.feet=[.116,.116,0]
  cyl(g,paint(0x4a3d31,.71,.14),0,.27,0,.161,.23,.54,4).rotation.y=PI/4
  cyl(g,dark,0,.541,0,.225,.229,.041,4).rotation.y=PI/4
// Fine overlapping branchlets keep the little conifer porous in silhouette.
  const sprig=artwork(192,384,(c,w,h)=>{
    function branch(x,y,len,a,n){
      const X=x+len*sin(a),Y=y-len*cos(a)
      c.beginPath();c.moveTo(x,y);c.lineTo(X,Y)
      c.lineWidth=n*1.43+2.963
      const hue=17+Math.floor(46*y/h+9*rng())
      c.strokeStyle='hsl('+hue+' 55% '+(22+25*rng())+'%)'
      c.stroke()
      if(!n)return
      for(let i=0;i<8;i++){
        const t=.09+.117*i
        branch(lerp(x,X,t),lerp(y,Y,t),len*(.223-.108*t+.115*rng()),
          a+(i%2?1:-1)*(.428+.6*rng()),n-1)
      }
    }
    for(let i=-1;i<=1;i++)branch(w*.5,h,h*(i?.669:.963),.224*i,3)
  })
  sprig.side=T.DoubleSide;sprig.alphaTest=.37
  const tuft=new T.PlaneGeometry(.232,.503)
  for(let i=0;i<24;i++){
    const a=i*2.4,t=i/24,r=.127*(1-t)
    const o=mesh(g,tuft,sprig,r*sin(a),.724+.291*t,r*cos(a),a)
    o.scale.set(1-.424*t,.869+.065*rng(),1)
    o.rotateX(.291*(1-t))
  }
  return g
}

export function clockTerrace(g,prop){
  // Keep the walk beside the colonnade, the steps and the line from the
  // shop doors to the trees open. Each piece follows the fall of the paving.
  partition(g,44.568,-5.953,44.181,-2.894,'kumquat')
  partition(g,53.908,-5.437,53.557,-2.719,'white')
  prop(cypress(),54.017,-2.907,.249)
  for(const [x,z] of [[45.379,-5.241],[45.211,-3.611],[54.624,-4.208],[60.459,-3.877]])
    prop(umbrella(x<50),x,z,.306)
  for(const [x,z,a,served] of [[46.264,-5.215,-.14,true],[46.074,-3.623,-.125,false],
    [55.451,-4.236,-.132,true],[55.346,-3.138,-.082,false],[56.696,-3.215,-.158,true],
    [61.382,-3.473,-.188,false]])prop(table(x>50,served),x,z,x>50?.428:.363,a)
  for(const [x,z,a,n] of [[44.955,-4.374,1.361,4],[46.309,-5.973,-.134,1],
    [46.195,-4.465,.108,1],[46.85,-3.573,-1.667,1]])prop(chairs(n),x,z,n>1?.353:.31,a)
}
