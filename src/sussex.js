import {coverRect} from './shelter.js'
// The Sussex Arms, Sussex Mews. Dimensions in metres. The local origin is the
// centre of the east-facing wall, immediately behind the white entrance lobby.
// See data/sussex for the survey, photographs and choices behind this model.
import * as T from 'three'
import {artCanvas} from './mobile.js'
import {patio} from './grades.js'
import {pubRooms} from './pubRooms.js'
import {textureFile, PI, sin, cos, random, group, place, mesh, box, paint, cyl, bar as rod, buffers, pbr} from './core.js'

const ink=0x252421, zinc=0x515654, ivory=0xe2e0d7, slate=0x526169
const sea=0x295262, wood=0x644434, brass=0xa4793a
const iron=paint(0x1e2120,.375,.424)
const trim=paint(ivory,.62)
const gold=paint(brass,.34,.58)
const grey=paint(0x726f71,.57)
const plane=new T.PlaneGeometry()
// The ends of most bars meet a beam, socket, joint or another segment.
const tubes=new Map()
function bar(p,m,a,b,r,n=8){
  const o=rod(p,m,a,b,r,n)
  if(!tubes.has(n))tubes.set(n,new T.CylinderGeometry(1,1,1,n,1,true))
  o.geometry=tubes.get(n)
  return o
}
function practical(p,x,y,z,intensity){
  const light=new T.Object3D()
  light.userData.intensity=intensity
  place(p,light,x,y,z)
}
const orient=(p,x=0,y=0,z=0,yaw=0)=>place(p,group(),x,y,z,yaw)
function face(p,m,x,y,z,w,h){
  const f=mesh(p,plane,m,x,y,z)
  f.scale.set(w,h,1)
  return f
}

function drawing(w,h,draw,options={}){
  const el=artCanvas(w,h)
  draw(el.getContext('2d'),w,h)
  const map=new T.CanvasTexture(el)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=8
  return new T.MeshStandardMaterial({map,roughness:.77,...options})
}

function lettering(ctx,string,x,y,w,h,font="Georgia, 'Times New Roman', serif"){
  ctx.save()
  ctx.font='100px '+font
  ctx.translate(x,y)
  ctx.scale(w/ctx.measureText(string).width,h/66)
  ctx.fillText(string,0,0)
  ctx.restore()
}

// Raised dark lettering and the pub's little copper-coloured bird.
function nameSign(){
  return drawing(1536,768,c=>{
    c.scale(1.5,1.5)
    c.fillStyle='#393732'
    lettering(c,'The',26,194,305,151)
    lettering(c,'Sussex',355,278,640,162)
    lettering(c,'Arms',220,472,545,172)
    c.translate(86,4)
    c.scale(.834,.82)
    c.fillStyle='#c86721'
    for(const path of [
      'M480 66 Q478 5 514 13 Q541 20 548 66 C494 65 504 150 618 167 C583 169 550 165 514 146 Q462 118 480 66 Z',
      'M545 72 C568 71 588 106 623 136 Q539 153 528 102 Q524 77 545 72 Z',
      'M581 145 L633 141 Q669 157 694 138 L665 155 Q680 166 690 194 Q647 155 581 145 Z',
      'M601 101 Q616 106 636 99 Q621 112 611 110 Z',
      'M620 119 Q649 125 661 113 Q652 128 633 131 Z',
      'M475 34 L460 38 L475 51 Z',
      'M530 159 L548 164 L557 186 L548 182 L536 188 L538 179 L521 179 Z',
      'M555 168 L577 171 L593 186 L582 185 L570 194 L573 186 L562 189 Z'
    ])c.fill(new Path2D(path))
    c.globalCompositeOperation='destination-out'
    c.beginPath()
    c.arc(499,35,7.7,0,2*PI)
    c.fill()
  },{alphaTest:.37})
}

function programme(){
  const events=[
    ['THE','FORUM','#dbbc55','#342e25'],['Open','Mic','#90c5a5','#203039'],
    ['ACOUSTIC','NIGHT','#242127','#e2d09c'],['House','Party','#18252e','#d4cfc8'],
    ['Comedy','Tuesday','#61304a','#dfdbdd'],['BAND','NIGHT','#363038','#de9243'],
    ['Jazz','Club','#14423d','#d2cd9e'],['GUEST','DJs','#223444','#bbd8d6'],
    ['LIVE','MUSIC','#5b2227','#cfd4c9']
  ]
  return drawing(512,768,(c,w,h)=>{
    c.fillStyle='#15222b'
    c.fillRect(0,0,w,h)
    c.fillStyle='#ddd2b8'
    lettering(c,'THE SUSSEX ARMS',24,58,464,39)
    events.forEach(([title,sub,bg,fg],i)=>{
      const x=10+(i%3)*166, y=82+Math.floor(i/3)*191
      c.save()
      c.translate(x+81,y+91)
      c.rotate((i%2?1:-1)*.036)
      c.fillStyle=bg
      c.fillRect(-78,-92,156,183)
      c.fillStyle=fg
      lettering(c,'— TUNBRIDGE WELLS —',-64,-72,128,10,'sans-serif')
      lettering(c,title,-62,-20,124,34,i%2?'Georgia':'Impact, sans-serif')
      lettering(c,sub,-62,18,124,33)
      c.strokeStyle=fg
      c.lineWidth=1
      c.strokeRect(-74,-88,148,175)
      for(let j=-2;j<3;j++){
        c.beginPath()
        c.arc(j*18,41,6,0,2*PI)
        c.fill()
      }
      lettering(c,'THE FORUM BASEMENT',-67,73,134,11,'sans-serif')
      c.restore()
    })
    c.fillStyle='#e4dbd4'
    lettering(c,'THE FORUM BASEMENT',19,706,475,33,'sans-serif')
    lettering(c,'WWW.THESUSSEXTW.CO.UK',54,743,405,20,'sans-serif')
  })
}

const archMap=(name,normal=false)=>textureFile('architecture/'+name+'.webp',!normal)
function pubMaterial(tag,options){
  const m=new T.MeshStandardMaterial(options)
  m.userData.pubLight=tag
  return m
}

function windowLight(c,w,h){
  const g=c.createRadialGradient(.48*w,.61*h,8,.493*w,.61*h,.747*w)
  g.addColorStop(0,'#ffefcc')
  g.addColorStop(.36,'#d1c2a8')
  g.addColorStop(.86,'#675448')
  g.addColorStop(1,'#332927')
  c.fillStyle=g
  c.fillRect(0,0,w,h)
  for(let x=0;x<w;x+=2){
    if(Math.min(x,w-x)<.193*w){
      const t=89+24*cos(x*.289)+8*cos(x*.557)
      c.fillStyle='rgb('+t+','+t+','+(t*.87)+')'
      c.fillRect(x,0,2,h)
    }
  }
  c.fillStyle='rgba(31,25,20,.53)'
  c.fillRect(0,0,w,h*.055)
  for(let j=0;j<5;j++)c.fillRect(0,23+j*8,w,4)
  c.fillRect(0,h*.917,w,h*.083)
  c.shadowColor='#251f1b'
  c.shadowBlur=16
  c.strokeStyle='#2c2623'
  c.lineWidth=8
  c.strokeRect(0,0,w,h)
}

function palette(){
  const wall=new T.MeshStandardMaterial({
    map:archMap('white_stucco_02'),normalMap:archMap('red_bricks_04_n',true),
    normalScale:new T.Vector2(.54,.54),color:new T.Color(1.76,1.73,1.68),roughness:.91
  })
  const basePaint=wall.clone()
  basePaint.color.set(0x3d6b77)
  const clay=new T.MeshStandardMaterial({
    map:archMap('roof_slates_03'),normalMap:archMap('roof_slates_03_n',true),
    normalScale:new T.Vector2(.93,.93),color:new T.Color(1.12,.59,.4),roughness:.86
  })
  const bulb=pubMaterial('festoon',{color:0xffe3b4,emissive:0xffbc60,emissiveIntensity:.65,roughness:.48})
  const lamp=pubMaterial('lamp',{color:0xffe3b4,emissive:0xffb65d,emissiveIntensity:1.2,roughness:.46})
  const shadow=pubMaterial('window',{color:0x392a1d,emissive:0xff9f55,emissiveIntensity:.011})
  const upstairs=drawing(384,512,windowLight,{
    color:0x4d5454,roughness:.115,metalness:.47,emissive:0xfab774,emissiveIntensity:.004
  })
  upstairs.userData.pubLight='glass'
  upstairs.emissiveMap=upstairs.map
  shadow.emissiveMap=upstairs.map
  const clear=new T.MeshStandardMaterial({
    color:0x71868d,metalness:.36,roughness:.105,transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide
  })
  clear.forceSinglePass=true
  const canopy=drawing(768,384,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'rgba(215,210,193,.93)')
    g.addColorStop(.025,'rgba(243,241,230,.72)')
    g.addColorStop(.35,'rgba(238,239,236,.47)')
    g.addColorStop(.86,'rgba(239,237,225,.68)')
    g.addColorStop(.958,'rgba(247,242,231,.84)')
    g.addColorStop(1,'rgba(139,119,96,.94)')
    c.fillStyle=g
    c.fillRect(0,0,w,h)
    const r=random(166)
    for(let j=0;j<1100;j++){
      c.fillStyle='rgba(104,89,62,'+r()*.039+')'
      c.fillRect(r()*w,h,1+r()*2,-(r()**2)*h)
    }
  },{color:0xcbd6da,metalness:.37,roughness:.142,transparent:true,
    opacity:.65,depthWrite:false,side:T.DoubleSide})
  canopy.forceSinglePass=true
  const stepWarning=drawing(512,384,(c,w,h)=>{
    c.fillStyle='#173f42'
    c.fillRect(0,0,w,h)
    c.lineWidth=6
    c.strokeStyle='#e3cf98'
    c.strokeRect(16,16,w-32,h-32)
    c.fillStyle='#e97b6d'
    lettering(c,'DANGER',60,132,392,70)
    c.fillStyle='#eedebf'
    lettering(c,'SHALLOW STEPS',48,225,416,43)
    lettering(c,'PLEASE TAKE CARE',44,308,424,40)
  })
  const stone=new T.MeshStandardMaterial({map:wall.map,color:0xbfa68f,roughness:.87})
  return {wall,basePaint,stone,clay,lamp,bulb,shadow,upstairs,clear,canopy,stepWarning,sign:nameSign(),board:programme()}
}

