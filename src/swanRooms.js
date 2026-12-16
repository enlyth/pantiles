// Ground-floor windows along the three passages. Datum and +Z normal
// belong to each return in swan.js. Sources and limits in passages.md.
import {PI,cos,sin,place,group,box} from './core.js'
import {light} from './pubJoinery.js'
import {camera,binocular,lens} from './camerasStock.js'
import {carton,label,photograph,price} from './camerasGraphics.js'
import {roomMesh} from './shopRoomsMesh.js'
import {chair,cup,fabric,glass,pendant,picture,plant,spots,vase} from './shopRooms.js'
import {painting} from './shopRoomsAtlas.js'

const bone=0xfff7db,ivory=0xfffaff,ink=0x272427,brass=0xc7995c
const navy=0x183462,pine=0xc69766,oak=0x996043,green=0x254335
const ivoryTrim=0xe7e3da,silver=0xa0b1b6

// Flat House Passage. Mirrorless bodies and ticket cards share their
// geometry and type sheets with the sales floor across the case.
export function cameraDisplay(b,i,w,h,bulb){
  const name=['DIGITAL CAMERAS','LENSES','BINOCULARS','FILM & PRINT','ENLARGEMENTS','PASSPORT PHOTOS'][i]
  const rear=i>=4
  if(rear){
    box(b,0x706459,0,h/2+.091,-.197,w-.071,h-.726,.046)
    photograph(b,-.274,1.55,-.108,.986,.718,i)
    photograph(b,.547,1.476,-.108,.502,.39,(i+3)%8)
  }
  const top=h-.451
  box(b,navy,0,top,-.031,w-.11,.199,.25)
  label(b,name,0,top,.095,w*.654,.083,null,'#fffbe9','bold','Georgia',51)
  box(b,ivoryTrim,0,top-.113,-.025,w-.138,.024,.141)
  box(b,bulb,0,top-.129,-.022,w-.186,.011,.034)
  light(b,0,top-.257,-.042,.716)
  if(rear)return

  if(i===0)photograph(b,-.744,1.659,.036,.408,.311,7)
  const lower=.682+i*.014,upper=1.069+i*.041
  box(b,ivoryTrim,0,(lower+.501)/2,-.133,w-.151,lower-.501,.454)
  box(b,navy,0,lower-.038,.096,w-.138,.045,.008)
  for(const s of [-1,1]){
    box(b,silver,s*(w*.5-.081),h/2+.087,-.257,.038,h-.874,.038)
    box(b,silver,s*(w*.5-.081),upper-.034,-.116,.031,.032,.379)
  }
  box(b,ivoryTrim,0,upper-.017,-.087,w-.104,.034,.369)
  box(b,navy,0,upper-.019,.102,w-.126,.015,.009)
  box(b,bulb,0,upper-.039,.067,w-.177,.012,.022)
  for(const s of [-1,1])light(b,s*.481,upper-.106,.035,.186)
  for(let k=0;k<4;k++){
    const x=i===0?-.318+k*.373:(k-1.5)*.477,u=(i+k)%4
    const h=(k%2?.094:0)+.027
    box(b,0xc6c6c2,x,upper+h/2,-.071,.286,h,.211)
    if(i===0)camera(b,x,upper+h,-.119,u,k%2?.32:-.25)
    if(i===1)lens(b,x,upper+h,-.065,u,true)
    if(i===2){
      if(k===0||k===3)binocular(b,x,upper+h,-.087,k,k===0?.223:-.244)
      else carton(b,x,upper+h,-.101,8+k%2,.83)
    }
    if(i===3){
      const frame=place(b,group(),x,upper+h,-.028,(1.5-k)*.121)
      frame.rotation.x=-.134
      photograph(frame,0,.141,0,.363,.282,u)
      photograph(frame,0,.141,-.018,.321,.241,u,false).rotation.y=PI
      box(b,navy,x,upper+h+.026,-.098,.203,.056,.133)
    }
    price(b,x+.086,upper,.065,i<2?i*4+u:i===2?8+k%2:10)
    if(i===3){
      for(let j=-1;j<=1;j++)for(let t=0;t<=1;t++)
        carton(b,x+j*.092,lower+t*.063,-.047,10+k)
    }else{
      const id=i<2?i*4+u:8+u%2
      carton(b,x-.035,lower,-.116,id)
      if(i===1)lens(b,x+.111,lower,-.043,u,true)
      price(b,x+.104,lower,.04,id)
    }
  }
}

