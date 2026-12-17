// The octagonal auction hall is part of a two-storey car park. The café opens
// on the higher deck, one flight above Sussex Mews. See data/geo/auction.md.
import * as T from 'three'
import {bar,box,cyl,group,mesh,paint,pbr,place,PI,hypot,cos,sin,lerp} from './core.js'
import {ground,hit,disc,upper} from './ground.js'
import {auctionSteps,garageRamp,lindenSteps,diagonal} from './grades.js'
import {roomMesh} from './shopRoomsMesh.js'
import {board} from './shopRoomsAtlas.js'
import {cabinet,chair,plant,vase} from './shopRooms.js'
import {cafe,menu,planter} from './furniture.js'

const black=0x222526,cream=0xe8ddbf,forest=0x344a3c
const wood=pbr('weathered_planks',0xd2b090,.37)
const glass=new T.MeshStandardMaterial({color:0x96b4bb,roughness:.114,metalness:.561,
  opacity:.199,transparent:true,depthWrite:false,envMapIntensity:1.07})
const lamp=new T.MeshStandardMaterial({color:0xffe7a6,roughness:.45})
lamp.userData.light='street'

// Two medallions, venue menu, low-level wayfinding and car park
// notices share one alpha-tested canvas. The logo lettering is drawn here.
export function auctionSigns(){
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
  canvas.width=1024;canvas.height=1024
  c.textAlign='center';c.textBaseline='middle'
  const white='#f4f0df',ink='#17211e'
  const text=(str,x,y,size,color=white,w=470,f='Arial',weight=700)=>{
    c.fillStyle=color;c.font=weight+' '+size+'px '+f;c.fillText(str,x,y,w)
  }
  const fill=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  for(let j=0;j<2;j++){
    const col=j?'#d59667':white
    c.save();c.translate(j*512+256,256)
    c.strokeStyle=col;c.lineWidth=6
    for(const r of [236,177]){
      c.beginPath();c.arc(0,0,r,0,2*PI)
      if(r===236&&j){c.fillStyle='#763e25';c.fill()}
      c.stroke()
    }
    // The vinyl is transparent between the strokes on the glass.
    c.strokeStyle=col;c.lineWidth=28;c.lineJoin='bevel'
    c.beginPath();c.moveTo(-132,58);c.lineTo(-77,-53);c.lineTo(-25,58)
    c.moveTo(-113,18);c.lineTo(-74,18)
    c.moveTo(17,-54);c.lineTo(17,56);c.moveTo(126,-54);c.lineTo(126,56)
    c.moveTo(46,1);c.lineTo(121,1);c.stroke()
    for(const [str,side,arc] of [['OLD AUCTION HOUSE',-1,2.89],['FOOD HALL',1,1.66]]){
      for(let k=0;k<str.length;k++){
        c.save();c.rotate(-side*arc*(k/(str.length-1)-.5))
        text(str[k],0,side*207,37,col,35,'Georgia',600)
        c.restore()
      }
    }
    c.restore()
  }
  fill(0,512,512,142,ink);fill(6,518,500,130,white);fill(9,521,494,124,ink)
  text('OLD AUCTION HOUSE',256,560,44)
  text('Café   ·   Terrace upstairs',256,608,35,white,445,'Georgia')
  fill(0,818,512,191,'#1f4571');fill(6,824,500,179,white);fill(11,829,490,169,'#1f4571')
  text('Linden Park',256,865,51)
  text('Lower car park',256,916,34)
  text('EXIT  ONLY',256,967,47)
  fill(528,526,478,491,ink);fill(541,538,452,467,white)
  text('Old Auction House',767,590,48,ink,411,'Georgia')
  text('CAFÉ   /   BAR   /   EVENTS',767,648,23,ink)
  fill(631,681,267,3,ink)
  for(const [j,line] of ['Breakfast & lunch','Coffee and pastries','Wine by the glass','Outdoor seating'].entries()){
    text(line,767,741+62*j,35,ink,390,'Georgia',400)
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const mat=new T.MeshStandardMaterial({map,roughness:.69,alphaTest:.48})
  const slots={disc:[0,0,512,512],rust:[512,0,512,512],cafe:[0,512,512,142],
    exit:[0,818,512,191],entry:[0,818,512,123],menu:[528,526,478,491]}
  return (g,id,x,y,z,width,rot=0)=>{
    const [a,b,w,h]=slots[id],geo=new T.PlaneGeometry(width,width*h/w),uv=geo.attributes.uv
    for(let i=0;i<4;i++)uv.setXY(i,(a+1+(w-2)*uv.getX(i))/1024,1-(b+1+(h-2)*(1-uv.getY(i)))/1024)
    return mesh(g,geo,mat,x,y,z,rot)
  }
}

// Retaining walls have horizontal brick courses and individually jointed
// coping stones. Ordinary pavement planters follow the grade in short steps.
function walls(g,{slab,barrier,brick,stone}){
  return (x,z,X,Z,top,depth=.35,foot=-2.21)=>{
    const len=hypot(X-x,Z-z),yaw=-Math.atan2(Z-z,X-x)
    const count=Math.ceil(len/(typeof top==='function'?1.55:2.75))
    for(let j=0;j<count;j++){
      const u=(j+.5)/count,a=lerp(x,X,u),b=lerp(z,Z,u)
      const h=typeof top==='function'?top(a,b):top
      const base=typeof foot==='function'?foot(a,b):foot
      // Sharing an endpoint keeps the stepped brick faces flush. An
      // overlap here makes the two texture origins fight on the verge.
      slab(g,brick,a,(base+h)/2,b,len/count,h-base,depth,yaw)
      slab(g,stone,a,h+.025,b,len/count-.014,.091,depth+.069,yaw,1.9)
    }
    barrier(x,z,X,Z,depth+.06)
  }
}

function shutter(g,x,y,z,w,h,rot){
  const frame=place(g,group(),x,y,z,rot)
  box(frame,0x131b1e,0,h/2,.03,w,h,.13)
  for(let j=0;j<18;j++){
    const s=h/18
    box(frame,0x3c484f,0,s*(j+.5),.103,w-.14,s-.012,.043)
  }
  for(const t of [-1,1])box(frame,black,(w/2-.064)*t,h/2,.153,.128,h+.07,.12)
  box(frame,black,0,h+.098,.148,w+.24,.19,.16)
  for(let j=0;j<10;j++)box(frame,j%2?0x28272a:0xd6a93c,w*((j+.5)/10-.5),h+.096,.236,w/10,.13,.024)
}

function gooseneck(g,x,y){
  const steel=paint(0x333333,.43,.61)
  box(g,black,x,y,.069,.12,.186,.15)
  bar(g,steel,[x,y,.13],[x,y+.15,.24],.019)
  bar(g,steel,[x,y+.15,.24],[x,y+.15,.39],.019)
  bar(g,steel,[x,y+.15,.39],[x,y+.015,.46],.019)
  cyl(g,steel,x,y,.46,.085,.05,.119,8)
  cyl(g,steel,x,y-.091,.46,.167,.061,.09,12)
  cyl(g,lamp,x,y-.143,.46,.106,.127,.046,10)
}
// The octagonal carcass, including its window cuts, shares the survey
// footprint with the outer eaves in west.js. All heights below are relative
// to the raised terrace floor, one storey above the car park exit.
const rail=0x252527,honey=0xa46a3a,oak=0x71462b,aluminium=0xa0b1b6,paper=0xfff7db,brass=0xc7995c
function hallRoom(hall,ring,cx,cz){
  const g=place(hall,group(),cx,0,cz+8.86)
  const r=roomMesh(g,{name:'Old Auction House',width:18.34,depth:17.95,level:.747,
    height:6.43,seed:4073,panel:rail})
  const point=([x,z],h,t)=>[(x-cx)*t,h,(z-cz)*t-8.86]
  const {quad,bar,box}=r
  // A concrete deck under the tables, clipped exactly to the octagon.
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%8]
    const span=hypot(a[0]-b[0],a[1]-b[1])
    const yaw=-Math.atan2(b[1]-a[1],b[0]-a[0])
    const u=(a[0]+b[0])/2-cx,v=(a[1]+b[1])/2-cz
    const up=[0,1,0],down=[-.045*u,-.927,-.045*v]
    for(let j=0;j<13;j++){
      const p=f=>[lerp(a[0],b[0],f/13),lerp(a[1],b[1],f/13)]
      const left=p(j),right=p(j+1)
      for(let k=0;k<15;k++){
        const t=k/15,f=(k+1)/15
        quad(point(left,0,t),point(right,0,t),point(right,0,f),point(left,0,f),
          up,0x75675c,'plaster',.965+.066*r.rnd())
      }
    }
    // Sloping acoustic panels, black radial steels and the white skylight.
    quad(point(a,3.35,1),point(b,3.35,1),point(b,5.52,.436),point(a,5.52,.436),down,0xbcae9a,'plaster')
    quad(point(a,5.45,.43),point(b,5.45,.43),point(b,6.423,.43),point(a,6.423,.43),
      [sin(yaw),0,cos(yaw)],paper,'ribbing',2.8)
    quad(point(a,6.41,.439),point(b,6.41,.439),point(b,8.263,0),point(a,8.263,0),down,0xf6efde,'ribbing',3.3)
    for(const h of [5.472,6.378])bar(point(a,h,.43),point(b,h,.43),.081,rail,4)
    bar(point(a,3.117,.948),point(a,5.415,.422),.164,rail,4)
    bar(point(a,5.453,.426),point(a,6.37,.426),.078,rail,4)
    bar(point(a,6.358,.426),point(a,8.226,0),.083,rail,5)
    const knee=point(a,1.921,.937)
    bar(knee,point(a,3.887,.743),.081,rail,4)
    r.place(u,0,v-8.86,yaw,()=>{
      const wall=(x,y,w,h)=>{
        r.plane(x,y,.384,w,h,0xe8e1d4,'plaster',0,.527)
        for(let j=0;j<15;j++){
          const Y=.231*j+.07
          if(Y<=y-h/2||Y>=y+h/2)continue
          r.plane(x,Y,.389,w,.011,0xb6b1a7)
          for(let k=-6;k<7;k++){
            const X=.61*(k+.5*(j%2))
            if(Math.abs(X-x)>w/2-.021||Y>y+h/2-.231)continue
            r.plane(X,Y+.115,.389,.011,.222,0xd4cdbd)
          }
        }
      }
      if(i===1||i===2){
        const t=i===1?2.835:.947
        for(const s of [-1,1]){
          const w=span/2-t
          wall(s*(t+w/2),1.747,w,3.52)
        }
        wall(0,3.067,t*2,.794)
        if(i===1)box(0,1.332,.403,.302,2.689,.061,rail)
      }else for(const s of [-1,1])wall(s*span/4,1.748,span/2,3.52)
      box(0,3.21,.421,span,.202,.218,rail)
      box(0,3.093,.422,span,.043,.267,rail)
      // Exposed conduit, paired industrial wall heaters and junctions.
      if(i!==1&&i!==2){
        box(0,2.692,.426,span,.034,.037,rail)
        for(const x of [-1.68,1.68]){
          box(x,2.584,.475,.065,.236,.071,rail)
          box(x,2.456,.514,1.582,.123,.187,rail)
        }
        box(0,.084,.414,span,.167,.071,rail)
        if(i===0||i===4){
          box(0,1.642,.445,1.47,.938,.092,rail)
          initials(r,0,1.642,.494,.317,0xd6efff,2.219)
        }
      }
      const X=-span*.5+.232
      box(X,1.59,.484,.196,3.208,.193,rail)
      box(X,.236,.483,.235,.48,.247,rail)
    })
  }
  // Triangular event truss hung below the lantern roof.
  for(const s of [-1,1]){
    for(const yaw of [0,PI/2])r.place(0,0,-8.86,yaw,()=>{
      const z=s*3.617
      bar([-3.617,3.338,z],[3.617,3.338,z],.036,aluminium,6)
      bar([-3.617,3.627,z],[3.617,3.627,z],.036,aluminium,6)
      for(let i=0;i<26;i++)bar([-3.617+.278*i,i%2?3.35:3.61,z],[-3.617+.278*(i+1),i%2?3.61:3.35,z],.014,aluminium,4)
      for(const x of [-3.551,-.117,3.551])bar([x,3.638,z],[x,4.753,z],.018,rail)
      for(const x of [-1.932,1.932]){
        box(x,3.218,z,.134,.24,.193,rail)
        r.cyl(x,3.074,z,.081,.067,0x312d2c,7)
        r.cyl(x,3.035,z,.068,.014,paper,7,3.4)
        r.lamp(x,2.992,z,.464)
      }
    })
  }
  foodCounter(r)
  hallTables(r)
  lanterns(r)
  r.finish()
}

