// Three glazed carriage bays and the descending stable wings of Sussex Mews.
// See data/passage/coach.md for photographic and laser references.
import * as T from 'three'
import {textureFile,place,group,box,mesh,bar,cyl,paint,buffers,tex,PI,cos,sin,lerp,random,clamp} from './core.js'
import {ground,disc,hit} from './ground.js'
import {flowers} from './architecture.js'
import {ivory,dark,iron,lead,brass,zinc,roofTile,blockStone,masonry,wallFrame,pipe,caption,plate,artwork} from './masonry.js'
import {streetName,lampBracket} from './mewsDetails.js'
import {plank} from './timber.js'
import {clockHands,towerHands} from './liveClock.js'

const frame=(g,x,y,z,r=0)=>place(g,group(),x,y,z,r)
const shade=0x211e1c,ghost=0xbfbcb2
const scan=(name,gl=false)=>textureFile('passage/brick_wall_09'+name+'.webp',!gl,8)
const brick=new T.MeshStandardMaterial({
  map:scan(''),normalMap:scan('_n',true),normalScale:new T.Vector2(.84,.84),
  roughness:.9,color:0xffeae2,side:T.DoubleSide
})
const scale=2.235 // 30 mortar courses
const tile=roofTile.clone()
tile.color.setRGB(.44,.46,.45)
tile.normalScale.setScalar(.56)
const verdigris=paint(0x647477,.51,.39)
const rim=paint(0x9c8152,.39,.48)
const brickwork=(g,x,y,z,w,h,d)=>masonry(g,brick,x,y,z,w,h,d,scale)

function joinery(){
  const m=artwork(384,512,(c,w,h)=>{
    const rnd=random(968)
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#dddcd7')
    g.addColorStop(.066,'#f8f8f6')
    g.addColorStop(.6,'#f6f5ef')
    g.addColorStop(.92,'#edece5')
    g.addColorStop(1,'#c1bfb4')
    c.fillStyle=g
    c.fillRect(0,0,w,h)
    for(let i=0;i<850;i++){
      const x=w*rnd(),y=h*rnd()
      c.fillStyle='rgba(79,72,55,'+(.018+.064*rnd())+')'
      c.fillRect(x,y,rnd()*2,3+rnd()*32)
    }
  })
  m.normalMap=tex('weathered_planks_nor_gl.webp',false)
  m.normalScale.setScalar(.083)
  m.roughness=.71
  return m
}
const white=joinery(),blue=white.clone(),slate=white.clone(),blueGrey=white.clone()
white.color.set(0xf8f5ea)
blue.color.set(0x6784a3)
slate.color.set(0x718399)
blueGrey.color.set(0x748395)
const pane=artwork(192,256,(c,w,h)=>{
  const dark=c.createLinearGradient(0,0,0,h)
  dark.addColorStop(0,'#596566');dark.addColorStop(.57,'#676f72');dark.addColorStop(1,'#424442')
  c.fillStyle=dark;c.fillRect(0,0,w,h)
  c.shadowColor='#161612';c.shadowBlur=22
  c.strokeStyle='#191a19';c.lineWidth=13;c.strokeRect(0,0,w,h)
})
pane.roughness=.224;pane.metalness=.12;pane.userData.light='pane1'
const film=artwork(192,256,(c,w,h)=>{
  const tone=c.createLinearGradient(0,0,0,h)
  tone.addColorStop(0,'#827973');tone.addColorStop(.31,'#9a9280');tone.addColorStop(1,'#515559')
  c.fillStyle=tone
  c.fillRect(0,0,w,h)
  for(let y=8;y<h;y+=5){
    c.fillStyle='rgba(30,32,41,.104)'
    c.fillRect(0,y,w,1)
  }
  c.shadowColor='#292320';c.shadowBlur=22
  c.strokeStyle='#37322c';c.lineWidth=9;c.strokeRect(0,0,w,h)
})
film.roughness=.237;film.metalness=.206;film.userData.light='pane4'
const privacy=artwork(256,288,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,h)
  g.addColorStop(0,'#878b83');g.addColorStop(.54,'#505657');g.addColorStop(1,'#333838')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.strokeStyle='#bbbdb8';c.lineWidth=1.2
  c.beginPath()
  for(let j=-h;j<w+h;j+=14){
    c.moveTo(j,0);c.lineTo(j+h,h)
    c.moveTo(j,0);c.lineTo(j-h,h)
  }
  c.stroke()
  c.shadowBlur=22;c.shadowColor='#191816';c.strokeStyle='#242524';c.lineWidth=10
  c.strokeRect(0,0,w,h)
})
privacy.roughness=.266;privacy.metalness=.154;privacy.userData.light='pane4'
const glass=new T.MeshStandardMaterial({
  color:0x4e6479,roughness:.134,metalness:.27,transparent:true,opacity:.534,depthWrite:false
})
const interior=paint(0x70634e,.9).clone()
interior.userData.light='glass'
interior.emissiveMap=white.map
const glowing=new T.MeshStandardMaterial({color:0xffdeb1,emissive:0xffb45b,roughness:.54})
glowing.userData.light='pendant'

// Fronts, brick returns and slightly proud lower board edges share this writer.
// Per-corner tint records the damp base, the dark soffits and the inset reveals.
function surface(g,m){
  const v=[],index=[],uv=[],col=[]
  return {
    quad(a,b,c,d,coords,colors){
      const n=v.length/3
      v.push(...a,...b,...c,...d)
      index.push(n,n+1,n+2,n,n+2,n+3)
      uv.push(...coords)
      for(const t of colors){
        if(Array.isArray(t))col.push(...t)
        else col.push(t,t,t)
      }
    },
    emit(){if(v.length)mesh(g,buffers(v,index,uv,null,col),m)}
  }
}
function worn(x,y,bottom,top){
  const water=clamp((bottom+.475-y+.128*sin(3*x)+.057*sin(11*x))/.525)
  const soot=clamp((y-top+.498)/.458)
  const l=(.945+.042*sin(2.61*x+1.9*y)+.026*cos(.579*x-4*y))*(1-.395*water-.54*soot)
  return [l*(1-.337*water),l*(1+.295*water),l*(1-.225*water)]
}
// Cut a genuine semicircular opening into a facade, with an inner brick return
// and a ring of contrasting radial bricks. The shuttered wings use the same arch.
function head(g,r,mat,bricks=true,columns=2,depth=.154){
  const inner=surface(g,bricks?brick:white),ring=surface(g,brick)
  const n=Math.max(19,Math.round(PI*(r+.115)/.079))
  const point=(a,b,z)=>[b*cos(a),b*sin(a),z]
  const grout=bricks?.009/(r+.115):0
  for(let j=0;j<n;j++){
    const a=j*PI/n,b=(j+1)*PI/n
    const u=(j%9)/9,y=(j%27)/30
    inner.quad(point(a,r,0),point(b,r,0),point(b,r,-depth),point(a,r,-depth),
      [u,y,u,y+.032,u+.075,y+.032,u+.075,y],[.84,.84,.3,.3])
    if(!bricks)continue
    const light=.67+.26*sin(j*7.41)**2
    const c=a+grout*.5,d=b-grout*.5
    ring.quad(point(c,r,.005),point(c,r+.205,.005),point(d,r+.205,.005),point(d,r,.005),
      [u,y,u+.091,y,u+.091,y+.028,u,y+.028],
      [[light,light*.706,light*.708],[1,.686,.615],[1,.686,.615],[light,light*.706,light*.708]])
  }
  inner.emit()
  if(bricks)ring.emit()
  const reveal=new T.RingGeometry(r-.035,r+.005,26,1,0,PI)
  mesh(g,reveal,ghost,0,0,-depth+.022)
  mesh(g,new T.CircleGeometry(r-.029,26,0,PI),mat,0,0,-depth)
  for(let j=1;j<columns;j++){
    const dx=r*(2*j/columns-1),h=Math.sqrt(r*r-dx*dx)
    box(g,ivory,dx,h*.5,-depth+.029,.041,h,.041)
  }
  box(g,white,0,-.027,-depth+.021,2*r+.017,.062,.072)
}
function arcCut(s,x,y,r,hi,z=0){
  const n=28
  for(let j=0;j<n;j++){
    const a=j*PI/n,b=(j+1)*PI/n
    const l=x-r*cos(a),k=x-r*cos(b),ya=y+r*sin(a),yb=y+r*sin(b)
    const h0=hi(l),h1=hi(k)
    s.quad([l,ya,z],[k,yb,z],[k,h1,z],[l,h0,z],
      [l/scale,ya/scale,k/scale,yb/scale,k/scale,h1/scale,l/scale,h0/scale],[.905,.905,.681,.681])
  }
}
function jamb(g,x,y,w,h,d=.171){
  for(const s of [-1,1]){
    brickwork(g,x+s*(w*.5+.022),y+h/2,-d*.5-.001,.044,h,d)
  }
  brickwork(g,x,y+h+.023,-d*.5-.001,w,.046,d)
}
function soldiers(g,x,y,w,h){
  const n=Math.round(w/.071)
  const s=surface(g,brick)
  for(let j=0;j<n;j++){
    const l=x-w/2+w*j/n+.003,k=l+w/n-.006
    const a=(.426+j*.127)%1,b=(j%30)/30
    const light=.757+.208*sin(2.099*j)**2
    s.quad([l,y,.009],[k,y,.009],[k,y+h,.009],[l,y+h,.009],
      [a,b,a,b+.032,a+h/scale,b+.032,a+h/scale,b],
      [[light,.521,.401],[light,.521,.401],[light,.625,.56],[light,.625,.56]])
  }
  s.emit()
}