// Independent surfaces keep the mortar courses in register across jambs and
// reveal genuine recesses. The dark blue plinth follows the drop in the mews.
function surface(p,material){
  const v=[],idx=[],uv=[],colors=[]
  return {
    quad(a,b,c,d,tex,tint=[1,1,1,1]){
      const n=v.length/3
      v.push(...a,...b,...c,...d)
      idx.push(n,n+1,n+2,n,n+2,n+3)
      uv.push(...tex)
      for(const t of tint)colors.push(t,t,t)
    },
    emit(){
      if(v.length)mesh(p,buffers(v,idx,uv,null,colors),material)
    }
  }
}

function masonry(p,m,width,height,holes=[],base=.24,slope=0){
  const wall=surface(p,m.wall),plinth=surface(p,m.basePaint),inside=surface(p,0x422e25)
  const edges=new Set([-width/2,width/2])
  for(const [x,,w] of holes){
    for(const s of [-1,1]){
      edges.add(x+s*w/2)
      edges.add(x+s*(w/2+.14))
    }
  }
  const coords=[...edges].filter(x=>Math.abs(x)<=width/2).sort((a,b)=>a-b)
  for(let i=1;i<coords.length;i++){
    const a=coords[i-1],b=coords[i],middle=(a+b)/2
    if(b-a<.001)continue
    const sections=holes.filter(([x,,w])=>Math.abs(middle-x)<w/2)
    const levels=[-1,base,height-.3,height]
    for(const [,y,,h] of sections)levels.push(y,y+h)
    levels.sort((a,b)=>a-b)
    for(let j=1;j<levels.length;j++){
      const lo=levels[j-1],hi=levels[j]
      if(hi-lo<.001||sections.some(([,y,,h])=>(lo+hi)/2>y&&(lo+hi)/2<y+h))continue
      const y=(x,l)=>l===base?l+slope*x:l
      const tint=(x,z)=>{
        if(z===height)return .56
        if(z<base)return .49
        if(z===base)return .73
        return holes.some(([u,v,w,h])=>Math.abs(x-u)<=w/2+.002&&z>=v&&z<=v+h)?.82:1
      }
      const corners=[[a,lo],[b,lo],[b,hi],[a,hi]]
      inside.quad(...[...corners].reverse().map(([x,l])=>[x,y(x,l),-.218]),[0,0,1,0,1,1,0,1])
      const part=hi<=base?plinth:wall
      part.quad(...corners.map(([x,l])=>[x,y(x,l),0]),
        corners.flatMap(([x,l])=>[x/3.17,y(x,l)/3.17]),
        corners.map(([x,z])=>tint(x,z)))
    }
  }
  inside.emit()
  wall.emit()
  plinth.emit()
  for(const [x,y,w,h] of holes){
    for(const s of [-1,1]){
      box(p,0xaba89d,x+s*(w/2+.027),y+h/2,-.115,.056,h,.229)
      box(p,0x8c8579,x,y+h/2+s*(h/2+.026),-.115,w,.054,.229)
    }
  }
}

// Both opening sashes have their own stiles, glazing bars and overlapping rail.
function sash(p,m,x,y,w,h,nx=3,ny=4,upper=false,arch=false,accent=false){
  const g=orient(p,x,y,-.104)
  const frame=.057
  for(const s of [-1,1])box(g,trim,s*(w-frame)/2,h/2,0,frame,h,.103)
  for(let r=0;r<2;r++){
    const z=r*.031
    const start=r*h/2
    for(let i=0;i<=ny/2;i++){
      const thick=i===0||i===ny/2
      box(g,trim,0,start+i*(h-frame)/ny+frame/2,z,w-.064,thick?frame:.022,thick?.073:.045)
    }
    for(let i=1;i<nx;i++)box(g,trim,(i/nx-.5)*(w-.103),start+h/4,z,.023,h/2,.049)
  }
  face(g,upper?m.upstairs:m.clear,0,h/2,-.034,w-.05,h-.025)
  if(upper){
    box(g,0x343635,0,h/2,-.051,w,h,.02)
    box(g,0x6a644f,0,h-.015,.019,w,.038,.071)
  }
  box(g,ivory,0,-.018,.045,w+.048,.061,.175)
  box(g,accent?sea:slate,0,-.103,.077,w+.212,.112,.263)
  box(g,accent?0x355b66:0x6a7779,0,-.051,.088,w+.208,.021,.266)
  if(arch){
    const lintel=orient(g,0,h-.022,.098)
    const mat=accent?sea:ivory
    const run=w+.053
    for(let j=-4;j<=4;j++){
      const u=j/4.5
      box(lintel,mat,u*run/2,.093-.058*u*u,0,run/9+.004,.182,.10).rotation.z=-u*.205/run
    }
  }
}

function panelDoor(p,m,x,y,w,h,color){
  const g=orient(p,x,y,-.054)
  box(g,ink,0,h/2,-.041,w,h,.077)
  box(g,color,0,h/2,.003,w-.081,h-.025,.044)
  for(const s of [-1,1]){
    box(g,color,s*(w-.036)/2,h/2,.029,.064,h,.083)
    for(const [cy,height] of [[.221,.327],[.564,.275],[.84,.18]]){
      const px=s*w*.208,py=cy*h,pw=w*.32,ph=h*height
      for(const d of [-1,1]){
        box(g,color,px+d*pw/2,py,.043,.022,ph,.035)
        box(g,color,px,py+d*ph/2,.043,pw+.015,.022,.035)
      }
    }
  }
  box(g,color,0,h-.019,.04,w+.049,.066,.091)
  box(g,slate,0,.019,.091,w+.017,.038,.19)
  box(g,gold,w*.343,1,.042,.060,.151,.021)
  bar(g,gold,[w*.343,1,.054],[w*.343,1,.123],.027)
  bar(g,gold,[w*.212,1,.123],[w*.362,1,.123],.019)
}

// The old roof has two parallel ridges joined across the entrance and an open
// valley above the rear extension. Follow the uneven hips in continuous
// strips, keeping only the eave lip. Individual lips alias at street level,
// so the mipmapped slate textures supply the relief and seams up the pitch.
function slope(surface,a,b,c,d){
  const dr=Math.abs(a[0]-b[0])+Math.abs(c[0]-d[0])>Math.abs(a[2]-b[2])+Math.abs(c[2]-d[2])?0:2
  const across=2-dr
  const rise=c[1]-a[1],run=c[across]-a[across]
  const length=Math.hypot(rise,run)
  const n=Math.max(1,Math.round(length/.115))
  const patina=random(Math.round(100*(a[0]+b[2]+d[1])))
  const row=(p,q,i)=>p.map((v,k)=>v+(q[k]-v)*i/n+(k===1?.018*(1-i/n):0))
  const coords=(pt,y)=>[pt[dr]/4.04,(y+.058)/29]
  let left=a,right=b,level=-.04,l=.31,r=.31
  for(let i=0;i<=n;i++){
    const nextLeft=row(a,d,i),nextRight=row(b,c,i)
    const u=.42+patina()*.195,v=.42+patina()*.195
    surface.quad(left,right,nextRight,nextLeft,
      [...coords(left,level),...coords(right,level),...coords(nextRight,i),...coords(nextLeft,i)],[l,r,v,u])
    left=nextLeft;right=nextRight;level=i;l=u;r=v
  }
}