// Cut steel letters sit proud of the reclaimed boards. The same angular
// monogram lights up the small screen above the music corner.
function initials(r,x,y,z,size,tint,gain=1){
  for(const [x0,y0,x1,y1] of [
    [-1.04,-.49,-.538,.49],[-.538,.49,-.059,-.49],[-.821,-.137,-.263,-.137],
    [.132,.491,.132,-.491],[.959,.491,.959,-.491],[.132,-.024,.959,-.024]
  ]){
    const angle=Math.atan2(y1-y0,x1-x0)
    const u=.127*sin(angle),v=.127*cos(angle)
    const p=(a,b)=>[x+a*size,y+b*size,z]
    r.quad(p(x0+u,y0-v),p(x1+u,y1-v),p(x1-u,y1+v),p(x0-u,y0+v),
      [0,0,1],tint,'plain',gain)
  }
}
function foodCounter(r){
  const {box,plane,bar,cyl,turned}=r
  r.place(1.263,0,-8.116,.341,()=>{
    const W=6.21
    r.shade(0,0,W,.91)
    box(0,.523,0,W,1.048,.741,rail)
    for(let i=-20;i<=20;i++)box(.15*i,.543,.392,.147,.956,.072,r.pick([honey,0xb57944,0xb4743f,0x9c5c34]),'grain')
    box(0,.066,.383,W,.121,.102,rail)
    box(0,1.049,0,W+.148,.083,.91,aluminium)
    box(0,1.008,.455,W+.14,.02,.019,paper,'plain',3.46)
    initials(r,.211,.589,.442,.493,0x171616)
    // Timber back bar, bottle shelves and a lit upright drinks chiller.
    box(0,1.374,-2.282,W,2.749,.135,0x473526,'grain')
    cabinet(r,.022,0,-1.917,W-.056,.896,.648,0x594332,honey)
    for(let j=0;j<3;j++){
      const y=.939+.398*j
      box(.236,y,-2.041,2.718,.057,.344,honey,'grain')
      box(.236,y-.035,-1.941,2.641,.014,.07,0xffd08a,'plain',3.571)
      for(let k=-7;k<=7;k++){
        const x=.236+k*.169,H=.216+.116*r.rnd()
        turned(x,y+.037,-2.04,[[0,.048],[.58*H,.048],[.754*H,.02],[H,.02]],r.pick([0x873d28,0x275148,0x976135,0x512325]),5)
        cyl(x,y+.148,-2.04,.051,.082,k%4?paper:0xbd813b,5)
      }
    }
    box(-2.324,1.56,-1.787,1.197,1.206,.516,rail)
    plane(-2.324,1.56,-1.52,1.09,1.084,0xc7dbe3,'plain',0,.371,1.962)
    for(let j=0;j<3;j++){
      const y=1.037+.302*j
      box(-2.324,y,-1.421,1.092,.023,.218,aluminium)
      for(let k=-3;k<=3;k++){
        const x=-2.324+.144*k
        cyl(x,y+.131,-1.416,.059,.231,[0xb13f2f,0xeeb345,0x3d9082][j],6)
        cyl(x,y+.151,-1.416,.061,.046,paper,6)
      }
    }
    box(-2.324,1.559,-1.302,.04,1.088,.056,rail)
    for(const [x,key] of [[2.151,'COFFEE'],[-1.415,'LUNCH']]){
      const z=x>0?-2.1:-2.12,h=x>0?1.384:.795,y=x>0?1.775:2.277,w=x>0?1.084:.793
      box(x,y,z,w,h,.095,oak,'grain')
      plane(x,y,z+.053,w-.041,h-.041,paper,board(key,key==='COFFEE'?
        ['Flat white','Cappuccino','Macchiato','Americano','Mocha','Loose tea']:
        ['Salad','Baguette','Soup','Tart','House wine']))
    }
    // Small pastry case with a fluted cake and bread rolls, in the sight
    // line of the glazed double doors.
    for(const y of [1.135,1.419,1.689])box(-1.628,y,.054,1.578,.045,.606,aluminium)
    for(const x of [-2.38,-.876])for(const z of [-.227,.328])box(x,1.42,z,.031,.554,.028,rail)
    for(const y of [1.152,1.444]){
      cyl(-1.986,y+.062,.101,.21,.124,0xcb893f,10)
      cyl(-1.986,y+.128,.101,.213,.033,paper,10)
      for(let j=0;j<4;j++)turned(-1.461+.145*j,y+.03,.165,[[0,.073,.105],[.067,.066,.099],[.096,.019,.041]],honey,6)
    }
    // Espresso machine, stacked porcelain, taps and cut flowers.
    box(1.836,1.355,.042,.806,.428,.513,aluminium)
    box(1.836,1.373,.307,.699,.257,.066,0x542923)
    initials(r,1.836,1.375,.346,.113,paper)
    for(let k=0;k<4;k++){
      const x=1.535+k*.18
      cyl(x,1.619,.137,.06,.097,paper,8)
      if(k%2)cyl(x,1.707,.137,.06,.091,paper,8)
    }
    for(let k=0;k<3;k++){
      const x=.315+.19*k
      cyl(x,1.329,.01,.032,.481,brass,6)
      bar([x,1.532,.01],[x,1.549,-.168],.023,brass,6)
      cyl(x,1.59,.012,.057,.059,rail,7)
    }
    box(-.33,1.33,.011,.484,.469,.065,oak)
    plane(-.33,1.33,.051,.443,.435,paper,board('BAKED HERE',['Lemon drizzle','Cream scone','Chocolate','Almond tart','Victoria sponge','Carrot cake']))
    for(const x of [-2.733,2.651]){
      vase(r,x,1.095,.115,.392,0x335e56)
      for(let j=0;j<10;j++){
        const a=x+.241*sin(14*j),y=1.771+.131*cos(j*8),z=.121+.158*cos(14*j)
        bar([x,1.411,.115],[a,y,z],.008,0x425938,4)
        turned(a,y,z,[[-.054,.021],[0,.069],[.044,.041]],r.pick([0xc95b62,paper,0xb26a38,0x9d2955]),6)
      }
    }
    for(const x of [-2.641,0,2.641]){
      r.lamp(x,2.33,-1.473,.731)
      r.lamp(x,2.061,.656,.921)
    }
    plant(r,-3.618,0,-1.161,2.038,oak)
    plant(r,3.568,0,-1.166,1.824,rail)
  })
}

