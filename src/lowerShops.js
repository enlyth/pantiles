// The small paired shopfronts beside Coach and Horses Passage. The photographs
// show black glazing bars, shallow steps, tall doors and an opal lamp at each
// door. The individual kilims and framed landscapes are original illustrations.
import * as T from 'three'
import {box,bar,cyl,place,mesh,group,random,lerp,PI,sin,cos,paint} from './core.js'
import {roomMesh} from './shopRoomsMesh.js'
import {cabinet,chair,fabric,pendant,picture,plant,spots,vase} from './shopRooms.js'
import {painting} from './shopRoomsAtlas.js'
import {artwork,plate,caption,iron,brass,dark,ivory} from './masonry.js'

const reds=['#731d15','#bd482f','#e4c596','#1c2c38','#b98b49','#485858']
const indigo=['#10232e','#1e4652','#e2cfa5','#913022','#d1a95e','#783432']
function litImage(w,h,draw){
  const m=artwork(w,h,draw)
  m.emissiveMap=m.map
  m.emissive.setRGB(.68,.57,.45)
  m.emissiveIntensity=.89
  m.userData.light='display'
  return m
}
function textile(palette,seed){
  const rand=random(seed+1490)
  return litImage(512,896,(c,w,h)=>{
    const fill=(x,y,a,b,i)=>{c.fillStyle=palette[i];c.fillRect(x,y,a,b)}
    function medallion(x,y,r,i,shape=0){
      const n=shape?16:4
      c.beginPath()
      for(let j=0;j<n;j++){
        const a=2*PI*j/n,R=j%2?r*(shape?.67:1):r
        c.lineTo(x+R*cos(a),y+R*sin(a))
      }
      c.closePath();c.fillStyle=palette[i];c.fill()
    }
    function flower(x,y,r,color){
      medallion(x,y,r,color,1)
      medallion(x,y,r*.55,0)
      medallion(x,y,r*.31,4)
      fill(x-r*.08,y-r*.08,r*.16,r*.16,3)
    }
    const bands=[0,4,3,1,2,0,4,3,2,3,4,0,2,5,2,0]
    const edges=[0,6,9,20,23,26,32,35,70,73,76,79,82,85,96,99]
    for(const [j,d] of edges.entries())fill(d,d,w-2*d,h-2*d,bands[j])
    for(let k=0;k<2;k++){
      c.save()
      if(k){c.translate(w,h);c.rotate(PI)}
      for(let j=0;j<w-24;j+=12){
        medallion(j+14,14,5,j%24?4:2)
        if(j>77&&j<w-90)medallion(j+14,90,4,0)
      }
      for(let j=0;j<h-24;j+=12){
        medallion(14,j+14,5,j%24?4:2)
        if(j>77&&j<h-90)medallion(90,j+14,4,0)
      }
      for(let j=0;j<13;j++){
        const x=52+34*j
        flower(x,52,14,j%2?5:0)
        medallion(x+17,52,5,4)
      }
      for(let j=1;j<23;j++){
        const y=52+j*34.4
        flower(52,y,14,j%2?0:5);medallion(52,y+17,6,4)
      }
      c.restore()
    }
    c.save();c.beginPath();c.rect(99,99,w-198,h-198);c.clip()
    const rows=seed===0?5:7,d=(w-198)/rows
    for(let j=-9;j<25;j++)for(let i=0;i<rows;i++){
      const x=99+d*(i+.5),y=99+d*(j+.5)
      const color=[3,1,2,0,5,1,0,2,0][(i-j+36)%9]
      if(seed===1)fill(x-d*.51,y-d*.51,d+1,d+1,color)
      medallion(x,y,d*.45,seed===1?color===2?3:2:4)
      medallion(x,y,d*.4,color===0?3:0)
      flower(x,y,d*.32,color===2?1:2)
      medallion(x-d/2,y-d/2,d*.15,color===2?4:5)
    }
    if(seed!==1)for(let j=-1;j<=1;j++){
      const x=w/2,y=h/2+j*213
      medallion(x,y,126,2,1);medallion(x,y,119,1,1);medallion(x,y,110,3,1)
      for(let i=0;i<8;i++){
        const a=PI*i/4
        flower(x+64*cos(a),y+64*sin(a),23,i%2?4:2)
      }
      flower(x,y,49,1);flower(x,y,25,2)
    }
    c.restore()
    for(let y=0;y<h;y+=2){
      c.fillStyle='rgba(20,8,2,'+(.07+rand()*.18)+')';c.fillRect(0,y,w,1.08)
    }
    for(let k=0;k<34000;k++){
      c.fillStyle=k%2?'#220c0638':'#fff2ca2e'
      c.fillRect(w*rand(),h*rand(),1+rand(),1+rand()*2)
    }
    const grad=c.createLinearGradient(0,0,w,0)
    for(let j=0;j<23;j++)grad.addColorStop(j/22,'rgba(20,8,2,'+(.09+.083*cos(.92*j)+rand()*.1)+')')
    c.fillStyle=grad;c.fillRect(0,0,w,h)
  })
}
function view(seed){
  const rand=random(seed*541+20)
  return litImage(512,344,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    const color=seed===1?['#b5b8b9','#f6c49a','#a49171','#60492b']:['#6e99b3','#d9dfd8','#8f9f8a','#193c38']
    for(const [j,t] of [0,.46,.62,1].entries())g.addColorStop(t,color[j])
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let k=0;k<125;k++){
      const u=rand()*w,y=25+rand()*92
      c.fillStyle='#f6ebcc22'
      c.beginPath();c.ellipse(u,y,20+rand()*66,rand()*11,0,0,2*PI);c.fill()
    }
    for(let j=0;j<6;j++){
      let y=0
      for(let x=0;x<w;x+=2){
        y=y*.93+(rand()-.5)*3
        const t=141+23*j+sin(j*2+x*.012)*24+cos(x*.031+j*2.3)*6+y
        c.fillStyle=['#7a8790','#71847e','#566e68','#53603f','#8b8055','#283c38'][j]
        c.fillRect(x,t,2.1,159)
        if(rand()<.04&&j>0){
          c.fillStyle='#344535'
          c.beginPath();c.ellipse(x,t,4+j,9+rand()*j*6,0,0,2*PI);c.fill()
        }
      }
    }
    for(let i=0;i<29000;i++){
      c.fillStyle=i%2?'#2c2e2952':'#ffe8c72e'
      c.fillRect(rand()*w,rand()*h,rand()*7,rand()*2)
    }
  })
}
const glass=new T.MeshStandardMaterial({color:0x698591,metalness:.49,roughness:.093,opacity:.226,transparent:true,depthWrite:false})
const grey=paint(0x4d575b,.57)
const timber=0x694634,gilt=0xc7995c,ebony=0x2b2929,linen=0xfff7db