function ridge(p,a,b){
  const material=0x71422d
  bar(p,material,a,b,.088,8)
  const n=Math.round(Math.hypot(...a.map((v,k)=>b[k]-v))/.348)
  for(let i=1;i<n;i++){
    const t=i/n
    const at=f=>a.map((v,k)=>v+(b[k]-v)*f)
    bar(p,0x50382a,at(t-.038/n),at(t+.038/n),.095,7)
  }
}
function mainRoof(p,m){
  const skin=surface(p,m.clay)
  const e=5.206,r=7.012,west=-4,east=4,front=.11,back=-12.11
  const a=[west,e,front],b=[east,e,front],c=[east,e+.173,back],d=[west,e,back]
  const u=[-1.721,r,-2.744],v=[1.978,r,-2.744],q=[2.009,r,-9.909],s=[-1.516,r,-9.909]
  const t=[.009,e+.133,back],h=[.108,5.612,-4.365]
  slope(skin,a,b,v,u)
  slope(skin,b,c,q,v)
  slope(skin,c,t,q,q)
  slope(skin,t,d,s,s)
  slope(skin,d,a,u,s)
  slope(skin,h,t,s,u)
  slope(skin,t,h,v,q)
  slope(skin,h,h,u,v)
  skin.emit()
  // The party-wall end of the rear eaves sits slightly higher.
  const fascia=surface(p,ink)
  fascia.quad([east,e,back],[.009,e,back],t,c,[0,0,1,0,1,1,0,1])
  fascia.quad([.009,e,back],d,d,t,[0,0,1,0,1,1,0,1])
  fascia.quad(b,[east,e,back],c,b,[0,0,1,0,1,1,0,1])
  fascia.emit()
  box(p,ink,0,e-.034,-6,8.014,.069,12.23)
  for(const [k,l] of [[u,v],[v,q],[u,s],[a,u],[b,v],[c,q],[d,s],[t,q],[t,s]])ridge(p,k,l)
  bar(p,zinc,t,h,.055)
  bar(p,zinc,h,u,.055)
  bar(p,zinc,h,v,.055)
  // The little white boiler flue set between the hip and the front chimney.
  cyl(p,ivory,-1.4,5.811,-.41,.071,.071,.816,12)
  for(const y of [5.641,6.119,6.184])cyl(p,zinc,-1.4,y,-.41,.082,.082,.027,12)
}

function stack(p,m,x,z,y,angle,front){
  const g=orient(p,x,y,z,angle)
  const w=front?.85:1.08,d=.49
  const brick=surface(g,m.wall)
  const quads=[[[-w/2,d/2],[w/2,d/2]],[[w/2,d/2],[w/2,-d/2]],[[w/2,-d/2],[-w/2,-d/2]],[[-w/2,-d/2],[-w/2,d/2]]]
  for(const [a,b] of quads){
    const f=Math.hypot(a[0]-b[0],a[1]-b[1])/3.17
    brick.quad([a[0],-2.87,a[1]],[b[0],-2.87,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],
      [0,0,f,0,f,.91,0,.91],[.82,.69,.84,.99])
  }
  brick.emit()
  box(g,0xc3bfb0,0,-.175,0,w+.093,.192,d+.095)
  box(g,0x95897b,0,-.033,0,w+.05,.086,d+.065)
  box(g,0x5a5045,0,.006,0,w,.028,d)
  for(const s of [-1,1]){
    const r=front?.256:.36
    if(front){
      box(g,0x61564e,s*r,.115,0,.148,.22,.28)
    }else{
      cyl(g,0x95533c,s*r,.154,0,.117,.095,.29,12)
      cyl(g,0x9d624b,s*r,.285,0,.113,.11,.045,12)
      cyl(g,ink,s*r,.308,0,.088,.088,.01,12)
    }
  }
  cyl(g,0x837463,0,.25,0,.142,.122,.49,14)
  for(let i=0;i<4;i++){
    cyl(g,0x413a35,0,.481+i*.042,0,.108,.108,.04,10)
    cyl(g,0x836651,0,.497+i*.042,0,.135,.122,.025,12)
  }
  cyl(g,0x745342,0,.661,0,.136,.086,.049,12)
  if(front){
    bar(g,zinc,[.374,-1.16,0],[.64,-1.16,0],.031)
    bar(g,zinc,[.386,-1.46,0],[.64,-1.46,0],.031)
    bar(g,zinc,[.632,-1.53,0],[.632,1.88,0],.014)
    bar(g,zinc,[.632,1.78,-.576],[.632,1.78,.64],.012)
    for(let k=-3;k<=3;k++)bar(g,zinc,[.632,1.61,k*.176],[.632,1.946,k*.176],.009,5)
  }
}

function rainPipe(p,x,base,eave){
  const z=.095
  bar(p,iron,[x,base,z],[x,eave-.207,z],.045,10)
  bar(p,iron,[x,eave-.235,z],[x,eave-.08,.195],.049,10)
  for(const y of [base+.13,eave-1.61,eave-.258]){
    cyl(p,iron,x,y,z,.059,.059,.046,10)
    box(p,iron,x,y,.041,.122,.034,.082)
  }
}
function gutter(p,w,y,depth=.135){
  rod(p,iron,[-w/2,y-.027,depth],[w/2,y-.027,depth],.067,9)
  rod(p,zinc,[-w/2,y+.02,depth+.058],[w/2,y+.02,depth+.058],.012)
  const count=Math.ceil(w/1.57)
  for(let i=0;i<count;i++)box(p,iron,(i+.5)*w/count-w/2,y-.07,depth/2,.034,.079,depth+.032)
}
// The single dark gig flyer at the rear is smaller than the event grid
// at the canopy. Recreate its layout without reproducing the concert artwork.
function gigFlyer(){
  return drawing(384,544,(c,w,h)=>{
    c.fillStyle='#22323a'
    c.fillRect(0,0,w,h)
    c.fillStyle='#ded9c9'
    lettering(c,'THE SUSSEX ARMS',32,38,320,23)
    c.fillRect(62,62,260,273)
    c.fillStyle='#391e2c'
    c.fillRect(67,67,250,263)
    c.save()
    c.translate(w/2,186)
    for(let j=0;j<34;j++){
      c.rotate(2*PI/34)
      c.fillStyle=j%2?'#9f4c53':'#8f3d48'
      c.beginPath();c.moveTo(42,-4);c.lineTo(87+j%3*9,0);c.lineTo(38,4);c.fill()
    }
    c.fillStyle='#201824'
    c.beginPath();c.arc(0,0,54,0,2*PI);c.fill()
    c.fillStyle='#eddbbf'
    lettering(c,'LIVE',-36,-2,72,22)
    lettering(c,'MUSIC',-37,19,74,14)
    c.restore()
    c.fillStyle='#eddbbf'
    lettering(c,'IN THE BASEMENT',82,315,220,13,'sans-serif')
    lettering(c,'THE FORUM',41,393,302,33)
    lettering(c,'BASEMENT',71,427,242,20)
    c.fillRect(23,449,w-46,2)
    lettering(c,'SUSSEX MEWS   •   TUNBRIDGE WELLS',34,486,316,13,'sans-serif')
    lettering(c,'WWW.THESUSSEXTW.CO.UK',52,518,280,12,'sans-serif')
  })
}
function billboard(p,m,x,y,rear=false){
  p=orient(p,x,y,0)
  p.scale.setScalar(rear?.713:.83)
  x=0
  y=0
  box(p,0x797b76,x,y,.035,.81,1.16,.072)
  for(const s of [-1,1]){
    box(p,trim,x+s*.398,y,.072,.029,1.167,.025)
    box(p,trim,x,y+s*.575,.072,.795,.028,.025)
  }
  face(p,rear?gigFlyer():m.board,x,y,.076,.762,1.122)
  for(const dy of [-.408,.408])box(p,gold,x-.39,y+dy,.096,.024,.024,.019)
}

function flood(p,x,y){
  bar(p,zinc,[x,y,.018],[x,y,.34],.014)
  const g=orient(p,x,y,.341)
  g.rotation.x=.66
  box(g,ink,0,0,0,.348,.153,.034)
  box(g,ivory,0,-.013,-.021,.298,.121,.015)
  for(let j=-3;j<=3;j++)box(g,zinc,j*.042,0,.022,.008,.133,.016)
}

function lamp(p,m,x,y,z,scale=1,finish=iron){
  const g=orient(p,x,y,z)
  g.scale.setScalar(scale)
  cyl(g,finish,0,.137,0,.246,.091,.116,6)
  cyl(g,gold,0,.073,0,.248,.248,.024,6)
  cyl(g,finish,0,-.239,0,.116,.184,.122,6)
  cyl(g,finish,0,-.323,0,.056,.098,.064,6)
  cyl(g,m.lamp,0,-.048,0,.141,.212,.232,6)
  for(let i=0;i<6;i++){
    const t=i*PI/3
    bar(g,finish,[.221*sin(t),.072,.221*cos(t)],[.161*sin(t),-.192,.161*cos(t)],.012,5)
  }
  cyl(g,gold,0,.207,0,.057,.057,.056,8)
}
function wallLamp(p,m,x,y,finish=iron){
  box(p,iron,x,y+.026,.036,.093,.284,.072)
  bar(p,iron,[x,y,.048],[x,y+.14,.313],.023)
  bar(p,iron,[x,y+.138,.31],[x,y+.138,.423],.023)
  lamp(p,m,x,y-.027,.423,.72,finish)
}

function alarm(p,x,y){
  const g=orient(p,x,y,.056)
  cyl(g,0x315883,0,0,0,.142,.173,.1,6).rotation.x=PI/2
  cyl(g,0xc48a36,0,0,.06,.175,.159,.062,6).rotation.x=PI/2
  box(g,0x385e8f,0,0,.092,.162,.095,.016)
  box(g,ivory,0,0,.101,.101,.025,.011)
}
function vent(p,x,y,w,h){
  box(p,0xb1b5b0,x,y,.015,w,h,.035)
  const count=Math.round(h/.023)
  for(let i=1;i<count;i++)box(p,0x858c8b,x,y-h/2+h*i/count,.031,w-.051,.01,.019)
}