function hallTables(r){
  const {box,bar,cyl}=r
  // The tables stay clear of both banks of folding windows and leave a
  // gap along the axis of the door. A few place settings catch the light.
  for(const [i,[x,z,a]] of [[-1.926,-1.683,.131],[1.984,-1.785,-.227],
    [4.621,-2.852,-.233],[6.603,-5.239,-.774],[6.932,-8.569,.226],[2.383,-4.792,.428],
    [-1.872,-4.685,.562],[-4.267,-2.958,-.173],[-5.841,-5.685,.561],[-6.734,-8.483,-.32],
    [-4.506,-8.375,-.818],[4.953,-13.508,.669],[2.043,-14.765,.241]].entries()){
    r.place(x,0,z,a,()=>{
      r.shade(0,0,1.124,.864)
      cyl(0,.052,0,.312,.074,rail,8)
      cyl(0,.393,0,.068,.673,rail,7)
      box(0,.728,0,.971,.061,.784,oak,'grain')
      for(let j=-2;j<=2;j++)box(j*.191,.761,0,.189,.023,.779,honey,'grain',1+.044*j)
      for(const s of [-1,1]){
        chair(r,.708*s,0,-s*1.539+.103*sin(i*14+s),i%2?0x704d35:0x3a493e)
        if(i>=7)continue
        const u=s*.296
        cyl(u,.783,0,.122,.023,paper,10)
        cyl(u,.815,0,.052,.085,paper)
        bar([u,.821,.049],[u,.833,.083],.008,paper)
        bar([u,.833,.083],[u,.792,.047],.008,paper)
      }
      cyl(0,.851,.103,.052,.156,0x354f46,7)
      for(const s of [-1,1]){
        bar([0,.92,.103],[.056*s,1.077,.105],.005,0x30472e,4)
        cyl(.056*s,1.071,.105,.032,.044,i%2?paper:0xcd734b,6)
      }
      box(.036,.822,-.193,.103,.096,.037,rail)
      box(.036,.841,-.193,.088,.121,.022,paper)
    })
  }
  // A small live-music setup against the painted block wall.
  r.place(-3.367,0,-14.704,.484,()=>{
    box(0,.102,0,5.683,.204,2.857,rail)
    box(0,1.642,-1.087,4.538,2.881,.128,0xf3e5cf,'masonry')
    box(-.606,2.081,-.918,1.947,1.18,.092,rail)
    initials(r,-.606,2.081,-.862,.372,0x95d7ff,3.81)
    for(const x of [-2.193,2.201]){
      cyl(x,.89,0,.032,1.381,rail)
      box(x,1.922,0,.491,.766,.414,rail)
      box(x,1.898,.211,.436,.634,.019,0x3a3a3a,'weave')
      for(const s of [-1,1])bar([x,.628,0],[x+s*.296,.209,.192],.024,rail)
    }
    for(const s of [-1,1])bar([-.849+.454*s,.219,.635],[-.849-.454*s,1.031,.635],.028,rail)
    box(-.851,1.081,.648,1.38,.117,.367,0xb83023)
    box(-.851,1.115,.849,1.319,.032,.09,paper)
    for(let k=-15;k<=15;k++)box(-.851+k*.042,1.139,.831,.016,.028,.055,rail)
    for(const x of [.573,1.412]){
      cyl(x,.817,.156,.013,1.243,aluminium)
      bar([x,.997,.156],[x-.513,1.527,-.035],.013,aluminium)
      bar([x-.455,1.539,-.035],[x-.641,1.534,.042],.035,rail)
      for(const s of [-1,1])bar([x,.413,.156],[x+.278*s,.211,.251],.013,aluminium)
    }
    plant(r,1.877,.205,-.616,1.691,rail)
    r.lamp(.163,2.416,.682,1.14)
  })
}

