// Frant Road at the head of Sussex Mews, looking downhill to Nevill Street.
// Heights are metres above the scene datum. See data/passage/frant.md.
import * as T from 'three'
import {textureFile,bar,box,cyl,mesh,group,place,buffers,pbr,paint,random,lerp,profile,clamp,ramp,PI,sin,cos} from './core.js'
import {ground,disc,hit} from './ground.js'
import {pavement} from './paving.js'
import {brick,render,roofTile,blockStone,iron,lead,ivory,zinc,pipe,masonry,slabRoof,
  pitched,wallFrame,elevation,caption,cornice,stack,plate,artwork} from './masonry.js'
import {drain,accessCover} from './mewsDetails.js'
import {hedgeBuilder,leafLitter} from './west.js'
import {tree} from './trees.js'

const paving=(name,tint,roughness=.6)=>{
  const m=pbr(name,0xffffff,roughness)
  m.color.setRGB(...tint)
  pavement(m,name)
  return m
}
const pavers=paving('brick_pavement_04',[1.81,1.43,1.35])
const asphalt=paving('asphalt_04',[.363,.414,.484],.55)
const shoulder=paving('brick_pavement_04',[1.61,1.363,1.272])
const kerb=blockStone.clone()
kerb.color.setRGB(1.59,1.604,1.613)
const whiteLine=paint(0xe3e1ce),yellowLine=paint(0xe7bf53)
const stone=paint(0xbdbbb3),grey=paint(0x85878a)
const approach=[[21.191,72.385],[23.914,74.17],[26.441,75.77],[24.611,77.397]]
export const roadAxis=[
  [-24,127,7.81],[-12.64,113.68,6.73],[0,105.25,5.81],[11,92.49,4.26],[18.02,85.87,3.338],[24.774,81.023,2.669],
  [29.489,77.899,2.317],[33.644,73.477,1.872],[37.27,69.04,1.453],
  [42.7,66.544,1.092],[46.93,64.54,.832],[53.42,62.337,.492],
  [58.43,60.68,.247],[67.39,58.931,-.019],[85.68,55.34,-.039],[99.14,46.63,-.203]
]

