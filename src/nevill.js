// Eastern mouth of The Pantiles. Coordinates and historical sources in
// data/geo/church.md. Local facade frames look down the positive Z axis.
import * as T from 'three'
import {box,cyl,bar,mesh,group,place,paint,buffers,pbr,random,PI,cos,sin,lerp} from './core.js'
import {nevillOffset} from './grades.js'
import {ground,hit,disc} from './ground.js'
import {pavement} from './paving.js'
import {rearPaving} from './church.js'
import {mahogany,elm,timber} from './pubJoinery.js'
import {flowers} from './architecture.js'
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
// Right jamb of the bank’s clipped doorway.
const flank=[110.417,17.7],returnPost=[109.8824,20.0742],left=[107.832,20.444],right=[105.264,23.881]
const wing=[107.095,25.248],knuckle=[107.464,26.302],elbow=[107.106,28.793],end=[105.533,28.78]
function gate(parent){
  const g=group()
  g.name='Nevill Street entrance'
  parent.add(g)
  for(const p of [left,right])post(g,p,true)
  for(const p of [returnPost,wing,knuckle,elbow])post(g,p)
  const mid=between(left,right,.5)
  panelRun(g,left,mid,1)
  panelRun(g,mid,right,-1)
  const q=place(g,group(),mid[0],ground(...mid),mid[1],-Math.atan2(right[1]-left[1],right[0]-left[0]))
  box(q,iron,.081,.745,.036,.218,.279,.041)
  box(q,iron,-.069,.741,.061,.423,.04,.039)
  cyl(q,gilt,.164,.76,.061,.027,.027,.12,10)
  box(q,bronze,.006,.977,.038,.117,.044,.052)
  for(const [a,b] of [[flank,returnPost],[returnPost,left],[right,wing],[wing,knuckle],[knuckle,elbow],[elbow,end]])panelRun(g,a,b)
  trough(g,returnPost,left,675)
  trough(g,right,wing,318)
  signpost(g,107.509,20.294)
}

