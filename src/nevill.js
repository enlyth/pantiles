// Eastern mouth of The Pantiles. Coordinates and historical sources in
// data/geo/church.md. Local facade frames look down the positive Z axis.
import * as T from 'three'
import {box,cyl,bar,mesh,group,place,paint,buffers,pbr,random,PI,cos,sin,lerp} from './core.js'
import {nevillOffset} from './grades.js'
import {ground,hit,disc} from './ground.js'
import {pavement} from './paving.js'
import {rearPaving} from './church.js'
import {bitmap,flowers} from './architecture.js'
import {iron,lead,ivory,brass,blockStone,render,roofTile,artwork,plate,caption,wallFrame,masonry,
  slabRoof,elevation,pipe,stack} from './masonry.js'

const claret=paint(0x54262c,.48,.32),gilt=paint(0xe0b569,.36,.57)
const bronze=paint(0x8d6634,.42,.4),sable=paint(0x1d2122,.43,.23)
const green=paint(0x253836,.54),teal=paint(0x407c7d,.56),rosewood=paint(0x5a3524,.44)
const globe=new T.SphereGeometry(1,10,6),roundel=new T.TorusGeometry(.066,.009,5,16)
const ball=(g,m,x,y,z,r,h=r,d=r)=>{
  const o=mesh(g,globe,m,x,y,z)
  o.scale.set(r,h,d)
  return o
}
const between=([x,z],[X,Z],t)=>[lerp(x,X,t),lerp(z,Z,t)]
const lintel=paint(0xdedacf,.67)
const centre=(g,y,z,w,h,d,m)=>box(g,m,g.len/2,y,z,w,h,d)
const foliage=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.8})