function inn(p,m){
  // The lower sashes and entrance reveal a furnished interior.
  const front=orient(p)
  const frontWindows=[[-2.468,.95,1.313,1.6],[2.468,.95,1.313,1.6],
    [-2.468,3.413,1.304,1.634],[2.468,3.413,1.304,1.634]]
  masonry(front,m,7.8,5.244,[...frontWindows,[0,-.09,1.459,2.414]],.295)
  frontWindows.forEach(([x,y,w,h],i)=>sash(front,m,x,y,w,h,4,4,i>1,i<=1))
  face(front,m.sign,0,4.219,.029,2.694,1.347)
  for(const x of [-.84,.84]){
    flood(front,x,5.018)
    practical(front,x,4.586,.426,.97)
  }
  gutter(front,8.08,5.226)
  for(const z of [.136,-12.136])cyl(p,iron,-4.031,5.191,z,.088,.088,.148,9)
  alarm(front,-3.439,4.71)
  rainPipe(front,1.584,.035,5.224)
  billboard(front,m,-3.513,1.767)
  const plate=drawing(384,256,(c,w,h)=>{
    c.fillStyle='#253752'
    c.fillRect(0,0,w,h)
    c.strokeStyle='#bebeb2'
    c.lineWidth=6
    c.strokeRect(4,4,w-8,h-8)
    c.fillStyle='#f0eeef'
    lettering(c,'CCTV',110,94,164,54,'Arial, sans-serif')
    lettering(c,'IN OPERATION',37,170,310,32,'Arial, sans-serif')
    c.fillStyle='#cf8a31'
    c.fillRect(49,208,286,11)
  })
  face(front,plate,-3.702,2.397,.014,.284,.184)
  bar(front,0x918c7c,[-3.231,5.203,.062],[-3.231,4.454,.051],.008,4)
  bar(front,0x9a9182,[-3.231,4.454,.051],[-3.212,2.578,.043],.008,4)
  box(front,0x777b77,-3.165,4.593,.152,.046,.038,.285)
  box(front,0xb5afa1,-3.153,4.661,.291,.126,.093,.249).rotation.x=.229
  box(front,ink,-3.153,4.632,.408,.078,.051,.026).rotation.x=.229
  const side=orient(p,-3.9,0,-6,-PI/2)
  const sideWindows=[[4.64,.806,.968,1.639],[.322,.798,.88,1.639],[-3.528,.798,1.284,1.639],
    [.322,3.421,.969,1.663],[-3.528,3.421,1.216,1.663]]
  masonry(side,m,12,5.244,[...sideWindows,[-1.57,-.15,1.03,2.581]],.047,.041)
  sideWindows.forEach(([x,y,w,h],i)=>sash(side,m,x,y,w,h,i===2||i===4?4:3,4,i>2,i<=2,true))
  panelDoor(side,m,-1.57,-.15,1.03,2.581,sea)
  for(let j=0;j<3;j++)box(side,0x73787b,-1.57,-.405+j*.08,.176-j*.045,1.11,.139,.349-j*.09)
  gutter(side,12.302,5.229)
  rainPipe(side,5.832,-.01,5.225)
  rainPipe(side,-5.875,-.608,5.225)
  vent(side,5.507,2.124,.317,.42)
  vent(side,.312,.324,.689,.658)
  vent(side,-5.386,.355,.619,.924)
  box(side,0x7b8381,5.2449,4.461,.067,.31,.21,.129)
  for(const y of [2.583,2.626,2.665]){
    bar(side,0x908e85,[-6,y,.037],[6,y,.037],.008,5)
    bar(front,0xaaa393,[-3.9,y,.037],[3.87,y,.037],.008,5)
    for(const x of [-4.2,-1.8,1.8,4.2])box(side,0x827970,x,y,.046,.024,.029,.025)
  }
  const back=orient(p,0,0,-12,PI)
  const rearWindows=[[-1.867,3.419,1.036,1.637],[.076,3.419,1.042,1.637]]
  masonry(back,m,7.8,5.244,[...rearWindows,[-.42,-.125,1.32,2.289]],-.19)
  for(const [x,y,w,h] of rearWindows)sash(back,m,x,y,w,h,3,4,true)
  face(back,m.sign,2.229,4.238,.027,2.634,1.317)
  for(const x of [1.662,2.73]){
    flood(back,x,4.99)
    practical(back,x,4.566,.401,.96)
  }
  gutter(back,8.08,5.224)
  rainPipe(back,-3.774,-.649,5.227)
  billboard(back,m,3.172,1.356,true)
  vent(back,2.828,-.009,.439,.097)
  // Small surface fittings remain visible above the paired hipped roofs.
  box(back,0x657576,-1.016,4.551,.048,.425,.165,.091)
  box(back,0xd3cfc0,-1.016,4.566,.113,.394,.123,.06)
  for(const x of [-2.729,-.663,.703,2.581])vent(back,x,4.858,.217,.093)
  bar(back,slate,[-3.419,4.715,.054],[-3.419,4.651,.278],.032,7)
  box(back,ivory,-3.419,4.708,.254,.118,.104,.203).rotation.x=.34
  for(const [a,b] of [[[1.461,2.386,.016],[1.868,2.614,.016]],[[1.868,2.614,.016],[3.894,2.627,.016]]])
    bar(back,0x8f897a,a,b,.011,5)
  const east=orient(p,3.9,0,-6,PI/2)
  masonry(east,m,12,5.244)
  mainRoof(p,m)
  stack(p,m,-3.4138,-4.00,8.124,-PI/2,true)
  stack(p,m,-1.915,-11.762,7.649,PI,false)
}

function rearAnnexe(p,m){
  const g=orient(p,0,0,-12,PI)
  const front=orient(g,-1.63,0,3.30)
  const windows=[[-1.697,.599,1.054,1.428],[1.403,.599,1.054,1.428]]
  masonry(front,m,6.22,2.379,windows,-.283)
  for(const [x,y,w,h] of windows)sash(front,m,x,y,w,h,3,4)
  const side=orient(g,1.48,0,1.65,PI/2)
  masonry(side,m,3.30,2.379,[[-.629,.571,.769,1.497],[.844,-.1,.946,2.155]],-.288)
  sash(side,m,-.629,.571,.769,1.497,3,4)
  // The garden door swings towards the return of the landing.
  const open=orient(side,.371,0,-.013,-PI/2-.193)
  panelDoor(open,m,.473,-.1,.946,2.155,slate)
  for(const x of [.075,.475,.872])box(open,slate,x,.967,-.144,.108,2.12,.047)
  for(const y of [-.019,.659,1.336,1.998])box(open,slate,.467,y,-.142,.927,.095,.044)
  for(let i=0;i<2;i++)for(let j=0;j<3;j++){
    const x=.278+i*.395,y=.312+j*.668
    box(open,0x42505a,x,y,-.127,.274,.502,.023)
    for(const s of [-1,1]){
      box(open,slate,x,y+s*.247,-.139,.303,.026,.028)
      box(open,slate,x+s*.139,y,-.139,.026,.508,.028)
    }
  }
  box(open,gold,.782,.91,-.179,.061,.163,.021)
  bar(open,gold,[.782,.928,-.173],[.782,.928,-.219],.019)
  bar(open,gold,[.782,.928,-.219],[.616,.928,-.219],.017)
  wallLamp(side,m,.158,1.94,paint(0xb48c51,.495,.475))
  const end=orient(g,-4.74,0,1.65,-PI/2)
  masonry(end,m,3.3,2.379,[],-.302)
  // Match the inside of each hipped roof with a lower set of painted
  // boards. Both ridges can be seen from the old stair landing.
  const lining=paint(0x878871,.79).clone()
  lining.side=T.DoubleSide
  const ceiling=surface(g,lining)
  const underside=a=>[a[0],a[1]-.099,a[2]]
  function boards(a,b,c,d){
    const n=18
    const pt=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
    for(let i=0;i<n;i++){
      const ra=pt(a,d,i/n),rb=pt(b,c,i/n)
      const rc=pt(b,c,(i+1)/n),rd=pt(a,d,(i+1)/n)
      ceiling.quad(ra,rb,rc,rd,[0,0,1,0,1,1,0,1],[.88,.88,.96,.96])
      if(i)bar(g,0x585b4d,ra,rb,.004,5)
    }
  }
  for(const [x,left,right] of [[-3.062,-4.814,-1.574],[.009,-1.574,1.548]]){
    const a=[left,2.379,3.396],b=[right,2.379,3.396]
    const c=[right,2.379+(right<0?.227:0),0],d=[left,2.379+(left>-2?.227:0),0]
    const u=[x,3.226,1.605],v=[x,3.226,0]
    const clay=surface(g,m.clay)
    slope(clay,a,b,u,u)
    slope(clay,b,c,v,u)
    slope(clay,d,a,u,v)
    clay.emit()
    ridge(g,a,u)
    ridge(g,b,u)
    ridge(g,u,v)
    const [A,B,C,D,U,V]=[a,b,c,d,u,v].map(underside)
    boards(A,B,U,U)
    boards(B,C,V,U)
    boards(D,A,U,V)
    for(const k of [A,B,V])bar(g,0x535647,U,k,.048,7)
    box(g,0x787562,x,2.636,.028,3.224,1.061,.063)
    for(const limit of [left,right])box(g,slate,limit,2.297,1.685,.142,.165,3.4)
  }
  ceiling.emit()
  gutter(front,6.397,2.351)
  gutter(side,3.429,2.351)
  gutter(end,3.429,2.351)
  rainPipe(front,-.014,-.72,2.363)
  // Grey stone has darker worn nosings at the side entrance.
  const tread=pbr('stone_pavers',0xb1a79b,.68)
  tread.color.setRGB(1.51,1.326,1.17)
  // Four chamfered stone treads and a short black safety rail on the return.
  for(let i=0;i<4;i++){
    const top=-.112-i*.132
    const run=.542+i*.284
    box(g,m.wall,1.465+run/2,top-.129,1.168,run,.172,2.344)
    box(g,tread,1.483+run/2,top-.036,1.194,run+.057,.072,2.407)
    box(g,0x574e44,1.506+run,top-.038,1.197,.02,.065,2.394)
  }
  box(g,m.wall,1.741,-.469,2.75,.543,.653,.732)
  box(g,tread,1.735,-.143,2.773,.598,.061,.788)
  for(const z of [2.297,3.138])cyl(g,iron,1.985,.344,z,.031,.031,.931,8)
  for(let i=1;i<6;i++)cyl(g,iron,1.985,.338,2.297+i*.14,.012,.012,.909,6)
  bar(g,iron,[1.985,.808,2.298],[1.985,.808,3.139],.027,8)
  bar(g,iron,[1.985,.808,3.139],[1.491,.808,3.139],.027,8)
  // The rail turns down the exposed edge beside the change of level.
  bar(g,iron,[1.985,.808,2.31],[1.985,.808,2.395],.027)
  bar(g,iron,[1.985,.808,2.395],[2.654,.514,2.395],.027)
  bar(g,iron,[2.654,.514,2.395],[2.654,-.545,2.395],.021)
  for(let i=1;i<5;i++)bar(g,iron,[1.985+.134*i,.808-.059*i,2.395],[1.985+.134*i,-.223-.082*i,2.395],.011)
  for(let i=1;i<4;i++)cyl(g,iron,1.985-i*.124,.338,3.139,.012,.012,.909,6)
  const x=1.482
  for(const [a,b] of [[[x,2.209,0],[x,1.98,1.13]],[[x,1.98,1.13],[x,2.186,3.30]],
    [[x,2.186,3.31],[-1.24,2.115,3.39]],[[-1.24,2.115,3.39],[-4.75,2.182,3.35]]]){
    bar(g,ink,a,b,.008,5)
    const count=Math.round(Math.hypot(a[0]-b[0],a[2]-b[2])/.641)
    for(let k=0;k<count;k++){
      const [u,y,v]=a.map((t,i)=>t+(b[i]-t)*(k+.5)/count)
      cyl(g,iron,u,y-.021,v,.024,.019,.051,6)
      mesh(g,new T.SphereGeometry(.025,8,5),m.bulb,u,y-.061,v)
    }
  }
  for(const u of [-3.172,-.106])practical(g,u,1.863,3.747,.68)
  const fixture=orient(front,2.766,1.32,.044)
  cyl(fixture,grey,0,0,.056,.099,.084,.163,10).rotation.x=PI/2
  box(fixture,0x606363,0,.054,.109,.166,.088,.121).rotation.x=.52
  bar(front,0x555853,[2.773,1.321,.022],[2.968,1.471,.022],.008,5)
  bar(front,0x555853,[2.968,1.471,.022],[3.005,2.228,.022],.008,5)
}