function lanterns(r){
  const colors=[0xe55327,0xe3ba39,0x6eab52,0xdf4556,0x58afae,0xcb557e]
  // Suspended paper lanterns and strings of Edison lamps. Derive each
  // attachment from the cable sag, including the two lines nearest glass.
  for(let j=0;j<4;j++){
    const z=[-2.436,-5.196,-8.719,-12.475][j]
    const w=[5.64,7.885,8.562,7.748][j]
    const cable=i=>[(i/9-1)*w,3.249-.486*sin(i*PI/18),z]
    for(let k=0;k<18;k++){
      const a=cable(k)
      r.bar(a,cable(k+1),.011,rail,4)
      if(!k||k%2===0)continue
      const [x,y]=a
      const fancy=j===1||j===3&&k%4===1
      const b=fancy?.339:.142
      r.cyl(x,y-b*.5,z,.012,b,rail,5)
      if(fancy){
        const t=.172+.129*r.rnd()
        r.turned(x,y-b,z,[[-t,.41*t],[-.57*t,.852*t],[0,t],[.578*t,.84*t],[t,.4*t]],
          colors[((k-1)/2+j)%colors.length],10,'ribbing',2.14)
        r.cyl(x,y-b-t,z,.342*t,.019,rail,7)
      }else{
        r.cyl(x,y-b,z,.031,.053,rail,6)
        r.turned(x,y-b-.071,z,[[-.059,.017],[-.031,.048],[.009,.05],[.05,.021]],0xffda92,7,'plain',9.739)
      }
      if(k%4===1)r.lamp(x,y-b-.077,z,fancy?.416:.519)
    }
  }
}

// Two solid party walls become brick surrounds. Preserve the original
// UV origin on every outward face so the brick courses meet at the joins.
function surround(side,i,ring,slab,brick){
  const a=ring[i],b=ring[i+1],W=hypot(a[0]-b[0],a[1]-b[1])+.09
  const y=i===1?.758:.719,Y=i===1?3.328:3.389,t=i===1?2.827:.954
  function panel(x0,y0,x1,y1){
    const part=slab(side,brick,(x0+x1)/2,(y0+y1)/2,-.185,x1-x0,y1-y0,.37)
    const uv=part.geometry.attributes.uv
    for(let k=16;k<20;k++)uv.setXY(k,uv.getX(k)+(x0+W*.5)/2.8,uv.getY(k)+(y0+2.24)/2.8)
  }
  panel(-W/2,-2.24,W/2,y)
  panel(-W/2,Y,W/2,4.24)
  panel(-W/2,y,-t,Y)
  panel(t,y,W/2,Y)
  if(i===1)panel(-.191,y,.191,Y)
}
function restaurantPane(g,x,y,z,w,h){
  mesh(g,new T.PlaneGeometry(w,h),glass,x,y,z)
}

