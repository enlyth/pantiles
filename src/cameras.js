// 22 The Pantiles. See data/architecture/cameras.md for the photographic
// survey, the inferred through-shop plan and the boundary with Flat House.
import * as T from 'three'
import {box,bar,cyl,buffers,mesh,group,place,paint,textureFile,clamp,PI,sin,cos} from './core.js'
import {hit,upper} from './ground.js'
import {brick,render,masonry,slabRoof,ivory,iron,zinc} from './masonry.js'
import {light} from './pubJoinery.js'
import {print,type,label} from './camerasGraphics.js'
import {installStock} from './camerasFurniture.js'
import {shopX,shopZ,shopYaw,shopLevel,shopWidth,entrance,cameraPoint} from './camerasFloor.js'

const trim=paint(0xeae6db,.493),bone=paint(0xfff6e7,.516),navy=paint(0x18294f,.393)
const dark=paint(0x241f1e,.38,.255),putty=paint(0xbfbab0,.611)
const half=shopWidth/2
const windowGlass=new T.MeshStandardMaterial({color:0x537378,metalness:.59,
  roughness:.081,transparent:true,opacity:.212,depthWrite:false,envMapIntensity:1.51,side:T.DoubleSide})
windowGlass.forceSinglePass=true
const fluorescent=new T.MeshStandardMaterial({color:0xfaf5e6,roughness:.42,emissive:0xfff4e2,emissiveIntensity:3.31})
fluorescent.userData.indoorLamp=true
const oak=new T.MeshStandardMaterial({map:textureFile('sussex/wood_floor_d.webp'),
  normalMap:textureFile('sussex/wood_floor_n.webp',false),normalScale:new T.Vector2(.424,.424),
  color:0xe9d9cf,roughnessMap:textureFile('sussex/wood_floor_rough.webp',false),roughness:.834})