// Build strips from pairs of points across a curved surface. All surfaces
// share a world-space texture frame, including the strips at the two kerbs.
function strip(g,mat,pairs,period=3.98,rotated=false){
  const v=[],idx=[],uv=[],col=[]
  for(const [j,pair] of pairs.entries()){
    const k=j*2
    for(const [x,y,z] of pair){
      v.push(x,y,z)
      uv.push(...(rotated?[z/period,x/period]:[x/period,-z/period]))
      const tint=.938+.061*cos(x*1.262+z)*sin(z*.845)+.055*sin(x*.26+z*.346)
      col.push(tint,tint,tint)
    }
    if(j)idx.push(k-2,k-1,k,k,k-1,k+1)
  }
  mesh(g,buffers(v,idx,uv,null,col),mat)
}
function road(g){
  const path=new T.CatmullRomCurve3(roadAxis.map(([x,z,y])=>new T.Vector3(x,y,z)))
  const length=path.getLength(),n=Math.ceil(length/.458)
  function sample(t){
    const p=path.getPointAt(t),q=path.getTangentAt(t)
    const r=1/Math.hypot(q.z,q.x)
    return {x:p.x,z:p.z,y:p.y,dx:q.x*r,dz:q.z*r}
  }
  const stations=Array.from({length:n+1},(_,i)=>sample(i/n))
  function offset({x,y,z,dx,dz},d,rise){
    if(d< -3.303){
      // The pavement narrows to the wall beside the last few metres
      // of the mews. Clip it along that boundary before the road turns.
      const inner=x<27?clamp((77.58-z)/dx,-5.612,-3.343):-3.343
      const t=ramp(x,21,22)*ramp(x,33.18,30.27)
      d=lerp(d,inner-(d< -5.64?.02:0),t)
      rise=lerp(rise,rise<0?-.604:.072,t)
    }
    return [x-d*dz,y+rise,z+d*dx]
  }
  const band=(mat,a,b,h,H=h,period=3.98,rot=false)=>{
    strip(g,mat,stations.map(p=>[offset(p,a,h),offset(p,b,H)]),period,rot)
  }
  const edge=3.16
  for(const s of [-1,1]){
    const pair=(mat,d,D,y,Y=y,repeat,rot)=>{
      if(s<0)band(mat,-D,-d,Y,y,repeat,rot)
      else band(mat,d,D,y,Y,repeat,rot)
    }
    pair(asphalt,0,edge,.018,-.041)
    pair(kerb,edge,edge+.006,-.063,.049,2.46)
    pair(kerb,edge+.006,edge+.141,.049,.069,2.46)
    pair(shoulder,edge+.141,edge+2.452,.069,.114,2.06,true)
    pair(kerb,edge+2.452,edge+2.502,.114,-.597,2.48)
    for(const d of [edge-.328,edge-.145]){
      pair(yellowLine,d-.034,d+.034,-.026,-.027)
    }
    for(let i=1;i<n;i+=2){
      const p=stations[i]
      const q=offset(p,s*(edge+.065),.064)
      box(g,grey,...q,.011,.008,.13,-Math.atan2(p.dz,p.dx))
    }
    for(let i=s<0?17:23;i<n;i+=32){
      const p=stations[i],a=-Math.atan2(p.dz,p.dx),pt=offset(p,s*2.935,-.031)
      const q=place(g,group(),...pt,a)
      q.rotation.order='YXZ'
      q.rotation.z=Math.atan((stations[i+1].y-stations[i-1].y)*n/(2*length))
      box(q,iron,0,0,0,.492,.017,.31)
      for(let k=-5;k<=5;k++)box(q,lead,k*.042,.012,0,.019,.012,.285)
    }
  }
  for(let j=1;j<n-5;j+=11){
    strip(g,whiteLine,stations.slice(j,j+6).map(p=>[offset(p,-.053,.026),offset(p,.053,.026)]))
  }
  // Infill behind the pavements. The western service yard slopes down to
  // the back of the stucco terrace, while the cottage gardens climb away.
  const v=[],uv=[],idx=[],col=[]
  const nx=128,nz=98
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const z=49+j*.861,x=lerp(z<78?21.38:Math.max(-37,21.38-1.57*(z-78)),99,i/nx)
    let nearest=Infinity,p
    for(let k=0;k<=n;k++){
      const point=stations[k],dist=(point.x-x)**2+(point.z-z)**2
      if(dist<nearest){p=point;nearest=dist}
    }
    const d=(z-p.z)*p.dx-(x-p.x)*p.dz
    let y=p.y-.258+.286*ramp(Math.abs(d),3.51,5.67)
    if(d>5.74)y+=.182*Math.min(d-5.74,17)
    if(d< -5.8){
      const service=1.659+.085*(z-69)-.023*(x-25)
      y=lerp(y,Math.max(-.79,service),ramp(-d,5.79,8.61))
    }
    if(x<28&&z>70&&z<78.92){
      const m=Math.min(77.222-z,26.464-x)
      const rim=ground(x,z)-.117
      y=lerp(y,Math.min(y,rim),ramp(m,-.614,.016)*ramp(z,70,73.4))
    }
    const k=v.length/3
    v.push(x,y,z);uv.push(x/4,-z/4)
    const s=.82+.19*cos(z*x)
    col.push(s,s,s)
    if(i&&j)idx.push(k-1,k,k-nx-2,k,k-nx-1,k-nx-2)
  }
  mesh(g,buffers(v,idx,uv,null,col),asphalt)
  // Continue the brick footway and apron around the gallery corner.
  // The through road remains visible between the shop and the bend.
  strip(g,shoulder,stations.filter((p,i)=>p.x>56&&p.x<96&&i%5===0).map(p=>[
    offset(p,-12,-.157),offset(p,-5.56,.103)
  ]),2.06,true)
  // Continue the actual walking surface to the cast-iron rail at the bend.
  const edgeX=[[71.8,21.558],[72.385,21.941],[74.17,24.432],[75.77,26.683],[77.44,24.897]]
  const xx=t=>profile(t,edgeX)
  for(let j=0;j<24;j++){
    const a=lerp(71.8,77.56,j/24),b=lerp(71.8,77.56,(j+1)/24)
    const row=[]
    for(let k=0;k<=14;k++)row.push([a,b].map(z=>{
      const x=lerp(21.38,xx(z),k/14)
      return [x,ground(x,z),z]
    }))
    strip(g,pavers,row,2.06,true)
  }
  for(let i=1;i<approach.length;i++){
    const [x,z]=approach[i-1],[X,Z]=approach[i]
    const q=wallFrame(g,x,z,X,Z)
    const h=ground(x,z),H=ground(X,Z)
    masonry(q,brick,q.len*.5,(h+H)/2-.54,-.027,q.len+.067,1.073,.151)
  }
}