function panelDoor(g,w,h,col,mail=true){
  box(g,shade,0,h/2,-.084,w,h,.035)
  for(const s of [-1,1]){
    box(g,col,s*(w/2-.041),h/2,-.048,.079,h,.064)
    box(g,col,0,h/2+s*(h/2-.049),-.048,w-.147,.096,.063)
  }
  const n=Math.max(6,Math.round(w/.108)),pitch=(w-.152)/n
  for(let j=0;j<n;j++){
    box(g,col,pitch*(j+.5-n/2),h*.5,-.054,pitch-.003,h-.174,.041)
  }
  for(const y of [.262,h-.256])box(g,iron,-w*.445,y,-.012,.021,.094,.021)
  if(!mail){
    cyl(g,lead,w*.36,1.022,-.016,.018,.018,.018,9).rotation.x=PI/2
    box(g,iron,w*.36,1.022,-.005,.003,.014,.005)
    return
  }
  const a=w*.36
  box(g,iron,a,.96,-.007,.051,.172,.034)
  bar(g,zinc,[a,.992,-.01],[a,.992,.052],.019,8)
  bar(g,iron,[a,.992,.055],[a-.119,.992,.055],.016,8)
  box(g,iron,-.024,.772,-.028,.26,.079,.016)
  box(g,0x3d4147,-.024,.779,-.012,.214,.048,.023)
}
function stableDoor(g,x,b,wide){
  const w=wide?1.352:1.063,h=wide?2.073:2.153,d=wide?.681:.145
  jamb(g,x,b,w,h,d)
  soldiers(g,x,b+h,w+.077,.189)
  const door=frame(g,x,b,-d)
  for(const s of [-1,1])box(door,wide?0x3f4244:ivory,s*(w/2-.024),h*.5,.016,.056,h,.112)
  box(door,ivory,0,h-.025,.017,w,.05,.113)
  panelDoor(door,w-.091,h-.041,wide?blue:blueGrey,wide)
  masonry(g,blockStone,x,b-.042,-d/2+.014,w+.039,.107,d+.164)
  if(wide){
    caption(g,['SERVICE','ENTRANCE','↓'],x,b+h+.128,.024,.196,.226,'#d3cdad','#202528',
      {font:'Arial',track:.045,size:.88,style:'bold'})
    box(door,rim,0,h*.795,-.019,.17,.048,.036)
  }
}
function stableWindow(g,x,b,mat){
  const w=.915,h=.954,y=b+.778
  for(const k of [-1,1]){
    brickwork(g,x+k*(w/2+.018),y+h/2,-.084,.036,h,.167)
    box(g,white,x+k*(w/2-.034),y+h/2,-.122,.067,h,.078)
  }
  plate(g,mat,x,y+h/2,-.159,w-.067,h)
  box(g,white,x,y+.029,-.113,w,.057,.081)
  box(g,white,x,y+h-.026,-.113,w,.059,.092)
  head(frame(g,x,y+h,0),w/2,mat,true,1,.153)
  brickwork(g,x,y-.052,-.039,w+.046,.117,.261)
  soldiers(g,x,y-.109,w+.046,.108)
  box(g,0x894935,x,y-.01,.041,w+.024,.031,.096).rotation.x=.153
}

// Stained timber fascia, dark rafters, slate courses and a lead ridge. The two
// stable roof lines step down across the mews, following the 2018 laser returns.
function roof(g,w,eaves,run,rise,reach,mode='stable'){
  const skin=surface(g,tile)
  const n=Math.ceil(Math.hypot(run,rise)/.148)
  const h=eaves+rise
  // At street level each course projects to only a pixel or two. Keep the
  // exposed eave, and let the filtered slate and normal maps carry the rows
  // across the pitch without a second, unfiltered grid of dark mesh edges.
  const m=mode==='shed'?.579:1
  for(const dir of [1,-1]){
    const z=reach+run*(dir-1)
    const l=dir===1?-.131:w+.131,a=dir===1?w+.131:-.131
    const y=eaves+.014,v=reach-run,s=n/27
    skin.quad([l,y,z],[a,y,z],[a,h,v],[l,h,v],
      [l/3.997,0,a/3.997,0,a/3.997,s,l/3.997,s],[.36*m,.36*m,.47*m,.47*m])
    skin.quad([l,eaves,z],[a,eaves,z],[a,y,z],[l,y,z],
      [l/3.997,0,a/3.997,0,a/3.997,.006,l/3.997,.006],[.436,.436,.636,.636])
    const angle=dir*Math.atan2(rise,run)
    box(g,shade,w*.5,(h+eaves)*.5-.087,z-dir*run/2,w+.218,.144,Math.hypot(run,rise)).rotation.x=angle
    box(g,shade,w/2,eaves-.096,z,w+.24,.153,.112)
    bar(g,iron,[-.114,eaves-.036,z+dir*.067],[w+.124,eaves-.036,z+dir*.067],.062,9)
    const nrafters=Math.round(w/.414)
    for(let j=0;j<=nrafters;j++){
      box(g,shade,w*j/nrafters,eaves-.131,z-dir*.212,.069,.141,.411).rotation.x=angle
    }
    if(mode==='clock'){
      for(const x of [3.305,5.552,8.69]){
        const d=x===5.552?2.153:3.821
        const dormer=frame(g,x,eaves+d*rise/run+.093,z-dir*d)
        dormer.rotation.x=angle
        box(dormer,lead,0,0,0,1.153,.142,.923)
        box(dormer,pane,0,.077,0,1.046,.024,.796)
        box(dormer,iron,0,.108,0,.033,.042,.798)
      }
    }
  }
  skin.emit()
  bar(g,lead,[-.118,h+.028,-run+reach],[w+.128,h+.028,-run+reach],.084)
  for(let j=.482;j<w;j+=.48)bar(g,0x423f3a,[j-.017,h+.029,-run+reach],[j+.017,h+.029,-run+reach],.089,6)
}
function endWall(g,x,left,run,reach,eaves,rise,bottom){
  const p=frame(g,x,0,reach-run,(left?-1:1)*PI/2)
  const s=surface(p,brick)
  const w=run-reach
  infill(s,-w,w,bottom,eaves,u=>bottom+.331,eaves+.37)
  for(let j=0;j<2;j++){
    const a=(j-1)*w,b=j*w
    const y=eaves+rise*(1-Math.abs(a)/run),h=eaves+rise*(1-Math.abs(b)/run)
    s.quad([a,eaves,0],[b,eaves,0],[b,h,0],[a,y,0],
      [a/scale,eaves/scale,b/scale,eaves/scale,b/scale,h/scale,a/scale,y/scale],[.841,.846,.723,.734])
  }
  s.emit()
}