function boards(g,w,h,x,y,z,color){
  box(g,color,x,y,z,w,h,.053)
  for(const s of [-1,1]){
    box(g,color,x+s*(w-.116)/2,y,z+.032,.037,h-.139,.046)
    box(g,color,x,y+s*(h-.125)/2,z+.032,w-.106,.037,.042)
  }
}
function entry(p,m){
  const g=orient(p,0,-.099,1.441)
  const eaves=2.817
  const push=drawing(128,64,(c,w,h)=>{
    c.fillStyle='#ab8541'
    c.fillRect(0,0,w,h)
    c.fillStyle='#51432d'
    lettering(c,'PUSH',6,43,116,25,'sans-serif')
  },{metalness:.44,roughness:.37})
  const decal=drawing(216,162,(c,w,h)=>{
    c.fillStyle='#163b32'
    c.fillRect(0,0,w,h)
    c.fillStyle='#e4dcc9'
    lettering(c,'LIVE',50,49,116,33,'sans-serif')
    lettering(c,'MUSIC',20,102,176,33,'sans-serif')
    lettering(c,'THE FORUM BASEMENT',12,144,192,16,'sans-serif')
  })
  for(const v of [-1,1]){
    box(g,trim,v*1.036,eaves/2,0,.103,eaves,.129)
    box(g,trim,v*.653,eaves/2,0,.079,eaves,.099)
    boards(g,.324,.804,v*.843,.414,0,ivory)
    face(g,m.clear,v*.843,1.516,-.017,.329,1.447)
    for(let j=0;j<=4;j++)box(g,trim,v*.843,.822+j*.349,0,.326,.048,.074)
    const wing=orient(g,v*1.036,0,-.715,v*PI/2)
    boards(wing,1.418,.841,0,.425,0,ivory)
    face(wing,m.clear,0,1.554,-.019,1.399,1.404)
    for(let i=0;i<=4;i++){
      box(wing,trim,(i-2)*.337,1.525,0,.034,1.381,.074)
      box(wing,trim,0,.853+i*.342,.003,1.413,.037,.061)
    }
    for(const y of [.053,.799,2.205,2.689])box(wing,trim,0,y,.029,1.446,.076,.121)
    box(wing,trim,0,2.452,0,1.479,.458,.079)
    // Fold both leaves back into the glazed porch, keeping the original
    // fanlight, push plates, lower panels and ironmongery.
    const hinge=orient(g,v*.623,0,-.054,-v*(PI/2+.271))
    const d=orient(hinge,-v*.307,0,-.018)
    boards(d,.612,.856,0,.441,0,grey)
    face(d,m.clear,0,1.503,-.028,.576,1.421)
    for(let s=-1;s<=1;s++)box(d,grey,s*.278,1.521,0,s===0?.03:.059,1.335,.064)
    for(let i=0;i<=3;i++)box(d,grey,0,.899+i*.417,0,.597,i===3?.089:.041,.072)
    box(d,gold,-v*.261,1.448,.044,.079,.401,.019)
    face(d,push,-v*.261,1.599,.056,.073,.042)
    box(d,0x78634a,0,.091,.073,.56,.092,.019)
    if(v>0)face(d,decal,.139,1.032,.008,.173,.128)
    for(const sx of [-1,1])box(d,zinc,sx*.264,.091,.087,.012,.012,.011)
    bar(d,gold,[-v*.261,1.339,.078],[-v*.261,1.555,.078],.014)
    for(const y of [1.349,1.543])bar(d,gold,[-v*.261,y,.036],[-v*.261,y,.093],.014)
    wallLamp(g,m,v*.985,2.541)
    cyl(g,iron,v*1.065,2.306,.087,.049,.092,.101,8)
    box(g,iron,v*1.065,2.316,.044,.044,.056,.136)
  }
  box(g,ivory,0,2.247,0,2.17,.096,.111)
  box(g,ivory,0,2.653,0,2.187,.081,.117)
  box(g,0xa89779,0,.013,-.591,2.142,.051,1.598)
  face(g,m.clear,0,2.45,-.031,2.102,.394)
  for(let i=-2;i<=2;i++)box(g,trim,i*.342,2.457,.007,.038,.368,.068)
  box(g,trim,0,2.756,-.69,2.244,.194,1.579)
  box(g,slate,0,2.854,-.683,2.331,.059,1.634)
  box(g,trim,0,2.808,-.671,2.318,.042,1.623)
  box(g,wood,0,.049,.109,1.342,.065,.187)
  // Dark metal bench beneath the left sash.
  const bench=orient(p,-2.042,-.12,.34)
  bench.scale.x=.816
  for(let j=0;j<5;j++){
    box(bench,slate,0,.492+j*.078,-.194-j*.013,1.936,.068,.04)
    box(bench,slate,0,.426,-.156+j*.084,1.928,.035,.071)
  }
  for(const x of [-.819,.819]){
    bar(bench,iron,[x,0,-.151],[x,.846,-.269],.021)
    bar(bench,iron,[x,.414,-.263],[x,.414,.218],.027)
    bar(bench,iron,[x,0,.16],[x,.443,.131],.027)
  }
}

// Batch the clear, non-shadow-casting ground floor glass separately, in the
// coordinates of the inn, preserving spatial sorting against the roof panels.
function consolidateGlass(p,mat){
  p.updateMatrixWorld(true)
  const panes=[]
  p.traverse(o=>{if(o.material===mat)panes.push(o)})
  const v=[],ix=[],uv=[],n=[]
  for(const mesh of panes){
    const g=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)
    const k=v.length/3
    for(const i of g.index.array)ix.push(k+i)
    v.push(...g.attributes.position.array)
    n.push(...g.attributes.normal.array)
    uv.push(...g.attributes.uv.array)
    mesh.removeFromParent()
  }
  mesh(p,buffers(v,ix,uv,n),mat)
}