// A door and its bay look into the same room. Keep the masonry reveals
// shallow enough that the end walls are visible even looking along the street.
function casework(g,w,h,edge){
  for(const s of [-1,1]){
    box(g,edge,s*(w/2-.041),h/2,-.09,.082,h,.149)
    box(g,edge,0,h/2+s*(h/2-.045),-.095,w-.164,.09,.135)
    box(g,edge,s*w/2,h/2,-.18,.038,h+.045,.094)
    box(g,edge,0,h/2+s*h/2,-.18,w+.035,.042,.094)
  }
  plate(g,glass,0,h/2,-.117,w-.126,h-.119)
}

function displayRoom(shop,carpets){
  const x=carpets?6.749:2.302
  const g=place(shop,group(),x,0,0)
  const r=roomMesh(g,{name:carpets?'Fine Oriental Carpets':'The Pantiles Gallery',
    width:carpets?4.36:4.43,depth:5.18,level:.455,height:3.347,
    panel:carpets?0x744532:0x304742,seed:carpets?983:1252})
  const {B,L,R,h,width:w,depth:d}=r
  r.plane(0,0,B*.5,w,d,carpets?0x977455:0xc49e71,'boards',PI/2,.275)
  r.plane(0,h,B*.5,w,d,0xe5dbce,'plaster',-PI/2,.45)
  function lining(span){
    r.plane(0,h*.5,0,span,h,carpets?0xe0c799:0xf5f0e9,'plaster',0,.333)
    r.box(0,.091,.026,span,.178,.05,carpets?timber:0xd4ccbb)
    r.box(0,h-.059,.034,span,.117,.069,carpets?timber:0xe3dbcc)
    r.box(0,h-.131,.042,span,.041,.092,carpets?0x855d42:0xf2e9d8)
    r.box(0,h-.47,.021,span,.056,.047,carpets?timber:0xddd0bc)
  }
  r.place(0,0,B,0,()=>lining(w))
  for(const s of [-1,1])r.place(s*R,0,B*.5,-s*PI*.5,()=>lining(d))
  spots(r,L+.35,R-.35,-.631,3)
  spots(r,L+.28,R-.28,-4.33,3)
  if(carpets)rugs(r,place(g,group(),0,r.level,0))
  else gallery(r,place(g,group(),0,r.level,0))
  r.finish()
}