// The two hinge posts are on different levels. The gates meet at a
// horizontal latch while the lower rail clears the rising setts.
function post(parent,[x,z],large=false){
  const g=place(parent,group(),x,ground(x,z),z)
  const profile=[[.091,-.035],[.091,.063],[.075,.079],[.065,.093],[.065,.252],[.074,.272],[.074,.29],
    [.049,.327],[.038,.856],[.061,.873],[.062,.893],[.048,.9],[.048,1.032],[.072,1.044],
    [.073,1.066],[.046,1.079],[.029,1.103]]
  mesh(g,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),12),iron)
  ball(g,iron,0,1.151,0,.064,.072)
  cyl(g,gilt,0,1.077,0,.057,.055,.018,12)
  if(large){
    cyl(g,gilt,0,.297,0,.074,.076,.021,12)
    g.scale.set(1.37,1.067,1.37)
  }
  disc(x,z,large?.118:.091)
}
function panelRun(parent,a,b,swing=0){
  const q=wallFrame(parent,...a,...b),w=q.len
  const low=ground(...a),high=ground(...b),height=t=>lerp(low,high,t)
  const top=t=>height(t)+(swing?1.043:.921)+(swing===1?t:1-t)*(swing?.112:0)
  const [x,z]=between(a,b,.5)
  hit(x,z,w+.025,.072,q.rotation.y,false)
  const l=swing===-1?.022:.075,r=w-(swing===1?.022:.075)
  const member=(f,y,d)=>{
    const h=f(l/w),H=f(r/w)
    const p=box(q,iron,(l+r)/2,(h+H)/2+y,0,Math.hypot(r-l,H-h)+.015,d,.05)
    p.rotation.z=Math.atan2(H-h,r-l)
  }
  member(height,.138,.042)
  member(top,-.166,.034)
  member(top,0,.045)
  const n=Math.max(2,Math.round((r-l)/.149))
  for(let i=0;i<=n;i++){
    const u=lerp(l,r,i/n),t=u/w,size=i===0||i===n?.041:.018
    box(q,iron,u,(top(t)+height(t)+.12)/2,0,size,top(t)-height(t)-.126,size)
    if(i<n&&swing){
      const v=lerp(l,r,(i+.5)/n)
      mesh(q,roundel,i%5===2?bronze:iron,v,top(v/w)-.083,0)
    }
  }
  if(swing){
    const pin=swing===1?l:r
    for(const y of [.249,.841]){
      cyl(q,iron,pin,height(pin/w)+y,0,.046,.046,.112,10)
      box(q,sable,pin-swing*.048,height(pin/w)+y,0,.108,.04,.055)
    }
    box(q,iron,(l+r)/2,height(.5)+.178,.028,r-l,.064,.016)
    for(let i=0;i<5;i++)ball(q,bronze,lerp(l,r,(i+.5)/5),height((i+.5)/5)+.178,.039,.012)
  }
  return q
}
function signpost(parent,x,z){
  const g=place(parent,group(),x,ground(x,z),z)
  const profile=[[.139,-.05],[.139,.066],[.124,.097],[.118,.129],[.11,.79],[.129,.838],
    [.131,.868],[.124,.88],[.123,.91],[.07,.981],[.062,2.46],[.084,2.485],[.063,2.53],
    [.06,3.5],[.082,3.536],[.08,3.595],[.037,3.648]]
  mesh(g,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),16),claret)
  ball(g,claret,0,3.707,0,.098,.102)
  for(const y of [.868,2.482,3.571])cyl(g,bronze,0,y,0,y<1?.131:.084,y<1?.131:.084,.024,16)
  for(const [name,angle,y,length] of [
    ['The Common',.992,3.286,1.3],['Chapel Place',-.57,2.985,1.373],['The Pantiles',2.492,2.675,1.421]
  ]){
    const q=place(g,group(),0,y,0,angle)
    cyl(q,claret,0,0,0,.079,.079,.12,12)
    bar(q,iron,[.02,0,0],[length+.204,0,0],.026)
    ball(q,bronze,length+.206,0,0,.042)
    box(q,sable,.114+length/2,-.13,0,length,.193,.038)
    for(const x of [.211,length+.015])bar(q,iron,[x,0,0],[x,-.063,0],.013)
    for(const s of [-1,1]){
      const face=place(q,group(),.114+length/2,-.13,s*.027,s===1?0:PI)
      caption(face,name,0,0,0,length-.006,.19,'#171b19','#f3ead8',{style:'bold'})
    }
  }
  disc(x,z,.139)
}
function trough(g,a,b,k){
  const [x,z]=between(a,b,.5),rot=-Math.atan2(b[1]-a[1],b[0]-a[0])
  const w=Math.hypot(b[0]-a[0],b[1]-a[1])-.34
  const q=place(g,group(),x,ground(x,z),z,rot)
  hit(x,z,w+.049,.577,rot)
  box(q,green,0,.35,0,w,.527,.509)
  for(const s of [-1,1]){
    box(q,green,s*(w/2-.139),.071,0,.159,.165,.437)
    const f=place(q,group(),0,.349,s*.257,s<0?PI:0)
    for(const t of [-1,1]){
      box(f,green,t*(w*.5-.046),0,0,.086,.52,.035)
      box(f,green,0,t*.219,0,w,.067,.039)
      box(f,bronze,0,t*.175,0,w-.17,.01,.024)
      for(const r of [-1,1])ball(f,bronze,t*(w*.5-.049),r*.217,.023,.013)
    }
    caption(f,'THE  PANTILES',0,0,.025,1.021,.182,'#213633','#e3c489',{track:.041})
  }
  box(q,sable,0,.622,0,w+.057,.073,.573)
  box(q,0x40372d,0,.656,0,w-.027,.013,.47)
  const rand=random(k)
  for(const s of [-1,1]){
    const box=mesh(q,flowers(w-.153,rand),foliage,0,.764,s*.103)
    box.rotation.y=s<0?PI:0
    box.scale.set(1.04,1.25,1.32)
  }
}
const flank=[109.226,18.578],left=[107.832,20.444],right=[105.264,23.881]
const wing=[107.095,25.248],knuckle=[107.464,26.302],elbow=[107.106,28.793],end=[105.533,28.78]
function gate(parent){
  const g=group()
  g.name='Nevill Street entrance'
  parent.add(g)
  for(const p of [left,right])post(g,p,true)
  for(const p of [wing,knuckle,elbow])post(g,p)
  const mid=between(left,right,.5)
  panelRun(g,left,mid,1)
  panelRun(g,mid,right,-1)
  const q=place(g,group(),mid[0],ground(...mid),mid[1],-Math.atan2(right[1]-left[1],right[0]-left[0]))
  box(q,iron,.081,.745,.036,.218,.279,.041)
  box(q,iron,-.069,.741,.061,.423,.04,.039)
  cyl(q,gilt,.164,.76,.061,.027,.027,.12,10)
  box(q,bronze,.006,.977,.038,.117,.044,.052)
  for(const [a,b] of [[flank,left],[right,wing],[wing,knuckle],[knuckle,elbow],[elbow,end]])panelRun(g,a,b)
  trough(g,flank,left,675)
  trough(g,right,wing,318)
  signpost(g,107.509,20.294)
}