// Each gap between the openings keeps the same brick bond. Matching the
// courses around the reveals is especially noticeable along this narrow lane.
function infill(s,a,b,base,top,grade,soffit=top,z=0){
  const nx=Math.max(1,Math.ceil((b-a)/.275)),ny=Math.max(1,Math.ceil((top-base)/.24))
  for(let i=0;i<nx;i++){
    const l=lerp(a,b,i/nx),r=lerp(a,b,(i+1)/nx),bl=grade(l),br=grade(r)
    for(let j=0;j<ny;j++){
      const y=lerp(base,top,j/ny),t=lerp(base,top,(j+1)/ny)
      s.quad([l,y,z],[r,y,z],[r,t,z],[l,t,z],
        [l/scale,y/scale,r/scale,y/scale,r/scale,t/scale,l/scale,t/scale],
        [worn(l,y,bl,soffit),worn(r,y,br,soffit),worn(r,t,br,soffit),worn(l,t,bl,soffit)])
    }
  }
}
const wallGrade=(q,x)=>ground(q.position.x+x*cos(q.rotation.y),q.position.z-x*sin(q.rotation.y))
function rainwater(q,x,h){
  pipe(q,x,wallGrade(q,x)-.04,h-.32,.079)
  bar(q,iron,[x,h-.337,.079],[x,h-.122,.331],.054,10)
  for(const y of [-.099,-.139])cyl(q,iron,x,h+y,.331,.071,.074,.044,10)
}
function alarm(g,x,y,z=0,yellow=false){
  const col=yellow?0xe69e23:0xf0e8de
  box(g,shade,x,y,z+.025,.274,.174,.055)
  box(g,col,x,y,z+.074,.253,.169,.081)
  caption(g,'SWIFT',x,y,z+.116,.238,.127,'#2a3758','#efede6',{border:false,size:.73,style:'italic bold',track:.054})
  box(g,0x465a7d,x,y-.094,z+.104,.185,.036,.055)
}
function stable(g,x,z,X,Z,ridge,h,openings,pipes,end=false){
  const q=wallFrame(g,x,z,X,Z,true)
  const w=q.len,reach=.284,run=ridge-(z+Z)*.5+reach
  const rise=run*.412,eaves=h-rise,top=eaves+.106
  const s=surface(q,brick),at=u=>wallGrade(q,u)
  const base=Math.min(at(0),at(w))-.341
  let edge=0
  for(const [u,type] of openings){
    const b=at(u)+.05
    const window=type==='W'||type==='F',loading=type==='L'
    const r=window?.4575:loading?.676:.5315
    infill(s,edge,u-r,base,top,at)
    infill(s,u-r,u+r,base,window?b+.778:b,at,top)
    if(window){
      arcCut(s,u,b+1.732,r,()=>top)
      stableWindow(q,u,b,type==='F'?film:privacy)
    }else{
      infill(s,u-r,u+r,b+(loading?2.073:2.153),top,at)
      stableDoor(q,u,b,loading)
    }
    edge=u+r
  }
  infill(s,edge,w,base,top,at)
  s.emit()
  box(q,shade,w*.5,(base+top)*.5,-.853,w-.131,top-base,.092)
  roof(q,w,eaves,run,rise,reach)
  const depth=(run-reach)*2
  brickwork(q,w*.5,(base+top)*.5,-depth+.061,w-.021,top-base,.122)
  for(const u of pipes)rainwater(q,u,eaves)
  for(const left of [true,false]){
    const u=left?0:w
    endWall(q,u,left,run,reach,eaves,rise,base)
    if(!((end==='east'&&left)||(end==='west'&&!left)))continue
    const zx=reach-run
    for(const v of [-1,1]){
      const a=Math.atan2(rise,run)
      box(q,lead,u+(left?-.076:.076),eaves+rise*.5-.046,zx+v*run*.5,.141,.155,Math.hypot(run,rise))
        .rotation.x=v*a
    }
    const pt=left?[x,z]:[X,Z]
    hit(pt[0]-sin(q.rotation.y)*depth/2,pt[1]-cos(q.rotation.y)*depth/2,.236,depth,q.rotation.y)
  }
  q.eaves=eaves
  return q
}
// The rear view of the Sussex Arms shows a darker transverse gable with a
// louvred grille beyond the service opening. Its ridge is distinct in the scan.
function outbuilding(g){
  const q=wallFrame(g,-31.09,74.632,-35.419,74.329,true)
  const m=q.len/2,depth=5.734,reach=.163,run=m+reach,slope=.774
  const crest=4.439,rise=run*slope,h=crest-rise,base=-1.238
  const darker=brick.clone()
  darker.color.set(0xaca7a8)
  const lower=surface(q,darker)
  infill(lower,0,q.len,base,h,x=>wallGrade(q,x),h+.124)
  lower.emit()
  for(const side of [-1,1]){
    const x=m+side*m
    masonry(q,darker,x-side*.093,(base+h)/2,-depth/2,.186,h-base+.062,depth,scale)
    const l=side===-1?0:m,r=l+m
    const face=surface(q,brick),peak=x=>crest-Math.abs(x-m)*slope
    face.quad([l,h,0],[r,h,0],[r,peak(r),0],[l,peak(l),0],
      [l/scale,h/scale,r/scale,h/scale,r/scale,peak(r)/scale,l/scale,peak(l)/scale],
      [[.626,.611,.531],[.651,.657,.556],[.524,.523,.401],[.519,.523,.444]])
    face.emit()
    const len=Math.hypot(run,rise)+.086
    const a=frame(q,m+side*run/2,crest-rise/2,.145)
    a.rotation.z=-side*Math.atan(slope)
    box(a,lead,0,-.042,0,len,.145,.111)
    box(a,0x737e85,0,-.072,.061,len,.058,.038)
    box(a,0x485159,0,.011,.065,len,.021,.043)
  }
  masonry(q,darker,m,(base+h)/2,-depth,q.len,h-base,.091,scale)
  box(q,lead,m,h,.017,q.len,.046,.073)
  box(q,iron,m,h+.548,.038,1.147,1.042,.078)
  for(const dir of [-1,1]){
    box(q,zinc,m+dir*.587,h+.548,.065,.046,1.112,.059)
    box(q,zinc,m,h+.548+dir*.536,.065,1.197,.046,.059)
  }
  for(let i=0;i<15;i++)
    box(q,lead,m,h+.068+i*.067,.077,1.118,.041,.078).rotation.x=.477
  const part=frame(q,q.len,0,.079,PI/2)
  roof(part,depth+.047,h,run,rise,reach,'shed')
}
function nexus(g){
  const logo=artwork(512,342,(c,w,h)=>{
    c.fillStyle='#f1efe8';c.fillRect(0,0,w,h)
    text(c,'NE',109,132,83,'#273835',137,'Arial',.167)
    text(c,'US',398,132,83,'#273835',137,'Arial',.167)
    c.fillStyle='#838a41'
    for(const a of [-.61,.61]){
      c.save();c.translate(253,131);c.rotate(a)
      c.beginPath();c.ellipse(0,0,115,10,0,0,2*PI);c.fill();c.restore()
    }
    circle(c,254,57,14,'#838a41')
    text(c,'NEXUS HEALTH',256,274,39,'#7e823e',358,'Georgia',.037)
  })
  const p=frame(g,9.624,2.023,.427,PI/2)
  box(g,iron,9.624,2.411,.422,.054,.063,.852)
  box(g,iron,9.624,2.331,.024,.098,.347,.042)
  bar(g,iron,[9.624,2.176,.034],[9.624,2.412,.391],.015)
  for(const dir of [-1,1]){
    bar(p,iron,[dir*.273,.203,0],[dir*.273,.401,0],.012,7)
    const face=frame(p,0,0,dir*.017,dir===1?0:PI)
    plate(face,logo,0,0,0,.711,.475)
  }
  box(p,lead,0,0,0,.71,.475,.029)
  for(const x of [2.271,9.643]){
    box(g,iron,x,1.305,.027,.623,.847,.054)
    plate(g,logo,x,1.465,.059,.551,.366)
    caption(g,['OSTEOPATHY','& WELLBEING','~7–8 SUSSEX MEWS'],x,1.069,.057,.567,.367,
      '#262b2a','#dad7c5',{font:'Arial',size:.757,track:.068,border:false})
  }
  for(const x of [3.474,10.822]){
    const floor=wallGrade(g,x)+.05
    box(g,blueGrey,x,floor+.958,-.169,.941,.114,.032)
    box(g,iron,x+.313,floor+1.465,-.152,.077,.32,.018)
    box(g,lead,x+.313,floor+1.465,-.136,.043,.267,.02)
    box(g,iron,x+.389,floor+1.481,-.149,.043,.12,.043)
    mesh(g,furnitureStud,dark,x+.389,floor+1.445,-.106)
  }
  const lettering=artwork(256,229,c=>{
    for(const [j,t] of ['OSTEOPATHY','AND','WELLBEING'].entries())text(c,t,128,42+j*65,31,'#eae7db',213,'Arial',.08)
  })
  lettering.alphaTest=.4
  for(const x of [6.465,8.384]){
    const y=wallGrade(g,x)+1.315
    plate(g,lettering,x,y,-.152,.622,.558)
  }
}
function wings(g){
  const east=stable(g,12.65,75.946,.573,75.36,79.394,5.267,[
    [1.063,'D'],[2.655,'W'],[4.048,'W'],[6.091,'D'],[7.908,'W'],[9.385,'W'],[11.012,'D']
  ],[.201,5.064,8.616],'east')
  alarm(east,10.014,3.252)
  // Glazed black and white directory projecting above cast rainwater pipe.
  const fp=frame(east,8.616,east.eaves,.529)
  bar(fp,iron,[0,-.35,0],[0,.214,0],.036)
  bar(fp,iron,[0,-.338,0],[0,-.338,-.451],.036)
  bar(fp,iron,[0,-.231,0],[.716,-.231,0],.026)
  box(fp,iron,.384,-.229,0,.68,.236,.041)
  caption(fp,['The Pantiles','Sussex Mews'],.384,-.229,.023,.672,.226,'#1b1e1e','#f4eee3',
    {border:false,size:.839,track:.037})
  const upper=stable(g,-9.036,75.589,-21.205,74.97,78.574,4.264,[
    [1.169,'F'],[3.474,'D'],[6.465,'F'],[8.384,'F'],[10.822,'D']
  ],[4.873])
  const lower=stable(g,-21.205,75.364,-31.142,74.958,78.738,4.014,[
    [2.063,'W'],[3.67,'W'],[5.668,'D'],[7.992,'L']
  ],[4.473])
  streetName(lower,9.257,1.165,.003)
  alarm(lower,2.17,2.062)
  outbuilding(g)
  nexus(upper)
  // A few small housings and cable runs sit directly under the eaves.
  for(const [q,x] of [[east,11.754],[upper,9.871],[lower,6.797]]){
    const y=q.eaves-.214
    bar(q,dark,[.188,y,.019],[x,y,.019],.012,5)
    bar(q,dark,[x,y,.019],[x,y,.128],.037)
    box(q,iron,x,y-.028,.139,.188,.126,.087).rotation.x=.324
    box(q,0xb9b39a,x,y-.045,.181,.149,.083,.016).rotation.x=.324
  }
  discSign(fp,0,.184,.031,.306,'east')
}