export function auctionFront(side,i,{brand,slab,brick,metal,steel,sign},ring,cx,cz){
  if(i===1||i===2)surround(side,i,ring,slab,brick)
  // The hall is seen from the lower lane, but the public door and terrace
  // are around the corner on the upper parking level.
  if(i===2){
    hallRoom(side.parent,ring,cx,cz)
    const base=.72
    for(const x of [-1.17,1.17])slab(side,brick,x,2.21,.054,.36,3.36,.16)
    for(const s of [-1,1])box(side,black,.938*s,base+1.33,.043,.096,2.69,.138)
    box(side,black,0,base+2.604,.043,1.97,.173,.138)
    box(side,metal,0,base+.021,-.021,1.964,.058,.357)
    box(side,black,0,base+1.266,.079,.023,2.534,.066)
    for(const s of [-1,1]){
      const x=.45*s
      for(const [y,h] of [[.376,.752],[1.845,.15],[2.455,.19]])slab(side,wood,x,base+y,.105,.89,h,.086,0,1.6)
      for(const t of [-1,1])slab(side,wood,x+t*.385,base+1.556,.105,.12,1.612,.086,0,1.6)
      for(const y of [.51,1.782,2.298])cyl(side,metal,s*.899,base+y,.167,.019,.019,.139,7)
      for(const [y,h] of [[1.26,1.02],[2.14,.44]]){
        restaurantPane(side,x,base+y,.128,.661,h+.014)
        for(const t of [-1,1]){
          box(side,0x4e3124,x+t*.327,base+y,.145,.025,h+.019,.029)
          box(side,0x4e3124,x,base+y+t*h*.5,.145,.665,.025,.029)
        }
        box(side,0x654536,x,base+y,.166,.034,h,.028)
        box(side,0x654536,x,base+y+.126,.169,.66,.039,.034)
      }
      for(const xx of [-.167,.167]){
        box(side,0x714731,x+xx,base+.39,.162,.28,.53,.029)
        slab(side,wood,x+xx,base+.39,.185,.22,.45,.028,0,1.4)
      }
      box(side,metal,s*.084,base+1,.174,.097,.38,.036)
      bar(side,steel,[s*.079,base+.925,.211],[s*.079,base+1.15,.211],.024)
      box(side,black,s*1.71,base+.96,.085,.178,.31,.172)
    }
    slab(side,wood,0,base+2.61,.146,1.965,.136,.138,0,1.5)
    brand(side,'rust',-2.31,2.67,.086,1.42)
    brand(side,'menu',-1.536,1.875,.173,.457)
    for(const x of [-2.38,0])gooseneck(side,x,3.63)
  }else if(i===1){
    for(let j=0;j<2;j++){
      const a=(j-.5)*3.02
      for(const s of [-1,1]){
        box(side,black,a+s*1.264,2.023,.037,.132,2.67,.161)
        box(side,black,a,2.023+s*1.271,.037,2.439,.128,.161)
      }
      box(side,metal,a,.798,-.049,2.458,.071,.327)
      for(let k=-1;k<=1;k++){
        const x=a+.84*k
        restaurantPane(side,x,2.032,.053,.834,2.466)
        brand(side,'disc',x,2.245,.109,.396)
        box(side,metal,x,1.312,.109,.786,.042,.031)
      }
      for(const s of [-1,1])box(side,metal,a+s*.424,2.046,.072,.062,2.468,.092)
      gooseneck(side,a,3.648)
    }
    slab(side,brick,0,2.075,.033,.33,3.69,.166)
  }else if(i===0){
    shutter(side,0,-2.04,.03,3.71,2.31,0)
    sign(side,2,0,2.42,.07,3.44)
    brand(side,'exit',0,.993,.099,1.67)
    for(const x of [-2.02,2.02]){
      slab(side,brick,x,-.01,.106,.39,4.4,.28)
      box(side,0xe4ca71,x,-.9,.254,.176,.188,.014)
    }
    for(const x of [-2.6,0,2.6])gooseneck(side,x,3.47)
  }else if(i===4||i===3){
    const x=i===4?.76:-1.09
    box(side,0x221f1c,x,1.86,.034,1.68,2.38,.07)
    for(const s of [-1,1]){
      box(side,0x474b4c,x+.389*s,1.81,.082,.765,2.12,.034)
      box(side,metal,x+.09*s,1.73,.108,.059,.4,.066)
      box(side,0x283335,x+.389*s,2.53,.108,.521,.354,.021)
    }
    gooseneck(side,x,3.35)
    if(i===4){
      brand(side,'rust',-1.835,2.08,.032,1.72)
      gooseneck(side,-1.835,3.51)
    }
  }else if(i===5){
    gooseneck(side,1.45,3.51)
    box(side,black,1.45,1.66,.034,1.348,2.357,.067)
    slab(side,wood,1.45,1.661,.096,1.271,2.245,.084,0,1.7)
  }else if(i===7){
    // A small service grille below the blind brick panel.
    box(side,black,.48,.183,.032,1.5,.61,.081)
    for(let j=0;j<8;j++)box(side,metal,.48,-.062+j*.069,.079,1.43,.033,.078)
    for(const x of [-1.17,1.17])slab(side,brick,x,1.36,.027,.33,5.18,.17)
  }else {
    for(const x of [-1.37,1.37])slab(side,brick,x,1.31,.025,.31,5.22,.17)
  }
}

function terrace(g,{slab,stone,brand,metal,core,barrier}){
  const hedge=core.clone()
  hedge.vertexColors=false
  hedge.color.set(0xaab79f)
  slab(g,stone,-59.05,.671,70.565,12.49,.111,4.27,0,2.06)
  slab(g,stone,-59.24,.678,67.98,8.16,.103,.975,0,2.06)
  // Square-clipped terrace screens with a central opening aligned on the
  // timber double doors. They are low enough to see the seating over them.
  function screen(x,z,X,Z){
    const n=Math.ceil(hypot(X-x,Z-z)/2.54),step=hypot(X-x,Z-z)/n
    const yaw=-Math.atan2(Z-z,X-x)
    for(let k=0;k<n;k++){
      const t=(k+.5)/n
      const panel=place(g,group(),lerp(x,X,t),.72,lerp(z,Z,t),yaw)
      box(panel,metal,0,.089,0,step-.008,.168,.285)
      slab(panel,hedge,0,.589,0,step-.008,.97,.204,0,1.15)
      mesh(panel,new T.CircleGeometry(.195,28),0x17211e,0,.606,.108)
      brand(panel,'disc',0,.606,.116,.42)
    }
    barrier(x,z,X,Z,.34)
  }
  screen(-65.15,72.49,-60.46,72.49)
  screen(-58.21,72.49,-52.97,72.49)
  screen(-65.15,68.6,-65.15,72.49)
  screen(-52.97,72.49,-52.97,70.34)
  function folded(x,z){
    const pole=place(g,group(),x,.73,z)
    cyl(pole,metal,0,.052,0,.274,.24,.102,10)
    cyl(pole,0x805a3e,0,1.245,0,.027,.023,2.49,9)
    cyl(pole,forest,0,1.783,0,.231,.041,1.29,14)
    cyl(pole,0x465c46,0,1.906,0,.143,.047,.97,10)
    for(let j=0;j<7;j++){
      const t=2*PI*j/7,a=cos(t),b=sin(t)
      bar(pole,0x415847,[.208*a,1.11+.055*cos(t),.208*b],[.032*a,2.394,.032*b],.031,6)
    }
    cyl(pole,0x283e32,0,1.632,0,.181,.169,.081,12)
    cyl(pole,black,0,2.486,0,.03,.024,.083,8)
    disc(x,z,.26)
  }
  for(const [x,z,angle,seed] of [[-63.59,70.4,-.12,5],[-61.24,70.72,.08,17],
    [-57.16,70.51,.24,29],[-54.63,70.04,-.16,41],[-52.41,67.61,.80,14]]){
    place(g,cafe({seed,umbrella:false}),x,x> -52.8?.706:.728,z,angle)
    hit(x,z,1.959,1.04,angle)
  }
  for(const x of [-64.66,-61.09,-57.67,-54.52])folded(x,71.84)
  for(const [i,[x,z]] of [[-60.92,73.13],[-57.78,73.12],[-64.71,69.28],[-51.58,65.78]].entries()){
    place(g,planter({seed:6+2*i}),x,ground(x,z),z)
    disc(x,z,.39)
  }
  place(g,menu({seed:18}),-56.137,.7,73.14,.22)
  hit(-56.137,73.14,.74,.61,.22)
}