function apron(g){
  // Nevill Street is higher than the last shop. The inside edge is
  // directly below the ironwork. UVs continue the kerbside brick courses.
  const edges=[flank,left,right,wing,knuckle,elbow,end,[101.12,33.573]]
  const v=[],uv=[],idx=[]
  for(const [x,z] of edges.concat(rearPaving,[[111.2795,14.3035]])){
    const y=v.length<3*edges.length?ground(x,z)+.008:.62+nevillOffset
    v.push(x,y,z)
    uv.push(x/2.114,-z/2.114)
  }
  for(const [a,b,c] of [[13,0,8],[0,1,8],[1,2,8],[2,3,8],[3,8,9],[3,4,9],
    [4,5,9],[5,9,10],[5,6,10],[6,7,10],[7,10,11],[7,11,12]]){
    const dx=t=>v[t*3]-v[a*3],dz=t=>v[t*3+2]-v[a*3+2]
    if(dx(b)*dz(c)>dx(c)*dz(b))idx.push(a,c,b)
    else idx.push(a,b,c)
  }
  const m=pavement(pbr('brick_pavement_04',0xffffff,.47),'brick_pavement_04')
  m.color.setRGB(2.382,1.746,1.614)
  mesh(g,buffers(v,idx,uv),m)
}

const head=[90.12,14.99],alley=[87.24,15.73],tip=[105.93,26.8],door=[105.63,28.6]
const frontage=between(tip,head,4.95/19.734),townhouse=between(tip,head,8.55/19.734)
const side=between(door,[94.36,42.61],.27)
function frame(g,a,b,name){
  const q=wallFrame(g,...a,...b)
  q.name=name
  const rot=q.rotation.y
  const clipped=b===alley
  const [x,z]=between(a,b,clipped?.5-.04/q.len:.5)
  hit(x-.22*sin(rot),z-.22*cos(rot),q.len+(clipped?-.08:.022),.873,rot)
  return q
}

const plaster=render.clone()
plaster.color.setRGB(1.38,1.212,1.092)
const glass=new T.MeshStandardMaterial({color:0x435650,metalness:.58,roughness:.124,transparent:true,
  opacity:.306,depthWrite:false,envMapIntensity:1.52})
const lamp=new T.MeshStandardMaterial({color:0xead9a0,emissive:0xffc26d})
lamp.userData.light='pendant'
const rooms=new T.MeshBasicMaterial({map:bitmap('decor_shop'),color:0x827760})
rooms.userData.light='shop'
function shopFloor(g,bottom,top,depth,mid=.56){
  // Follow the angle of each party wall into the shop. Rectangular
  // backdrops would poke through the display next door at the chamfers.
  const [left,right]=g.ends
  const a=.015,b=g.len-.015,A=a+depth*left,B=b-depth*right
  const geom=new T.PlaneGeometry(B-A,top-bottom),uv=geom.attributes.uv
  for(let i=0;i<4;i++)uv.setXY(i,mid+(uv.getX(i)-.5)*Math.min(.443,g.len*.062),.516+(uv.getY(i)-.5)*.331)
  mesh(g,geom,rooms,(A+B)/2,(bottom+top)/2,-depth)
  const base=buffers([a,bottom,0,b,bottom,0,B,bottom,-depth,A,bottom,-depth],[0,1,2,0,2,3],[0,0,1,0,1,1,0,1])
  mesh(g,base,0x735641)
  const ceiling=base.clone()
  ceiling.setIndex([0,2,1,0,3,2])
  ceiling.computeVertexNormals()
  mesh(g,ceiling,0x4c4033,0,top-bottom,0)
  for(const [u,v] of [[a,A],[b,B]]){
    box(g,0x655341,(u+v)/2,(bottom+top)/2,-depth/2,.037,top-bottom,Math.hypot(depth,u-v)+.02,Math.atan2(u-v,depth))
  }
}
const panes=[]
function pane(seed){
  const i=seed%5
  if(!panes[i]){
    const m=artwork(154,248,(c,w,h)=>{
      const r=random(41+i),f=c.createLinearGradient(0,0,0,h)
      f.addColorStop(0,'#383c40');f.addColorStop(.65,'#191c1f');f.addColorStop(1,'#101010')
      c.fillStyle=f;c.fillRect(0,0,w,h)
      const blind=[0,.73,.28,.05,.97][i]
      for(let y=0;y<h*blind;y+=5){
        c.fillStyle='rgba(204,193,171,'+(.36+.07*r())+')'
        c.fillRect(0,y,w,4)
      }
      for(let x=0;x<w;x++){
        const k=Math.min(x,w-x)
        if(k>12+7*i)continue
        c.fillStyle='rgba(179,176,165,'+(.18+.09*sin(x*.46)+r()*.051)+')'
        c.fillRect(x,0,1,h)
      }
      c.lineWidth=8;c.strokeStyle='#080706';c.shadowColor='#000';c.shadowBlur=13;c.strokeRect(0,0,w,h)
    })
    m.roughness=.127;m.metalness=.23;m.userData.light='pane'+i
    panes[i]=m
  }
  return panes[i]
}
function sash(q,[x,y,w,h],seed,style){
  const g=place(q,group(),x,y,0),m=style==='board'?iron:ivory
  plate(g,pane(seed),0,h/2,-.156,w+.011,h+.01)
  for(const s of [-1,1]){
    box(g,m,s*(w/2-.036),h/2,-.105,.074,h,.109)
    box(g,m,0,h/2+s*(h/2-.035),-.106,w-.126,.071,.111)
    box(g,m,s*(w/2-.081),h/2,-.094,.026,h,.034)
    if(style==='board'){
      box(g,m,s*w/6,h/2,-.128,.027,h-.13,.031)
    }else{
      box(g,0xd9d5cb,s*(w/2+.052),h/2,.049,.114,h+.169,.099)
      box(g,ivory,s*(w/2+.095),h/2,.103,.037,h+.151,.036)
      if(style==='corner')box(g,m,s*(w*.259),h/2,-.125,.021,h-.124,.033)
    }
  }
  box(g,m,0,h/2,-.092,w-.1,.064,.087)
  if(style==='board')for(const a of [.25,.75])box(g,m,0,h*a,-.129,w-.12,.024,.029)
  box(g,style==='board'?iron:lintel,0,-.056,.023,w+.263,.109,.37)
  box(g,ivory,0,h+.05,.05,w+.24,.103,.132)
  if(style==='corner'&&y<6.2){
    for(const [a,u,d,f] of [[.143,.326,.145,.09],[.224,.366,.174,.112],[.282,.556,.224,.061],[.352,.653,.311,.081]]){
      box(g,a===.352?ivory:lintel,0,h+a,.05,w+u,f,d)
    }
  }
}
function doorSet(g,x,y,w,h,m,glazed=true){
  const q=place(g,group(),x,y,-.119)
  const s=glazed?1:-1
  if(glazed)plate(q,glass,0,h*.5,.012,w,h)
  else plate(q,pane(0),0,h*.5,-.111,w,h)
  for(const t of [-1,1]){
    box(q,m,t*(w/2-.048),h/2,.025,.096,h,.133)
    box(q,m,0,h/2+t*(h/2-.081),.027,w-.163,.162,.127)
  }
  box(q,m,0,.278,.03,w-.13,.289,.091)
  box(q,m,0,.443,.037,w-.128,.068,.104)
  const u=s*(w/2-.083)
  bar(q,brass,[u,.906,.176],[u,1.287,.176],.019)
  for(const a of [.916,1.274])bar(q,brass,[u,a,.192],[u,a,.058],.021)
  box(q,brass,0,.091,.101,w-.222,.119,.021)
  box(q,blockStone,0,-.036,.096,w+.04,.096,.375)
}