function room(g,x,opts){
  return roomMesh(place(g,group(),x,0,0),opts)
}


// The two main showrooms end five metres from the Upper Walk. These
// narrow returns occupy the rest of each side facing Woods Passage.
function lining(r,cafe){
  const {box,place,plane,B,h,R,width:w,depth:d}=r
  box(0,-.232,B/2,w+.021,.457,d,0x584439)
  plane(0,0,B/2,w,d,cafe?0x977661:0xd5b88a,'boards',PI/2,.339)
  plane(0,h,B/2,w,d,0xeee5de,'plaster',-PI/2,.434)
  box(0,h+.129,B/2,w,.254,d,0xddd5ca)
  function wall(width,col){
    box(0,h/2-.157,-.074,width+.017,h+.667,.145,0xdbcdbd)
    plane(0,h/2,0,width,h,col,'plaster',0,.292)
    box(0,.062,.026,width,.132,.043,cafe?ink:bone)
    box(0,h-.04,.039,width,.079,.074,cafe?ink:bone)
  }
  place(0,0,B,0,()=>wall(w,cafe?0xe4b057:0xd9c9b7))
  for(const s of [-1,1])place(s*R,0,B/2,-s*PI/2,()=>wall(d,cafe?0xd9c8a4:0xf2e3ca))
}

// A black mesh ceiling raft and pendant lamps over the tables.
function canopy(r,x,z,width,depth){
  const {bar,h,place,rnd,box,quad}=r
  place(x,h-.144,z,0,()=>{
    const w=width/2,d=depth/2
    for(const s of [-1,1]){
      box(0,0,s*d,width,.039,.033,ink)
      box(s*w,0,0,.033,.039,depth,ink)
    }
    for(let a=-w+.21;a<w-.05;a+=.21)box(a,0,0,.008,.008,depth,ink)
    for(let a=-d+.21;a<d-.05;a+=.21)box(0,0,a,width,.007,.007,ink)
    for(let i=0;i<14;i++){
      const t=(i+.4)/14,p=(i%2?d:-d),u=width*(t-.5),n=2+Math.floor(rnd()*5)
      for(let k=0;k<n;k++){
        const a=sin(k*1.69+i)*.036,b=sin((k+1)*1.69+i)*.036
        const v=-k*.081
        bar([u+a,v,p],[u+b,v-.083,p],.005,0x4e5823,3)
        for(const s of [-1,1]){
          const dx=.083*s,dz=sin(i*1.93+k)*.09
          const col=[0x426137,0x698246,0x668233,0x88984c][(k+i+s+1)%4]
          const l=[u+a,v,p],m=[u+a+dx*.27,v-.037,p+dz*.71]
          const f=[u+a+dx,v-.099,p+dz],e=[u+a+dx*.89,v-.034,p+dz*.15]
          quad(l,m,f,e,[.1,.61,.78],col)
          quad(l,e,f,m,[-.1,-.61,-.78],col)
        }
      }
    }
  })
}