// Shiplap wraps around the semicircular fanlights. Below each course is a
// narrow projecting lip so a grazing view from the steps picks up real shadows.
function boards(g,lo,hi,base,ymax,opening){
  const m=(lo+hi)/2,w=hi-lo
  const skin=surface(g,white)
  function piece(y,t,l,r,a,b,f=0,v=1){
    if(l>=r&&a>=b)return
    const uv=[(l-lo)/w,f,(r-lo)/w,f,(b-lo)/w,v,(a-lo)/w,v]
    const z=-.096-.02*f,d=-.096-.02*v
    const light=1-f*.16,shade=1-v*.16
    skin.quad([l,y,z],[r,y,z],[b,t,d],[a,t,d],uv,[light,light,shade,shade])
    if(f===0)skin.quad([l,y,-.12],[r,y,-.12],[r,y,-.096],[l,y,-.096],uv,[.405,.405,.758,.758])
  }
  const top=Math.max(ymax(lo),ymax(hi))
  const edge=y=>lerp(lo,hi,clamp((y-ymax(lo))/(ymax(hi)-ymax(lo))))
  const hole=y=>Math.sqrt(Math.max(0,opening.r**2-(y-opening.y)**2))
  function straight(low,high){
    const n=Math.round((high-low)/.143)
    for(let j=0;j<n;j++){
      const y=lerp(low,high,j/n),t=lerp(low,high,(j+1)/n)
      if(ymax(lo)===ymax(hi))piece(y,t,lo,hi,lo,hi)
      else if(ymax(lo)<ymax(hi))piece(y,t,edge(y),hi,edge(t),hi)
      else piece(y,t,lo,edge(y),lo,edge(t))
    }
  }
  if(!opening)straight(base,top)
  else{
    straight(base,opening.y)
    for(let j=0;j<4;j++)for(let k=0;k<7;k++){
      const f=k/7,v=(k+1)/7
      const y=opening.y+opening.r*(j+f)/4,t=opening.y+opening.r*(j+v)/4
      const d=hole(y),a=hole(t)
      piece(y,t,lo,m-d,lo,m-a,f,v)
      piece(y,t,m+d,hi,m+a,hi,f,v)
    }
    straight(opening.y+opening.r,top)
  }
  skin.emit()
  if(opening){
    head(frame(g,m,opening.y,-.102),opening.r,pane,false,2,.135)
    box(g,white,m,opening.y-.023,-.124,opening.r*2+.095,.061,.203)
    box(g,0xbab7ab,m,opening.y-.062,-.104,opening.r*2+.081,.016,.141)
  }
}
function upperStory(g,l,r,base,top,center){
  const m=(l+r)/2
  if(!center){
    boards(g,l,r,base,top,{y:4.918,r:.633})
    return
  }
  const y=5.372,rad=(r-l)/2-.178
  const s=surface(g,brick)
  for(const dir of [-1,1]){
    const a=dir<0?l:m+rad,b=dir<0?m-rad:r,ya=top(a),yb=top(b)
    s.quad([a,y,0],[b,y,0],[b,yb,0],[a,ya,0],
      [a/scale,y/scale,b/scale,y/scale,b/scale,yb/scale,a/scale,ya/scale],[1,1,.62,.62])
  }
  arcCut(s,m,y,rad,top)
  s.emit()
  head(frame(g,m,y,0),rad,pane,true,4,.195)
  box(g,white,m,y-.03,-.082,rad*2+.067,.067,.263)
  boards(g,l,r,base+.398,()=>y,null)
  box(g,white,m,base+.197,-.114,r-l,.402,.109)
  for(const dy of [.031,.374])box(g,white,m,base+dy,-.058,r-l,.033,.023)
}
function pier(g,l,r,base,top){
  const h0=top(l),h1=top(r)
  const s=surface(g,brick)
  const h=Math.min(h0,h1)
  const b=base-.31
  infill(s,l,r,b,h,()=>base,h)
  s.quad([l,h,0],[r,h,0],[r,h1,0],[l,h0,0],
    [l/scale,h/scale,r/scale,h/scale,r/scale,h1/scale,l/scale,h0/scale],[.52,.52,.366,.366])
  for(const x of [l,r]){
    const y=top(x)
    s.quad([x,b,0],[x,b,-.45],[x,y,-.45],[x,y,0],
      [0,b/scale,.45/scale,b/scale,.45/scale,y/scale,0,y/scale],[.748,.495,.43,.82])
  }
  s.emit()
}
const doorhead=3.113
function room(q,w,h,id){
  const wall=id===0?interior:id===1?0x918c80:0x777269
  const depth=2.53
  for(const roomSide of [-1,1]){
    box(q,wall,roomSide*w/2,h/2,-depth/2,.083,h,depth)
    box(q,0x6c6055,0,h/2+roomSide*h/2,-depth/2,w,.061,depth)
  }
  if(id===0){
    brickwork(q,0,h*.5,-depth,w,h,.102)
    box(q,0x504738,-.41,1.42,-depth+.081,.668,.9,.038)
    box(q,0xb2a383,-.41,1.42,-depth+.112,.624,.841,.025)
    box(q,0x828a7e,-.41,1.42,-depth+.13,.532,.681,.012)
    for(let j=0;j<5;j++)box(q,0x7b766d,-.796+.19*j,.704,-1.866,.174,.719,.514)
    box(q,0x554839,-.416,.889,-1.865,1.138,.052,.582)
    cyl(q,0x6d5549,-.316,1.002,-1.865,.082,.119,.238,10)
    for(let j=0;j<9;j++){
      const x=.153*cos(2.397*j),z=.173*sin(2.397*j)
      bar(q,0x495932,[-.316,1.099,-1.865],[-.316+x,1.295+.018*j,-1.865+z],.024,4)
    }
  }else{
    box(q,wall,0,h*.5,-depth,w,h,.102)
    // Diffuse blinds visible through the innermost glass panels.
    for(let j=0;j<26;j++)
      box(q,j%3===0?0xa7a397:0x80796c,0,1.27+.044*j,-depth+.132,w,.041,.054).rotation.x=-.53
    for(const dir of [-1,1])box(q,shade,dir*w*.361,1.61,-1.096,.039,1.679,.062)
  }
  const x=id===0?.483:-.46
  bar(q,dark,[x,h,-1.652],[x,h-.255,-1.652],.011)
  cyl(q,0x665749,x,h-.29,-1.652,.131,.065,.123,13)
  cyl(q,glowing,x,h-.353,-1.652,.106,.116,.027,13)
}
const furnitureStud=new T.SphereGeometry(.044,12,8)
function carriage(g,l,r,b,id){
  const q=frame(g,(l+r)/2,b,-.181),w=r-l,h=doorhead-b
  room(q,w,h,id)
  const col=[blue,slate,blueGrey][id]
  const span=w-.088,k=span/4
  const winHeight=h-.942,cy=.851+winHeight/2
  const transparent=surface(q,glass)
  for(let j=0;j<4;j++){
    const x=(j-1.5)*k
    for(const dir of [-1,1]){
      box(q,col,x+dir*(k/2-.047),h*.5,-.006,.091,h,.067)
      box(q,col,x+dir*(k/2-.095),cy,-.014,.024,winHeight+.024,.049)
    }
    box(q,col,x,h-.05,-.004,k-.009,.101,.071)
    box(q,col,x,.789,-.004,k-.009,.151,.071)
    box(q,col,x,.074,-.004,k-.009,.149,.071)
    box(q,0x1d2430,x,.437,-.028,k-.179,.581,.023)
    for(let i=0;i<6;i++){
      const step=(k-.176)/6
      box(q,col,x+(i-2.5)*step,.437,.002,step-.0052,.583,.024)
    }
    const a=x-k/2+.096,d=x+k/2-.096,t=cy+winHeight/2,c=cy-winHeight/2
    transparent.quad([a,c,-.018],[d,c,-.018],[d,t,-.018],[a,t,-.018],
      [0,0,1,0,1,1,0,1],[1,1,1,1])
    if(j===1||j===3){
      for(const y of [.256,h*.488,h-.278]){
        cyl(q,iron,x-k/2,y,.029,.007,.007,.128,7)
        box(q,0x4a5661,x-k/2,y,.032,.026,.074,.004)
      }
    }
    if(j===3){
      const knob=x-k*.403
      box(q,iron,x+.032,.787,.043,.25,.104,.021)
      box(q,0x111517,x+.032,.784,.059,.209,.063,.016)
      cyl(q,iron,knob,.781,.055,.039,.039,.042,12).rotation.x=PI/2
      mesh(q,furnitureStud,dark,knob,.781,.091)
      cyl(q,zinc,knob,1.07,.035,.022,.022,.027,12).rotation.x=PI/2
      box(q,dark,knob,1.067,.051,.004,.014,.003)
    }
    if(id===0&&j===2)decal(q,x,cy,.397,'spring')
    if(id===1&&j===1)decal(q,x,cy,.411,'podiatry')
    if(id===1&&j===2)decal(q,x,cy,.438,'inez')
    if(id===2&&j===3)caption(q,['STUDIO 6','~BY APPOINTMENT'],x,cy,-.002,.222,.252,'#394556','#f5ecdf',
      {font:'Arial',track:.052,size:.44})
  }
  transparent.emit()
  for(const s of [-1,1])box(q,white,s*(w/2-.027),h/2,.019,.054,h,.133)
  box(q,white,0,h-.024,.029,w,.051,.15)
  brickwork(q,0,-.079,.034,w,.142,.428)
  box(q,lead,0,.013,.067,w,.025,.079)
  cyl(q,iron,0,h-.089,.036,.027,.027,.04,12).rotation.x=PI/2
  if(id===2){
    for(const u of [-.707,.707]){
      cyl(q,iron,u,h-.046,.067,.053,.054,.033,12)
      cyl(q,glowing,u,h-.067,.067,.039,.039,.013,12)
    }
  }
}