// Mitre the ends of the horizontal mouldings at an external corner so
// the front, door and return read as one continuous fascia.
function band(g,m,y,h,rear,front,left=0,right=0){
  const geo=new T.BoxGeometry(g.len,h,front-rear),p=geo.attributes.position
  for(let i=0;i<p.count;i++){
    const f=(front+rear)/2+p.getZ(i)
    p.setX(i,p.getX(i)+(p.getX(i)<0?-left:right)*f)
  }
  geo.computeVertexNormals()
  return mesh(g,geo,m,g.len/2,y,(rear+front)/2)
}
function ribbedPier(g,x,m,y,w,d){
  box(g,m,x,y/2,d/2,w,y,d)
  for(const h of [.106,.567,y-.135,y-.054]){
    box(g,m,x,h,d*.556,w+.046,.066,d+.024)
  }
  for(let k=-2;k<=2;k++)box(g,m,x+k*w/6,y*.528,d+.01,.018,y*.633,.024)
}
function displayBase(g,m,y,n){
  const w=g.len
  centre(g,(y-.196)/2,.039,w,y+.196,.153,m)
  centre(g,.132,.124,w,.167,.063,m)
  centre(g,y-.01,.087,w,.041,.178,rosewood)
  for(let j=0;j<n;j++){
    const x=w*(j+.5)/n,d=w/n-.17
    for(const s of [-1,1]){
      box(g,m,x,(.18+y)/2+s*(y-.359)/2,.121,d,.032,.032)
      box(g,m,x+s*(d-.024)/2,(.18+y)/2,.121,.03,y-.369,.031)
    }
  }
}

const enamel=paint(0xe4d9c6,.61),ink=paint(0x283237,.63)
const gem=[0x368891,0x901f3d,0x79a061,0xdef0f8].map(c=>paint(c,.23,.41))
const bust=new T.LatheGeometry([[.096,0],[.095,.039],[.126,.131],[.123,.152],[.057,.177],
  [.043,.202],[.041,.242],[.011,.243]].map(p=>new T.Vector2(...p)),10)