function greenery(g){
  const leaf=new T.MeshStandardMaterial({map:textureFile('trees/foliage.webp'),alphaTest:.45,
    side:T.DoubleSide,roughness:.94,vertexColors:true})
  const make=hedgeBuilder(g,random(59103),leaf,leafLitter())
  return (x,z,X,Z,r,h,H,y,Y)=>{
    const dx=X-x,dz=Z-z
    make(x,z,X,Z,r*1.788,(h+H)*.5,(a,b)=>lerp(y,Y,clamp(((a-x)*dx+(b-z)*dz)/(dx*dx+dz*dz))))
  }
}

function steppedWall(g,plants){
  const x0=12.652,x1=24.617,z=77.393
  const n=17,d=(x1-x0)/n
  for(let i=0;i<n;i++){
    const x=x0+d*(i+.5),y=ground(x,z)
    const top=Math.round((y+.83-.21*ramp(x,19,24))/.105)*.105
    const low=y-.312
    masonry(g,brick,x,(top+low)/2,z,d+.001,top-low,.373)
    masonry(g,blockStone,x,top+.058,z,d-.006,.116,.475)
    masonry(g,brick,x,top-.105,z-.205,d-.002,.21,.104)
    if(i===n-1||i%6===0){
      masonry(g,brick,x,top-.25,z,.443,1.068,.527)
      masonry(g,blockStone,x,top+.303,z,.526,.092,.607)
      box(g,stone,x,top+.367,z,.436,.036,.493)
    }
  }
  hit((x0+x1)/2,z,x1-x0+.024,.494)
  // Continue the bank below the hedge to meet the curved road infill.
  strip(g,asphalt,[10.98,14,18.4,21.67].map(x=>{
    const y=ground(x,z)-.09
    return [[x,y,77.78],[x,y-.34,78.69+(21.38-x)/1.57]]
  }))
  plants(12.769,78.097,18.78,78.158,.685,3.776,3.14,1.041,2.02)
  plants(17.93,78.158,21.731,78.102,.584,3.09,1.601,1.884,2.268)
  // The last post sits against the retaining wall. Heavy cast uprights,
  // a rounded top rail and two thinner rails finish the pedestrian approach.
  const nubs=[]
  for(let i=1;i<approach.length;i++){
    const [x,z]=approach[i-1],[X,Z]=approach[i]
    const angle=-Math.atan2(Z-z,X-x),len=Math.hypot(X-x,Z-z)
    const n=Math.ceil(len/1.548)
    for(let j=0;j<n;j++){
      const u=lerp(x,X,j/n),v=lerp(z,Z,j/n),U=lerp(x,X,(j+1)/n),V=lerp(z,Z,(j+1)/n)
      const a=ground(u,v),b=ground(U,V)
      nubs.push([u,a,v])
      for(const t of [.264,.687,.916])bar(g,iron,[u,a+t,v],[U,b+t,V],t>.87?.029:.018,9)
      if(i===3){
        const q=wallFrame(g,u,v,U,V)
        masonry(q,brick,q.len/2,a+.061,.011,q.len+.011,.326,.143)
        masonry(q,blockStone,q.len/2,a+.203,.006,q.len+.018,.062,.177)
        continue
      }
      // The strip facing the service yard forms a low brick plinth.
      const o=place(g,group(),(u+U)/2,(a+b)/2,(v+V)/2,angle)
      o.rotation.order='YXZ';o.rotation.z=Math.atan2(b-a,len/n)
      masonry(o,brick,0,-.123,0,len/n+.037,.56,.275)
      masonry(o,blockStone,0,.18,0,len/n+.043,.076,.333)
      for(let k=-3;k<=3;k++){
        const a=k*len/(8*n)
        box(o,iron,a,.566,0,.021,.636,.021)
      }
    }
    hit((x+X)/2,(z+Z)/2,len+.123,i===3?.188:.336,angle)
  }
  nubs.push([24.611,ground(24.611,77.397),77.397])
  for(const [x,y,z] of nubs){
    cyl(g,iron,x,y+.518,z,.073,.065,1.059,12)
    cyl(g,iron,x,y+.129,z,.09,.08,.317,12)
    for(const h of [.078,.302,.728,.984])cyl(g,lead,x,y+h,z,.083,.086,.029,12)
    mesh(g,new T.SphereGeometry(.079,12,8),iron,x,y+1.052,z)
  }
}