// A patinated bronze loop with a triangular cross-section on a drilled
// limestone block. The hole gives a moving view of the gallery behind it.
function bronze(r,x,y,z,k){
  r.place(x,y,z,-.42,()=>{
    r.box(0,.029,0,.315,.058,.227,ebony)
    r.cyl(0,.114,0,.022,.117,gilt)
    const v=(i,j)=>{
      const a=i*PI/14,b=j*2*PI/3+a
      const w=(.071+.028*cos(2*a))*cos(b),h=.317*k
      return [(h*.68+w)*sin(a)+.09*sin(a)**2,h+.19-(h+w)*cos(a),
        .139*sin(a)+.072*sin(b)]
    }
    const A=new T.Vector3(),B=new T.Vector3(),P=new T.Vector3()
    for(let i=0;i<28;i++)for(let j=0;j<3;j++){
      const p=v(i,j),q=v(i+1,j),t=v(i,j+1)
      P.fromArray(p)
      const n=A.fromArray(q).sub(P).cross(B.fromArray(t).sub(P)).normalize()
      r.quad(p,q,v(i+1,j+1),t,n.toArray(),j===2?0x604429:j?0x5c8b7b:0x6c593e)
    }
  })
}
// A pot of arching leaves in the window, separate from the taller and
// coarser planting at the back. Each blade folds down its centre rib.
function palm(r,x,z){
  r.place(x,0,z,0,()=>{
    r.turned(0,0,0,[[0,.127],[.299,.184],[.32,.198],[.366,.198]],0x90633d,13,'weave')
    r.cyl(0,.368,0,.164,.005,0x31291d,12)
    for(let k=0;k<23;k++){
      const y=.771+.531*r.rnd(),w=.027+.027*r.rnd(),d=.215+.113*r.rnd()
      const color=r.pick([0x5b7b4a,0x557440,0x33533b,0x667d45])
      r.place(0,0,0,2.4*k,()=>{
        const p=(u,t)=>[u*w*sin(PI*t),lerp(.368,y,t)+.197*sin(PI*t)-.018*Math.abs(u),
          .021+t*t*d]
        for(const s of [-1,1])for(let i=0;i<4;i++){
          const a=i/4,b=(i+1)/4
          const A=p(s,a),B=p(0,a),C=p(0,b),D=p(s,b)
          r.quad(A,B,C,D,[.192*s,.7,.68],color)
          r.quad(A,D,C,B,[-.192*s,.7,-.68],color)
        }
      })
    }
  })
}