const chain=new T.TorusGeometry(.078,.004,4,17,PI*1.123)
function jewellery(g,x,y,z,k){
  const q=place(g,group(),x,y,z,.22*sin(k*1.728))
  const linen=k%3===0?ink:enamel,m=k%2?brass:gilt
  box(q,0x302719,0,.016,0,.248,.031,.163)
  mesh(q,bust,linen,0,.031,0).scale.z=.62
  const o=mesh(q,chain,m,0,.218,.069)
  o.rotation.z=PI-.18;o.scale.y=1.184
  ball(q,gem[k%4],0,.109,.071,.016,.023,.012)
  box(q,ivory,.077,.045,.101,.052,.029,.004).rotation.x=-.31
}
function jeweller(g,corner=false){
  const w=g.len
  const [left,right]=g.ends
  const sill=.834,lid=2.936
  if(corner){
    shopFloor(g,.153,lid,.614,.712)
    doorSet(g,w/2,.169,w-.419,2.427,rosewood)
    for(const s of [-1,1]){
      box(g,rosewood,w/2+s*(w/2-.143),1.44,-.089,.251,2.9,.467)
      ribbedPier(g,w/2+s*(w/2-.116),teal,lid,.227,.188)
    }
    plate(g,pane(4),w/2,2.77,-.083,w-.347,.415)
    centre(g,.096,.002,w,.099,.18,blockStone)
  }else{
    shopFloor(g,sill,lid,.978,.354)
    displayBase(g,teal,sill,3)
    plate(g,glass,w/2,(lid+sill)/2,.054,w-.03,lid-sill)
    for(const y of [sill+.101,sill+.592,sill+1.135]){
      centre(g,y,-.223,w-.106,.037,.463,0x665446)
      centre(g,y,-.017,w-.127,.018,.028,brass)
    }
    for(let j=0;j<=3;j++){
      const x=.092+(w-.184)*j/3
      box(g,teal,x,1.855,.086,j%3===0?.184:.056,2.258,.13)
      if(j===3)continue
      const mid=x+(w-.184)/6
      caption(g,'GLITTERATI',mid,2.756,-.006,(w-.184)/3-.033,.378,'#c7bcac','#504437',
        {border:false,size:.589,font:'Arial,sans-serif',track:.073})
      box(g,lamp,mid,2.517,-.211,.764,.038,.058)
      for(let k=0;k<4;k++){
        const u=mid+(k-1.5)*.302,n=k+j*4
        jewellery(g,u,1.445,-.183,n)
        if(k!==j)jewellery(g,u,1.988,-.203,n+3)
        const p=place(g,group(),u,.994,-.203,n*.074-.291)
        box(p,n%2?ink:enamel,0,0,0,.236,.064,.173)
        for(const s of [-1,1]){
          box(p,n%2?enamel:ink,s*.052,.041,0,.084,.028,.104)
          cyl(p,brass,s*.052,.058,0,.024,.024,.011,8)
          ball(p,gem[(n+2)%4],s*.052,.067,0,.013)
        }
      }
    }
  }
  band(g,teal,3.296,.784,-.148,.192,left,right)
  band(g,teal,2.935,.057,-.106,.226,left,right)
  band(g,lead,3.721,.084,-.063,.243,left,right)
  caption(g,corner?['GLITTERATI','~DESIGNER JEWELLERY']:'GLITTERATI',w/2,3.298,.225,w-.149,.673,
    '#407c7d','#f2eee2',{border:false,size:corner?.83:.72,font:'Arial,sans-serif',track:.073})
  const x=corner?w/2:left?w-1.396:1.395
  const cuts=[[x,4.123,1.075,1.975,'void'],[x,6.986,1.056,1.297,'void']]
  elevation(g,plaster,3.748,9.155,cuts)
  for(const [i,v] of cuts.entries())sash(g,v,i+Math.floor(w),'corner')
  for(const [y,h,z,m] of [[6.888,.112,.127,lintel],[6.951,.035,.155,ivory],[8.558,.047,.082,lintel],
    [8.661,.143,.127,ivory],[8.792,.122,.187,lintel],[8.875,.07,.253,ivory],[8.946,.06,.271,lead],
    [9.077,.214,.188,ivory],[9.219,.077,.27,lead]])band(g,m,y,h,-.035,z,left,right)
  if(!corner&&left){
    caption(g,'THE PANTILES',.961,4.046,.043,1.36,.202,'#2d3c47','#e9dfc7',{track:.041})
  }
}