// All of the shop artwork is drawn at local scale, including the lettering on
// the inside of the glazing. No photos of the premises are browser assets.
const navy='#263750',paper='#f6f3e8'
function text(c,txt,x,y,size,color,width,font='Georgia,serif',track=.02){
  c.font=size+'px '+font
  c.letterSpacing=(size*track)+'px'
  c.fillStyle=color;c.textBaseline='middle';c.textAlign='center'
  c.fillText(txt,x,y,width)
}
function lines(c,points,col,width){
  c.strokeStyle=col;c.lineWidth=width;c.beginPath()
  for(const [i,p] of points.entries())i?c.lineTo(...p):c.moveTo(...p)
  c.stroke()
}
function circle(c,x,y,r,color,line=0){
  c.beginPath();c.arc(x,y,r,0,2*PI)
  if(!line){c.fillStyle=color;c.fill();return}
  c.strokeStyle=color;c.lineWidth=line;c.stroke()
}
function spring(c,x,y,d){
  c.save();c.translate(x,y);c.scale(d/512,d/512)
  c.fillStyle=paper
  c.beginPath();c.moveTo(-15,-151)
  c.bezierCurveTo(-172,-131,-173,4,-33,36)
  c.bezierCurveTo(78,61,52,148,-16,152)
  c.bezierCurveTo(144,153,162,-20,22,-43)
  c.bezierCurveTo(-70,-58,-55,-135,-15,-151)
  c.fill()
  circle(c,34,-111,39,paper)
  const chars='THE SPRING ROOMS'
  for(let i=0;i<chars.length;i++){
    c.save();c.rotate(-.612+i*.254)
    text(c,chars[i],0,-222,24,paper,34,'Arial,sans-serif',0)
    c.restore()
  }
  c.restore()
}
function inez(c,x,y,d,color=paper){
  circle(c,x,y,d*.459,color,d*.009)
  text(c,'INEZ',x,y-d*.037,d*.241,color,d*.787)
  text(c,'BEAUTY CLINIC',x,y+d*.104,d*.058,color,d*.74,'Arial,sans-serif',.121)
}
function decal(g,x,y,w,name){
  const m=artwork(256,384,c=>{
    if(name==='spring'){
      spring(c,125,114,133)
      text(c,'The Spring Rooms',128,228,24,paper,216)
      text(c,'HEALTH & WELLNESS',128,263,13,paper,224,'Arial',.068)
      text(c,'THERAPIES',128,291,12,paper,208,'Arial',.058)
    }else if(name==='inez'){
      inez(c,128,132,229)
      text(c,'First Floor',128,302,21,paper,196)
    }else{
      for(const [i,k] of ['Pantiles','Podiatry','& Chiropody'].entries())text(c,k,128,78+41*i,37,paper,218)
      lines(c,[[45,213],[211,213]],paper,3)
      text(c,'Ground Floor',128,274,23,paper,205)
    }
  })
  m.alphaTest=.34
  plate(g,m,x,y,-.003,w,w*1.5)
}
function discSign(q,x,y,z,r,type){
  const m=artwork(384,384,c=>{
    c.fillStyle=type==='spring'?navy:'#202128';c.fillRect(0,0,384,384)
    if(type==='spring')spring(c,192,192,354)
    if(type==='inez')inez(c,192,192,367)
    if(type==='east'){
      circle(c,192,192,166,paper,3)
      circle(c,192,192,150,paper,1.5)
      text(c,'THE',192,125,28,paper,168,'Georgia',.127)
      text(c,'PANTILES',192,194,53,paper,283)
      text(c,'SUSSEX MEWS',192,250,21,paper,196,'Georgia',.134)
    }
  })
  const edge=type==='spring'?0xb96b45:iron
  cyl(q,edge,x,y,z,r,r,.064,36).rotation.x=PI/2
  mesh(q,new T.CircleGeometry(r-.005,40),m,x,y,z+.034)
}
function podiatry(q,x){
  const m=artwork(768,215,(c,w,h)=>{
    c.fillStyle='#555f6b';c.fillRect(0,0,w,h)
    c.shadowColor='#151519';c.shadowBlur=3;c.shadowOffsetX=4;c.shadowOffsetY=5
    text(c,'Pantiles Podiatry',384,49,64,paper,706,'Trebuchet MS, sans-serif',.068)
    text(c,'& Chiropody',384,124,64,paper,681,'Trebuchet MS, sans-serif',.071)
    text(c,'GROUND FLOOR',384,185,25,paper,344,'Arial',.21)
    c.shadowBlur=c.shadowOffsetX=c.shadowOffsetY=0
    for(const u of [12,w-12])for(const y of [12,h-12]){
      circle(c,u,y,6,'#2d3136')
      circle(c,u-1.2,y-2,3,'#b7b9bd')
    }
  })
  const y=4.072
  box(q,lead,x,y,-.061,1.61,.451,.089)
  plate(q,m,x,y,-.015,1.61,.451)
}
function thurlwells(q,x){
  const m=artwork(350,385,(c,w,h)=>{
    const accent='#cbaf83'
    c.fillStyle='#323747';c.fillRect(0,0,w,h)
    c.strokeStyle=accent;c.lineWidth=2;c.strokeRect(12,12,w-24,h-24)
    text(c,'THURLWELL’S',175,61,31,accent,301,'Georgia',.096)
    lines(c,[[170,231],[181,118],[225,215],[120,207],[186,125],[177,252]],accent,6)
    lines(c,[[145,175],[201,175],[197,153],[151,153],[145,175]],accent,3)
    text(c,'JEWELLERY DESIGNERS',175,285,17,accent,292,'Arial',.12)
    text(c,'STUDIO SIX',175,334,31,accent,268,'Georgia',.07)
  })
  const y=3.93,w=.839,h=.922
  box(q,dark,x,y,-.029,w+.068,h+.068,.131)
  plate(q,m,x,y,.038,w,h)
  for(const d of [-1,1]){
    box(q,iron,x+d*(w+.026)/2,y,.029,.048,h+.082,.096)
    box(q,iron,x,y+d*(h+.026)/2,.029,w+.053,.048,.096)
  }
}
function notices(g,x,y,z){
  const m=artwork(225,293,(c,w,h)=>{
    c.fillStyle='#e8e5dc';c.fillRect(0,0,w,h)
    text(c,'STUDIO  6',w/2,43,20,navy,154)
    for(let i=0;i<13;i++){
      const len=126+22*sin(i*.936)
      c.fillStyle=i%4===0?'#606169':'#95979c'
      c.fillRect((w-len)/2,82+i*11,len,2)
    }
    text(c,'SUSSEX MEWS',w/2,254,12,navy,145,'Arial',.11)
  })
  box(g,zinc,x,y,z+.042,.326,.438,.081)
  plate(g,m,x,y,z+.085,.297,.397)
}
function brackets(q,x,y){
  const hx=.45
  box(q,lead,x,y,.03,.033,.278,.047)
  bar(q,lead,[x,y-.081,.048],[x,y+.103,hx],.009,6)
  bar(q,lead,[x,y+.109,.044],[x,y+.109,hx],.009,6)
  for(const h of [-.035,.041])mesh(q,new T.TorusGeometry(.037,.005,4,12),lead,x,y+.107+h,hx,PI/2)
}
function signage(q,centres,piers){
  const [a,b,c]=centres
  discSign(q,a,3.824,-.043,.344,'spring')
  caption(q,'THE SPRING ROOMS',a,3.367,-.089,1.214,.095,'#f2f0e9',navy,{size:.863,track:.128,font:'Arial',border:false})
  podiatry(q,b)
  discSign(q,b,4.784,-.047,.354,'inez')
  thurlwells(q,c)
  const [p,i,j,k]=piers
  for(const x of [p,k])lampBracket(q,x,3.89,0)
  for(const x of [i,j])brackets(q,x,4.019)
  alarm(q,p,5.56)
  alarm(q,j,4.557,.004,true)
  box(q,lead,i,4.553,.049,.217,.211,.101)
  notices(q,j,2.546,.002)
  const list=artwork(224,689,(c,w,h)=>{
    c.fillStyle=navy;c.fillRect(0,0,w,h)
    spring(c,112,108,127)
    text(c,'The Spring Rooms',112,221,21,paper,191)
    for(const [i,t] of ['THERAPIES','MASSAGE','WELLNESS','TREATMENTS'].entries()){
      text(c,t,112,317+65*i,15,paper,191,'Arial',.172)
      lines(c,[[57,343+65*i],[167,343+65*i]],paper,1)
    }
    text(c,'No 4',112,622,22,paper,166)
  })
  box(q,iron,i,2.218,.036,.32,.962,.066)
  plate(q,list,i,2.218,.071,.306,.94)
}