function globe(g,x,z){
  const metal=paint(0x213031,.38,.54),y=ground(x,z)
  cyl(g,metal,x,y+1.81,z,.059,.043,3.62,10)
  cyl(g,metal,x,y+.338,z,.103,.094,.676,10)
  for(const h of [.676,3.15,3.5])cyl(g,metal,x,y+h,z,.094,.094,.068,10)
  cyl(g,metal,x,y+3.603,z,.063,.195,.18,12)
  const globe=new T.MeshStandardMaterial({color:0xd4dad8,roughness:.42,metalness:.09})
  globe.userData.light='street'
  mesh(g,new T.SphereGeometry(.229,14,9),globe,x,y+3.781,z)
  cyl(g,metal,x,y+3.78,z,.238,.238,.028,14)
  disc(x,z,.104)
}

function stair(g,wall,{brick,stone,slab,barrier,metal,hedge,brand}){
  const {x,start,count,run,foot,top}=auctionSteps
  const rise=(top-foot)/count,end=start+count*run
  for(let j=0;j<count;j++){
    const h=foot+rise*(j+1)+.025,z=start+run*j
    slab(g,stone,x,h-.133,z+run/2,1.973,.266,run+.008,0,1.89)
    box(g,cream,x,h-.011,z+.012,1.807,.03,.042)
    box(g,0x696457,x,h+.003,z+.052,1.758,.009,.017)
  }
  for(const edge of [-42.43,-40.43]){
    // Brick cheeks, pale coping, and a dark steel handrail that returns
    // at the first and last risers. The underside faces the lower ramp.
    const width=.349,a=start-.28,b=end+.22
    const path=[[a,foot+.97],[start,foot+.97],[end,top+.97],[b,top+.97]]
    for(let j=0;j<=count;j++){
      const z=start+j*run,h=foot+j*rise
      slab(g,brick,edge,(h+.395-2.19)/2,z,width,h+.395+2.19,run+.008)
      slab(g,stone,edge,h+.402,z,width+.06,.095,run-.01)
      if(j%2===0){
        bar(g,metal,[edge,h+.439,z],[edge,h+.973,z],.024)
        cyl(g,metal,edge,h+.459,z,.062,.059,.049,8)
      }
    }
    for(let j=1;j<path.length;j++){
      const [z,y]=path[j-1],[Z,Y]=path[j]
      bar(g,metal,[edge,y,z],[edge,Y,Z],.036)
    }
    for(const [z,h] of [path[0],path.at(-1)])bar(g,metal,[edge,h,z],[edge,h-.13,z],.035)
    barrier(edge,a,edge,b,width+.075)
  }
  slab(g,stone,x,.663,74.58,1.98,.134,1.28,0,1.88)
  wall(-42.43,end+.14,-42.43,74.82,1.68,.385)
  wall(-42.43,68.92,-42.43,start-.13,-.39,.385)
  wall(-40.43,end+.16,-40.43,76.33,1.72,.396)
  wall(-40.43,76.33,-42.23,76.33,1.72,.396)
  wall(-40.43,69.93,-38.26,71.92,-.07,.386)
  hedge(-40.08,70.52,-38.26,72.22,.96,1.15,()=>-.35)
  // The neighbouring ramp disappears below the upper deck. Its entrance
  // barrier also guards the sharp drop alongside the public staircase.
  const {west,east,back,foot:floor}=garageRamp
  const mid=(west+east)/2,span=east-west
  shutter(g,mid,floor,back-.18,span-.38,2.31,PI)
  wall(west,back+.05,east,back+.05,1.78,.41,floor+2.42)
  wall(west,68.67,west,back+.02,1.78,.39)
  const gate=place(g,group(),mid,ground(mid,69.15),69.15,PI)
  const post=span/2-.37,arm=span-.68
  box(gate,0x354952,post,.553,0,.214,1.225,.278)
  box(gate,0xe4ba49,post,1.163,0,.231,.067,.281)
  box(gate,cream,0,.98,.141,arm,.123,.084)
  for(let j=-3;j<=3;j++)box(gate,0xad372f,j*arm/7,.98,.187,arm/14,.12,.012)
  box(gate,metal,0,.741,.188,1.19,.354,.054)
  brand(gate,'entry',0,.741,.217,1.158)
  barrier(west,69.01,east,69.01,.31)
  globe(g,west-.72,72.82)
}

// Access beside the service doors. The first landing extends round the
// chamfer. The metal stair, brick plinth and enclosure stay behind the wall.
function fireEscape(g,{slab,brick,stone,metal}){
  slab(g,brick,-69.21,-.834,63.36,2.32,2.846,10.63)
  slab(g,stone,-69.21,.617,63.36,2.41,.134,10.68)
  slab(g,brick,-65.69,-.834,65.67,4.94,2.846,5.885)
  slab(g,stone,-65.69,.614,65.67,4.96,.134,6.117)
  for(let j=0;j<8;j++){
    const z=55.45+.339*j,y=-.71+.174*j
    slab(g,brick,-69.37,(y-2.21)/2,z,1.68,y+2.21,.35)
    slab(g,stone,-69.37,y+.023,z,1.71,.074,.34)
  }
  const enclosure=paint(0x282c2b,.55,.34)
  for(const [a,b,h,H] of [[55.28,58.01,-.735,.688],[58.01,62.08,.688,.688]]){
    for(const off of [.106,.948])bar(g,metal,[-70.35,h+off,a],[-70.35,H+off,b],.028,6)
    const n=Math.ceil((b-a)/.162)
    for(let j=0;j<=n;j++){
      const y=lerp(h,H,j/n),z=lerp(a,b,j/n)
      cyl(g,enclosure,-70.35,y+.48,z,.016,.016,.97,6)
    }
  }
  const fence=place(g,group(),-71.823,.316,64.38,-PI/2)
  for(let j=-17;j<=17;j++)box(fence,j%2?enclosure:0x2c3230,j*.137,.47,0,.132,1.071,.071)
  for(const h of [.068,.913])box(fence,metal,0,h,.04,4.844,.053,.046)
  box(fence,metal,.694,.471,.072,.081,1.07,.056)
  box(fence,metal,.577,.37,.103,.26,.047,.041)
}