function eyebrow(g,x,y,w,h,spring,z,d,m){
  const path=new T.Shape()
  path.moveTo(-w/2,h)
  path.lineTo(w/2,h)
  path.lineTo(w/2,0)
  path.quadraticCurveTo(0,spring*2,-w/2,0)
  path.closePath()
  const geo=new T.ExtrudeGeometry(path,{depth:d,bevelEnabled:false,curveSegments:10})
  mesh(g,geo,m,x,y,z)
}
function arc(g,x,y,w,h,z,r,m){
  let a=[x-w/2,y,z]
  for(let i=1;i<=8;i++){
    const u=i/8,b=[x+(u-.5)*w,y+h*4*u*(1-u),z]
    bar(g,m,a,b,r,5);a=b
  }
}
function noFiveUpper(q,n){
  const w=q.len/n
  const cuts=Array.from({length:n},(_,i)=>[(i+.5)*w,4.788,1.223,2.458,'void'])
  elevation(q,render,3.78,8.54,cuts,{weather:.1})
  const [left,right]=q.ends
  for(const [y,h,z,m] of [[3.877,.193,.267,ivory],[3.996,.071,.191,lintel],[4.577,.116,.159,ivory],
    [4.699,.079,.19,lintel],[7.733,.077,.094,ivory],[8.464,.134,.153,ivory],
    [8.557,.052,.169,lead]])band(q,m,y,h,-.054,z,left,right)
  for(let i=0;i<=n;i++){
    const x=i===0?.107:i===n?q.len-.107:w*i
    box(q,ivory,x,6.488,.073,.211,3.782,.144)
    for(const p of [4.713,7.269,7.698]){
      box(q,ivory,x,p,.091,.28,.187,.194)
      box(q,lintel,x,p+.11,.113,.302,.038,.211)
    }
    if(i===n)break
    const a=w*(i+.5)
    sash(q,cuts[i],i+1,'tall')
    eyebrow(q,a,7.177,1.605,.33,.132,.016,.179,ivory)
    box(q,ivory,a,7.416,.166,.167,.329,.085)
    // A pierced-looking diamond frieze beneath each window.
    box(q,lintel,a,4.26,.042,w-.082,.42,.038)
    const count=Math.round((w-.198)/.276),dx=(w-.198)/count
    for(let k=0;k<count;k++){
      const p=i*w+.099+(k+.5)*dx
      for(const s of [-1,1])box(q,ivory,p,4.271,.079,.041,Math.hypot(dx,.376),.036).rotation.z=s*Math.atan(dx/.376)
    }
  }
}
function bed(g,x,y,k){
  const finish=[0x83695c,0x878585,0xb9936f][k%3],cover=[0x922f42,0x5e7772,0x998d64][k%3]
  const q=place(g,group(),x,y,-1.348,.113*(k%2?1:-1))
  for(const s of [-1,1]){
    for(const t of [-1,1])cyl(q,rosewood,s*.664,.085,t*.838,.045,.053,.172,8)
    box(q,0x4a3322,s*.759,.212,0,.087,.168,1.946)
  }
  box(q,finish,0,.649,-.932,1.656,1.271,.127)
  box(q,0xd3c7a8,0,.316,.035,1.545,.243,1.918)
  box(q,0xe8e4d8,0,.5,.117,1.583,.137,1.849)
  box(q,cover,0,.591,.652,1.623,.052,.614)
  for(let i=-2;i<=2;i++)box(q,0xf1d8af,0,.627,.701+i*.056,1.624,.009,.014)
  for(const s of [-1,1]){
    box(q,cover,s*.797,.421,.652,.047,.409,.614)
    for(let i=-3;i<=3;i++)ball(q,0x695446,i*.207,.977+s*.128,-.859,.019)
    const pillow=ball(q,0xf7ebdf,s*.392,.713,-.552,.381,.176,.366)
    pillow.rotation.x=.271
    const cushion=ball(q,cover,s*.301,.717,-.188,.25,.245,.098)
    cushion.rotation.x=-.308
    ball(q,brass,s*.301,.717,-.083,.019)
  }
}
function readingLamp(g,x,y,z){
  box(g,rosewood,x,y+.285,z,.415,.569,.457)
  box(g,0xb98057,x,y+.578,z,.44,.038,.479)
  ball(g,ivory,x,y+.799,z,.132,.207,.13)
  cyl(g,brass,x,y+1.016,z,.027,.032,.123)
  cyl(g,lamp,x,y+1.129,z,.201,.134,.246)
}
function andSoToBed(q,n){
  const w=q.len/n,corner=n===1
  const [left,right]=q.ends
  const y=3.779
  noFiveUpper(q,n)
  for(const [h,d,z,m] of [[3.348,.725,.214,green],[3,.102,.257,green],[2.928,.039,.248,sable],
    [3.642,.049,.254,green],[3.718,.079,.279,lead]])band(q,m,h,d,-.129,z,left,right)
  if(corner){
    // The angled window is a shallow vitrine. Its far jamb meets
    // the narrower pavement and the return into Pink Alley.
    shopFloor(q,.472,3.14,.941,.34)
    displayBase(q,green,.47,2)
    for(let i=-1;i<=1;i++){
      const p=place(q,group(),q.len/2+i*.589,.684,-.338,i*.18)
      for(let j=0;j<3;j++)ball(p,[0xac7860,0xf5ecda,0xa3ac92][j],0,j*.226,0,.309,.148,.221)
    }
    caption(q,'AND SO TO BED',q.len/2,3.337,.239,q.len-.119,.473,'#253836','#fff6df',{track:.044})
  }else{
    shopFloor(q,.393,3.07,2.947,.556)
    for(const h of [0,1]){
      const x=w*(1+3*h)
      for(const s of [-1,1]){
        bed(q,x+s*w/2,.456,h===0?1:2)
      }
      readingLamp(q,x,.474,-.851)
      const centreOfSign=x+(h===0?0:.018)
      caption(q,'AND SO TO BED',centreOfSign,3.349,.243,3.778,.526,'#253836','#fff6df',{track:.05})
    }
  }
  for(let i=0;i<n;i++){
    const x=(i+.5)*w
    if(i===2){
      box(q,green,x,.228,-.102,w,.138,.511)
      doorSet(q,x,.285,1.155,2.469,green)
      for(const s of [-1,1]){
        const u=x+s*(w/2+.578)*.5
        box(q,green,u,1.431,-.106,(w-1.129)/2,2.483,.112)
        plate(q,pane(3),u,1.635,.009,(w-1.45)/2,1.613)
      }
      box(q,green,x,2.874,-.113,w,.29,.156)
      caption(q,'AND SO TO BED',x,3.316,.252,w-.24,.43,'#253836','#f6deb9',
        {style:'bold',track:-.053})
      continue
    }
    if(!corner){
      const f=place(q,group(),x-w/2,0,0)
      f.len=w
      displayBase(f,green,.462,2)
    }
    plate(q,glass,x,1.703,.09,w-.141,2.49)
    eyebrow(q,x,2.597,w-.035,.358,.253,.022,.152,green)
    arc(q,x,2.606,w-.086,.23,.19,.014,lintel)
    box(q,green,x,.451,.111,w,.075,.169)
    if(i===0||i===n-1){
      const v=x+(i===0?-.24:.234)*w
      caption(q,['S A L E','~FINE LINENS'],v,1.942,-.129,.658,.581,'#a12651','#ffeadd',{size:.8,border:false})
      for(const s of [-1,1])bar(q,sable,[v+s*.279,2.228,-.129],[v+s*.279,3,-.129],.004,4)
    }
  }
  for(let i=0;i<=n;i++){
    const u=i===0?.105:i===n?q.len-(corner?.193:.096):w*i
    ribbedPier(q,u,green,2.968,.166,.196)
  }
}