// Hexagonal mirrors, offset wine ledges and individual gooseneck lamps.
function buzzBar(r){
  const {box,plane,turned,cyl,bar,lamp,quad,B,place,rnd}=r
  place(-.394,0,B+.059,0,()=>{
    for(const [x,y,s] of [[-.873,1.883,.458],[-.187,1.488,.432],[.505,1.886,.461],[1.194,1.478,.432]]){
      const p=(i,R=s)=>[x+R*cos(i*PI/3),y+R*sin(i*PI/3),.025]
      for(let i=0;i<6;i++)bar(p(i),p(i+1),.016,brass)
      quad(p(3),p(4),p(5),p(0),[0,0,1],0x989c99,'mirror')
      quad(p(0),p(1),p(2),p(3),[0,0,1],0xb6b8b1,'mirror')
    }
    for(const [x,y] of [[-1.344,1.364],[-.067,1.01],[1.573,1.512]]){
      box(x,y,.168,1.218,.046,.288,oak,'grain')
      for(const s of [-1,1])bar([x+s*.45,y-.028,.266],[x+s*.45,y-.288,-.036],.014,ink)
      for(let i=0;i<6;i++){
        const u=x+(i-2.5)*.189+.038*rnd()
        const h=.263+.056*rnd(),base=y+.025
        const col=[0x2b3936,0x996338,0x262f34,0x404535,0xb08c5e][i%5]
        turned(u,base,.193,[[0,.043],[.197,.043],[.228,.018],[h,.018]],col,7)
        cyl(u,base+h,.193,.021,.044,i%3===0?brass:0x812538,6)
        plane(u,base+.113,.237,.069,.102,[bone,0xe6c495,ivory][i%3])
        plane(u,base+.124,.239,.052,.021,i%2?0x72312d:ink)
      }
      const s=x-.163
      bar([s,2.337,-.037],[s,2.432,.35],.022,ink)
      bar([s,2.432,.35],[s,2.353,.434],.022,ink)
      turned(s,2.243,.436,[[0,.126],[.103,.073],[.152,.033]],ink,9)
      cyl(s,2.219,.431,.077,.062,bone,8,6.4)
      lamp(s,2.11,.439,.858)
    }
    box(0,.459,.441,4.42,.917,.457,green,'grain')
    for(let i=-7;i<=7;i++)box(i*.296,.448,.685,.034,.888,.059,0x3f503f)
    box(0,.923,.428,4.553,.075,.623,oak,'grain')
    for(const side of [-1,1])plant(r,side*2.01,.961,.447,.564,bone)
  })
}

function buzzTable(r,x,z){
  const {box,place,turned,cyl,shade,bar,lamp}=r
  place(x,0,z,.066,()=>{
    cyl(0,.022,0,.309,.043,ink,12)
    cyl(0,.403,0,.046,.728,ink)
    box(0,.759,0,.812,.068,.694,oak,'grain')
    for(const s of [-1,1]){
      chair(r,s*.593,s*.066,-s*1.421,0x52413a)
      turned(s*.211,.794,.039,[[0,.069],[.017,.107],[.021,.124]],brass,12)
      cyl(s*.211,.816,.039,.118,.003,bone,12)
      cup(r,s*.216,.795,-.207,0x283041)
      bar([s*.151,.806,.183],[s*.329,.806,.183],.006,silver)
    }
    cyl(0,.861,.158,.045,.137,0xba8453)
    cyl(0,.943,.158,.035,.038,bone,8,5.1)
    lamp(0,.989,.159,.14)
    shade(0,0,.661,.663)
  })
}