function streetFurniture(g){
  // The high grey standard is at the junction of the two paths. The small
  // signs face traffic approaching from either end of Frant Road.
  const x=22.286,z=74.017,y=ground(x,z)
  const q=place(g,group(),x,y,z,.821)
  const h=9.453
  cyl(q,zinc,0,h*.5,0,.102,.061,h,12)
  cyl(q,iron,0,.697,0,.127,.13,1.471,12)
  for(const v of [.083,1.416,1.492])cyl(q,lead,0,v,0,.14,.139,.042,12)
  bar(q,zinc,[0,h,0],[1.421,h+.026,0],.042,8)
  box(q,lead,1.497,h,0,.625,.104,.27)
  const bulb=paint(0xfaf2d7,.4)
  bulb.userData.light='sconce'
  box(q,bulb,1.497,h-.061,0,.577,.033,.226)
  for(const [t,c,s,b] of [[2.664,'#294d77',['CCTV','~CAMERAS','~IN USE'],.346],[3.05,'#ab3228',['~RESTRICTED','ZONE'],.312]]){
    box(q,lead,0,t,.117,.37,b+.028,.034)
    caption(q,s,0,t,.136,.35,b,c,'#f7f3e6',{style:'bold',font:'Arial',size:.82})
  }
  disc(x,z,.154)

  // Direction board visible in views down Frant Road towards the bend.
  const post=place(g,group(),21.973,ground(21.973,76.982),76.982,-.797)
  cyl(post,iron,0,1.639,-.112,.052,.048,3.411,10)
  box(post,lead,0,2.803,0,1.523,1.107,.064)
  const sign=artwork(720,511,(c,w,h)=>{
    c.fillStyle='#f2efdf';c.fillRect(0,0,w,h)
    c.fillStyle=c.strokeStyle='#212125'
    c.lineWidth=13
    c.strokeRect(8,8,w-16,h-16)
    c.fillRect(0,204,w,7)
    c.font='bold 70px Arial';c.textBaseline='middle'
    for(const [t,y] of [['Union House',63],['Linden Park',147],['Station',265],['Main car',353],['parks',435]])c.fillText(t,184,y,487)
    for(const y of [41,319]){
      c.fillStyle='#1d5081';c.fillRect(35,y,121,128)
      c.fillStyle='#fff';c.font='bold 118px Arial';c.fillText('P',54,y+71)
    }
    c.strokeStyle='#d23b39';c.lineWidth=11
    for(const a of [0,1]){
      const b=237+45*a
      c.beginPath();c.moveTo(41,b);c.lineTo(155,b);c.stroke()
      c.beginPath();c.moveTo(43+99*a,b-27);c.lineTo(132-83*a,b+27);c.stroke()
    }
    c.strokeStyle='#222';c.lineWidth=18
    for(const [x,y] of [[668,356],[616,314],[616,398]]){
      c.beginPath();c.moveTo(668,356);c.lineTo(x===668?546:x,y);c.stroke()
    }
  })
  plate(post,sign,0,2.803,.035,1.517,1.102)
  for(const t of [2.426,3.164]){
    box(post,zinc,0,t,-.061,1.367,.043,.044)
    box(post,lead,0,t,-.079,.124,.097,.057)
  }
  disc(21.973,76.982,.101)
  drain(g,23.531,74.412,.24,.39,false,.602)
  accessCover(g,19.071,76.237,-.066,.637)
}

export function frantRoad(g,plant){
  const plants=greenery(g)
  road(g)
  steppedWall(g,plants)
  streetFurniture(g)
  villas(g,plants)
  regency(g,plants)
  beyond(g,plants)
  for(const [x,z,h,s] of [[13,81.48,1.746,.881],[16.9,79.93,1.823,.76],[25.923,89.216,3.206,1.013],
    [40.28,95,4.713,1.36],[55,85.31,3.54,1.36],[67.92,85.1,2.891,1.25]])plant(x,z,s,true).position.y=h
}