// Tulip-shaped gilt hands stand clear of a matte black Roman dial.
const dial=artwork(640,640,c=>{
  const shade=c.createRadialGradient(320,268,0,320,320,320)
  shade.addColorStop(0,'#28313b');shade.addColorStop(.79,'#1b2027');shade.addColorStop(1,'#0a0c11')
  c.fillStyle=shade;c.fillRect(0,0,640,640)
  const gilding='#f3ce78'
  circle(c,320,320,308,gilding,5)
  circle(c,320,320,279,gilding,3)
  circle(c,320,320,175,gilding,3)
  const numerals=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
  c.translate(320,320)
  for(let j=0;j<60;j++){
    c.fillStyle=gilding
    c.fillRect(j%5===0?-4:-2,-306,j%5===0?8:4,26)
    if(j%5===0)text(c,numerals[j/5],0,-221,98,gilding,106,'Times New Roman,serif',-.047)
    c.rotate(PI/30)
  }
})
const leafGold=paint(0xffce67,.41,.26)
function clock(g){
  cyl(g,dark,0,0,0,.493,.493,.092,48).rotation.x=PI/2
  mesh(g,new T.TorusGeometry(.484,.017,6,48),rim,0,0,.045)
  mesh(g,new T.CircleGeometry(.472,48),dial,0,0,.047)
  const axle=towerHands(g)
  function hand(d,z){
    const shape=new T.Shape()
    shape.moveTo(.012,-.057);shape.lineTo(.007,d*.612)
    shape.quadraticCurveTo(.044,d*.707,.011,d*.811)
    shape.lineTo(0,d);shape.lineTo(-.011,d*.811)
    shape.quadraticCurveTo(-.044,d*.707,-.007,d*.612)
    shape.lineTo(-.012,-.057);shape.closePath()
    const geo=new T.ExtrudeGeometry(shape,{depth:.006,bevelEnabled:false,curveSegments:4})
    return mesh(axle,geo,leafGold,0,0,z)
  }
  clockHands(hand(.291,.068),hand(.406,.083))
  cyl(g,leafGold,0,0,.098,.037,.035,.029,14).rotation.x=PI/2
}
function turret(p,m){
  const q=frame(p,m,7.975,-1.885)
  box(q,lead,0,.007,0,1.173,.745,1.224)
  for(let j=-2;j<=2;j++){
    box(q,verdigris,.216*j,.09,.624,.015,.563,.026)
  }
  box(q,lead,0,.323,0,1.312,.079,1.312)
  box(q,dark,0,.96,0,1.074,1.199,1.074)
  for(let j=0;j<4;j++){
    const side=frame(q,0,0,0,j*PI/2)
    for(let k=0;k<10;k++){
      const h=.419+.119*k
      box(side,white,0,h,.548,1.103,.111,.091).rotation.x=.212
    }
    box(side,white,.541,.95,.549,.091,1.237,.089)
  }
  clock(frame(q,0,.961,.652))
  for(const [w,h] of [[1.217,1.562],[1.298,1.607],[1.414,1.667],[1.529,1.711]]){
    box(q,white,0,h,0,w,.052,w)
  }
  box(q,lead,0,1.751,0,1.601,.049,1.601)
  const cap=surface(q,verdigris)
  const rings=[[.797,1.766],[.648,1.799],[.552,1.857],[.459,1.955],[.352,2.1],[.052,2.55]]
  const v=(i,sz,h)=>[sz*(i<2?-1:1),h,sz*(i>0&&i<3?1:-1)]
  for(let i=0;i<4;i++)for(let j=1;j<rings.length;j++){
    const [r,y]=rings[j-1],[d,t]=rings[j]
    const k=(i+1)%4
    const a=v(i,r,y),b=v(i,d,t)
    cap.quad(a,v(k,r,y),v(k,d,t),b,[0,0,1,0,1,1,0,1],[.787,.834,.969,.886])
    bar(q,zinc,a,b,.017,5)
  }
  cap.emit()
  cyl(q,lead,0,2.872,0,.019,.012,.773,9)
  mesh(q,furnitureStud,rim,0,2.588,0).scale.setScalar(1.5)
  const vane=frame(q,0,2.997,0,.151)
  bar(vane,rim,[-.441,0,0],[.457,0,0],.017,6)
  for(const s of [-1,1]){
    box(vane,rim,-.283,s*.047,0,.179,.081,.019).rotation.z=-s*.434
    bar(vane,rim,[.438,0,0],[.277,s*.061,0],.015,5)
  }
  for(let j=0;j<2;j++){
    const arm=frame(q,0,2.769,0,.271+j*PI/2)
    bar(arm,brass,[-.332,0,0],[.332,0,0],.013,6)
  }
}
// Stepped lead soakers dress the junction with the lower slate roofs.
function flashing(g,side){
  const peak=side<0?5.267:4.264,ridge=side<0?4.342:4.295,start=side<0?.294:.831
  const a=Math.atan(.412),length=ridge-start
  box(g,lead,side*(ridge+start)/2,peak-.412*length/2+.064,.031,
    length/Math.cos(a),.094,.071).rotation.z=side*a
  const n=Math.round(length/.222)
  for(let i=0;i<n;i++){
    const x=start+length*(i+.5)/n
    box(g,0x696d6f,side*x,peak-.412*(ridge-x)+.102,.011,length/n-.003,.172,.037)
  }
}
function gable(g){
  const q=wallFrame(g,.625,74.82,-9.054,74.484,true)
  const w=q.len,m=w/2,run=m+.309,rise=run*.4345,crest=7.946,eaves=crest-rise
  const profile=u=>crest-.088-.4345*Math.abs(u-m)
  const intervals=[[0,.376],[2.988,3.406],[w-3.406,w-2.988],[w-.376,w]]
  const centres=[],piers=[]
  for(const [i,[l,r]] of intervals.entries()){
    const u=(l+r)/2
    piers.push(u)
    pier(q,l,r,wallGrade(q,u),profile)
    if(i<3){
      const e=intervals[i+1][0]
      const center=(r+e)/2,b=wallGrade(q,r)+.021
      centres.push(center)
      carriage(q,r,e,b,i)
      upperStory(q,r,e,doorhead,profile,i===1)
    }
  }
  signage(q,centres,piers)
  const depth=11.523
  // End walls face back along the stables. The flared white bargeboard has a
  // shallow bead and a separate shadow line beneath the rain edge.
  for(const side of [-1,1]){
    const u=m+side*m
    const p=frame(q,u,0,0,side*PI/2)
    const h=profile(u)+.031
    brickwork(p,side*(depth+.018)/2,h/2-.155,-.157,depth-.018,h+.31,.306)
    const cx=q.position.x+u*cos(q.rotation.y)-depth/2*sin(q.rotation.y)
    const cz=q.position.z-u*sin(q.rotation.y)-depth/2*cos(q.rotation.y)
    hit(cx,cz,.21,depth,q.rotation.y)
    const sloped=frame(q,m+side*run/2,crest-rise/2-.138,.172)
    sloped.rotation.z=-side*Math.atan2(rise,run)
    const len=Math.hypot(run,rise)+.064
    box(sloped,white,0,0,0,len,.232,.548)
    box(sloped,white,0,-.135,.231,len,.067,.069)
    box(sloped,0xbcb9ae,0,-.168,.228,len,.014,.109)
    box(sloped,lead,0,.125,.245,len,.033,.103)
    for(let k=0;k<4;k++)box(sloped,0xada99e,0,-.116,.116-k*.068,len,.008,.011)
    flashing(p,side)
    rainwater(p,side*7.551,h)
  }
  brickwork(q,m,(eaves-.348)/2,-depth+.055,w,eaves+.348,.112)
  const rear=surface(q,brick)
  rear.quad([0,eaves,-depth],[w,eaves,-depth],[m,crest,-depth],[m,crest,-depth],
    [0,0,w/scale,0,m/scale,rise/scale,m/scale,rise/scale],[.6,.6,.76,.76])
  rear.emit()
  roof(frame(q,w,0,.309,PI/2),depth+.509,eaves,run,rise,.309,'clock')
  turret(q,m)
}