export function auctionYard(g,kit){
  const {hedge,brand,slab,brick,metal,course,sign}=kit,wall=walls(g,kit)
  // The recessed exit apron is visible from the pub. Brick retaining walls
  // break either side of it, as do the kerbs and parking restriction lines.
  wall(-71.84,49.88,-43.79,49.88,-.025,.437)
  wall(-43.79,49.56,-43.79,56.68,-.27,.376)
  // Flare the approach over the full length of the planted verge.
  wall(-43.79,61.76,garageRamp.west,68.67,-.27,.376)
  hedge(-71.64,49.76,-63.82,49.76,1.34,1.46,()=>-.23)
  hedge(-62.89,49.92,-45.72,49.92,1.28,1.21,()=>-.22)
  for(const [x,z,X,Z] of [[-44.53,49.94,-44.53,56.41],[-44.78,62.33,-46.62,67.59]]){
    const depth=hypot(X-x,Z-z)
    const bed=place(g,group(),(x+X)/2,0,(z+Z)/2,Math.atan2(X-x,Z-z))
    slab(bed,brick,0,-1.27,0,1.131,1.657,depth)
    slab(bed,kit.stone,0,-.429,0,1.17,.068,depth+.036,0,1.81)
    box(bed,0x443c34,0,-.388,0,1.016,.025,depth-.18)
  }
  hedge(-44.58,50.3,-44.58,56.01,1.39,1.14,()=>-.54)
  hedge(-44.92,62.73,-46.41,66.99,1.18,1.03,()=>-.52)
  // Paired rails fence off the drop beside the exit ramp.
  for(const z of [56.69,61.76]){
    const heights=[]
    for(let i=0;i<=4;i++){
      const x=-49.99+1.55*i,h=ground(x,z)
      cyl(g,metal,x,h+.527,z,.042,.036,1.162,8)
      heights.push([x,h+1.074,z])
      if(i>0)for(const offset of [0,-.51]){
        const [xa,y0]=heights[i-1]
        bar(g,metal,[xa,y0+offset,z],[x,h+1.074+offset,z],.028)
      }
    }
    hit(-46.87,z,6.21,.139)
  }
  // The side corner, raised forecourt and two outer parapets of the upper deck.
  wall(-71.84,49.56,-71.84,68.67,(x,z)=>ground(x-.4,z)+.91,.44)
  wall(-71.84,68.67,-63.33,68.67,1.69,.361)
  wall(-71.84,68.5,-71.84,73.53,1.69,.414)
  wall(-63.33,68.67,-63.33,67.57,1.69,.335)
  wall(-50.86,63.85,-50.86,68.67,1.74,.402)
  wall(-50.86,68.67,garageRamp.west,68.67,1.78,.36)
  wall(-71.84,78.92,-42.23,78.92,1.65,.393)
  wall(-42.23,78.92,-42.23,76.3,1.72,.371)
  wall(-71.84,78.91,-71.84,77.56,1.62,.384)
  hedge(-71.36,79.47,-42.18,79.47,1.49,1.62,.54)
  // Carry the hedge behind the stairhead and turn it along the landing.
  // The masonry carries these plants above the lower lane on the far side.
  hedge(-42.04,79.64,-41.67,76.98,1.25,1.39,()=>1.38)
  hedge(-41.92,76.96,-39.23,76.89,1.14,1.36,()=>1.38)
  hedge(-71.35,50.13,-71.35,54.78,1.18,1.25,()=>-.36)
  hedge(-71.35,63.04,-71.35,67.96,1.08,1.22,()=>.09)
  for(const x of [-70.1,-67.68,-65.24,-50.38,-47.99]){
    course(g,0xe2d8c2,[[x,69.14],[x,73.82]],0,.082,.015)
  }
  stair(g,wall,kit)
  terrace(g,kit)
  fireEscape(g,kit)
  // A pointer below the hall and wayfinding on the apron.
  sign(g,1,-72.074,-.113,58.51,1.64,-PI/2)
  brand(g,'cafe',-72.095,.963,70.13,1.854,-PI/2)
  brand(g,'cafe',garageRamp.west+.22,.603,71.55,1.92,PI/2)
  for(const x of [-70.42,-67.94,-65.48]){
    slab(g,brick,x,1.003,69.31,2.35,.701,.493)
    hedge(x-1.05,69.31,x+1.05,69.31,.85,.64,.45)
    hit(x,69.31,2.36,.653)
  }
}


// A recessed, lockable timber gate to keep the service passage distinct
// from the public routes. Matching dark wood closes the back of Linden Close.
function timberGate(g,x,z,w,yaw,{metal,barrier,slab}){
  const y=ground(x,z),gate=place(g,group(),x,y,z,yaw)
  const bays=w>3?2:1,step=w/bays
  for(let i=0;i<bays;i++){
    const leaf=place(gate,group(),(i+.5)*step-w/2,0,0)
    const n=Math.ceil((step-.09)/.119)
    box(leaf,0x142322,0,1.02,0,step-.044,2.046,.073)
    for(let j=0;j<n;j++){
      const a=(step-.047)*((j+.5)/n-.5)
      slab(leaf,wood,a,1.042,.046,step/n-.012,2.04,.033,0,1.69)
      box(leaf,0x333e3a,a,1.036,.07,step/n-.026,2.022,.024)
    }
    for(const b of [-1,1])box(leaf,metal,b*(step/2-.047),1.059,.052,.091,2.171,.139)
    for(const h of [.289,1.724,2.064]){
      box(leaf,metal,0,h,.097,step,.079,.076)
      for(const a of [-.36,-.12,.12,.36])box(leaf,0x868171,a*step,h,.144,.027,.027,.024)
    }
    const lock=(i?-.39:.39)*step
    box(leaf,0x63513a,lock,1.011,.103,.146,.238,.058)
    box(leaf,0x28292a,lock,1.019,.146,.045,.067,.031)
    bar(leaf,0xa08758,[lock,1.067,.143],[lock+.134,1.067,.143],.019)
  }
  box(gate,0x272b29,0,2.188,.04,w+.179,.15,.243)
  const dx=w*cos(yaw)/2,dz=-w*sin(yaw)/2
  barrier(x-dx,z-dz,x+dx,z+dz,.267)
}

// Model boundary at the uphill bend. Keep the road visible between the
// posts and the route into the upper car park clear of the chain.
function uphillBoundary(g,{barrier,metal}){
  const x=-85.1,z=78.63,X=-71.83,Z=77.66,n=7
  const post=j=>{
    const a=lerp(x,X,j/n),b=lerp(z,Z,j/n)
    return [a,ground(a,b)+.801,b]
  }
  for(let j=0;j<=n;j++){
    const p=post(j),[a,y,b]=p
    cyl(g,black,a,y-.376,b,.065,.055,.967,10)
    cyl(g,metal,a,y+.078,b,.083,.08,.071,10)
    cyl(g,black,a,y-.705,b,.094,.085,.241,10)
    if(!j)continue
    const q=post(j-1)
    let last=q
    for(let k=1;k<=8;k++){
      const t=k/8,next=q.map((v,i)=>lerp(v,p[i],t))
      next[1]-=.961*t*(1-t)
      bar(g,metal,last,next,.019,5)
      last=next
    }
  }
  barrier(x,z,X,Z,.184)
}