function gallery(r,g){
  const {box,bar,plane,shade}=r
  // Works on paper at the front use the finer grained original canvases.
  // Oil paintings on the back and side walls share the stockroom atlas.
  function easel(x,y,z,a,w,id){
    const h=w*.769
    const note=place(g,group(),x,y,z,a)
    plate(note,view(id),0,0,.057,w*.775,w*.521)
    r.place(x,y,z,a,()=>{
      const finish=id===1?ebony:gilt
      box(0,0,0,w,h,.078,finish,'grain')
      box(0,0,.04,w-.041,h-.041,.012,0x594639)
      box(0,0,.047,w-.058,h-.058,.008,linen)
      const base=-h*.5-.022
      box(0,base,.016,w*.83,.045,.145,timber,'grain')
      box(0,h*.5+.021,.009,.164,.044,.141,timber)
      box(0,.093,-.069,.052,h+.347,.061,timber)
      for(const s of [-1,1]){
        bar([.31*s*w,-y,-.042],[.083*s*w,h*.41,-.069],.036,timber,4)
        bar([.31*s*w,base-.021,.011],[.31*s*w,base+.019,.084],.007,gilt)
      }
      bar([0,-y,-.457],[0,h*.32,-.09],.032,timber,4)
      box(0,base-.127,-.048,w*.57,.049,.043,timber)
      box(0,base-.004,.093,.129,.048,.005,linen)
      for(let k=0;k<2;k++)plane(-.01,.004+base-.013*k,.098,k?.059:.083,.006,0x59534c)
      shade(0,-.155,.75,.644)
    })
  }
  easel(-1.199,1.362,-.825,.143,1.177,0)
  easel(.076,.819,-1.853,-.296,.783,1)
  picture(r,.312,1.603,-5.105,1.443,1.148,painting(6),timber)
  for(const s of [-1,1]){
    r.place(s*r.R,0,-2.664,-s*PI/2,()=>{
      for(let i=-1;i<2;i++){
        const x=i*1.31
        picture(r,x,1.606,.064,1.029,i===0?1.132:.914,painting(3+i+s),i?timber:ebony)
        box(x+.428,1.018,.019,.162,.067,.023,linen)
      }
      spots(r,-1.725,1.725,.531,3)
    })
    picture(r,.295+s*1.347,1.651,-5.103,.867,1.066,painting(s<0?5:1),ebony)
  }
  function plinth(x,z,h){
    shade(x,z,.618,.61)
    box(x,h/2,z,.448,h,.448,0xe7dfce,'plaster')
    box(x,h-.128,z+.231,.126,.044,.009,0xf9f5ef)
    for(let k=0;k<2;k++)plane(x-.008,h-.121-.014*k,z+.238,k?.057:.079,.005,0x59534c)
    box(x,.053,z,.423,.106,.472,0xbcb19e)
    box(x,h+.013,z,.47,.027,.466,linen)
  }
  plinth(.202,-.575,1.041)
  bronze(r,.202,1.068,-.575,1.08)
  plinth(-1.373,-3.392,.844)
  vase(r,-1.373,.871,-3.392,.728,0x558c99)
  // Drawers for unframed work, a small collection of catalogues and a till.
  cabinet(r,1.229,0,-3.601,1.735,.893,.693,0x354341,0xb58357)
  chair(r,1.407,-4.441,.092,0x527669)
  box(1.358,.946,-3.704,.261,.032,.177,ebony)
  box(1.358,1.041,-3.704,.068,.227,.058,ebony)
  box(1.358,1.217,-3.704,.474,.302,.036,ebony)
  for(let i=0;i<4;i++){
    box(.682+.018*cos(i),.932+.041*i,-3.543,.344,.037,.255,i%2?0x3d2720:0xf1eee7)
    plane(.682+.018*cos(i),.951+.041*i,-3.543,.296,.237,linen,painting(4),PI*.5)
  }
  plant(r,1.866,.919,-3.566,.494,0x73553a)
  plant(r,-1.797,0,-1.766,1.172,0x383b31)
  // A deep oak flip-through rack for prints, facing the door.
  r.place(1.764,0,-1.755,-PI/2,()=>{
    for(const s of [-1,1]){
      box(s*.439,.463,0,.034,.922,.471,timber,'grain')
      box(0,.678,s*.208,.895,.126,.059,timber,'grain')
    }
    for(let i=0;i<6;i++)box(.021*sin(i),.847,.16-.062*i,.722,.466+.041*i,.045,i%2?linen:0xd2bd97)
    plane(0,.915,.186,.523,.264,linen,painting(2))
    shade(0,0,.975,.481)
  })
  r.lamp(-.936,1.97,-.304,.458)
}