function boards(q,cuts){
  elevation(q,render,3.746,10.119,cuts)
  for(let i=0;i<34;i++){
    const y=3.846+i*.1874
    const cut=cuts.find(([,a,,h])=>y>a-.118&&y<a+h+.118)
    if(!cut)centre(q,y,.012,q.len,.184,.042,ivory).rotation.x=-.11
    else for(const s of [-1,1]){
      const w=(q.len-cut[2])/2-.05
      box(q,ivory,q.len/2+s*(q.len-w)/2,y,.012,w,.184,.042).rotation.x=-.11
    }
  }
  for(const [i,v] of cuts.entries())sash(q,v,2*i+1,'board')
  for(const s of [-1,1])box(q,ivory,q.len/2+s*(q.len/2-.048),6.935,.073,.108,6.392,.078)
  for(const [y,h,d,m] of [[9.965,.177,.215,ivory],[10.095,.134,.37,ivory],[10.172,.06,.49,lead]]){
    centre(q,y,.046,q.len,h,d,m)
  }
}
function numberThree(q){
  const x=q.len/2
  boards(q,[[x,4.592,1.172,1.954,'void'],[x,7.363,1.149,1.846,'void']])
  centre(q,3.291,.039,q.len,.938,.273,teal)
  centre(q,3.714,.071,q.len,.127,.419,lead)
  centre(q,2.867,.097,q.len,.101,.38,teal)
  centre(q,1.31,-.359,q.len,3.162,.251,teal)
  centre(q,.147,-.039,q.len,.088,.45,blockStone)
  doorSet(q,2.546,.207,1.218,2.496,teal,false)
  plate(q,pane(1),.926,1.64,-.089,1.418,2.27)
  for(let i=0;i<=3;i++)box(q,teal,.216+i*.474,1.648,-.063,.065,2.318,.105)
  for(let i=0;i<5;i++)box(q,teal,.926,.535+i*.554,-.059,1.482,.061,.105)
  for(const u of [.099,x,q.len-.12])ribbedPier(q,u,teal,2.856,.207,.153)
  caption(q,'3',2.52,3.28,.203,.255,.326,'#292c27','#f3e4c4')
  pipe(q,q.len-.251,.142,10.05,.223)
}