// The bend has a paired frontage of small cottages, a detached two-storey
// house on the higher garden level and the red Nevill Street terrace.
function villas(g,plants){
  function cottage(x,z,X,Z,material,d,base,eaves,windows,detached=false){
    // These buildings face north-west, across the road towards the mews.
    const q=wallFrame(g,X,Z,x,z),w=q.len
    elevation(q,material,base-1.21,eaves,windows)
    for(const s of [-1,1]){
      const edge=s<0?0:w
      const qq=wallFrame(q,edge,s<0?-d:0,edge,s<0?0:-d)
      elevation(qq,material,base-1.231,eaves,[
        [d*.32,base+.71,1.113,1.424,'office'],[d*.364,eaves-2.033,1.117,1.505,'office'],
        [d*.731,eaves-2.031,1.044,1.485,'office']
      ])
      box(qq,ivory,d/2,eaves-.087,-.058,d+.16,.17,.208)
      pipe(q,edge-s*.132,base-.28,eaves-.036,.068)
    }
    pitched(q,0,.013,w,.013,eaves,d,detached?1.614:1.436,roofTile)
    box(q,0x48413e,w/2,base-.265,-.046,w,.849,.121)
    return q
  }
  const windows=[]
  for(const [j,a] of [[0,2.057],[1,6.114]]){
    windows.push([a,7.154,1.78,1.145,'office'],[a+(j?-.665:.665),3.984,1.741,1.56,'office'],
      [a+(j?1.089:-1.089),3.305,1.002,2.238,'solid'])
  }
  const mellow=brick.clone()
  mellow.color.multiplyScalar(.692)
  const pair=cottage(29.61,84.601,35.83,79.401,mellow,10.06,3.337,8.813,windows)
  // The timber utility pole in the downhill photographs sits against the ivy.
  const pole=[29.301,2.774,83.753]
  cyl(g,0x4a382d,pole[0],pole[1]+4.647,pole[2],.147,.105,9.718,12)
  for(const h of [10.94,11.61,12.035]){
    cyl(g,lead,pole[0],h,pole[2],.136,.136,.059,10)
    box(g,iron,pole[0],h,pole[2],.616,.102,.085,-.711)
  }
  for(const [u,y,z] of [[35.424,8.791,79.598],[47.501,8.166,72.764],[27.84,8.949,93.277]]){
    let prev=[pole[0],11.584,pole[2]]
    for(let j=1;j<=9;j++){
      const t=j/9
      const tip=[lerp(pole[0],u,t),lerp(11.584,y,t)-2.757*t*(1-t),lerp(pole[2],z,t)]
      bar(g,iron,prev,tip,.011,4)
      prev=tip
    }
  }
  for(let j=0;j<2;j++){
    const x=2.057+j*4.057
    for(const d of [-1,1]){
      box(pair,ivory,x+d*.328,7.751,-.079,.035,1.137,.056)
      box(pair,ivory,x+d*.328+(j?-.665:.665),4.76,-.079,.035,1.532,.056)
    }
    box(pair,ivory,x,7.109,.013,1.961,.087,.189)
    box(pair,0x655545,x,8.391,.037,2.066,.117,.095)
    for(let i=0;i<4;i++)masonry(pair,blockStone,x+(j?1.089:-1.089),3.217-i*.169,.19+i*.305,1.143,.189,.36)
  }
  stack(pair,4.037,8.165,-4.343,1.221,2.64,3)
  pipe(pair,4.031,3.07,8.961)
  plants(29.49,84.174,30.277,83.552,.338,3.708,4.556,3.207,3.237)
  plants(31.928,82.444,33.395,81.219,.355,2.986,3.122,3.181,3.109)
  plants(34.793,80.012,35.678,79.393,.319,3.011,5.279,3.126,3.059)
  plants(29.41,84.199,35.659,79.117,.271,.674,.859,5.487,5.618)
  plants(32.445,81.739,32.727,81.482,.231,2.631,2.611,5.642,5.712)
  const house=cottage(39.631,77.103,47.787,72.302,mellow,8.446,2.311,7.967,[
    [1.709,5.851,1.331,1.319],[4.636,5.837,1.211,1.441],[7.552,5.82,1.357,1.416],
    [1.785,3.151,1.637,1.392],[7.487,3.152,1.647,1.389],[4.56,2.382,1.184,2.268,'solid']
  ],true)
  for(const s of [-1,1]){
    const a=4.564+s*.762
    box(house,ivory,a,3.466,.146,.164,2.304,.221)
    box(house,ivory,a,4.581,.155,.255,.149,.312)
    box(house,ivory,a,2.404,.156,.228,.211,.26)
  }
  box(house,ivory,4.56,4.729,.298,2.171,.153,.816)
  box(house,lead,4.56,4.818,.298,2.221,.061,.851)
  for(const x of [1.753,7.533]){
    box(house,ivory,x,4.622,.066,1.873,.166,.177)
    box(house,ivory,x,7.256,.044,1.599,.156,.142)
  }
  for(const x of [1.082,8.194])stack(house,x,7.357,-3.856,.846,2.776,2)
  for(const a of [0,house.len]){
    for(let i=0;i<17;i++)masonry(house,render,a<1?.162:house.len-.162,2.46+.324*i,.026,
      i%2?.316:.481,.298,.071)
  }
  const spans=[
    [9.3,93.304,23.531,86.905,.531,2.401,4.381,3.324],
    [23.531,86.905,30.113,82.711,.452,1.059,3.331,2.591],
    [30.518,82.667,34.871,78.549,.431,1.154,2.633,2.231],
    [35.091,78.451,41.776,74.141,.446,1.128,2.264,1.589],
    [44.062,72.861,47.866,71.162,.498,1.282,1.391,1.017]
  ]
  for(const [x,z,X,Z,r,h,y,Y] of spans){
    const q=wallFrame(g,X,Z,x,z)
    const n=Math.ceil(q.len/1.83),w=q.len/n
    for(let j=0;j<n;j++){
      const u=(j+.5)*w,b=lerp(Y,y,u/q.len)
      const top=b+.443
      masonry(q,brick,u,b-.202,.009,w+.007,1.231,.315)
      masonry(q,blockStone,u,top,0,w+.034,.101,.385)
      if(j===0||j===n-1){
        const m=u+(j===0?-.5:.5)*(w-.234)
        masonry(q,brick,m,b+.165,0,.393,1.471,.409)
        masonry(q,blockStone,m,b+.939,0,.453,.099,.446)
      }
    }
    plants(x,z+.46,X,Z+.446,r,h,h+.103,y+.294,Y+.267)
  }
}