function folded(g,mat,w,h,x,y,z){
  const geo=new T.PlaneGeometry(w,h,32,12)
  const p=geo.attributes.position
  for(let i=0;i<p.count;i++){
    const u=p.getX(i)/w,b=p.getY(i)/h+.5
    p.setZ(i,.033*sin(19*u+2*b)*(.93-b*.58)+.01*cos(43*u-1.6*b))
    p.setY(i,p.getY(i)-.025*(1-4*u*u)*(1-b))
  }
  geo.computeVertexNormals()
  mesh(g,geo,mat,x,y,z)
  for(let i=0;i<w*35;i++){
    const u=i/(w*35)-.5
    const Y=y-h/2-.025*(1-4*u*u)
    bar(g,0xbda987,[x+w*u,Y+.013,z+.03*sin(19*u)],[x+w*u+.004,Y-.053+.009*sin(i),z+.03*sin(19*u)],.004,4)
  }
}
// Rolls and folded stacks are wrapped in the actual carpet patterns. The
// front of a roll leans with the cloth, including the open core at the top.
function rugs(r,g){
  const cloth=[textile(reds,0),textile(reds,1),textile(indigo,2)]
  const {box,bar,cyl:post,shade}=r
  function roll(x,y,z,h,a,j){
    const f=place(g,group(),x,y,z,0)
    f.rotation.z=.071*cos(9*j)
    cyl(f,cloth[j%3],0,h*.5,0,a,a,h,13)
    cyl(f,0xb6976a,0,h+.002,0,a*.89,a*.91,.009,12)
    cyl(f,0x4c382e,0,h+.008,0,a*.39,a*.405,.013,12)
    const u=x-h*sin(f.rotation.z)*.62
    post(u,y+h*.62,z,a+.003,.027,0xb79a67,13)
    box(u,y+h*.60,z+a+.007,.078,.123,.009,linen)
    post(u,y+h*.6+.051,z+a+.011,.005,.009,ebony)
    for(let k=0;k<3;k++)r.plane(u-.004,y+h*.60+.016-.019*k,z+a+.013,k?.037:.059,.006,0x59534c)
  }
  function stack(x,y,z,w,n){
    const H=.081
    shade(x,z,w,.67)
    for(let j=0;j<n;j++){
      const dx=x+.021*sin(12*j),dz=z+.01*cos(7*j),a=w+.021*cos(j),b=y+j*H
      fabric(r,dx,b,dz,a,H,.648,[0x7c2919,0x955132,0x233744][j%3])
      const face=plate(g,cloth[(j+1)%3],dx,b+.041,dz+.324,a*.866,.073)
      const strip=new T.PlaneGeometry(1,1),uv=strip.attributes.uv
      for(let k=0;k<4;k++)uv.setY(k,.044+.11*(j%3)+uv.getY(k)*.052)
      face.geometry=strip
    }
    plate(g,cloth[(n+1)%3],x,y+n*H+.004,z,w*.926,.568).rotation.x=-PI/2
  }
  function rail(x,z,angle,w,top,H,id,free=false){
    const p=place(g,group(),x,0,z,angle)
    r.place(x,0,z,angle,()=>{
      for(const s of [-1,1]){
        const a=s*(w/2+.061)
        post(a,top,.012,.044,.068,gilt)
        if(free){
          box(a,top*.5,0,.061,top,.058,timber)
          box(a,.034,0,.098,.064,.571,timber)
        }else box(a,top,-.074,.056,.047,.182,timber)
      }
      bar([-w/2-.102,top,0],[w/2+.102,top,0],.022,gilt,7)
      for(let j=0;j<6;j++)box((j/5-.5)*w*.938,top-.03,.011,.032,.087,.038,0xad8950)
    })
    folded(p,cloth[id],w,H,0,top-H/2-.044,.018)
  }
  rail(-1.292,-5.002,0,1.209,2.418,2.013,2)
  rail(.034,-5.002,0,1.037,2.418,1.857,1)
  rail(1.261,-5.002,0,1.04,2.418,2.047,0)
  rail(2.017,-3.236,-PI/2,1.47,2.412,1.926,1)
  rail(-2.024,-1.821,PI/2,1.339,2.412,1.986,0)
  rail(1.342,-1.213,-.311,1.125,2.034,1.531,2,true)
  // A low timber dais spanning most of the sill, with stacked and strapped
  // examples in front of the freestanding brass pole.
  box(.642,.189,-.653,2.492,.377,.815,timber,'grain')
  box(.642,.386,-.653,2.525,.043,.836,0x996043,'grain')
  stack(1.173,.408,-.618,1.078,6)
  for(let j=0;j<4;j++)roll(-.384+j*.281,.409,-.565+.064*sin(j*9),.702+(j+2)%4*.181,.102+.017*(j%2),j)
  for(let j=0;j<3;j++)roll(1.925,0,-1.677-j*.327,1.207+j*.221,.121,j+2)
  stack(.679,0,-3.692,1.156,9)
  stack(1.369,0,-2.821,.941,4)
  plate(g,cloth[1],-.535,.008,-2.063,1.199,2.051).rotation.x=-PI/2
  // Stitch charts near the shop door and the last rug pole.
  for(const side of [-1,1])r.place(side*2.117,1.668,side<0?-.623:-.731,-side*PI/2,()=>{
    box(0,0,0,.613,.65,.048,timber)
    r.plane(0,0,.028,.572,.611,linen)
    for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++)
      r.plane(.094*j,.075*i,.032,.082,.059,r.pick([0x914733,0xba8c55,0x293846,0xab6146,0x5b6451]),'weave')
  })
  // Repair bench with scissors, towels, bobbins and a task light.
  cabinet(r,-1.052,0,-3.639,1.939,.896,.753,0x5b4233,0x996043)
  chair(r,-1.203,-4.423,.137,0x806746)
  plate(g,cloth[0],-.726,.924,-3.631,.929,.571).rotation.x=-PI/2
  for(let j=0;j<7;j++){
    const x=-1.895+j%4*.117,z=-3.522-.154*Math.floor(j/4),H=j%2?.101:.158
    post(x,.932+H/2,z,.039,H,[0xab3522,0xc59344,0x333c43,linen][j%4])
    post(x,.939+H,z,.049,.012,timber)
    post(x,.951+H,z,.011,.016,gilt)
  }
  for(const s of [-1,1]){
    post(-.897,.935,-3.58+.029*s,.025,.012,ebony,8)
    bar([-.89,.935,-3.58+.029*s],[-.724,.935,-3.58-.017*s],.007,0xa0b1b6)
  }
  post(-.274,.953,-3.841,.095,.066,ebony)
  bar([-.274,.973,-3.841],[-.274,1.454,-3.841],.017,gilt)
  bar([-.274,1.422,-3.841],[-.641,1.458,-3.554],.019,gilt)
  r.turned(-.641,1.38,-3.554,[[0,.129],[.086,.082],[.116,.031]],0x295043,12)
  post(-.641,1.368,-3.554,.076,.032,linen,10,5)
  r.lamp(-.641,1.344,-3.554,.396)
  pendant(r,.261,-2.471,2.269,'brass',1.25)
  palm(r,-1.784,-.518)
}