// Paired panes of a freestanding board share a sign and brass pivot, with
// leaning timber rails and two folding stays visible from the alley.
function boardArt(small,reverse=false){
  const mat=artwork(384,628,(c,w,h)=>{
    if(small){
      c.fillStyle=navy;c.fillRect(0,0,w,h)
      spring(c,192,119,171)
      text(c,'The Spring Rooms',192,255,36,paper,303)
      text(c,'HEALTH & WELLNESS',192,306,18,paper,277,'Arial',.138)
      lines(c,[[118,351],[266,351]],'#bd996f',3)
      for(const [j,t] of ['Therapies','Massage','Wellness'].entries())text(c,t,192,402+j*52,28,paper,264)
      text(c,'4  SUSSEX MEWS',192,583,16,paper,283,'Arial',.116)
    }else{
      c.beginPath();c.moveTo(0,h);c.lineTo(0,124)
      c.bezierCurveTo(0,-39,w,-39,w,124);c.lineTo(w,h);c.closePath()
      c.fillStyle='#1e2326';c.fill()
      c.clip()
      const rand=random(992)
      for(let j=0;j<6000;j++){
        c.fillStyle='rgba(188,180,165,'+rand()*.121+')'
        c.fillRect(rand()*w,rand()*h,1+rand()*4,rand()*4)
      }
      c.strokeStyle='#81847a';c.lineWidth=5
      c.beginPath();c.moveTo(16,h-16);c.lineTo(16,127)
      c.bezierCurveTo(16,-15,w-16,-15,w-16,127);c.lineTo(w-16,h-16);c.closePath();c.stroke()
      text(c,'THE',192,83,27,paper,218,'Georgia',.132)
      text(c,'SUSSEX',192,147,61,paper,301)
      text(c,'ARMS',192,208,61,paper,283)
      lines(c,[[118,265],[266,265]],'#cbb592',3)
      for(const [j,t] of ['Real ale','Live music','Cellar bar'].entries()){
        text(c,t,192,320+j*61,42,paper,288,'Bradley Hand,Georgia,serif')
      }
      if(!reverse){c.translate(w,0);c.scale(-1,1)}
      lines(c,[[236,504],[148,504],[148,478],[96,528],[148,574],[148,551],[236,551],[236,504]],paper,7)
    }
  })
  if(!small)mat.alphaTest=.5
  return mat
}
function board(g,x,z,yaw,small){
  const q=frame(g,x,ground(x,z),z,yaw)
  const w=small?.552:.675,h=small?.987:1.21
  const face=boardArt(small),ink=0x373637
  for(const side of [-1,1]){
    const mount=frame(q,0,h,.027*side,side===1?0:PI)
    const p=frame(mount,0,0,0)
    p.rotation.x=-.238
    if(small){
      box(p,0x2b221b,0,-.437,0,w-.04,.838,.039)
      plate(p,face,0,-.435,.022,w-.064,.811)
      for(const y of [-.024,-.855])plank(p,0,y,.011,.036,.058,w-.05,57,PI/2)
    }else{
      plate(p,side<0?boardArt(false,true):face,0,-.483,.023,w,1.12)
      box(p,ink,0,-.552,0,w-.034,.93,.035)
    }
    for(const k of [-1,1]){
      const u=k*(w/2-.023)
      if(small)plank(p,u,-h*.502,0,.053,.046,h*1.044,k+61).rotation.x=PI/2
      else box(p,ink,u,-.678,0,.043,h-.051,.04)
      box(p,iron,u,-.08,-.023,.042,.106,.035)
      bar(p,brass,[u-k*.013,-.047,.017],[u+k*.023,-.047,.017],.014,6)
    }
  }
  for(const k of [-1,1]){
    const a=k*(w/2-.022)
    bar(q,lead,[a,h*.396,-h*.17],[a,h*.367,0],.009,5)
    bar(q,lead,[a,h*.367,0],[a,h*.396,h*.17],.009,5)
  }
  hit(x,z,w,.494,yaw)
}
const greenery=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.889})
function boxTree(g,x,z,r,seed){
  const q=frame(g,x,ground(x,z),z)
  cyl(q,0x222527,0,.188,0,.153,r*.901,.397,14)
  cyl(q,0x2b3031,0,.386,0,r*.923,r*.923,.034,14)
  cyl(q,0x322b24,0,.401,0,r*.835,r*.835,.015,14)
  const rnd=random(seed)
  const s=surface(q,greenery)
  mesh(q,new T.IcosahedronGeometry(r*.91,1),0x28391a,0,.487,0).scale.y=.861
  for(let i=0;i<597;i++){
    const a=i*2.399,b=Math.acos(rnd()*1.34-.36)
    const R=r*(.91+.127*rnd())
    const x=cos(a)*sin(b)*R,y=.496+cos(b)*R*.805,z=sin(a)*sin(b)*R
    const u=(rnd()-.5)*.057,v=(rnd()-.5)*.057,f=cos(b)*.021
    const dx=cos(a)*.019,dz=sin(a)*.019
    const k=(.47+cos(b)*.554)*(.7+rnd()*.681)
    const shade=[.055*k,.116*k,.016*k],sun=[.118*k,.181*k,.024*k]
    s.quad([x-u*.446,y-f,z-v*.446],[x-dz,y,z+dx],[x+u,y+.023+f,z+v],[x+dz,y,z-dx],
      [0,0,1,0,1,1,0,1],[shade,shade,sun,sun])
  }
  s.emit()
  disc(x,z,r)
}
function windowBoxes(g){
  for(const [i,x] of [-6.62,-7.443].entries()){
    const z=74.272
    const q=frame(g,x,ground(x,z),z,PI-.033)
    box(q,lead,0,.126,0,.748,.268,.329)
    box(q,zinc,0,.25,0,.773,.049,.348)
    box(q,0x403322,0,.277,0,.719,.007,.302)
    const geo=flowers(.788,random(291+i*71))
    const c=geo.attributes.color
    for(let j=0;j<c.count;j++)if(c.getX(j)>c.getY(j)){
      c.setXYZ(j,c.getX(j),c.getY(j)*.492,c.getZ(j)*.19)
    }
    mesh(q,geo,greenery,0,.371,0).scale.y=1.379
    hit(x,z,.758,.337,.033)
  }
}
export function coachHouse(g,footprints){
  footprints.push([[-9.054,74.484],[.625,74.82],[.222,86.332],[-9.454,86.001]],
    [[-31.142,74.958],[-21.205,75.364],[-21.205,74.97],[-9.036,75.589],[-9.23,81.64],[-31.446,81.971]],
    [[-35.419,74.329],[-31.09,74.632],[-31.484,80.346],[-35.832,80.041]],
    [[.573,75.36],[12.65,75.946],[12.328,82.958],[.248,82.369]])
  gable(g)
  wings(g)
  board(g,-.934,73.845,PI-.942,true)
  board(g,-9.474,73.913,PI-.74,false)
  boxTree(g,-.35,74.327,.231,411)
  boxTree(g,-1.892,74.287,.225,1331)
  windowBoxes(g)
}