function mitre(a,b,c){
  const x=b[0]-a[0],z=b[1]-a[1],X=c[0]-b[0],Z=c[1]-b[1]
  return (z*X-x*Z)/(Math.hypot(x,z)*Math.hypot(X,Z)+x*X+z*Z)
}
function attic(q,backA){
  const w=q.len
  const d=Math.hypot(frontage[0]-backA[0],frontage[1]-backA[1])
  for(const x of [.022,w-.022]){
    masonry(q,render,x,9.384,-d/2,.041,1.588,d)
    const side=buffers([x,10.131,-.04,x,12.87,-1.509,x,12.87,-d,x,10.131,-d],
      [0,1,2,0,2,3],[.25,.04,.25,.89,2.21,.89,2.21,.04])
    mesh(q,side,render)
  }
  const h=Math.hypot(1.509,2.775)
  masonry(q,roofTile,w*.5,11.48,-.743,w+.207,.127,h+.067).rotation.x=Math.atan2(2.775,1.509)
  centre(q,12.874,-(d+1.46)/2,w+.112,.129,d-1.39,lead)
  masonry(q,render,w/2,10.383,-d,w,4.832,.32)
  stack(q,w-.178,11.034,-d+.51,.81,2.287,2)
}
function returnShops(g){
  const left=[94.36,42.61]
  const q=wallFrame(g,...left,...side),w=q.len
  q.name='Nevill Street return'
  boards(q,[[w/2,4.34,1.516,2.04,'void'],[w/2,7.346,1.494,1.797,'void']])
  for(let i=0;i<5;i++){
    const x=w*(i+.5)/5
    plate(q,pane(i+2),x,1.687,.035,w/5,2.783)
    for(const y of [5.32,8.257])if(i!==2){
      box(q,ivory,x,y,.087,1.357,1.976,.11)
      plate(q,pane(i),x,y,.197,1.214,1.826)
      box(q,ivory,x,y,.216,1.255,.074,.051)
      box(q,ivory,x,y-.945,.159,1.423,.119,.335)
    }
  }
  for(let i=0;i<=5;i++)box(q,0x785633,w*i/5,1.544,.123,.131,3.076,.243)
  centre(q,3.318,.069,w,.84,.24,0xbea37e)
  centre(q,.126,.068,w,.617,.183,0x72533a)
  caption(q,'Choice Carpets, Curtains & Blinds',w/2,3.281,.217,8.288,.602,'#bea37e','#362416',{border:false})
  masonry(q,render,w-.053,5.083,-3.129,.115,10.069,6.303)
  centre(q,10.087,-3.271,w,.123,6.448,roofTile)
  masonry(q,render,.031,4.998,-3.061,.118,10.175,6.145)
  pipe(q,w-.154,.159,10.16,.281)
}
function terrace(g,footprints){
  const turn=mitre(townhouse,head,alley),a=mitre(side,door,tip),b=mitre(door,tip,frontage)
  const make=(from,to,left,right,name)=>{
    const q=frame(g,from,to,name)
    q.ends=[left,right]
    return q
  }
  const p=make(townhouse,head,0,turn,'And So To Bed')
  const c=make(head,alley,turn,0,'And So To Bed corner')
  const t=make(frontage,townhouse,0,0,'3 The Pantiles')
  const left=make(side,door,0,a,'Glitterati return')
  const entry=make(door,tip,a,b,'Glitterati entrance')
  const right=make(tip,frontage,b,0,'Glitterati')
  andSoToBed(p,5)
  // Finish with a corner stile just inside the wall of Pink Alley.
  c.len-=.093
  masonry(c,render,c.len+.045,4.151,-.178,.096,8.769,.356)
  box(c,green,c.len-.034,1.809,.058,.213,3.833,.136)
  andSoToBed(c,1)
  numberThree(t)
  jeweller(left)
  jeweller(entry,true)
  jeweller(right)
  const backA=[97.611,29.662],backB=[94.727,27.507]
  const roofs=[
    [8.439,[townhouse,head,alley,[85.24,22.14],[92.56,27.1],backB]],
    [10.041,[frontage,townhouse,backB,backA]],
    [9.078,[tip,frontage,backA,side,door]]
  ]
  for(const [h,points] of roofs){
    slabRoof(g,lead,points,h,.102)
    footprints.push(points)
  }
  attic(t,backA)
  returnShops(g)
}
export function nevill(g,footprints,unit){
  unit(99.5,12.7,109.6,19,9,'Framptons',0x19272a,3,'stucco',{balcony:true})
  gate(g)
  apron(g)
  terrace(place(g,group(),0,nevillOffset,0),footprints)
}