function apron(g){
  // Nevill Street is higher than the last shop. The inside edge is
  // directly below the ironwork. UVs continue the kerbside brick courses.
  const edges=[flank,left,right,wing,knuckle,elbow,end,[101.12,33.573]]
  const v=[],uv=[],idx=[]
  for(const point of edges.concat(rearPaving,[[112.21,14.8765],returnPost])){
    const [x,z]=point
    const y=edges.includes(point)||point===returnPost?ground(x,z)+.008:.62+nevillOffset
    v.push(x,y,z)
    uv.push(x/2.114,-z/2.114)
  }
  for(const [a,b,c] of [[13,0,8],[0,14,8],[14,1,8],[1,2,8],[2,3,8],[3,8,9],[3,4,9],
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
// Connect all the facets of a shop to a single room. Vertices apply to the
// same frontage as the glazing. Keep furnishings and outside party walls
// within the mapped block, including the diagonal return into Pink Alley.
const wainscot=paint(0xa19680,.704),linen=paint(0xf5ecdd,.827)
const lampGlass=paint(0x5a615b,.166,.456)
function shopFloor(g,y,h,points,walls){
  const floor=mahogany.clone()
  floor.roughness=.526
  floor.color.setRGB(1.035,1.053,1.038)
  slabRoof(g,floor,points,y-.132,.132)
  slabRoof(g,linen,points,h,.113)
  for(const i of walls){
    const q=wallFrame(g,...points[(i+1)%points.length],...points[i])
    const w=q.len,x=w/2
    masonry(q,plaster,x,(h+y)/2,-.049,w+.07,h-y+.048,.1)
    box(q,wainscot,x,y+.373,.014,w,.747,.034)
    for(const [a,m] of [[y+.06,rosewood],[y+.746,linen],[h-.101,linen],[h-.045,wainscot]]){
      box(q,m,x,a,.045,w,.068,.061)
    }
    const n=Math.round(w/.917)
    for(let k=0;k<=n;k++)box(q,linen,w*k/n,y+.381,.034,.036,.649,.017)
  }
}
const velvet=new T.SphereGeometry(1,12,8)
{
  const p=velvet.attributes.position
  const soft=t=>Math.abs(t)<1e-6?0:Math.sign(t)*Math.abs(t)**.492
  for(let i=0;i<p.count;i++){
    const x=soft(p.getX(i)),y=soft(p.getY(i)),z=soft(p.getZ(i))
    p.setXYZ(i,x*(1-.052*Math.cos(y*5.4)),y,z*(1-.042*Math.sin(x*6.3)))
  }
  velvet.computeVertexNormals()
  // SphereGeometry duplicates the poles for the UV seam.
  const n=velvet.attributes.normal
  for(let i=0;i<n.count;i++)if(Math.abs(p.getY(i))>.999)n.setXYZ(i,0,Math.sign(p.getY(i)),0)
}
function pillow(g,c,x,y,z,w,h,d){
  const p=mesh(g,velvet,c,x,y,z)
  p.scale.set(w/2,h/2,d/2)
  return p
}
// Pulled-back curtain panels with a cord and pleats gathered at waist height.
function drapes(g,x,z,y,h,w,m){
  const p=[],u=[],i=[],shade=[]
  for(let v=0;v<=8;v++){
    const t=v/8,d=Math.exp(-((t-.365)**2)*19)
    for(let j=0;j<=21;j++){
      const a=j/21,k=p.length/3
      const f=cos(j*PI*2/3),s=.852+.17*f-.22*d
      p.push(x+w*a*(1-.685*d),y+h*t+.024*f*(1-t),z+(.051-.024*d)*f)
      u.push(a,t);shade.push(s,s,s)
      if(v&&j){
        if(w>0)i.push(k-23,k-22,k,k-23,k,k-1)
        else i.push(k-23,k,k-22,k-23,k-1,k)
      }
    }
  }
  mesh(g,buffers(p,i,u,null,shade),m)
  const a=y+h*.365
  bar(g,gilt,[x,a,z+.026],[x+w*.334,a-.042,z+.037],.014,6)
  bar(g,gilt,[x+w*.323,a-.045,z+.05],[x+w*.341,a-.224,z+.076],.009,6)
  cyl(g,bronze,x+w*.341,a-.267,z+.076,.041,.014,.091,7)
}
function dresser(g,x,z,w,y){
  const p=place(g,group(),x,y,z)
  timber(p,mahogany,0,.428,0,w,.766,.444)
  timber(p,elm,0,.821,0,w+.041,.056,.487)
  for(const s of [-1,1]){
    for(const t of [-1,1])box(p,rosewood,s*(w/2-.08),.048,.163*t,.089,.096,.08)
    for(let k=0;k<3;k++){
      const a=.19+.243*k,u=s*w*.244
      timber(p,elm,u,a,.244,w*.473,.216,.048,0,k)
      box(p,gilt,u,a,.286,.088,.023,.04)
    }
  }
  return p
}
function mirror(g,x,y,z,w,h){
  timber(g,mahogany,x,y,z,w,h,.051)
  box(g,gilt,x,y,z+.032,w-.063,h-.063,.026)
  box(g,lampGlass,x,y,z+.05,w-.103,h-.103,.016)
}
function pendant(g,x,y,z){
  bar(g,bronze,[x,y+.011,z],[x,y-.35,z],.009,6)
  cyl(g,brass,x,y-.354,z,.057,.048,.091,8)
  cyl(g,lamp,x,y-.459,z,.196,.108,.202,14)
  cyl(g,gilt,x,y-.56,z,.196,.196,.014,14)
}
function bedroom(g){
  const d=5.081,w=g.len
  shopFloor(g,.429,3.007,[[0,0],[w,0],[w+1.867,-2.324],[w+.729,-d],[0,-d]],[2,3,4])
  box(g,rosewood,w/2,.356,-.286,1.378,.153,.413)
  for(let i=0;i<3;i++){
    const x=[2.003,w/2,9.977][i]
    const q=dresser(g,x,-d+.373,1.664,.43)
    mirror(g,x,2.034,-d+.081,1.043,1.27)
    pendant(g,x,3.008,-3.224)
    for(let a=0;a<3;a++)pillow(q,[linen,0x9ca796,0xf3e2ce][a],-.411,.911+a*.085,.045,.551,.091,.327)
    ball(q,ivory,.495,1.016,.018,.113,.177,.113)
    cyl(q,brass,.495,1.17,.018,.049,.029,.206,8)
    cyl(q,lamp,.495,1.326,.018,.169,.114,.181,12)
  }
  // A rack of folded linens is visible through the central door.
  for(const x of [3.698,7.508]){
    timber(g,elm,x,1.521,-4.831,1.29,2.186,.375)
    box(g,0x4e3f33,x,1.531,-4.642,1.196,2.047,.032)
    for(let j=0;j<5;j++){
      const y=.551+.401*j
      timber(g,elm,x,y,-4.499,1.283,.054,.292)
      for(const s of [-1,1])for(let i=0;i<3;i++){
        const tone=[linen,0x93786f,0x859887,0xd4bda2][(i+j+(s===1?1:2))%4]
        box(g,tone,x+s*.292,y+.079+i*.102,-4.491,.514,.099,.292)
      }
    }
  }
  // The front room is visible from both the main window and the chamfer.
  for(const s of [-1,1])drapes(g,s<0?.128:w-.105,-.316,.505,2.445,-.46*s,0xb28e7c)
  for(const x of [w*.4,w*.6])drapes(g,x,-.544,.493,2.424,x<w/2?-.357:.357,0xa98477)
  const q=place(g,group(),w+1.042,0,-2.914,.684)
  const chest=dresser(q,0,0,1.082,.437)
  for(let i=0;i<3;i++)pillow(chest,i===1?0x97726c:linen,.031,.928+.158*i,.018,.866,.168,.379).rotation.y=.05*i
  box(g,0xb5a386,w/2,.437,-1.911,1.561,.018,2.907)
  for(const s of [-1,1])box(g,0x704c37,w/2+.667*s,.448,-1.911,.039,.008,2.794)
}
function boutique(q){
  const d=6.425,w=q.len
  shopFloor(q,.151,2.924,[[0,0],[w,0],[w,-d],[-.659,-d],[-.837,-1.622]],[1,2])
  // Low cabinets follow the two sides. The angled door looks down a real
  // aisle towards a wall of jewellery cases, with a till off to one side.
  for(const [x,z,yaw,length] of [[2.51,-5.986,0,4.479],[4.523,-3.393,-PI/2,4.458]]){
    const p=place(q,group(),x,0,z,yaw)
    dresser(p,0,0,length,.15)
    timber(p,mahogany,0,1.758,-.182,length,1.576,.094)
    box(p,ink,0,1.761,-.124,length-.099,1.452,.048)
    for(let i=0;i<=3;i++){
      const u=(i/3-.5)*(length-.083)
      box(p,bronze,u,1.791,.008,.059,1.489,.367)
      if(i===3)continue
      const t=(i/3-1/3)*length
      box(p,lamp,t,2.419,.128,1.27,.022,.047)
      for(let j=0;j<3;j++){
        const y=1.026+.462*j
        box(p,gilt,t,y,.043,1.441,.032,.299)
        for(let k=0;k<4;k++){
          const x=t+(k-1.5)*.323
          if(j===1&&k%2===0)jewellery(p,x,y+.017,.038,i+k)
          else{
            box(p,j%2?enamel:0x69403a,x,y+.063,.061,.22,.092,.16)
            box(p,gilt,x,y+.112,.066,.197,.009,.155)
            box(p,j%2?enamel:0x764d43,x,y+.141,.055,.218,.054,.172)
          }
        }
      }
    }
    box(p,rosewood,0,2.514,0,length+.049,.096,.418)
  }
  for(const x of [1.231,2.847])pendant(q,x,2.928,-3.053)
  const till=dresser(q,1.868,-4.506,2.225,.155)
  box(till,sable,.563,.934,0,.382,.183,.316)
  box(till,ink,.563,1.083,0,.319,.158,.221)
  box(till,0x86999d,.563,1.088,.119,.258,.102,.011)
  for(let k=0;k<3;k++)jewellery(till,-.813+.35*k,.853,0,k+5)
  box(q,0x81634b,1.595,.161,-2.588,1.751,.018,2.317)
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
function doorSet(g,x,y,w,h,m){
  const q=place(g,group(),x,y,-.119)
  plate(q,glass,0,h*.5,.012,w,h)
  for(const t of [-1,1]){
    box(q,m,t*(w/2-.048),h/2,.025,.096,h,.133)
    box(q,m,0,h/2+t*(h/2-.081),.027,w-.163,.162,.127)
  }
  box(q,m,0,.278,.03,w-.13,.289,.091)
  box(q,m,0,.443,.037,w-.128,.068,.104)
  const u=w/2-.083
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
// Keep the chain against the neck and curved front of the display bust.
const chain=new T.TubeGeometry(new T.CatmullRomCurve3([[-.04,.228,.002],[-.064,.206,.04],[-.076,.188,.067],
  [-.054,.152,.075],[0,.122,.085],[.054,.152,.075],[.076,.188,.067],[.064,.206,.04],[.04,.228,.002]]
  .map(v=>new T.Vector3(...v))),16,.004,4,false)
function jewellery(g,x,y,z,k){
  const q=place(g,group(),x,y,z,.22*sin(k*1.728))
  const linen=k%3===0?ink:enamel,m=k%2?brass:gilt
  box(q,0x302719,0,.016,0,.248,.031,.163)
  mesh(q,bust,linen,0,.031,0).scale.z=.62
  mesh(q,chain,m)
  ball(q,gem[k%4],0,.112,.086,.016,.023,.012)
  box(q,ivory,.077,.045,.101,.052,.029,.004).rotation.x=-.31
}
function jeweller(g,corner=false){
  const w=g.len
  const [left,right]=g.ends
  const sill=.834,lid=2.936
  if(corner){
    doorSet(g,w/2,.169,w-.419,2.427,rosewood)
    for(const s of [-1,1]){
      box(g,rosewood,w/2+s*(w/2-.143),1.44,-.089,.251,2.9,.467)
      ribbedPier(g,w/2+s*(w/2-.116),teal,lid,.227,.188)
    }
    plate(g,pane(4),w/2,2.77,-.083,w-.347,.415)
    centre(g,.096,.002,w,.099,.18,blockStone)
  }else{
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
      for(const s of [-1,1])box(g,bronze,mid+.354*s,2.722,-.209,.012,.392,.016)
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
// A woven runner drapes over both edges of the bed. The narrow bands
// follow the seam instead of being an image on the front of the window.
function runner(q,cover){
  const p=[],i=[],uv=[]
  const profile=[[-.847,.237],[-.834,.423],[-.816,.578],[-.788,.606],[-.719,.629],
    [-.49,.617],[-.172,.626],[.031,.62],[.219,.63],[.503,.623],[.729,.628],
    [.79,.605],[.816,.581],[.832,.423],[.85,.244]]
  for(let j=0;j<8;j++)for(let k=0;k<profile.length;k++){
    const [x,h]=profile[k],n=p.length/3,N=profile.length
    const wave=sin(.8*k+2.521*j)
    p.push(x+.007*wave,h+.012*wave,.323+.096*j+.009*sin(x*6.48))
    uv.push(k/(N-1),j/7)
    if(j&&k)i.push(n-N-1,n-1,n,n-N-1,n,n-N)
  }
  const m=new T.MeshStandardMaterial({color:cover,roughness:.882,side:T.DoubleSide})
  mesh(q,buffers(p,i,uv),m)
  for(const j of [2,3,6]){
    for(let k=1;k<profile.length;k++){
      const a=(j*profile.length+k)*3
      const at=t=>[p[t]+Math.sign(p[t])*.004,p[t+1]+.005,p[t+2]]
      bar(q,0xdbc8a6,at(a-3),at(a),.004,4)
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
  pillow(q,finish,0,.677,-.932,1.665,1.311,.151)
  for(const s of [-1,1]){
    cyl(q,rosewood,s*.819,.693,-.928,.051,.041,1.384,8)
    ball(q,brass,s*.819,1.396,-.928,.055,.061)
  }
  box(q,0xd3c7a8,0,.316,.035,1.545,.243,1.918)
  pillow(q,linen,0,.5,.117,1.602,.187,1.849)
  runner(q,cover)
  box(q,0xc8b287,0,.231,1.006,1.443,.014,.019)
  box(q,rosewood,0,.354,1.018,.234,.073,.022)
  box(q,gilt,0,.353,1.031,.176,.049,.009)
  for(const s of [-1,1]){
    for(let i=-3;i<=3;i++)ball(q,0x695446,i*.207,.977+s*.128,-.859,.019)
    const bolster=pillow(q,0xf7ebdf,s*.392,.733,-.552,.756,.31,.636)
    bolster.rotation.x=.298
    const cushion=pillow(q,cover,s*.301,.783,-.176,.508,.418,.175)
    cushion.rotation.x=-.308
    ball(q,brass,s*.301,.782,-.083,.019)
  }
}
function readingLamp(g,x,y,z){
  timber(g,mahogany,x,y+.285,z,.415,.569,.457)
  for(let j=0;j<2;j++){
    timber(g,elm,x,y+.159+.253*j,z+.228,.388,.227,.026,0,j)
    box(g,gilt,x,y+.161+.253*j,z+.256,.077,.023,.031)
  }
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
    // Tie back the corner curtains just inside the glazing.
    displayBase(q,green,.47,2)
    drapes(q,q.len-.161,-.372,.481,2.466,-.797,0xb18977)
    bar(q,bronze,[.125,2.9,-.368],[q.len-.088,2.9,-.368],.02)
    readingLamp(q,q.len*.426,.434,-.654)
    caption(q,'AND SO TO BED',q.len/2,3.337,.239,q.len-.119,.473,'#253836','#fff6df',{track:.044})
  }else{
    bedroom(q)
    for(const h of [0,1]){
      const x=w*(1+3*h)
      for(const s of [-1,1]){
        bed(q,x+s*w/2,.433,(h===0?1:2)+(s>0?3:0))
      }
      readingLamp(q,x,.431,-.851)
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
    if(!corner&&(i===0||i===n-1)){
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
    centre(q,y,.046,q.len+(m===lead?.041:0),h,d,m)
  }
}
function privateRoom(q){
  const w=q.len
  shopFloor(q,.233,2.86,[[0,0],[w,0],[w,-3.567],[0,-3.567]],[1,2,3])
  centre(q,.081,-.113,w,.288,.149,teal)
  centre(q,2.767,-.108,w,.149,.16,teal)
  for(const [u,d] of [[.109,.211],[1.786,.298],[3.377,.472]]){
    box(q,teal,u,1.429,-.099,d,2.751,.156)
  }
  box(q,teal,.92,.341,-.089,1.498,.385,.156)
  box(q,teal,.92,.532,-.048,1.557,.072,.254)
  doorSet(q,2.546,.207,1.218,2.496,teal)
  plate(q,glass,.926,1.646,-.11,1.462,2.246)
  const wall=place(q,group(),w-.082,0,-1.863,-PI/2)
  for(const s of [-1,1]){
    const x=.562*s
    timber(wall,mahogany,x,1.654,0,.94,1.215,.061)
    box(wall,gilt,x,1.654,.047,.904,1.179,.021)
    box(wall,linen,x,1.654,.067,.874,1.153,.022)
    box(wall,s===1?ink:0x46554b,x,1.654,.079,.717,.992,.009)
    const piece=place(wall,group(),x,1.654,.11,s===1?.12:-.12)
    mesh(piece,roundel,gilt).scale.set(3.359,3.359,1.18)
    ball(piece,gem[s+2],0,.214,0,.074,.082,.041)
  }
  for(let j=0;j<8;j++)box(q,wainscot,.922,2.664-.065*j,-.224,1.397,.062,.039).rotation.x=-.252
  for(const s of [-1,1])box(q,ivory,.926+.531*s,2.444,-.203,.011,.596,.012)
  mirror(q,2.444,1.827,-3.421,1.022,1.278)
  const console=dresser(q,2.408,-3.162,1.532,.24)
  box(console,ink,-.311,.909,.045,.48,.119,.279)
  box(console,gilt,-.311,.977,.045,.499,.023,.286)
  ball(console,linen,.443,.989,.018,.094,.164,.107)
  cyl(console,lamp,.443,1.267,.018,.181,.133,.19,12)
  pendant(q,1.301,2.856,-1.907)
  const desk=dresser(q,.933,-.825,1.347,.232)
  for(let i=0;i<3;i++)jewellery(desk,(i-1)*.394,.853,.064,7+i)
  for(const [x,z,angle] of [[.591,-2.566,.682],[1.328,-1.825,-2.271]]){
    const seat=place(q,group(),x,.235,z,angle)
    for(const s of [-1,1])for(const t of [-1,1])box(seat,rosewood,.187*s,.214,.189*t,.044,.427,.044)
    pillow(seat,claret,0,.457,0,.553,.132,.514)
    pillow(seat,claret,0,.719,-.245,.54,.598,.116)
  }
}
function textileDisplay(q){
  const w=q.len,u=w/5
  shopFloor(q,.403,2.981,[[.098,0],[w-.097,0],[w-.097,-1.598],[.098,-1.598]],[2])
  plate(q,glass,w/2,1.687,.035,w-.114,2.783)
  // Viewed from the Nevill Street gates. Rolls and fabric samples catch
  // raking light behind a pair of partially lowered Venetian blinds.
  for(let j=0;j<5;j++){
    const x=u*(j+.5)
    if(j%2===0){
      box(q,lamp,x,2.728,-.443,1.101,.028,.052)
      for(const sign of [-1,1])box(q,bronze,x+.482*sign,2.859,-.443,.016,.244,.017)
      for(let i=0;i<6;i++){
        const h=[1.47,1.704,1.869,1.691,1.548,1.793][i]
        const tone=[0xb8a389,0x68766e,0x795052,0xd7be97,0x667175,0x655849][(j+i)%6]
        const a=x+(i-2.5)*.331
        cyl(q,tone,a,.407+h/2,-.614,.151,.151,h,9)
        cyl(q,linen,a,.403+h*.618,-.614,.154,.154,.104,9)
        cyl(q,0x514336,a,.407+h,-.614,.069,.071,.011,8)
      }
    }else{
      for(let k=0;k<17;k++)box(q,linen,x,2.84-k*.078,-.163,u-.159,.082,.051).rotation.x=-.381
      for(let k=0;k<6;k++){
        const tone=[0x9e7263,0x5a5f5b,0xaa966e,0xb9a983,0x7f9392,0x70484b][k]
        box(q,tone,x+(k-2.5)*.37,1.426,-.825,.356,1.821,.053)
      }
    }
  }
}
function numberThree(q){
  const x=q.len/2
  boards(q,[[x,4.592,1.172,1.954,'void'],[x,7.363,1.149,1.846,'void']])
  centre(q,3.291,.039,q.len,.938,.273,teal)
  centre(q,3.714,.071,q.len,.127,.419,lead)
  centre(q,2.867,.097,q.len,.101,.38,teal)
  privateRoom(q)
  centre(q,.147,-.039,q.len,.088,.45,blockStone)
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
  textileDisplay(q)
  for(let i=0;i<5;i++){
    const x=w*(i+.5)/5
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
  boutique(right)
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
    slabRoof(g,lead,points,h,.102,.029)
    footprints.push(points)
  }
  attic(t,backA)
  returnShops(g)
}
export function nevill(g,footprints,unit){
  unit(99.5,12.7,109.6,19,9,'Framptons',0x19272a,3,'stucco',{balcony:true,bays:3})
  gate(g)
  apron(g)
  terrace(place(g,group(),0,nevillOffset,0),footprints)
}