function buzz(left){
  const r=room(left,7.771,{name:'The Buzz • wine',level:1.548,height:4.351,
    depth:3.922,width:5.659,seed:413})
  lining(r,true)
  buzzBar(r)
  for(const s of [-1,1])r.place(s*(r.R-.069),0,-1.746,-s*PI/2,()=>{
    picture(r,-.321,1.536,.014,.613,.802,painting(s<0?4:7),ink)
    picture(r,.378,1.713,.007,.566,.722,painting(s<0?11:0),ink)
    r.box(0,.731,.023,2.985,.033,.068,oak,'grain')
  })
  canopy(r,0,-1.734,4.512,1.479)
  for(const x of [-1.227,1.052]){
    buzzTable(r,x,-1.323)
    pendant(r,x,-1.389,2.028,'glass',1.34)
    pendant(r,x+.481,-1.752,2.183,'glass',.935)
  }
  plant(r,r.R-.363,0,-1.15,1.81,0x976835)
  plant(r,r.L+.306,0,-2.113,1.163,bone)
  r.finish()
  // At the first windows the dining room is higher than the passage.
  // A panelled apron and counter cover the step up to the floorboards.
  const front=room(left,2.471,{name:'The Buzz • window',level:1.519,height:4.438,
    depth:2.1,width:4.944,seed:451})
  front.box(0,-.445,-.214,4.916,.886,.491,green,'grain')
  for(let i=-8;i<=8;i++)front.box(i*.276,-.404,.043,.026,.809,.042,0x446757)
  front.box(0,.011,-.154,4.918,.056,.429,oak,'grain')
  for(const x of [-1.212,1.059]){
    if(x>0){
      front.box(x,.066,-.111,1.761,.145,.454,oak,'grain')
      plant(front,x+.506,.148,-.077,.399,0xa97466)
      plant(front,x-.257,.148,-.083,.293,bone)
    }
    canopy(front,x,-.766,1.789,.798)
    pendant(front,x,-.809,2.116,'glass',1.29)
  }
  front.finish()
}
function futon(r,x,z,width,n,col){
  const {box,place,shade}=r
  place(x,0,z,0,()=>{
    const d=width/2-.039
    // Square posts, dowelled slatted arms and a separate seat pad.
    for(const s of [-1,1]){
      for(const t of [-1,1])box(s*d,.322,t*.404,.078,.644,.076,pine,'grain')
      for(let j=-3;j<=3;j++)box(s*d,.404,j*.098,.026,.381,.031,pine,'grain')
      box(s*d,.62,0,.095,.054,.896,pine,'grain')
      box(s*d,.208,0,.082,.115,.887,pine,'grain')
      box(0,.234,s*.405,width-.104,.112,.076,pine,'grain')
    }
    const w=width-.141
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      fabric(r,x,.269,0,w/n+.052,.181,.891,col)
      r.turned(x,.393,-.341,[[0,w/n*.468,.112],[.194,w/n*.517,.122],[.437,w/n*.503,.127],[.495,w/n*.465,.081]],col,12,'weave')
    }
    for(const s of [-1,1])place(s*(d-.279),.414,-.087,-s*.33,()=>{
      fabric(r,0,0,0,.473,.382,.201,s===1?bone:0xd5a659)
      for(let i=0;i<3;i++)box(i*.062-.08,.188,.098,.021,.224,.012,s===1?0x935761:0xd9ba75)
    })
    shade(0,0,width,.991)
  })
}

// Natural oak leaning shelves, stacked throws, hardbacks and a vase.
function ladder(r,x,z){
  const {place,bar,box,shade}=r
  place(x,0,z,0,()=>{
    for(const s of [-1,1])bar([s*.394,0,.266],[s*.394,1.78,-.26],.034,pine,5)
    for(let i=0;i<5;i++){
      const y=.209+.339*i,d=.532-.063*i
      box(0,y,-.192+d*.5,.83,.036,d,pine,'grain')
      if(i===1||i===0){
        for(let t=0;t<3;t++)fabric(r,-.102,y+.021+t*.066,-.177+d*.49,.531,.069,d*.86,
          [0xc08e74,0xd7c3a3,0x78918b,0x344252][t+i])
      }else if(i===2){
        for(let j=0;j<6;j++){
          const h=.164+.056*cos(.978*j)
          box(.011+j*.055,y+.021+h/2,-.01,.048,h,.171,[ivory,0x7e5347,0x48626a,0xa2a387][j%4],'grain')
        }
        vase(r,-.233,y+.019,.016,.309,bone)
      }else if(i===3)plant(r,.111,y+.019,-.021,.338,0xb87159)
      else for(let j=0;j<2;j++)vase(r,j*.176-.109,y+.019,-.062,.234-j*.079,j?ivory:0x637671)
    }
    shade(0,0,.812,.547)
  })
}
function futonStore(right){
  const r=room(right,2.913,{name:'Futon Company • living',level:1.549,height:3.64,
    depth:3.253,width:5.807,seed:822})
  const {B,plane,box,cyl,bar,shade}=r
  lining(r,false)
  plane(-.401,.005,-1.62,3.061,1.672,0xb98a69,'weave',PI/2,.483)
  for(const s of [-1,1])plane(-.401+s*1.341,.008,-1.62,.121,1.663,bone,'weave',PI/2)
  futon(r,-1.141,B+.734,2.249,2,0x28576b)
  ladder(r,.782,B+.371)
  r.place(1.626,0,-1.395,-.89,()=>futon(r,0,0,1.189,1,0xae6952))
  picture(r,-1.185,1.452,B+.066,1.282,.829,painting(6),pine)
  picture(r,1.886,1.249,B+.074,.732,.944,'botanical',pine)
  plant(r,2.429,0,B+.499,1.549,bone)
  cyl(-.691,.423,-1.263,.423,.048,pine,18)
  for(let i=0;i<3;i++){
    const a=i*PI*2/3
    bar([-.691+cos(a)*.211,.412,-1.263+sin(a)*.211],
      [-.691+cos(a)*.314,.013,-1.263+sin(a)*.314],.028,pine,6)
  }
  shade(-.691,-1.263,.781,.819)
  box(-.831,.468,-1.192,.321,.042,.193,0x597778)
  box(-.823,.469,-1.19,.321,.024,.185,bone)
  vase(r,-.552,.447,-1.288,.257,0x87938a)
  pendant(r,-2.109,-1.41,1.509,'paper',.884)
  pendant(r,-1.507,-1.296,1.667,'paper',.681)
  pendant(r,1.013,-1.022,1.595,'paper',.972)
  spots(r,-1.823,1.921,-2.139,3)
  plant(r,-2.319,0,-.682,1.062,0x957454)
  plant(r,2.494,0,-.599,.924,bone)
  r.finish()
}
export function woodsRooms(left,right){
  buzz(left)
  futonStore(right)
}