// The glass veranda is carried by twisted cast-iron shafts on fluted pedestals.
// Use one shared mesh for all shafts so batch() can instance them.
function twistedShaft(){
  const v=[],uv=[],idx=[]
  const steps=26,sides=9
  for(let j=0;j<=steps;j++){
    for(let i=0;i<sides;i++){
      const t=i*PI*2/sides+j*.466
      const r=i%3===0?.031:.048
      v.push(r*sin(t),j/steps,r*cos(t))
      uv.push(i/sides,j/steps)
      if(j<steps){
        const a=j*sides+i,b=j*sides+(i+1)%sides
        idx.push(a,b,a+sides,b,b+sides,a+sides)
      }
    }
  }
  return buffers(v,idx,uv)
}

function column(p,shaft,x,z,e){
  const g=orient(p,x,-.12,z)
  g.scale.y=(e+.12)/2.404
  const heights=[[-.014,.103],[.047,.096],[.079,.083],[.486,.077],[.516,.096],
    [.562,.095],[.587,.068],[.625,.06],[.643,.067],[.667,.054],[.691,.047]]
  const makeBase=()=>{
    const v=[],uv=[],ix=[]
    const count=9
    heights.forEach(([h,r],j)=>{
      for(let i=0;i<count;i++){
        const t=i*2*PI/count
        v.push(r*sin(t),h,r*cos(t))
        uv.push(i/count,h)
        if(j>0){
          const a=j*count+i,b=j*count+(i+1)%count
          ix.push(a-count,b-count,a,a,b-count,b)
        }
      }
    })
    return buffers(v,ix,uv)
  }
  mesh(g,shaft.base??=makeBase(),iron)
  mesh(g,shaft,iron,0,.678,0).scale.y=1.568
  cyl(g,iron,0,2.264,0,.065,.09,.103,9)
  box(g,iron,0,2.325,0,.186,.06,.186)
}

function canopy(p,m){
  const g=orient(p,.02,0,3.23)
  const shaft=twistedShaft()
  const e=2.154,r=4.683,a=3.076,b=.224,skirt=.27,hip=2.627
  coverRect(g,-a,a,-3.23,a)
  const border=paint(0x8e8476,.41,.43)
  const under=paint(0xb6aea1,.6,.22)
  for(const side of [-1,1]){
    for(const x of [.879,2.917])column(g,shaft,side*x,2.917,e)
    for(const z of [-2.916,-.972,.972])column(g,shaft,side*2.917,z,e)
  }
  for(let i=0;i<4;i++){
    const q=orient(g,0,0,0,i*PI/2),rear=i===2
    const cover=surface(q,m.canopy)
    // The 2018 returns show a shallower skirt below the upper panes.
    const peak=i%2?.103:b,depth=i%2?b:.103,cut=.341
    const half=t=>a-(a-peak)*t
    const corner=(u,t)=>[u,t<skirt?e+(hip-e)*t/skirt:hip+(r-hip)*(t-skirt)/(1-skirt),a-(a-depth)*t]
    const base=(lo,hi,t)=>{
      const [,y,zz]=corner(0,t)
      box(q,border,(lo+hi)/2,y-.032,zz,hi-lo,.058,.119)
      box(q,under,(lo+hi)/2,y-.102,zz-.057,hi-lo,.11,.128)
      box(q,iron,(lo+hi)/2,y-.171,zz-.095,hi-lo,.032,.177)
    }
    if(rear){
      base(-a,-1.115,0)
      base(1.115,a,0)
      base(-1.115,1.115,cut)
    }else base(-a,a,0)
    const levels=rear?[0,skirt,cut,1]:[0,skirt,1]
    for(let j=1;j<levels.length;j++){
      const lo=levels[j-1],hi=levels[j],s=half(lo),t=half(hi)
      function coverPanel(x1,x2,x3,x4){
        cover.quad(corner(x1,lo),corner(x2,lo),corner(x3,hi),corner(x4,hi),
          [x1/(2*a)+.5,lo,x2/(2*a)+.5,lo,x3/(2*a)+.5,hi,x4/(2*a)+.5,hi])
      }
      if(rear&&hi<=cut){
        coverPanel(-s,-1.109,-1.109,-t)
        coverPanel(1.109,s,t,1.109)
      }else coverPanel(-s,s,t,-t)
      bar(q,border,corner(-s,lo),corner(-t,hi),.034)
    }
    cover.emit()
    for(let k=-3.5;k<=3.5;k++){
      const x=k*a/4.5,t=(a-Math.abs(x))/(a-peak)
      const start=rear&&Math.abs(x)<1.115?cut:0
      const levels=start<skirt&&t>skirt?[start,skirt,t]:[start,t]
      for(let j=1;j<levels.length;j++){
        const low=corner(x,levels[j-1]),high=corner(x,levels[j])
        bar(q,border,low,high,.019,6)
        bar(q,under,[x,low[1]-.032,low[2]],[x,high[1]-.032,high[2]],.017,5)
      }
    }
    if(!rear){
      // Fine chain of warm bulbs immediately under the fascia.
      for(let run=0;run<3;run++){
        const x0=(run-1)*1.949
        let previous
        for(let j=0;j<=6;j++){
          const u=j/6
          const cur=[x0+(u-.5)*1.949,e-.173-.081*4*u*(1-u),2.843]
          if(previous)bar(q,ink,previous,cur,.007,4)
          if(j%2===1){
            const [x,y,z]=cur
            cyl(q,iron,x,y-.027,z,.021,.017,.052,6)
            cyl(q,m.bulb,x,y-.073,z,.025,.031,.051,7)
          }
          previous=cur
        }
      }
    }
  }
  box(g,border,0,r,0,b*2+.049,.096,.249)
  box(g,zinc,0,r+.072,0,b*2,.052,.209)
  for(const s of [-1,1]){
    cyl(g,iron,s*b,r+.154,.081,.009,.009,.241,6)
    cyl(g,iron,s*b,r+.242,.081,.016,.086,.087,4)
    cyl(g,iron,s*b,r+.328,.081,.086,.003,.097,4)
  }
  bar(g,iron,[0,r,0],[0,3.337,0],.018)
  lamp(g,m,0,3.074,0,1.153)
  for(const s of [-1,1]){
    practical(g,s*2.197,1.852,1.522,.88)
    practical(g,s*2.194,1.858,-1.31,.88)
  }
  for(const v of [-1,1]){
    const g2=orient(g,0,0,0,v>0?0:PI)
    for(let i=0;i<2;i++){
      const z=i?-.016:.016
      const chain=[]
      for(let j=0;j<=5;j++)chain.push([.012+j*.103,3.495+.524*(j/5)**2,z])
      for(let j=1;j<chain.length;j++)bar(g2,iron,chain[j-1],chain[j],.009,5)
      bar(g2,iron,[.022,3.752,z],[.562,3.839,z],.011,5)
    }
  }
}

const finial=new T.LatheGeometry([
  [.011,0],[.011,.842],[.03,.863],[.019,.896],[0,.991]
].map(v=>new T.Vector2(...v)),4)
function railing(p,lo,hi,z,base,slope=0){
  const x0=(lo+hi)/2,l=hi-lo
  const count=Math.ceil(l/.128)
  const g=orient(p,x0,0,z)
  const y=x=>base+x*slope
  for(const h of [.094,.829])bar(g,iron,[-l/2,y(lo)+h,0],[l/2,y(hi)+h,0],.018,6)
  for(let j=0;j<=count;j++){
    const x=lo+j*l/count
    const post=j%13===0||j===count
    const h=y(x)
    const picket=mesh(g,finial,iron,x-x0,h,0)
    if(post)picket.scale.set(1.64,1,1.64)
  }
}

function court(p,m){
  const floor=pbr('stone_pavers',0xeee4d7,.6)
  const bottom=-.12
  const w=7.56,d=7.556,z=3.725
  box(p,0x81735e,0,bottom-.174,z,w,.342,d)
  const stone=new T.PlaneGeometry(w,d,8,8)
  const uv=stone.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*1.91,uv.getY(i)*1.91)
  mesh(p,stone,floor,0,bottom,z).rotation.x=-PI/2
  // Separate the five shallow steps from the short incline by the
  // right gatepost. Both meet the same level paving in Sussex Mews.
  const lip=0x8d7a66,divide=.211
  const run=patio.head-patio.foot,rise=patio.high-patio.low,start=18.4+patio.foot
  const gap=run/patio.count,side=(divide-1.063)*.5
  for(let j=0;j<patio.count;j++){
    const height=(j+1)*rise/patio.count
    const z0=start+(j+.5)*gap
    const end=j===patio.count-1?7.498:z0+gap
    const center=(end+z0)/2
    box(p,lip,side,bottom+height/2-.021,center,divide+1.057,height+.023,end-z0)
    box(p,m.stone,side,bottom+height-.013,center-.007,divide+1.068,.026,end-z0+.014)
    box(p,0x806f5b,side,bottom+height-.017,z0-.008,divide+1.065,.019,.016)
  }
  const rampWidth=1.062-divide,rampX=divide+rampWidth/2
  const bed=new T.BoxGeometry(rampWidth,1,run),points=bed.attributes.position
  for(let i=0;i<points.count;i++)points.setY(i,points.getY(i)>0?rise*(.5+points.getZ(i)/run):-.053)
  bed.computeVertexNormals()
  mesh(p,bed,m.stone,rampX,bottom,start+run/2)
  for(let j=1;j<16;j++){
    const strip=box(p,j%2?0x998974:0x928670,rampX,bottom+rise*j/16+.002,start+run*j/16,
      rampWidth-.063,.006,.009)
    strip.rotation.x=-Math.atan2(rise,run)
  }
  box(p,m.stone,rampX,bottom+rise-.046,start+run+.024,rampWidth,.092,.048)
  for(const side of [-1,1]){
    const x=side*2.42
    box(p,0x775f4c,x,.122,6.924,2.718,.601,1.15)
    box(p,m.stone,x,.419,6.929,2.716,.022,1.146)
    box(p,m.stone,side*3.716,.046,3.725,.124,.428,7.517).rotation.x=-Math.atan(.05)
    box(p,0x786657,side*3.727,.227,3.726,.117,.044,7.517).rotation.x=-Math.atan(.05)
    const fence=orient(p,side*3.73,0,0,-PI/2)
    railing(fence,.061,7.438,0,.038,.05)
    railing(p,Math.min(side*.902,side*3.704),Math.max(side*.902,side*3.704),7.426,.419)
    bar(p,iron,[side*.951,1.246,7.426],[side*.951,.826,6.386],.024)
    cyl(p,iron,side*.951,.398,6.386,.027,.027,.861,7)
  }
  box(p,iron,-1.454,.935,7.466,.633,.464,.034)
  face(p,m.stepWarning,-1.454,.935,7.486,.6,.434)
  canopy(p,m)
}