function regency(g,plants){
  const f=wallFrame(g,31.714,61.03,54.26,55.57)
  const corner=wallFrame(g,29.935,59.586,31.714,61.03)
  const side=wallFrame(g,30.24,53.86,29.935,59.586)
  const end=wallFrame(g,54.26,55.57,52.37,48.3)
  const frame=paint(0xc3c8c6)
  function surround(q,u,y,w,h){
    for(const s of [-1,1]){
      box(q,frame,u+s*(w*.5+.057),y+h*.5,.027,.118,h+.164,.094)
      box(q,frame,u,y+h*.5+s*(h*.5+.053),.027,w+.267,.117,.098)
    }
    box(q,ivory,u,y-.096,.088,w+.311,.057,.174)
  }
  function wall(q,opening){
    const top=10.603
    elevation(q,render,-.883,top,opening)
    cornice(q,top-.043,.087)
    cornice(q,7.965,.054,frame)
    box(q,lead,q.len/2,top+.102,-.147,q.len+.064,.036,.475)
    for(const [u,y,w,h,kind] of opening)if(kind!=='solid')surround(q,u,y,w,h)
  }
  function upper(u){
    return [[u,4.718,1.151,2.412],[u,8.47,.958,1.411]]
  }
  wall(corner,[[1.133,1.827,1.276,1.953],...upper(1.15)])
  wall(side,[[1.768,1.656,1.231,1.997],...upper(1.737),...upper(4.243)])
  wall(end,[[2.273,5.041,1.159,1.884],[2.25,8.581,.882,1.35]])
  const windows=[]
  for(let j=0;j<4;j++){
    const unit=f.len/4,u=unit*(j+.5),base=1.469-j*.261
    const door=u+1.618,w=u-.765
    windows.push(...upper(u-1.324),...upper(u+1.338),
      [w,base+.738,2.51,1.763],[door,base,1.042,2.087,'solid',String(14-j*2)],
      [door,base+2.109,1.039,.385])
    for(const v of [-1,1]){
      box(f,ivory,door+v*.621,base+1.211,.09,.191,2.463,.209)
      box(f,frame,door+v*.621,base+2.451,.143,.244,.161,.324)
      box(f,frame,door+v*.621,base+.063,.119,.247,.179,.253)
      box(f,ivory,w+v*.413,base+1.671,-.036,.079,1.759,.121)
    }
    for(const [v,t,d] of [[2.551,1.581,.324],[2.667,1.807,.419],[2.781,1.923,.499]]){
      box(f,ivory,door,base+v,d/2-.021,t,.102,d)
    }
    for(let k=0;k<3;k++)masonry(f,blockStone,door,base-.085-k*.153,.169+k*.242,1.608,.173,.346)
    if(j===0){
      box(f,ivory,w,base+2.633,.167,2.956,.267,.137)
      box(f,ivory,w,base+.391,.054,2.697,.576,.117)
      bar(f,iron,[w-1.326,base+2.893,0],[w-1.326,base+2.893,.677],.021)
      bar(f,iron,[w-1.326,base+3.191,0],[w-1.326,base+2.893,.464],.016)
      mesh(f,new T.TorusGeometry(.242,.026,6,20),iron,w-1.326,base+2.601,.419,PI/2)
    }
    pipe(f,u-unit*.5+.152,base-.221,10.59,.071)
  }
  wall(f,windows)
  // Set the roof just inside the parapet. The chamfer at the west corner
  // has no projecting eave to hide the edge of the slab.
  slabRoof(g,roofTile,[[30.024,59.554],[30.321,53.928],[52.308,48.39],[54.163,55.506],[31.732,60.949]],10.349)
  pitched(f,0,-.189,f.len,-.189,10.342,7.183,2.159)
  for(let j=0;j<=4;j++){
    const u=.487+j*(f.len-.971)/4
    masonry(f,render,u,11.941,-3.584,1.719,2.435,.669)
    for(const y of [12.723,13.082])box(f,ivory,u,y,-3.584,1.86,.158,.739)
    for(let i=-2;i<=2;i++){
      const x=u+i*.315
      cyl(f,i%3?0xb2a285:0xb15a3e,x,13.437,-3.584,.131,.105,.589,8)
      cyl(f,0x56493c,x,13.739,-3.584,.093,.093,.025,8)
    }
  }
  // No. 4 projects just beyond the terrace. The small magenta gallery
  // sign is visible almost edge-on from the head of Sussex Mews.
  const shop=wallFrame(g,54.256,55.569,57.487,54.619)
  const returnWall=wallFrame(g,57.487,54.619,56.266,49.612)
  for(const q of [shop,returnWall]){
    const w=q.len
    elevation(q,render,-.91,7.361,[[w*.343,.934,w*.57,2.115,'office'],
      [w*.796,.36,.906,2.631,'service'],[w*.502,4.53,1.247,1.588]])
    cornice(q,7.35)
    box(q,ivory,w*.5,3.337,.061,w+.055,.335,.178)
  }
  pitched(shop,0,0,shop.len,0,7.411,5.033,1.067)
  box(shop,lead,2.172,3.923,.391,.079,.676,.947)
  const board=place(shop,group(),2.127,3.92,.391,-PI/2)
  caption(board,['gray webster','~gallery'],0,0,.012,.934,.629,'#af3a61','#fce7e8',
    {font:'Arial',border:false,size:.73})

  // Enclose the drop to the service yard with an offset gate and planting.
  const drive=wallFrame(g,21.422,59.283,30.064,59.818)
  masonry(drive,brick,drive.len*.5,.254,-.086,drive.len,3.12,.276)
  for(const u of [.174,2.227,6.344,8.39]){
    masonry(drive,brick,u,.639,.122,.434,3.677,.539)
    masonry(drive,blockStone,u,2.509,.125,.528,.133,.636)
  }
  for(let j=0;j<33;j++)box(drive,0x36453f,2.481+.113*j,1.25,.118,.111,1.774,.098)
  for(const y of [.687,1.865])box(drive,iron,4.276,y,.207,3.732,.089,.087)
  caption(drive,['PRIVATE','~NO PARKING'],4.266,1.371,.228,.693,.384,'#17242a','#f4f0dd',{font:'Arial'})
  plants(21.876,59.146,29.722,59.186,.711,1.937,2.141,1.577,1.901)
  for(const t of [2.376,6.251])masonry(drive,blockStone,t,.911,.224,.21,1.133,.242)
  plants(22.243,59.944,23.368,59.991,.388,1.178,1.299,.902,.857)
  const cabinet=place(g,group(),28.416,.864,60.111,-.192)
  for(const k of [-1,1]){
    box(cabinet,0x364538,k*.342,.591,0,.681,1.244,.573)
    box(cabinet,0x3c4a3b,k*.342,.593,.297,.624,1.109,.036)
    box(cabinet,0x715b3e,k*.112,.614,.331,.057,.102,.028)
    for(let j=0;j<9;j++)box(cabinet,0x19221c,k*.342,.147+.031*j,.317,.409,.016,.007)
  }
  box(cabinet,0x303d32,0,1.244,0,1.418,.083,.624)
  // Lidded commercial bins on the apron next to the service gate.
  for(let i=0;i<2;i++){
    const q=place(g,group(),22.667,1.167+i*.147,63.071+i*1.798,-.083)
    box(q,0x30473e,0,.614,0,.819,1.042,1.348)
    box(q,0x3e4a41,0,1.184,0,.917,.123,1.395)
    for(const a of [-1,1]){
      box(q,0x5a5f53,a*.372,1.249,0,.062,.072,1.227)
      for(const b of [-1,1])cyl(q,iron,a*.344,.069,b*.546,.102,.102,.107,8).rotation.z=PI/2
      bar(q,zinc,[.431,.953,a*.382],[.431,.953,a*.571],.032,6)
    }
  }
}