const quad=new T.PlaneGeometry()
function glass(g,x,y,z,w,h){
  const pane=mesh(g,quad,windowGlass,x,y,z)
  pane.scale.set(w,h,1)
}
function deck(g,feet){
  // The floor has a single grain direction. Shade timber meeting shelving,
  // skirtings and kick plates in the same frame as the collision rectangles.
  const w=7.43,d=12.98-entrance,geo=new T.PlaneGeometry(w,d,65,102)
  geo.rotateX(-PI/2);geo.translate(0,0,-entrance-d/2)
  const {position:p,uv}=geo.attributes,shades=[]
  for(let j=0;j<p.count;j++){
    const u=p.getX(j),v=p.getZ(j)
    uv.setXY(j,v/2.15,u/2.15)
    let near=1
    for(const f of feet){
      const a=u-f.u,b=v-f.v
      near=Math.min(near,Math.max(Math.abs(a*f.c-b*f.s)-f.w,Math.abs(a*f.s+b*f.c)-f.d))
    }
    const shade=.39+.612*(1-Math.exp(-5.7*clamp(near+.035)))
    shades.push(shade,shade,shade)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(shades,3))
  mesh(g,geo,oak)
  box(g,0x4b443c,0,-.318,-entrance-d/2,w,.62,d)
  // Entrance ramp meets the actual street crossfall beneath the head jamb.
  const v=[],rampUV=[],indices=[]
  for(let j=0;j<=6;j++)for(const u of [-1.218,1.218]){
    const k=j/6,z=-entrance*k,x=cameraPoint(u,z)[0]
    v.push(u,(upper(x)-shopLevel)*(1-k)+.005,z)
    rampUV.push(u/2.58,-z/2.58)
    if(j>0&&u>0){const i=j*2;indices.push(i-2,i-1,i,i-1,i+1,i)}
  }
  mesh(g,buffers(v,indices,rampUV),oak)
  box(g,zinc,0,.006,-entrance,1.344,.014,.097)
  for(const z of [-.031,-.016,0,.016,.031])box(g,iron,0,.013,-entrance+z,1.284,.003,.006)
  box(g,0x302b2c,0,.005,-2.074,1.704,.011,1.014)
  for(let k=-13;k<=13;k++)box(g,0x4a4340,0,.012,-2.074+k*.035,1.61,.006,.021)
}
function rearDoor(g){
  for(const s of [-1,1]){
    box(g,trim,s*2.021,.088,-12.67,2.95,.177,.066)
    box(g,bone,s*.623,1.237,-12.638,.096,2.475,.144)
  }
  box(g,bone,0,2.49,-12.625,1.363,.124,.163)
  box(g,zinc,0,.017,-12.528,1.27,.033,.204)
  box(g,iron,0,1.232,-12.651,1.18,2.411,.099)
  box(g,trim,0,1.22,-12.584,1.136,2.36,.061)
  box(g,putty,0,.437,-12.549,.958,.609,.015)
  box(g,bone,0,.437,-12.536,.887,.545,.014)
  box(g,0x43585d,0,1.602,-12.54,.954,1.337,.019)
  const opal=new T.MeshStandardMaterial({color:0xc8cece,emissive:0xb7c2c3,emissiveIntensity:.538,roughness:.472})
  box(g,opal,0,1.602,-12.525,.922,1.314,.018)
  for(let k=0;k<28;k++)box(g,0x839697,0,.969+k*.0468,-12.509,.92,.007,.012)
  for(const s of [-1,1]){
    box(g,0x7c817a,s*.327,1.601,-12.505,.014,1.317,.011)
    box(g,iron,s*.431,.86,-12.483,.121,.103,.145)
    box(g,zinc,s*.551,.211,-12.656,.03,.12,.219)
  }
  box(g,zinc,0,.869,-12.408,.897,.041,.026)
  box(g,navy,0,1.568,-12.48,.557,.256,.039)
  label(g,'LONDON ROAD',0,1.606,-12.459,.5,.076,null,'#f8f7ea','bold','Georgia')
  label(g,'Please use front entrance',0,1.516,-12.459,.508,.054,null,'#f8f7ea','normal')
  box(g,zinc,-.231,2.338,-12.515,.309,.085,.094)
  bar(g,zinc,[-.296,2.384,-12.481],[.046,2.457,-12.46],.011)
}
function shell(g,solid){
  for(const s of [-1,1]){
    // The east wall shares four clear windows with Flat House Passage.
    // Keep the fixed door pier and the passport studio's privacy lining.
    if(s<0)masonry(g,render,s*3.749,1.595,-6.697,.397,4.521,12.603)
    else{
      masonry(g,render,3.749,-.249,-6.697,.397,.844,12.603)
      masonry(g,render,3.749,3.31,-6.697,.397,1.09,12.603)
      masonry(g,render,3.647,1.46,-11.059,.192,2.621,3.875)
    }
    solid(s*3.746,-6.527,.405,12.862)
    box(g,trim,s*3.536,.083,-7.024,.048,.168,11.33)
    box(g,putty,s*3.51,.163,-7.038,.018,.019,11.302)
    box(g,trim,s*3.515,3.042,-7.029,.103,.169,11.314)
    box(g,bone,s*3.461,2.986,-7.038,.033,.048,11.294)
    masonry(g,brick,s*(half-.224),1.649,-.237,.454,4.422,.678,1.91)
    solid(s*(half-.224),-.211,.461,.649)
    for(const [y,w,h,d] of [[2.874,.493,.067,.151],[2.976,.522,.152,.195],[3.09,.56,.087,.25]]){
      box(g,trim,s*(half-.248),y,.053,w,h,d)
    }
    box(g,0x472c25,s*(half-.226),-.086,-.034,.472,.57,.339)
  }
  // The real rear entrance opens onto London Road. Its privacy blind and
  // bottom panel are opaque, with no view into the adjoining block model.
  masonry(g,render,0,1.567,-12.552,7.462,4.58,.9)
  solid(0,-12.549,7.52,.916)
  solid(0,-11.967,1.237,.361)
  rearDoor(place(g,group(),0,0,.6))
  // Suspended tile ceiling. The outer fascia seals to the upper floor.
  box(g,0xd7d4ca,0,3.508,-6.532,7.824,.676,12.917)
  box(g,trim,0,3.503,-.103,shopWidth,.689,.257)
  box(g,ivory,0,3.159,-.011,7.36,.082,.233)
  box(g,ivory,0,3.12,.025,7.15,.035,.105)
  for(let i=-5;i<=5;i++)box(g,putty,i*.628,3.164,-6.416,.018,.017,12.6)
  for(let k=0;k<=18;k++)box(g,putty,0,3.163,-.488-.66*k,7.15,.018,.018)
  for(const u of [-1.57,1.57])for(const z of [-2.8,-5.44,-8.08,-10.72]){
    box(g,putty,u,3.141,z,.233,.054,1.296)
    box(g,ivory,u,3.123,z,.248,.043,1.353)
    box(g,fluorescent,u,3.095,z,.194,.019,1.281)
    for(const f of [-1,1])light(g,u,3.009,z+.373*f,1.1)
    for(const f of [-1,1])box(g,zinc,u+f*.106,3.096,z,.014,.022,1.308)
  }
}
// Cream arched spandrel above leaded lights, following the splay to the door.
function fanlight(g,w,spring,crown,sections){
  const n=18,pos=[],ind=[],uv=[]
  function arch(i){return spring+(crown-spring)*(1-(i/n*2-1)**2)}
  for(let i=0;i<=n;i++){
    const x=w*(i/n-.5),y=arch(i)
    pos.push(x,y,.042,x,3.145,.042);uv.push(x,y,x,3.145)
    if(i){
      const k=i*2
      ind.push(k-2,k,k-1,k-1,k,k+1)
      bar(g,bone,[x-w/n,arch(i-1),.047],[x,y,.047],.017,6)
    }
  }
  mesh(g,buffers(pos,ind,uv),trim)
  const base=2.474,h=3.13-base
  box(g,dark,0,base+h/2,-.008,w,h,.039)
  const ww=Math.round(130*w)
  const lattice=print(g,'leaded '+w,0,base+h/2,.013,w,h,ww,109,(c,W,H)=>{
    c.fillStyle='#352f2a';c.fillRect(0,0,W,H)
    for(let i=0;i<sections;i++)for(let k=0;k<4;k++){
      const p=i*W/sections,q=k*H/4
      c.fillStyle=['#4d4437','#443b32','#524739','#433f39'][(i+k)%4]
      c.fillRect(p+1,q+1,W/sections-2,H/4-2)
    }
  })
  const reverse=lattice.clone()
  reverse.position.z=-.0295
  reverse.rotation.y=PI
  g.add(reverse)
  for(let k=1;k<sections;k+=3)box(g,dark,w*(k/sections-.5),base+h*.442,.024,.023,h*.902,.015)
  box(g,dark,0,base,.012,w+.006,.038,.052)
  box(g,trim,0,3.07,-.039,w+.015,.107,.049)
  box(g,trim,0,base,-.036,w+.018,.044,.043)
  for(const sign of [-1,1])box(g,trim,(w/2-.022)*sign,2.772,-.034,.041,.573,.048)
  box(g,bone,0,3.108,.072,w+.044,.047,.091)
}
function plaque(g,s){
  const key=s<0?'CAMERA':'BINOCULAR'
  box(g,trim,0,.416,.095,1.174,.217,.054)
  box(g,bone,0,.417,.121,1.145,.188,.022)
  label(g,'PANTILES '+key,0,.458,.134,1.061,.075,null,'#17274c','bold','Georgia')
  label(g,'CENTRE',0,.374,.134,.433,.069,null,'#17274c','bold','Georgia')
}
function joinery(g,solid){
  for(const s of [-1,1]){
    const A=1.164,B=.687,W=3.488-A,H=2.474-.537
    const r=Math.atan2(entrance,A-B),leg=Math.hypot(entrance,A-B)
    const bay=place(g,group(),s*(A+W/2),0,0)
    const reveal=place(g,group(),s*(A+B)/2,0,-entrance/2,-r*s)
    for(const [q,w] of [[bay,W],[reveal,leg]]){
      for(const [y,h,d,m] of [[.211,.245,.091,navy],[.411,.198,.12,trim],[.529,.049,.143,bone],[.561,.018,.052,dark]]){
        box(q,m,0,y,0,w+.032,h,d)
      }
      glass(q,0,.537+H/2,-.007,w,H)
      fanlight(q,w,2.887,3.03,q===bay?12:7)
    }
    plaque(bay,s)
    if(s<0)print(bay,'white services',.415,1.494,.008,1.059,1.126,384,416,(c,W)=>{
      const list=['Part Exchange','Passport Photos','Camera Repairs','Cine Transfer',
        'Sensor Cleaning','Film Processing','Digital Photo Printing','Special Orders']
      c.shadowBlur=3;c.shadowColor='#222'
      for(const [j,t] of list.entries())type(c,t,W/2,33+j*49,33,'#faf8eb',W*.989,'Arial','bold')
    })
    const foot=[[s*A,-.008],[s*3.593,-.008],[s*3.593,-entrance],[s*B,-entrance]]
    slabRoof(g,navy,foot,-.422,.719)
    slabRoof(g,trim,foot,.299,.214)
    slabRoof(g,bone,foot,.517,.021)
    solid(s*(3.505+A)/2,-entrance/2,(3.505-A)+.068,entrance+.129)
    solid(s*(A+B)/2,-entrance/2,leg+.115,.132,-r*s)
    solid(s*(B+3.527)/2,-entrance+.045,3.527-B+.068,.188)
    box(g,navy,s*(3.549+A)/2,-.042,.032,3.549-A,.324,.077)
    for(const x of [A,3.465,B]){
      const end=x===B,v=end?-entrance:.001
      const w=x===3.465?.108:end?.117:.058
      box(g,trim,s*x,1.823,v,w,2.598,.131)
      box(g,bone,s*x,1.869,v+.066,w*.61,2.405,.015)
      for(const [y,a,h] of [[.592,.024,.079],[2.954,.035,.058],[3.019,.061,.074],[3.078,.08,.053]]){
        box(g,bone,s*x,y,v+.013,w+a,h,.157)
      }
      if(end)box(g,trim,s*x,.232,v,w,.707,.147)
    }
    // Fixed sidelights. The two moving leaves are parked against them.
    const panel=place(g,group(),1.006*s,0,-entrance-.129)
    box(panel,zinc,0,.089,0,.696,.177,.049)
    box(panel,zinc,0,2.171,0,.696,.078,.049)
    for(const side of [-1,1])box(panel,zinc,.322*side,1.131,0,.051,2.125,.05)
    glass(panel,0,1.158,0,.613,1.962)
    box(panel,zinc,0,1.069,.007,.668,.053,.05)
  }
  const track=place(g,group(),0,0,-entrance)
  box(track,trim,0,2.398,0,1.344,.413,.126)
  box(track,bone,0,2.382,.078,1.328,.284,.055)
  box(track,zinc,0,2.197,-.099,2.81,.084,.21)
  box(track,iron,0,2.194,.022,.286,.054,.078)
  box(track,0x57856e,0,2.194,.067,.06,.014,.014)
  fanlight(track,1.312,2.879,3.022,7)
  box(track,bone,0,2.558,.038,1.325,.052,.182)
  box(track,navy,0,2.368,.121,.241,.148,.027)
  box(track,bone,0,2.382,-.085,1.331,.257,.048)
  label(track,'Thank you for visiting',0,2.379,-.113,1.127,.123,null,'#172848','italic','Georgia',58).rotation.y=PI
  label(track,'22',0,2.369,.137,.203,.122,null,'#fff4d9','bold','Georgia')
  box(g,trim,0,3.066,-.739,1.334,.037,1.37)
  for(const v of [-.335,-1.181])box(g,bone,0,3.044,v,1.401,.042,.053)
  cyl(g,zinc,0,3.036,-.743,.095,.095,.031,18)
  cyl(g,fluorescent,0,3.017,-.743,.076,.076,.014,18)
  light(g,0,2.931,-.743,.451)
}

export function cameraShop(g){
  const q=place(g,group(),shopX,shopLevel,shopZ,shopYaw),feet=[]
  const solid=(u,v,w,d,a=0)=>{
    hit(...cameraPoint(u,v),w,d,shopYaw+a,false)
    feet.push({u,v,w:w/2,d:d/2,c:cos(a),s:sin(a)})
  }
  shell(q,solid)
  joinery(q,solid)
  installStock(q,solid,fluorescent)
  deck(q,feet)
  return q
}