// A small, local leaf atlas. Separate silhouettes keep the red maple's sprays,
// the broad lobes of the fatsia and trailing ivy distinct at eye height.
// Both gardens supply the leaf colours on their vertices. The atlas only shades them.
let foliage
export function gardenLeafMaterial(){
  if(foliage)return foliage
  foliage=drawing(1024,1024,c=>{
    const rnd=random(2031)
    c.fillStyle='#d9d9cc'
    c.fillRect(0,0,8,8)
    function leaf(x,y,size,angle,lobes,cut,aspect){
      c.save()
      c.translate(x,y)
      c.rotate(angle)
      c.scale(size*aspect,size)
      c.beginPath()
      c.moveTo(0,0)
      const d=lobeAngle(lobes)
      const tips=[]
      for(let j=0;j<lobes;j++){
        const a=(j-(lobes-1)/2)*d
        const length=(1-.182*(1-cos(a)))*(.951+rnd()*.049)
        const u=length*sin(a),v=length*cos(a)
        tips.push([u,v])
        c.quadraticCurveTo(u-.013*cos(a),-v*.803,u,-v)
        if(j<lobes-1)c.quadraticCurveTo(u+.026*cos(a),-v*.73,cut*sin(a+d/2),-cut*cos(a+d/2))
      }
      c.closePath()
      const shade=c.createLinearGradient(-.8,0,.2,-1.2)
      shade.addColorStop(0,'#494949')
      shade.addColorStop(.5,'#bdbdbd')
      shade.addColorStop(.78,'#efefef')
      shade.addColorStop(1,'#cfcfcf')
      c.fillStyle=shade
      c.fill()
      c.clip()
      c.lineWidth=.016
      c.strokeStyle='rgba(248,244,201,.65)'
      for(const [u,v] of tips){
        c.beginPath()
        c.moveTo(0,.012)
        c.lineTo(u,-v)
        c.stroke()
      }
      c.restore()
    }
    function lobeAngle(n){return n===5?.677:.469}
    c.strokeStyle='#a78c7c'
    c.lineWidth=2
    for(let i=-2;i<=2;i++){
      c.beginPath()
      c.moveTo(251,488)
      c.quadraticCurveTo(246+68*i,318,258+i*78,104+i*i*19)
      c.stroke()
    }
    for(let j=0;j<48;j++)leaf(102+rnd()*308,98+rnd()*301,37+42*rnd(),rnd()*PI*2,7,.227,.997)
    c.strokeStyle='#d2d2a2'
    c.lineWidth=12
    c.beginPath()
    c.moveTo(763,509)
    c.lineTo(761,312)
    c.stroke()
    leaf(761,414,392,0,7,.38,.759)
    c.save()
    c.translate(258,996)
    c.scale(.8,1)
    c.beginPath()
    c.moveTo(0,26)
    c.bezierCurveTo(-268,-89,-191,-375,0,-455)
    c.bezierCurveTo(147,-398,249,-153,0,0)
    const shade=c.createLinearGradient(-145,0,148,-155)
    for(const [n,v] of [[0,'#636363'],[.475,'#b6b6b6'],[.52,'#f4f4ed'],[1,'#adadad']])shade.addColorStop(n,v)
    c.fillStyle=shade
    c.fill()
    c.clip()
    c.strokeStyle='#dbd4b8'
    c.lineWidth=5
    c.beginPath()
    c.moveTo(0,0)
    c.lineTo(0,-461)
    c.stroke()
    c.lineWidth=2
    for(let j=0;j<9;j++){
      const h=-32-j*41
      c.beginPath()
      c.moveTo(-150,h-75)
      c.lineTo(0,h)
      c.lineTo(150,h-75)
      c.stroke()
    }
    c.restore()
    c.beginPath()
    c.moveTo(767,1022)
    c.lineTo(767,586)
    c.stroke()
    for(let i=0;i<7;i++){
      const u=i%2?-1:1
      const y=967-i*57
      leaf(766+u*(i===6?0:43),y,112+64*rnd(),u*.64,5,.49,.68)
    }
  },{alphaTest:.38,side:T.DoubleSide,roughness:.8,vertexColors:true})
  return foliage
}