function shopWindow(shop,x,y,w,h,antique){
  const g=place(shop,group(),x,y,0)
  const edge=antique?iron:grey
  casework(g,w,h,edge)
  for(let i=1;i<7;i++)box(g,edge,w*(i/7-.5),h/2,-.077,.029,h-.08,.058)
  for(let i=1;i<5;i++)box(g,edge,0,h*i/5,-.079,w-.089,i===2?.04:.029,.063)
  box(g,ivory,0,-.021,-.038,w+.106,.066,.257)
  caption(g,antique?'Handwoven':'Watercolours',-.09,.259,-.145,.232,.087,'#ebe1cc','#181818',{style:'italic',size:.58})
}
function shopDoor(shop,x,h,antique){
  const g=place(shop,group(),x,.452,0)
  const edge=antique?dark:grey
  casework(g,1.09,h,edge)
  for(const s of [-1,1]){
    box(g,ivory,s*.523,1.226,.004,.088,2.563,.12)
    box(g,edge,s*.446,1.224,-.075,.088,2.43,.127)
  }
  for(const y of [.47,2.172])box(g,edge,0,y,-.069,.879,.118,.121)
  box(g,edge,0,.26,-.046,.886,.377,.085)
  box(g,edge,0,.274,.004,.712,.245,.027)
  box(g,brass,0,.349,.027,.321,.053,.021)
  box(g,edge,0,2.324,-.074,.037,.318,.063)
  bar(g,brass,[.343,.934,-.016],[.343,1.403,-.016],.017)
  for(const y of [.934,1.403])bar(g,brass,[.343,y,-.072],[.343,y,-.016],.019)
  bar(g,brass,[-.185,1.49,-.087],[0,1.73,-.071],.003)
  bar(g,brass,[.185,1.49,-.087],[0,1.73,-.071],.003)
  caption(g,antique?'ORIENTAL CARPETS':'THE GALLERY',0,1.445,-.061,.435,.153,'#263237','#fff3d4',{size:.42})
  const lamp=new T.MeshStandardMaterial({color:0xd5bd8e,roughness:.41,emissive:0xffc067})
  lamp.userData.light='sconce'
  const a=antique?.573:-.573
  box(g,iron,a,2.38,.085,.134,.197,.158)
  cyl(g,lamp,a,2.345,.185,.068,.071,.14,12)
  cyl(g,iron,a,2.418,.185,.085,.076,.055,12)
  cyl(g,iron,a,2.269,.185,.075,.076,.017,12)
}
export function lowerShops(shop){
  displayRoom(shop,false)
  displayRoom(shop,true)
  shopWindow(shop,1.65,.82,2.58,2.17,false)
  shopWindow(shop,7.36,.811,2.693,2.182,true)
  shopDoor(shop,3.903,2.544,false);shopDoor(shop,5.203,2.55,true)
}