// At the hotel the window overlooks the established dining room. A small
// table and pleated lamps sit just inside the line of the velvet curtains.
function diningWindow(left){
  const r=room(left,1.45,{name:'Hotel • window setting',level:2.718,height:5.867,
    depth:2.04,width:2.592,seed:226})
  const {box,cyl,turned,bar,lamp}=r
  const z=-.512
  box(0,.672,z,1.309,.118,.349,0x432926,'grain')
  box(0,.742,z,1.378,.037,.372,oak,'grain')
  for(const s of [-1,1]){
    turned(s*.536,0,z,[[0,.049],[.182,.031],[.448,.042],[.489,.062],[.608,.052]],oak)
    cyl(s*.451,.781,z,.093,.041,brass,12)
    cyl(s*.451,.951,z,.016,.338,brass)
    turned(s*.451,1.106,z,[[0,.168,.168,.051],[.232,.098,.098,.074]],0xffda9b,22,'ribbing',3.11)
    cyl(s*.451,1.343,z,.036,.027,brass)
    lamp(s*.451,1.042,z,.44)
    glass(r,s*.147,.761,z-.033,s===1)
    bar([s*1.197,2.559,.052],[s*1.197,2.402,.052],.016,brass)
  }
  r.finish()
}

// Natasha Hodges. Small retail groupings sit in each sash reveal. The
// service stations and swivel chairs continue through to the front shop.
function hairWindows(right){
  const r=room(right,2.489,{name:'Natasha Hodges • retail',level:2.544,height:5.653,
    depth:3.211,width:3.414,seed:647})
  const {place,box,cyl,bar,lamp,turned,h}=r
  for(const s of [-1,1]){
    place(s*.898,0,0,0,()=>{
      box(0,.881,-.181,1.132,.068,.409,0x344655,'grain')
      box(0,.928,-.269,1.101,.052,.173,pine)
      for(let j=0;j<5;j++){
        const x=.121*(j-2)-s*.171,H=.162+.044*sin(j*2.519)
        const z=j%2?-.267:-.126,y=j%2?.955:.916
        const col=[0xd9b77c,0xdbcaba,0x808b89,0x6e7465,bone][j]
        turned(x,y,z,[[0,.039],[H-.03,.042],[H,.027]],col)
        cyl(x,y+H+.019,z,.024,.041,ink)
        box(x,y+H*.48,z+.04,.062,.063,.009,bone)
        box(x,y+H*.517,z+.045,.051,.011,.003,ink)
      }
      plant(r,s*.301,.915,-.127,.469,0xeeeeea)
      for(const [x,z,k] of [[-.211,-1.18,.126],[.188,-1.761,.107]]){
        const y=h-.394+k*.667
        bar([x,h,z],[x,y,z],.008,ink)
        turned(x,y,z,[[-k,.013],[-.62*k,.811*k],[0,k],[.69*k,.767*k],[k,.011]],ivory,11,'plain',4.198)
        lamp(x,y-k-.041,z,.648)
      }
    })
  }
  r.finish()
}
export function swanDetails(left,right){
  diningWindow(left)
  hairWindows(right)
}