function beyond(g,plants){
  const n=wallFrame(g,63.271,67.91,50.65,71.27)
  const w=n.len/3
  const openings=[]
  for(let i=0;i<3;i++){
    const u=w*i
    for(const y of [4.116,7.133])for(const a of [u+1.153,u+w-1.153]){
      openings.push([a,y,1.151,1.874])
      box(n,ivory,a,y+1.976,.057,1.462,.164,.161)
      box(n,ivory,a,y-.041,.069,1.431,.122,.241)
      for(const s of [-1,1])box(n,ivory,a+s*.631,y+.957,.049,.125,1.961,.151)
    }
    openings.push([u+1.606,1.113,2.438,2.117,'office'],[u+3.454,.806,1.041,2.426,'solid'])
    box(n,ivory,u+w*.5,3.489,.048,w,.462,.233)
    for(const a of [u+.173,u+2.899,u+4.074])box(n,ivory,a,2.13,.076,.111,2.671,.209)
    pipe(n,u+.118,.471,9.7)
  }
  elevation(n,brick,-.83,9.779,openings)
  const end=wallFrame(g,50.65,71.27,52.99,79.95)
  elevation(end,brick,-.881,9.734,[[4.653,4.172,1.181,1.812],[4.631,7.121,1.181,1.812]])
  for(const q of [n,end]){
    cornice(q,9.664)
    for(let i=0;i<15;i++){
      const u=q===n?n.len-.19:.19
      masonry(q,render,u,3.874+i*.378,.058,i%2?.38:.511,.354,.13)
    }
  }
  pitched(n,0,0,n.len,0,9.773,8.951,2.594)
  stack(n,4.257,10.934,-4.473,1.055,1.967,3)
  stack(n,8.884,10.934,-4.473,1.055,1.967,3)
  // A tree-lined retaining wall continues into the bend beyond the
  // pedestrian model. The off-site road can be seen through the rail.
  for(const [x,z,X,Z,y,Y] of [
    [-19.6,131.7,6.72,99.519,7.2,5.081],[6.72,99.519,11.551,94.441,5.381,4.249],
    [-17.781,110.47,12.882,80.254,6.853,2.873],[-18.95,117.35,-4.434,99.328,6.49,5.492],
    [67,76.66,83.39,68.744,2.158,1.929],[21.787,61.419,22.39,68.017,.518,1.356]
  ])plants(x,z,X,Z,1.322,3.124,3.91,y-.586,Y-.745)
  // Trees and bushes at the crest hide the far end of the road.
  for(const [i,x,z,y,s] of [[0,-4.512,98.47,5.263,1.314],[1,.164,111.748,5.871,1.224],
    [2,-9.431,117.516,6.854,1.329],[3,-17.739,117.797,7.418,1.32],[4,-21.637,113.471,7.613,1.124]]){
    place(g,tree(1521+i,true),x,y,z,i*1.629).scale.setScalar(s)
  }
  // Cast posts follow the curve away from the little parking sign.
  for(const [x,z,y] of [[29.89,71.502,2.017],[32.312,68.82,1.772],[35.44,65.631,1.49],
    [37.047,64.91,1.319],[39.293,63.586,1.238],[41.682,62.49,1.103],[44.313,61.168,.982],
    [46.83,60.304,.89],[49.162,59.28,.619],[51.173,58.55,.51]]){
    cyl(g,iron,x,y+.414,z,.089,.076,1.149,10)
    cyl(g,iron,x,y+.956,z,.104,.108,.067,10)
  }
}