// The court beyond the steps is scenery. Use open metalwork so the edge of
// the walk reads from both levels without screening the fountain or shops.
function potteriesRail(g,{course,stone,barrier},bronze){
  const {left,right,head,foot}=lindenSteps
  const x=-85.098,start=-.31,end=10.89
  const cap=paint(0xb69661,.36,.61)
  const strip=[start,head,foot,5,8.33,end].map(z=>[x,z])
  course(g,stone,strip,0,.29,.138,.289)
  barrier(x,start,x,end,.312)
  // Follow the nosings on the stair side, then the road grade. Each bay
  // has a pair of rails, plumb balusters and a shoe bolted into the kerb.
  const bays=[start+.1,head,foot,4.43,6.06,7.69,9.32,end-.08]
  const point=(z,h)=>[x,ground(left+.04,z)+h,z]
  for(const [i,z] of bays.entries()){
    const base=ground(x,z)+.138,top=point(z,1.026)
    box(g,bronze,x,base,z,.143,.065,.143)
    bar(g,bronze,[x,base,z],top,.042)
    cyl(g,cap,x,top[1]-.059,z,.051,.051,.026,10)
    cyl(g,bronze,x,top[1],z,.056,.056,.054,10)
    cyl(g,cap,x,top[1]+.034,z,.052,.038,.019,10)
    if(!i)continue
    const a=bays[i-1],n=Math.ceil((z-a)/.145)
    const bottom=point(a,.284),last=point(z,.284)
    bar(g,bronze,bottom,last,.019)
    bar(g,bronze,point(a,1.01),point(z,1.01),.033,12)
    for(let j=1;j<n;j++){
      const y=lerp(bottom[1],last[1],j/n)
      box(g,bronze,x,y+.363,lerp(a,z,j/n),.023,.726,.021)
    }
  }
  // The opposite cheek already has a retaining wall and collision strip.
  // Anchor the sloping handrail into the sandstone pier at its lower end.
  const X=right+.07,z=head+.051,Z=diagonal(right)-.28
  const high=ground(right-.04,z)+.987,low=ground(right-.04,Z)+.987
  const base=upper(X)
  cyl(g,bronze,X,base+.023,z,.078,.074,.054)
  bar(g,bronze,[X,base,z],[X,high,z],.037)
  bar(g,bronze,[X,high,z],[X,low,Z],.036,12)
  mesh(g,new T.SphereGeometry(.049,12,8),cap,X,high,z)
  cyl(g,cap,X,low+.011,Z-.024,.065,.065,.032).rotation.x=PI/2
}

export function westEdge(g,kit){
  const {hedge,metal,sign,slab,brick,stone,barrier}=kit,wall=walls(g,kit)
  const level=h=>(x,z)=>ground(x,z)+h
  timberGate(g,-46.764,21.63,1.945,PI,kit)
  // The planted rails pick up the bronze mullions of the Potteries. Retain
  // the clear footway between this set-back frontage and the kerb.
  const bronze=paint(0x493f35,.44,.52)
  potteriesRail(g,kit,bronze)
  for(const [a,b] of [[19.55,23.73],[27.36,31.78]]){
    const n=3,w=(b-a)/n
    for(let j=0;j<n;j++){
      const x=-85.14,z=a+(j+.5)*w,y=ground(x,z)
      box(g,bronze,x,y+.28,z,.655,.592,w-.018)
      box(g,0x272923,x,y+.571,z,.691,.061,w-.013)
      box(g,0x574937,x,y+.593,z,.59,.038,w-.109)
      for(let k=-4;k<=4;k++)box(g,0x524a3b,x+.329,y+.294,z+k*w*.103,.022,.447,.037)
      hit(x,z,.678,w)
    }
    hedge(-85.15,a+.07,-85.15,b-.07,.645,.52,.54)
  }
  for(const [a,b] of [[23.7,27.45],[31.68,33.44]]){
    const x=-85.207
    barrier(x,a,x,b,.147)
    const n=Math.ceil((b-a)/.133)
    for(let j=0;j<=n;j++){
      const z=lerp(a,b,j/n),y=ground(x,z),w=j%7?.027:.061
      box(g,bronze,x,y+.533,z,w,1.05,w)
    }
    for(const h of [.162,1.073])bar(g,bronze,[x,ground(x,a)+h,a],[x,ground(x,b)+h,b],.037)
  }
  wall(-85.12,33.38,-85.12,37.82,level(.48),.449,level(-.28))
  hedge(-85.53,33.36,-85.53,37.56,.931,1.096,.39)
  timberGate(g,-85.22,39.613,3.711,PI/2,kit)
  for(const z of [37.767,41.475]){
    const y=ground(-85.18,z)
    slab(g,brick,-85.18,y+1.06,z,.56,2.48,.566)
    slab(g,stone,-85.18,y+2.296,z,.678,.111,.679)
    box(g,metal,-84.862,y+1.671,z,.102,.37,.159)
    box(g,lamp,-84.795,y+1.69,z,.04,.23,.137)
    hit(-85.18,z,.666,.607)
  }
  wall(-85.15,41.51,-85.15,78.63,level(.85),.435,level(-1.46))
  for(const [a,b,h] of [[41.5,48.1,1.21],[48,56.9,1.69],[56.7,66.8,1.13],[66.5,75.1,1.51],[74.8,79.51,1.25]]){
    hedge(-85.69,a,-85.69,b,1.43,h,.656)
  }
  sign(g,1,-84.899,ground(-85.1,44.04)+.549,44.04,1.71,PI/2)
  uphillBoundary(g,kit)
  // Keep the ascending continuation visible through the barriers. The
  // road bends out of sight behind the retained, wooded bank.
  const bend=[[-80.33,78.9],[-82.12,83.25],[-83.58,86.6],[-85.46,90.29],[-89.52,94.92],[-95.47,99.44]]
  const lane=pbr('asphalt_04',0xb3b6ba,.41)
  kit.course(g,lane,bend,0,8.51,.028,.23)
  for(let i=1;i<bend.length;i++){
    const [x,z]=bend[i-1],[X,Z]=bend[i]
    kit.course(g,0xbebeb5,[[lerp(x,X,.28),lerp(z,Z,.28)],[lerp(x,X,.68),lerp(z,Z,.68)]],0,.11,.066)
  }
  for(const side of [-1,1])kit.course(g,stone,bend,side*4.173,.17,.111,.225)
  wall(-85.15,78.62,-90.4,90.4,level(.97),.39,level(-.74))
  wall(-71.84,77.66,-77.83,84.09,level(1.03),.395,level(-.54))
  wall(-77.83,84.09,-80.14,91.85,level(1.13),.395,level(-.84))
  wall(-80.14,91.85,-89.64,102.8,level(1.25),.395,level(-.84))
  hedge(-72.13,78.73,-77.31,84.24,1.51,1.41,.82)
  hedge(-77.23,84.17,-79.61,92,1.59,1.4,.92)
  hedge(-79.52,92,-89.1,102.69,1.89,2.15,1.05)
  hedge(-85.8,78.71,-90.97,90.41,1.43,1.67,.653)
}