function planting(p){
  const m=gardenLeafMaterial(),v=[],ix=[],uv=[],colors=[],rnd=random(6264)
  function leaf(id,base,a,pitch,length,width,tint,twist=0){
    const n=v.length/3,q=new T.Color(tint)
    const x0=id%2*.5,y0=id<2?.5:0
    const dx=cos(a)*cos(pitch),dz=sin(a)*cos(pitch)
    const wx=sin(a)*cos(twist),wz=-cos(a)*cos(twist)
    for(let h=0;h<=2;h++){
      const t=h/2
      const y=(sin(pitch)*t+t*(1-t)*.427)*length
      for(const side of [-1,1]){
        const w=width*side/2
        v.push(base[0]+dx*t*length+wx*w,base[1]+y+sin(twist)*w,base[2]+dz*t*length+wz*w)
        uv.push(x0+(side===1?.495:.005),y0+.005+.49*t)
        const light=.594+t*.397+side*.04
        colors.push(q.r*light,q.g*light,q.b*light)
      }
    }
    ix.push(n,n+1,n+2,n+1,n+3,n+2,n+2,n+3,n+4,n+3,n+5,n+4)
  }
  const clay=drawing(256,256,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    for(const [k,v] of [[0,'#bbb9ae'],[.08,'#ebe8df'],[.145,'#86837b'],[.266,'#e1ded7'],[.782,'#dad7d2'],[1,'#9e9990']])g.addColorStop(k,v)
    c.fillStyle=g
    c.fillRect(0,0,w,h)
    const r=random(143)
    for(let j=0;j<1500;j++){
      c.fillStyle=r()<.54?'rgba(243,221,177,.149)':'rgba(84,69,42,.138)'
      c.fillRect(w*r(),h*r(),r()*3,r()*7)
    }
    for(let j=0;j<160;j++){
      c.fillStyle='rgba(128,91,71,.176)'
      c.fillRect(w*r(),h,1+r()*4,-r()*87)
    }
  })
  const potMat=[0xa55836,0x85452b,0x5d4337,0x32433b,0x755845].map(t=>{
    const m=clay.clone()
    m.color.set(t)
    return m
  })
  function pot(x,y,z,r,color=0){
    const h=r*1.638
    const c=potMat[color]
    cyl(p,c,x,y+h/2,z,r*.684,r,h,12)
    cyl(p,c,x,y+h*.89,z,r*1.073,r*1.076,h*.145,12)
    cyl(p,0x2b211b,x,y+h,z,r*.893,r*.925,.022,12)
    return [x,y+h,z]
  }
  function stem(base,apex,r){
    const n=v.length/3
    for(const [a,b] of [[r,0],[0,r]]){
      for(const pt of [base,apex]){
        v.push(pt[0]-a,pt[1],pt[2]-b,pt[0]+a,pt[1],pt[2]+b)
        uv.push(.003,.997,.003,.997)
        colors.push(.048,.116,.018,.097,.142,.017)
      }
    }
    ix.push(n,n+1,n+2,n+1,n+3,n+2,n+4,n+5,n+6,n+5,n+7,n+6)
  }
  function potPlant(origin,size,id=1,count=19){
    const tones=id===1?[0x3c652a,0x4c7c28,0x467438,0x69803e]:[0x609034,0x3e682d,0x6b8637,0x829847]
    for(let k=0;k<count;k++){
      const scale=size*(.72+rnd()*.31)
      const a=k*2.419+rnd()*.48
      const pitch=.609+.725*k/count+rnd()*.224
      const base=origin.map((v,j)=>v+(j===1?sin(pitch):cos(pitch)*(j===0?cos(a):sin(a)))*scale*.438)
      stem(origin,base,Math.max(.004,size*.007))
      const color=tones[Math.floor(rnd()*tones.length)]
      leaf(id,base,a,pitch-.784,scale*.622,scale*(id===1?.732:.372),color,rnd()*1.36-.68)
      if(k%3===0)leaf(2,origin,a,pitch-.18,scale*.62,scale*.316,tones[(k+2)%4],rnd()-.5)
    }
  }
  // The bay at the steps is planted in a half barrel. The staves flare
  // towards the upper hoop, with narrow gaps worn dark between them.
  function bayTree(x,y,z){
    const q=orient(p,x,y,z)
    const oak=pbr('weathered_planks',0xffffff,.333)
    oak.color.setRGB(1.69,1.112,.76)
    const staves=surface(q,oak)
    const heights=[0,.073,.256,.434],radii=[.222,.232,.259,.267]
    const rnd=random(3442)
    const at=(j,a)=>[radii[j]*cos(a),heights[j],radii[j]*sin(a)]
    const n=22
    for(let i=0;i<n;i++){
      const a=i*2*PI/n+.005,b=a+2*PI/n-.012,lit=.742+rnd()*.527
      const u=.112*(i%8)
      for(let j=0;j<3;j++){
        const y=heights[j],t=heights[j+1]
        staves.quad(at(j,b),at(j,a),at(j+1,a),at(j+1,b),
          [u,y,u+.083,y,u+.083,t,u,t],[lit*.755,lit*.754,lit,lit])
      }
    }
    staves.emit()
    mesh(q,new T.RingGeometry(.247,.267,22),0x574030,0,.433,0).rotation.x=-PI/2
    mesh(q,new T.CylinderGeometry(.247,.247,.041,22,1,true),
      new T.MeshStandardMaterial({color:0x4c3728,side:T.BackSide,roughness:.9}),0,.413,0)
    cyl(q,0x292219,0,.201,0,.221,.259,.401,22)
    const gravel=new T.IcosahedronGeometry(.024,0)
    for(let j=0;j<67;j++){
      const a=j*2.399,d=.038+.187*Math.sqrt(rnd())
      const stone=mesh(q,gravel,[0x43372a,0x4e473d,0x352d21,0x58432c][j%4],d*cos(a),.401,d*sin(a),a)
      stone.scale.set(.59+rnd()*.484,.343+rnd()*.454,.661+rnd()*.652)
    }
    for(const [y,r] of [[.051,.237],[.253,.269],[.404,.276]]){
      const ring=mesh(q,new T.CylinderGeometry(r,r-.003,.039,22,1,true),iron,0,y,0)
      ring.rotation.y=.02
    }
    const bark=paint(0x665443)
    const neck=[x+.034,y+1.191,z+.005]
    bar(p,bark,[x,y+.397,z],neck,.027,8)
    for(let j=0;j<17;j++){
      const a=j*2.397
      const u=neck[0]+.222*cos(a),w=neck[2]+.224*sin(a),h=y+1.354+.263*rnd()
      bar(p,bark,neck,[u,h,w],.011,5)
      for(let k=0;k<8;k++)leaf(3,[u,h,w],k*.834+a,rnd()-.42,.241,.206,0x6e8b37,rnd()-.5)
    }
    const tones=[0x8eab38,0xb6ba45,0x709338,0x809237,0x5e7a23,0x9fb541]
    for(let j=0;j<629;j++){
      const a=2.399*j,d=.242+.123*rnd(),v=rnd()*2-1,u=d*Math.sqrt(1-v*v)
      const point=[neck[0]+u*cos(a),y+1.416+d*v*.891,neck[2]+u*sin(a)]
      leaf(2,point,a,.858*v+.147,.09+.057*rnd(),.077+.047*rnd(),tones[j%6],rnd()-.5)
    }
  }
  function tree(root,size){
    const bark=paint(0x634432)
    const stem=[root[0]+size*.031,root[1]+size*.334,root[2]-.059*size]
    bar(p,bark,root,stem,size*.022,7)
    for(let j=0;j<5;j++){
      const a=2.387*j
      const joint=[stem[0]+cos(a)*size*.145,stem[1]+(.181+.041*j)*size,stem[2]+sin(a)*size*.138]
      bar(p,bark,stem,joint,size*.015,6)
      for(let k=0;k<5;k++){
        const t=a+(k-2)*.634
        const branch=[joint[0]+cos(t)*size*.178,joint[1]+size*(.098+.101*rnd()),joint[2]+sin(t)*size*.164]
        bar(p,bark,joint,branch,size*.008,5)
        for(let i=0;i<7;i++){
          const q=t+i*1.017
          leaf(0,branch,q,rnd()*.913-.343,size*.367,size*.352,
            [0x81241f,0xb93d2a,0x992e23,0xd44531,0x883315][i%5],rnd()*.773-.407)
        }
      }
    }
  }
  tree(pot(-2.767,.429,6.831,.286,0),1.719)
  tree(pot(-3.435,-.118,.51,.212,3),.981)
  bayTree(-3.018,-.563,-14.737)
  for(const [x,z,r,h,id] of [[1.662,6.944,.207,.71,2],[2.27,6.892,.27,1.018,1],
    [2.994,6.865,.25,.92,1],[3.451,6.928,.194,1.078,2],[-3.408,6.89,.226,.614,1],
    [-2.084,6.978,.204,.582,2],[-1.647,6.787,.227,.486,1]]){
    potPlant(pot(x,.429,z,r,Math.floor(rnd()*5)),h,id)
  }
  for(const x of [-3.363,3.356]){
    for(const z of x<0?[1.672,2.465,3.463,4.51,5.595]:[4.59,5.582]){
      potPlant(pot(x,-.117,z,.221,Math.floor(rnd()*5)),.757+rnd()*.43,rnd()>.57?1:2)
    }
  }
  // Trailing leaves on the porch and potted plants set above the kegs.
  for(const side of [-1,1]){
    for(let i=0;i<14;i++){
      const u=side*(1.096+.042*sin(i*1.528))
      const base=[u,2.614-i*.108,1.496]
      leaf(3,base,i%2?.267:PI-.074,-1.197,.427,.284,0x528638,.217*i)
      leaf(3,base,PI/2,-.983,.345,.249,0x739535,.026*i)
    }
  }
  for(let j=0;j<6;j++){
    const z=.441+j*.549
    const r=.136+rnd()*.066
    potPlant(pot(3.523,1.328,z,r,j%4),.382+.256*rnd(),j%2?1:2,15)
    if(j%2)leaf(3,[3.365,1.49,z],PI,-1.179,.56,.366,0x699743,.508)
  }
  mesh(p,buffers(v,ix,uv,null,colors),m)
}

function cellar(p){
  const steel=drawing(512,256,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    for(const [k,v] of [[0,149],[.04,204],[.08,133],[.15,201],[.29,138],[.32,229],[.39,181],[.659,150],[.68,211],[.748,184],[.911,196],[1,134]]){
      g.addColorStop(k,'rgb('+v+','+(v-2)+','+(v-9)+')')
    }
    c.fillStyle=g
    c.fillRect(0,0,w,h)
    const r=random(8881)
    for(let j=0;j<6500;j++){
      c.fillStyle=r()>.6?'rgba(255,249,238,.196)':'rgba(48,43,36,.217)'
      c.fillRect(r()*w,r()*h,r()*8,r()*1.6)
    }
    for(let j=0;j<23;j++){
      c.fillStyle='rgba(66,57,44,.103)'
      c.fillRect(r()*w,r()*h,1+r()*3,14+r()*56)
    }
  },{roughness:.395,metalness:.584})
  const hoop=paint(0x87847d,.372,.592)
  const band=new T.CylinderGeometry(1,1,1,12,1,true)
  function keg(g,j,level=0){
    cyl(g,steel,0,.301,0,.217,.217,.552,12).rotation.y=(j+2*level)*PI/6
    for(const t of [.045,.175,.421,.568])mesh(g,band,hoop,0,t,0).scale.set(.226,.021,.226)
    for(const end of [.015,.593])cyl(g,hoop,0,end,0,.216,.216,.032,12)
    const col=[0x25496c,0x8f3028,0x3f6252,0x982a1f,0x836a2e][(level+j)%5]
    mesh(g,band,col,0,.313,0).scale.set(.219,(j+level)%3?.037:.081,.219)
    box(g,0x3f403d,-.219,.544,0,.017,.048,.094)
    cyl(g,hoop,0,.613,0,.046,.042,.014,8)
  }
  for(let j=0;j<7;j++){
    const x=3.365+(j%2)*.047,z=.607+j*.494
    for(let level=0;level<2;level++)keg(orient(p,x,-.117+level*.609,z),j,level)
  }
  // Three empties set aside at the far end of the seating area keep
  // the side door clear for the bench and barrel in the newer view.
  for(let j=0;j<3;j++)keg(orient(p,5.766+j*.299,-.739,-15.542-j*.408,.825*j),j+3)
  box(p,wood,3.493,1.293,1.969,.431,.072,3.939)
  for(const z of [.233,1.846,3.714]){
    box(p,iron,3.68,.567,z,.061,1.39,.06)
    bar(p,iron,[3.68,.916,z],[3.342,1.268,z],.02,5)
  }
  box(p,wood,3.327,1.315,.233,.825,.069,.349)
  bar(p,iron,[3.494,.954,.033],[3.494,1.284,.342],.022,6)
}

export function sussexArms(){
  const p=group(),m=palette()
  p.name='The Sussex Arms'
  inn(p,m)
  rearAnnexe(p,m)
  pubRooms(p)
  entry(p,m)
  court(p,m)
  cellar(p)
  planting(p)
  consolidateGlass(p,m.clear)
  return p
}
