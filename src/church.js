// View over Nevill Street from the end of the promenade. Survey fit,
// reference photographs and local heights are in data/geo/church.md.
import * as T from 'three'
import {nevillOffset} from './grades.js'
import {pavement as paving} from './paving.js'
import {tree} from './trees.js'
import {clockHands,towerHands} from './liveClock.js'
import {box,cyl,bar,group,place,mesh,buffers,textureFile,paint,pbr,random,lerp,PI,cos,sin} from './core.js'

const trim=paint(0xe9e2d4,.68),stone=paint(0xafa592),lead=paint(0x4b5155,.6,.34)
const iron=paint(0x24252b,.48,.38),gilt=paint(0xd5aa58,.43,.53),soot=paint(0x312d2d)
const solid=pbr('brick_wall_006',0xcaadaa,.61),clay=pbr('grey_roof_01',0xffffff,.91)
const facade=solid.clone()
facade.color.set(0xab9696)
facade.vertexColors=true
clay.color.setRGB(1.218,.632,.498)
const repeat=2.32
const signs=new Map()
function art(id,w,h,draw,roughness=.66){
  if(signs.has(id))return signs.get(id)
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  draw(c.getContext('2d'),w,h)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const m=new T.MeshStandardMaterial({map,roughness})
  signs.set(id,m)
  return m
}
function panel(g,m,x,y,z,w,h){
  mesh(g,new T.PlaneGeometry(w,h),m,x,y,z)
}
function block(g,x,y,z,w,h,d,mat=solid,tile=repeat){
  const b=new T.BoxGeometry(w,h,d),p=b.attributes.position,uv=b.attributes.uv
  for(let i=0;i<p.count;i++){
    const u=x+p.getX(i),v=y+p.getY(i),s=z+p.getZ(i)
    uv.setXY(i,(i<8?s:u)/tile,(i>=8&&i<16?-s:v)/tile)
  }
  return mesh(g,b,mat,x,y,z)
}
function ball(g,m,x,y,z,r){
  mesh(g,new T.SphereGeometry(r,10,6),m,x,y,z)
}

// The western wall has seven round-headed windows. Two are partly
// screened by porches. The south wall has taller transoms in the later bays.
const radius=.782,sill=1.88,spring=5.65
function glass(){
  return art('leadlight',256,768,(ctx,w,h)=>{
    const rand=random(519)
    const g=ctx.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#80684f');g.addColorStop(.41,'#4d4234')
    g.addColorStop(.48,'#272523');g.addColorStop(1,'#343337')
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
    for(let x=0;x<w;x+=w/6)for(let y=h;y>-12;y-=49){
      ctx.fillStyle=rand()>.42?'#ffd67718':'#0e102056'
      ctx.fillRect(x,y-49,w/6,49)
      ctx.strokeStyle='#8c887b';ctx.lineWidth=1.8
      ctx.strokeRect(x,y-49,w/6,49)
    }
  },.34)
}
function windowBay(g,x,type){
  const q=place(g,group(),x,0,0)
  const h=spring-sill
  const shape=new T.Shape()
  shape.moveTo(-radius,sill);shape.lineTo(radius,sill)
  shape.absarc(0,spring,radius,0,PI,false);shape.closePath()
  const geo=new T.ShapeGeometry(shape,12)
  const p=geo.attributes.position,t=geo.attributes.uv
  for(let i=0;i<p.count;i++)t.setXY(i,p.getX(i)/(2*radius)+.5,(p.getY(i)-sill)/(h+radius))
  const pane=glass()
  pane.userData.light='pane1'
  mesh(q,geo,pane,0,0,-.144)
  for(const s of [-1,1]){
    box(q,0x63554b,s*(radius+.027),sill+h/2,-.085,.055,h,.174)
    box(q,trim,s*(radius-.036),sill+h/2,-.072,.082,h,.096)
  }
  box(q,trim,0,sill+h/2,-.079,.084,h,.099)
  box(q,trim,0,sill+.023,-.071,radius*2,.077,.09)
  box(q,stone,0,sill-.056,.019,1.823,.127,.365)
  box(q,soot,0,sill-.129,.065,1.771,.029,.135)
  // Narrow brick voussoirs, white arch moulding and curved Y tracery.
  const edge=new T.TorusGeometry(radius-.033,.042,6,18,PI)
  mesh(q,edge,trim,0,spring,-.066)
  const arch=new T.CylinderGeometry(radius,radius,.167,24,1,true,-PI/2,PI)
  arch.rotateX(PI/2);arch.rotateZ(PI)
  const reveal=paint(0x775445)
  reveal.side=T.DoubleSide
  mesh(q,arch,reveal,0,spring,-.081)
  mesh(q,new T.RingGeometry(radius,radius+.218,29,1,0,PI),stone,0,spring,.012)
  for(let i=0;i<29;i++){
    const a=(i+.5)*PI/29
    const c=[0x894532,0xa95539,0x924332,0xac5c42,0x974831][i%5]
    mesh(q,new T.RingGeometry(radius+.014,radius+.204,3,1,a-.049,.098),c,0,spring,.024)
  }
  if(type===2){
    for(const y of [spring-1.05,spring-.44,spring])box(q,trim,0,y,-.074,1.52,.072,.083)
  }else if(type===1){
    for(const y of [spring-1.05,spring-.44])box(q,trim,0,y,-.074,1.52,.065,.082)
  }
  for(const s of [-1,1]){
    const curve=new T.QuadraticBezierCurve3(new T.Vector3(0,spring,-.073),
      new T.Vector3(s*.064,spring+.38,-.073),new T.Vector3(s*.456,spring+.603,-.073))
    mesh(q,new T.TubeGeometry(curve,7,.045,6,false),trim)
  }
}

// Continuous bond around the actual openings, with baked-in colour
// variation at the base, chimney stains and the older salt marks.
function elevation(g,span,windows,outline,detailed=false){
  const v=[],u=[],c=[],idx=[]
  function vert(x,y){
    const age=.92+.11*sin(x*1.6)*cos(y*.34)+.048*sin(y*1.97+x*.53)
    const shade=age*lerp(.36,1,Math.min(1,Math.max(0,(y-.4)/2.82)))
    const salt=detailed?Math.exp(-(((x-9.1+.293*(y-7))*.95)**2+((y-7)*.36)**2))*.34:0
    v.push(x,y,0);u.push(x/repeat,y/repeat);c.push(shade+salt,shade+salt*1.14,shade+salt*1.21)
  }
  function fill(a,b,h0,h1,k0,k1){
    const n=v.length/3
    vert(a,h0);vert(b,h1);vert(b,k1);vert(a,k0)
    idx.push(n,n+1,n+2,n,n+2,n+3)
  }
  function plain(a,b){
    const n=Math.ceil((b-a)/1.2)
    for(let i=0;i<n;i++){
      const x=lerp(a,b,i/n),X=lerp(a,b,(i+1)/n)
      fill(x,X,-.6,-.6,sill,sill);fill(x,X,sill,sill,6.6,6.6)
    }
  }
  let last=0
  for(let i=0;i<windows.length;i++){
    const x=windows[i]
    plain(last,x-radius)
    fill(x-radius,x+radius,-.6,-.6,sill,sill)
    for(let k=0;k<24;k++){
      const a=PI*k/24,b=PI*(k+1)/24
      fill(x-radius*cos(a),x-radius*cos(b),spring+radius*sin(a),spring+radius*sin(b),6.6,6.6)
    }
    windowBay(g,x,detailed?Math.min(2,i):0)
    last=x+radius
  }
  plain(last,span)
  for(let i=1;i<outline.length;i++){
    const [x,y]=outline[i-1],[X,Y]=outline[i]
    fill(x,X,6.6,6.6,y,Y)
  }
  mesh(g,buffers(v,idx,u,null,c),facade)
}

function roof(g,profile){
  let run=0
  const points=profile.map(([z,y],i)=>{
    if(i)run+=Math.hypot(z-profile[i-1][0],y-profile[i-1][1])
    return [z,y,run]
  })
  for(let i=1;i<points.length;i++){
    const [a,h,s]=points[i-1],[b,k,t]=points[i]
    const v=[0,h,a,0,k,b,20,k,b,20,h,a]
    mesh(g,buffers(v,[0,1,2,0,2,3],[0,s/3.18,0,t/3.18,20/3.18,t/3.18,20/3.18,s/3.18]),clay)
    if(i%2)bar(g,0x744534,[-.01,k,b],[20.01,k,b],.108,8)
    for(const x of [.053,19.948]){
      const w=Math.hypot(b-a,k-h)
      const coping=box(g,0x59504b,x,(h+k)/2+.14,(a+b)/2,.315,.153,w+.109)
      coping.rotation.x=-Math.atan2(k-h,b-a)
      const band=block(g,x,(h+k)/2-.033,(a+b)/2,.219,.271,w+.055)
      band.rotation.x=coping.rotation.x
      if(i%2){
        cyl(g,stone,x,k+.29,b,.161,.119,.199,8)
        ball(g,stone,x,k+.49,b,.139)
      }
    }
  }
}


function porch(g,x){
  const q=place(g,group(),x,0,0)
  block(q,0,1.83,.513,2.964,2.655,1.044)
  for(const s of [-1,1]){
    const a=s*1.213
    block(q,a,1.862,1.158,.539,2.652,.372)
    box(q,stone,a,.711,1.166,.597,.274,.415)
    for(const [y,w,h,d] of [[3.053,.58,.11,.418],[3.168,.62,.066,.46],[3.221,.66,.065,.49]]){
      box(q,0xb9a280,a,y,1.176,w,h,d)
    }
    box(q,iron,s*1.498,2.151,.589,.065,1.064,.481)
    for(const t of [-1,1])box(q,trim,s*1.527,2.151,.589+t*.241,.046,1.064,.057)
    box(q,stone,s*1.531,1.596,.589,.134,.089,.648)
    box(q,0x551219,s*.442,1.754,1.084,.876,2.408,.063)
    for(let j=0;j<3;j++){
      box(q,0x903133,s*.442,.965+j*.76,1.125,.710,.619,.053)
      box(q,0x732428,s*.442,.965+j*.76,1.158,.631,.54,.039)
    }
  }
  box(q,0x611817,0,1.764,1.142,.064,2.386,.085)
  box(q,0x95472f,0,3.006,1.155,2.01,.349,.287)
  box(q,stone,0,3.021,1.31,.251,.398,.123)
  for(const [y,w,h,d,m] of [[3.266,3.138,.116,1.446,0xa89371],[3.44,3.22,.247,1.475,0xbda886],
    [3.595,3.333,.069,1.562,0x8d795f],[3.689,3.416,.117,1.644,0x5c4f3d],[3.783,3.505,.078,1.721,0x443e37]]){
    box(q,m,0,y,d/2,w,h,d)
  }
}
function buttress(g,x){
  block(g,x,1.378,.205,.469,1.78,.689)
  box(g,stone,x,2.313,.242,.508,.137,.663)
  block(g,x,4.157,.193,.407,3.609,.457)
  box(g,stone,x,5.985,.21,.442,.087,.544)
  cyl(g,stone,x,6.199,.214,.35,.022,.418,4).rotation.y=PI/4
}
function rainPipe(g,x,h){
  cyl(g,iron,x,(h+.455)/2,.136,.079,.079,h-.455,8)
  for(let y=.84;y<h;y+=1.46)cyl(g,iron,x,y,.136,.102,.102,.103,8)
  box(g,iron,x,h,.12,.275,.367,.276)
  box(g,iron,x,h+.152,.12,.367,.074,.342)
}
function notice(m,large){
  return art(m,large?768:384,large?254:543,(c,w,h)=>{
    c.fillStyle='#222526';c.fillRect(0,0,w,h)
    c.strokeStyle=c.fillStyle='#e8dfd0';c.lineWidth=2;c.strokeRect(9,9,w-18,h-18)
    c.textAlign='center';c.font=large?'31px Georgia':'21px Georgia'
    c.fillText('THE PARISH CHURCH OF',w/2,large?94:59)
    c.font=large?'bold 46px Georgia':'bold 22px Georgia'
    c.fillText('KING CHARLES THE MARTYR',w/2,large?178:98,w-44)
    if(!large){
      c.font='25px Georgia';c.fillText('SERVICES',w/2,144)
      for(const x of [56,207]){
        c.fillRect(x,177,118,189)
        c.fillStyle='#8e908e'
        for(let i=0;i<16;i++)c.fillRect(x+8,188+i*10,84+13*sin(4*i),2)
        c.fillStyle='#e8dfd0'
      }
      c.font='16px Georgia'
      c.fillText('WE ARE OPEN DURING THE WEEK',w/2,421)
      c.fillText('PLEASE FEEL FREE TO COME IN',w/2,451)
      c.fillText('←   ENTRANCE',w/2,502)
    }
  })
}
function sundial(g){
  const map=art('sundial',384,494,(c,w,h)=>{
    c.fillStyle='#eeeade';c.fillRect(0,0,w,h)
    c.strokeStyle=c.fillStyle='#3d3224';c.lineWidth=4;c.strokeRect(9,9,w-18,h-18)
    c.translate(123,42)
    for(let i=-2;i<11;i++){
      const a=-.343+i*.159
      const d=Math.min(388,(i<1?-90:222)/sin(a))
      c.beginPath();c.moveTo(0,0);c.lineTo(sin(a)*d,cos(a)*d);c.stroke()
      c.font='19px Georgia';c.fillText(String(i+9),sin(a)*(d+12)-7,cos(a)*(d+27))
    }
  })
  box(g,stone,4.47,4.891,.049,1.24,1.576,.114)
  panel(g,map,4.47,4.891,.119,1.195,1.532)
  bar(g,gilt,[4.257,5.53,.14],[4.671,5.017,.696],.021,6)
  bar(g,gilt,[4.671,5.017,.696],[4.777,4.601,.137],.018,6)
  ball(g,gilt,4.257,5.53,.156,.078)
}
function gable(g){
  const q=place(g,group(),0,0,0,-PI/2)
  sundial(q)
  rainPipe(q,8.965,7.277);rainPipe(q,17.09,6.962)
  box(q,iron,4.48,2.192,.09,1.331,1.846,.177)
  panel(q,notice('services',false),4.48,2.192,.194,1.299,1.837)
  for(const x of [3.41,9.626,15.57]){
    box(q,iron,x,2.965,.132,.226,.205,.232).rotation.z=PI*.25
    box(q,stone,x,2.965,.257,.131,.132,.027).rotation.z=PI*.25
  }
  box(q,0x9b9995,4.352,10.168,.038,.513,.107,.073)
  box(q,0x9b9995,4.352,7.826,.038,.63,.124,.073)
  for(const x of [4.167,13.147]){
    for(const s of [-1,1]){
      for(const [offset,y,w] of [[3.91,7.4,.713],[2.445,9.13,.537]]){
        box(q,stone,x+s*offset,y,.027,w,.326,.054)
      }
    }
  }
}
function churchWalls(g){
  const outline=[[0,7.018],[4.194,11.506],[8.766,6.968],[13.145,11.893],[17.517,7.318],[19.811,9.494],[22.277,6.803]]
  const side=place(g,group(),20,0,0,PI)
  elevation(side,20,[1.83,4.608,7.281,10,12.71,15.374,18.192],[[0,7.018],[20,7.018]])
  for(const x of [4.608,15.374])porch(side,x)
  for(const x of [.597,6.045,13.957,19.441])buttress(side,x)
  for(const x of [.161,19.851])rainPipe(side,x,6.583)
  for(const [y,h,d,m] of [[6.624,.075,.172,stone],[6.782,.267,.242,trim],[6.954,.121,.35,trim],[7.034,.072,.426,lead]]){
    box(side,m,10,y,d*.406,19.937,h,d)
  }
  panel(side,notice('nameboard',true),10,1.317,.072,2.29,.747)
  elevation(place(g,group(),0,0,0,-PI/2),22.277,[1.974,6.997,13.38,19.912],outline,true)
  const reverse=outline.slice().reverse().map(([x,y])=>[22.277-x,y])
  elevation(place(g,group(),20,0,22.277,PI/2),22.277,[7.312,12.954,17.281,20.339],reverse,true)
  const back=place(g,group(),0,0,22.277)
  elevation(back,20,[],[[0,6.803],[20,6.803]])
  roof(g,outline)
  gable(g)
}


function clock(){
  return art('dial',512,512,c=>{
    c.translate(256,256)
    c.fillStyle='#161c26';c.fillRect(-256,-256,512,512)
    c.fillStyle=c.strokeStyle='#c9ad72';c.lineWidth=2
    for(const r of [250,235,153]){
      c.beginPath();c.arc(0,0,r,0,2*PI);c.stroke()
    }
    for(let i=0;i<60;i++){
      c.fillRect(-1.5,235,i%5?3:6,15)
      c.rotate(PI/30)
    }
    c.font='64px Georgia';c.textAlign='center'
    for(const i of 'XII I II III IIII V VI VII VIII IX X XI'.split(' ')){
      c.fillText(i,0,-170,81);c.rotate(PI/6)
    }
    c.fillStyle='#e9be57'
    c.beginPath();c.arc(0,0,15,0,2*PI);c.fill()
  },.48)
}
function towerClock(g){
  const dial=mesh(g,new T.CircleGeometry(1.192,48),clock(),0,12.927,1.587)
  const axle=towerHands(dial),gold=paint(0xe9be57,.48)
  function hand(length,w,z){
    // Preserve the arrowheads and proportions of the original 512px dial.
    const outline=[[-w,-39],[w,-39],[w,length-43],[2*w,length-34],[0,length],
      [-2*w,length-34],[-w,length-43]]
    const shape=new T.Shape(outline.map(([x,y])=>new T.Vector2(x,y).multiplyScalar(1.192/256)))
    return mesh(axle,new T.ShapeGeometry(shape),gold,0,0,z)
  }
  clockHands(hand(151,9,.018),hand(221,5,.032))
}
function vane(g){
  cyl(g,iron,0,18.647,0,.028,.022,1.535,6)
  ball(g,gilt,0,18.188,0,.155)
  for(let i=0;i<4;i++){
    const q=place(g,group(),0,18.707,0,.748+i*PI/2)
    box(q,iron,.317,0,0,.625,.045,.032)
    const letter=art('compass'+i,80,80,c=>{
      c.fillStyle='#55402b';c.font='bold 68px Georgia';c.textAlign='center'
      c.fillText('NWSE'[i],40,65)
    })
    letter.transparent=false;letter.alphaTest=.5;letter.side=T.DoubleSide
    panel(q,letter,.535,.091,0,.283,.283)
  }
  const flag=new T.Shape([new T.Vector2(0,0),new T.Vector2(.66,.053),new T.Vector2(.485,.167),
    new T.Vector2(.67,.251),new T.Vector2(0,.245)])
  const bronze=paint(0xb89660,.43,.39)
  mesh(g,new T.ExtrudeGeometry(flag,{depth:.027,bevelEnabled:false}),bronze,0,19.008,0,-.961)
}
function tower(g){
  // The gable nearest the Pantiles carries a single clock. The return
  // towards London Road shows horizontal boards, pilasters and a cornice.
  const q=place(g,group(),1.914,0,13.063,-PI/2)
  const size=3.05
  box(q,0x908a80,0,11.878,0,size-.193,4.899,size-.193)
  for(let i=0;i<4;i++){
    const f=place(q,group(),0,0,0,i*PI/2)
    for(let k=0;k<23;k++){
      const y=9.66+k*.207
      if(i===0&&y>11.59)break
      box(f,trim,0,y,1.498,3.002,.205,.085).rotation.x=-.068
    }
    for(const s of [-1,1]){
      box(f,trim,1.394*s,11.928,1.518,.232,4.811,.158)
      box(f,trim,1.394*s,12.926,1.592,.198,2.59,.071)
      for(const y of [10.826,11.706,14.026]){
        box(f,trim,1.414*s,y,1.556,.305,.085,.24)
      }
    }
    if(i===0){
      // Cut out the dial. A pale square immediately behind its dark
      // face would compete for depth near the far end of the walk.
      const surround=new T.Shape([
        new T.Vector2(-1.401,-1.275),new T.Vector2(1.401,-1.275),
        new T.Vector2(1.401,1.275),new T.Vector2(-1.401,1.275)
      ])
      const aperture=Array.from({length:48},(_,k)=>new T.Vector2(1.178*cos(k*PI/24),-1.178*sin(k*PI/24)))
      surround.holes.push(new T.Path(aperture))
      mesh(f,new T.ShapeGeometry(surround),trim,0,12.927,1.552)
      towerClock(f)
      mesh(f,new T.TorusGeometry(1.195,.027,5,40),lead,0,12.927,1.59)
    }
  }
  for(const [y,w,h,m] of [[11.659,3.206,.059,trim],[11.709,3.252,.042,stone],
    [14.151,3.218,.179,trim],[14.275,3.343,.087,stone],[14.379,3.49,.129,trim],[14.475,3.622,.068,lead]]){
    box(q,m,0,y,0,w,h,w)
  }
  for(const [y,r,h,m] of [[14.617,1.518,.258,trim],[14.783,1.558,.084,lead],[14.855,1.491,.112,trim],
    [16.26,1.511,.133,trim],[16.369,1.585,.094,stone],[16.452,1.624,.094,lead]]){
    cyl(q,m,0,y,0,r,r,h,8).rotation.y=PI/8
  }
  // The eight arched openings are cut through, with the bell suspended
  // from crossed beams and a dark inner ceiling.
  const opening=new T.Shape()
  opening.moveTo(-.554,0);opening.lineTo(-.332,0);opening.lineTo(-.332,.783)
  opening.absarc(0,.783,.332,PI,0,true)
  opening.lineTo(.332,0);opening.lineTo(.554,0)
  opening.lineTo(.554,1.361);opening.lineTo(-.554,1.361);opening.closePath()
  const arch=new T.ExtrudeGeometry(opening,{depth:.121,bevelEnabled:false,curveSegments:7})
  for(let i=0;i<8;i++){
    const a=i*PI/4
    mesh(q,arch,trim,sin(a)*1.204,14.864,cos(a)*1.204,a)
  }
  for(const a of [0,PI/2])box(q,lead,0,16.133,0,2.488,.107,.098,a)
  cyl(q,soot,0,15.817,0,.28,.138,.673,12)
  cyl(q,lead,0,15.468,0,.416,.278,.186,12)
  ball(q,iron,0,15.289,0,.095)
  const profile=[[1.427,16.472],[1.401,16.607],[1.274,16.848],[1.098,17.033],
    [.857,17.184],[.531,17.336],[.242,17.45],[.213,17.53],[.267,17.578],[.24,17.668],[.118,17.833],[.095,18.062]]
  const dome=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),24)
  mesh(q,dome,paint(0x71777a,.56,.363),0,0,0,PI/8)
  for(let i=0;i<8;i++){
    const a=PI/8+i*PI/4
    const seam=new T.CatmullRomCurve3(profile.slice(0,7).map(([r,y])=>new T.Vector3(r*sin(a),y,r*cos(a))))
    mesh(q,new T.TubeGeometry(seam,9,.023,5,false),lead)
  }
  vane(q)
}



// Exterior only. The mapped Nevill Street carriageway is beyond the edge
// of the walk. A raised kerb ties the end of the existing brickwork into it.
const roadY=.505,footY=roadY+.115
const churchKerb=[[92,58],[98.39,52.91],[103.81,48.38],[109.44,42.16],
  [114.783,35.088],[115.465,33.48],[115.933,31.852],[116.673,30.306],
  [117.942,28.684],[119.688,27.45],[121.652,26.726],[124.984,26.048],
  [129.263,25.517],[143.497,23.457],[145.687,22.774],[147.547,21.434],[149.286,20.72],[163.4,21.778],[194,24.43]]
const nearKerb=[[86,51.5],[91.9,47.365],[98.032,42.1],[102.822,36.751],[111.571,25.148],
  [115.889,19.123],[121.702,13.861],[124.177,11.799],[125.292,10.061],
  [125.636,7.749],[124.991,5.854],[123.708,3.998],[110.33,-6.102]]
// Shared with the inclined strip behind the gates, where the public
// pavement meets the local slope of the pedestrian precinct.
export const rearPaving=[[113.559,19.995],[108.317,26.104],[107.783,29.973],[104.12,34.71],[97.36,35.52]]
function pavement(g,mat,pts,y,scale){
  const shape=new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z)))
  const b=new T.ShapeGeometry(shape)
  const u=b.attributes.uv
  for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/scale,u.getY(i)/scale)
  mesh(g,b,mat,0,y,0).rotation.x=-PI/2
}
function post(g,x,z){
  cyl(g,iron,x,footY+.536,z,.033,.029,1.063,7)
  ball(g,iron,x,footY+1.093,z,.046)
}
function rails(g,a,b,spacing=2){
  const [x,z]=a,[X,Z]=b
  const len=Math.hypot(X-x,Z-z)
  const q=place(g,group(),x,footY,z,-Math.atan2(Z-z,X-x))
  const spans=Math.max(1,Math.round(len/spacing)),count=spans*13
  for(const h of [.163,.914])box(q,iron,len*.5,h,0,len,.038,.036)
  box(q,iron,len*.5,1.035,0,len,.037,.049)
  for(let i=0;i<count;i++){
    const t=i*len/count
    if(i%13===0)post(g,lerp(x,X,i/count),lerp(z,Z,i/count))
    else box(q,iron,t,.617,0,.022,.886,.022)
  }
}
function kerb(g,line,facing,from,to){
  const yellow=paint(0xe0c774,.81)
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[X,Z]=line[i],angle=-Math.atan2(Z-z,X-x)
    const q=place(g,group(),x,0,z,angle)
    const len=Math.hypot(X-x,Z-z),n=Math.ceil(len/1.154)
    for(let k=0;k<n;k++){
      box(q,k%4===0?0xa9a294:0xb9aea3,(k+.5)*len/n,footY-.077,0,len/n-.006,.169,.184)
    }
    if(i<13){
      for(const d of [.188,.331])box(q,yellow,len/2,roadY+.012,d*facing,len+.023,.013,.068)
    }
    if(i>=from&&i<=to){
      const o=.239*facing
      rails(g,[x-sin(angle)*o,z-cos(angle)*o],[X-sin(angle)*o,Z-cos(angle)*o])
      if(line===nearKerb&&i===5){
        const sign=art('Nevill Street',768,254,(ctx,w,h)=>{
          ctx.fillStyle='#ecebe4';ctx.fillRect(0,0,w,h)
          ctx.textAlign='center';ctx.fillStyle='#1c2630'
          ctx.font='80px Georgia';ctx.fillText('NEVILL STREET',w/2,85,w-34)
          ctx.font='bold 56px Arial';ctx.fillText('LEADING TO',w/2,158)
          ctx.fillText('FRANT ROAD',w/2,228)
        })
        box(q,iron,2.61,footY+.842,.044-o,1.156,.397,.035)
        panel(q,sign,2.61,footY+.842,.064-o,1.136,.377)
      }
    }
  }
}
// The eye just clears the railings on Nevill Street. On the Common keep a
// strip of mown verge, a few groups of low shrubs and a fuller crown line
// behind the road trees. All the distant sprays share one foliage mesh.
function commonBank(g,verge){
  const rim=[[119,-12],[132,-.927],[133.467,1.396],[135.479,4.03],[141.789,4.981],
    [151,5.921],[162,7.02],[181,8.996],[207,11.7],[245,15.55]]
  const rand=random(17826)
  const bank=[],uv=[],ix=[],shade=[]
  const blades=[],leaves=[],indices=[],col=[],normals=[]
  const height=(x,t)=>footY+(x>151?.042+(x-151)*3.877/95:0)+
    t*(5.90+.024*(x-119)+.41*sin(.23*x))+t*t*1.76
  function shrub(x,y,z,h){
    const tint=.63+.26*rand()
    for(let j=0;j<14;j++){
      const a=2*PI*rand(),r=.76*rand(),w=h*(.22+rand()*.33)
      const u=.25*Math.floor(4*rand()),v=rand()<.5?.5:.75
      const k=blades.length/3
      for(const row of [0,1])for(const sign of [-1,1]){
        const d=h*r*(row?.99:.39),b=sign*w
        blades.push(x+d*cos(a)-b*sin(a),y+h*(row?.75+rand()*.41-.32*r:-.19),z+d*sin(a)+b*cos(a))
        normals.push(.6*cos(a),.8,.6*sin(a))
        leaves.push(u+(sign===1?.249:.001),v+.001+row*.248)
        const f=tint*(row?.86+rand()*.37:.26)
        col.push(.72*f,f,.62*f)
      }
      indices.push(k,k+1,k+2,k+1,k+3,k+2)
    }
  }
  for(let i=1;i<rim.length;i++){
    const [a,b]=rim[i-1],[A,B]=rim[i],steps=Math.ceil((A-a)/3.5)
    for(let n=i===1?0:1;n<=steps;n++){
      const x=lerp(a,A,n/steps),z=lerp(b,B,n/steps)
      for(let j=0;j<=6;j++){
        const t=j/6,Z=lerp(z,-54,t),k=bank.length/3
        bank.push(x,height(x,t),Z)
        uv.push(x/4.664,-Z/4.664)
        const value=(.82+.22*rand())*(1-t*.49)
        shade.push(value*.81,value*1.12,value*.91)
        if(k>=7&&j)ix.push(k-8,k-1,k,k-8,k,k-7)
      }
      const t=.37+rand()*.26
      shrub(x,height(x,t)-.21,lerp(z,-54,t),4.3+rand()*3.8)
      if(rand()<.75){
        const d=.044+rand()*.137
        shrub(x,height(x,d),lerp(z,-54,d),1.13+rand()*2.13)
      }
    }
  }
  verge.vertexColors=true
  mesh(g,buffers(bank,ix,uv,null,shade),verge)
  const foliage=new T.MeshStandardMaterial({map:textureFile('trees/foliage.webp'),roughness:.95,
    alphaTest:.42,side:T.DoubleSide,vertexColors:true})
  mesh(g,buffers(blades,indices,leaves,normals,col),foliage)
}
function road(g){
  const asphalt=paving(pbr('asphalt_04',0x858587,.41),'asphalt_04')
  const brick=paving(pbr('brick_pavement_04',0xffffff,.47),'brick_pavement_04')
  brick.color.setRGB(2.382,1.746,1.614)
  const setts=paving(pbr('stone_pavers',0xe2d6c5,.49),'stone_pavers')
  setts.color.multiplyScalar(1.63)
  const verge=pbr('gravelly_sand',0x7b9c59,.54)
  pavement(g,asphalt,nearKerb.concat([[110,-8],[116,-17],[126,-19],[145,1],[201,9],[213,21],[212,36],[113,72],[85,59]]),roadY,3.68)
  pavement(g,brick,churchKerb.concat([[203,30],[148,69],[95,72]]),footY,2.114)
  // Carry the new surface just behind the projecting corners of the
  // two shops. The existing pedestrian paving remains intact.
  pavement(g,brick,nearKerb.concat([[114.3759,11.3493],[112.21,14.8765],...rearPaving,
    [93.419,42.953],[88.102,46.051]]),footY,2.114)
  pavement(g,setts,[[118.97,29.909],[141.106,26.618],[145.017,55.828],[119.181,59.6],[117.833,33.457]],footY+.021,3.645)
  commonBank(g,verge)
  // London Road rises behind the mini-roundabout. Carry the Common and
  // the pavement up with it to hide the far, flat edge of the base map.
  for(const [z,Z,h,m] of [[6,21,0,asphalt],[21,29,.139,brick]]){
    const a=151,b=246,y=roadY+h+.018,H=y+3.877
    const v=[a,y,z,a,y,Z,b,H,Z,b,H,z]
    mesh(g,buffers(v,[0,1,2,0,2,3],v.flatMap((n,i)=>i%3===1?[]:[n/3.594])),m)
  }
  kerb(g,churchKerb,-1,3,12)
  kerb(g,nearKerb,1,3,8)
  cyl(g,0xe5ded4,133.35,roadY+.009,10.95,1.961,1.954,.019,36)
  for(let k=0;k<3;k++){
    const a=k*2*PI/3+.562
    const q=place(g,group(),133.35,roadY+.019,10.95,a)
    mesh(q,new T.RingGeometry(2.676,2.87,12,1,0,1.19),0xf6f3ed).rotation.x=-PI/2
    const tip=new T.Shape([new T.Vector2(2.488,0),new T.Vector2(3.038,0),new T.Vector2(2.775,-.765)])
    mesh(q,new T.ShapeGeometry(tip),0xf6f3ed).rotation.x=-PI/2
  }
  const center=[[103.47,42.52],[115.06,27.66],[118.93,22.7],[124.5,17.41],[129.62,13.683]]
  for(let i=1;i<center.length;i++){
    const [x,z]=center[i-1],[X,Z]=center[i]
    const len=Math.hypot(X-x,Z-z),n=Math.max(1,Math.round(len/4.2))
    for(let j=0;j<n;j++){
      const t=(j+.5)/n
      box(g,0xe4ded1,lerp(x,X,t),roadY+.011,lerp(z,Z,t),len*.476/n,.016,.098,-Math.atan2(Z-z,X-x))
    }
  }
}


function noticePost(g,x,y,z){
  const q=place(g,group(),x,y,z,.156)
  cyl(q,iron,0,.796,0,.043,.043,1.584,8)
  box(q,0x432529,0,1.718,0,.701,1.227,.486)
  box(q,0x784143,0,1.13,0,.749,.087,.543)
  box(q,0x784143,0,2.326,0,.753,.071,.559)
  cyl(q,0x6e3134,0,2.463,0,.523,.039,.228,4).rotation.y=PI/4
  ball(q,gilt,0,2.625,0,.067)
  const m=art('posters',216,384,(c,w,h)=>{
    c.fillStyle='#ded4c6';c.fillRect(0,0,w,h)
    c.fillStyle='#7b2334';c.fillRect(9,8,198,187)
    c.fillStyle='#fffce5';c.textAlign='center'
    c.font='bold 27px Georgia';c.fillText('MUSIC',108,68)
    c.font='17px Georgia';c.fillText('at',108,103);c.fillText('King Charles',108,143)
    c.fillStyle='#3d4450';c.fillRect(12,222,87,125)
    c.fillStyle='#b96743';c.fillRect(112,222,88,125)
  })
  panel(q,m,0,1.721,.254,.572,1.044)
  panel(place(q,group(),-.253,1.721,0,-PI/2),m,0,0,.114,.397,1.02)
}
function flowerBox(g,x,y,z,angle,seed){
  const q=place(g,group(),x,y,z,angle),r=random(seed)
  box(q,iron,0,0,0,1.284,.247,.29)
  box(q,0x2f3530,0,.119,0,1.341,.046,.325)
  // Bent sprays and tiny five-petalled flower clusters. Keep this distant
  // planting in a single vertex-coloured mesh per railing.
  const v=[],idx=[],uv=[],col=[]
  function petal(x,y,z,a,b,l,w,color){
    const dx=cos(a)*l,dz=sin(a)*l,dw=-sin(a)*w,ds=cos(a)*w
    const n=v.length/3
    v.push(x,y,z,x+dx*.48+dw,y+b*.59+.016,z+dz*.48+ds,x+dx,y+b,z+dz,x+dx*.48-dw,y+b*.59-.011,z+dz*.48-ds)
    for(const t of [.66,.94,1.18,.79])col.push(color.r*t,color.g*t,color.b*t)
    uv.push(0,0,0,1,1,1,1,0)
    idx.push(n,n+1,n+2,n,n+2,n+3)
  }
  for(let i=0;i<115;i++){
    const x=(r()-.5)*1.266,t=(r()-.5)*.456,y=.148+.213*r()-.55*Math.abs(t)
    for(let k=0;k<4;k++){
      const leaf=new T.Color().setHSL(.197+.116*r(),.552,.24+.18*r(),T.SRGBColorSpace)
      petal(x,y,t,k*1.571+r(),.134*r()-(Math.abs(t)>.177?.106+r()*.126:.062),.047+r()*.078,.021+r()*.017,leaf)
    }
    if(i%2!==0)continue
    const bloom=new T.Color([0xfcf1ea,0xd93181,0xffb719,0xd22750,0x9867ed][Math.floor(5*r())])
    for(let j=0;j<5;j++)petal(x,y+.095,t,j*1.257,.04*r(),.057,.033,bloom)
  }
  mesh(q,buffers(v,idx,uv,null,col),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.81}))
}
function lightingColumn(g,x,z){
  const q=place(g,group(),x,footY,z,-.455)
  const finish=paint(0xb6b8ba,.63,.27)
  cyl(q,iron,0,.928,0,.11,.099,1.856,9)
  cyl(q,finish,0,5.257,0,.091,.048,6.815,9)
  bar(q,finish,[0,8.599,0],[-1.02,8.912,0],.051)
  box(q,lead,-1.271,8.987,0,.914,.139,.355).rotation.z=-.109
  const lens=new T.MeshStandardMaterial({color:0xfff0d1,emissive:0xffcd86})
  lens.userData.light='street'
  box(q,lens,-1.318,8.913,0,.645,.045,.274).rotation.z=-.109
  for(const a of [-1,1]){
    bar(q,finish,[0,2.958,0],[0,3.461,a*.376],.019)
    bar(q,finish,[0,3.461,0],[0,3.461,a*.672],.026)
  }
}
function furniture(g,church){
  const foundation=pbr('sandstone_blocks_05',0x918574,.7)
  block(church,-.068,.766,11.128,.305,.567,22.25,foundation,1.976)
  block(church,9.997,.717,-.039,19.994,.374,.259,foundation,1.976)
  block(church,-.12,1.071,11.128,.286,.087,22.238,foundation,1.976)
  noticePost(g,118.626,footY,38.191)
  lightingColumn(g,116.966,31.519)
  for(const [x,z] of [[118.207,35.692],[118.856,35.618]]){
    box(g,iron,x,1.111,z,.52,1.001,.487,.137)
    box(g,0x333336,x,1.622,z,.542,.086,.53,.137)
    box(g,iron,x,1.749,z,.546,.062,.544,.137)
    for(const s of [-1,1])box(g,iron,x+s*.227,1.696,z,.051,.128,.435,.137)
  }
  box(g,0x787f7f,119.521,1.299,36.647,.381,1.323,.937,.139)
  for(const [x,z,a,seed] of [[118.227,28.858,-.955,75],[121.083,27.263,-1.181,50],[114.802,34.333,-.401,24],
    [112.349,38.855,-.646,98],[110.203,41.4,-.64,39]]){
    flowerBox(g,x,footY+1.062,z,a+PI/2,seed)
  }
}
export function church(root){
  const parent=place(root,group(),0,nevillOffset,0)
  const g=place(parent,group(),119.405,0,30.497,.1394)
  g.name='King Charles the Martyr'
  churchWalls(g)
  tower(g)
  road(parent)
  // Trees on the Common and along the return of the distant streets.
  for(const [x,z,r] of [[152.74,1.108,1.32],[168.26,4.41,1.65],[176.93,7.385,1.43],[194.671,7.908,1.55],
    [148.7,-31.3,1.44],[176.74,-17.3,2.09],[184.17,-10.93,2.12],[189.71,-24.4,1.95],
    [159.45,-4.35,1.09],[165.25,-7.39,1.54],[161.06,-31.82,1.51],[129.4,-31.43,1.72],
    [233.29,14.865,1.134],[215.661,5.746,1.429],[93.817,70.132,1.234],[85.15,69.51,1.28]]){
    const y=(x>151?.5+(x-151)*3.877/95:.53)+(z<0?-z*.111:0)
    place(parent,tree(Math.floor(x*19),true),x,y,z,x*.913).scale.setScalar(r)
  }
  furniture(parent,g)
}


// The two chamfered corners frame the church when turning at the end
// of the Pantiles. Both follow their map outlines. Each hip meets a
// centre line inside the footprint, including the bend along Nevill Street.
function hips(g,pts,y,ridge,order){
  const v=[],u=[],i=[]
  for(let k=0;k<pts.length;k++){
    const j=(k+1)%pts.length
    const [x,z]=pts[k],[X,Z]=pts[j]
    const a=ridge[order[k]],b=ridge[order[j]]
    const len=Math.hypot(X-x,Z-z),n=v.length/3
    const dx=(X-x)/len,dz=(Z-z)/len
    const add=([p,q,h])=>{
      v.push(p,h,q)
      u.push(((p-x)*dx+(q-z)*dz)/3.95,Math.hypot((q-z)*dx-(p-x)*dz,h-y)/3.95)
    }
    add([x,z,y]);add(a);add([X,Z,y])
    i.push(n,n+1,n+2)
    if(a!==b){add(b);i.push(n+1,n+3,n+2)}
  }
  mesh(g,buffers(v,i,u),pbr('grey_roof_01',0x93969a,.63))
}
function sash(g,x,y,bank){
  const w=bank?1.212:1.256,h=bank?2.272:2.162
  box(g,0x4c423a,x,y,.056,w+.218,h+.214,.13)
  box(g,stone,x,y-h*.5-.101,.203,w+.295,.138,.316)
  for(const s of [-1,1]){
    box(g,trim,x+s*w/2,y,.173,.074,h,.147)
    box(g,trim,x,y+s*h/2,.17,w+.076,.078,.14)
    box(g,stone,x+s*(w/2+.116),y+h/2+.163,.136,.187,.363,.208)
  }
  box(g,trim,x,y-.062,.224,w,.087,.088)
  if(bank)box(g,trim,x,y,.208,.053,h,.056)
  box(g,0x8d472e,x,y+h/2+.216,.13,w+.141,.234,.146)
  box(g,stone,x,y+h/2+.23,.18,.161,.266,.148)
  const mat=art('sash glazing',128,216,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h)
    sky.addColorStop(0,'#948e89');sky.addColorStop(.38,'#736654')
    sky.addColorStop(.4,'#403c38');sky.addColorStop(1,'#403934')
    c.fillStyle=sky;c.fillRect(0,0,w,h)
    for(let i=0;i<14;i++){
      c.fillStyle=i%2?'#d6ccac37':'#42403839'
      c.fillRect((i<7?0:w-32)+(i%7)*5,0,5,h)
    }
  },.259)
  const pane=mat.clone()
  const k=Math.abs(Math.round(g.position.x+x*3+y*2))
  pane.color.set([0xc9d5dd,0xf2daba,0x87898e,0xbfab86,0x9e9e97,0xa3afa8][k%6])
  pane.userData.light='pane'+k%6
  panel(g,pane,x,y,.138,w,h)
}
function fascia(g,w,unit){
  const m=unit===7||unit===8?0x263443:unit===4?0x30404b:0xe1d8ce
  const dark=paint(m,.65)
  const front=place(g,group(),0,0,.067)
  const glazing=art('shop glazing',384,220,(c,w,h)=>{
    const rand=random(4184)
    c.fillStyle='#342924';c.fillRect(0,0,w,h)
    for(let i=0;i<34;i++){
      const x=rand()*w,y=rand()*150+20
      c.fillStyle=['#7b624d','#777567','#c1b6a0','#815340'][i%4]
      c.fillRect(x,y,rand()*13+6,218-y)
    }
    c.fillStyle='#291e183c';c.fillRect(0,0,w,h)
    c.fillStyle='#ffdaa4'
    for(let i=0;i<5;i++)c.fillRect(24+83*i,19,20,4)
  },.163)
  box(front,dark,0,.856,.131,w,.572,.292)
  box(front,dark,0,3.601,.144,w+.052,.633,.302)
  box(front,dark,0,3.931,.169,w+.096,.076,.394)
  box(front,dark,0,4.036,.159,w+.143,.122,.454)
  box(front,dark,0,3.074,.183,w,.072,.181)
  glazing.userData.light='pane1'
  panel(front,glazing,0,2.193,.117,w-.162,2.258)
  const n=Math.round(w/1.089)
  for(let i=0;i<=n;i++){
    const edge=i===0||i===n
    box(front,dark,lerp(-w/2+.115,w/2-.115,i/n),2.162,.185,edge?.237:.057,2.377,edge?.279:.132)
  }
  if(unit===8||unit===7){
    const brand=art('Optician',512,92,(c,w,h)=>{
      c.fillStyle='#222f3c';c.fillRect(0,0,w,h)
      c.fillStyle='#eee4cf';c.textAlign='center';c.font='42px Georgia'
      c.fillText('MarcOliver',w/2,61)
    })
    panel(front,brand,0,3.621,.316,2.282,.412)
  }
}
function turret(g){
  const base=place(g,group(),148.237,0,28.804,3.81)
  for(const s of [-1,1])box(base,0x8c4633,s*.963,8.449,.532,.218,7.584,.942)
  cyl(base,0x8a4432,0,8.271,0,1.514,1.514,7.731,10)
  for(const i of [-1,0,1]){
    const face=place(base,group(),0,0,0,i*.63)
    for(const y of [6.42,9.765]){
      box(face,stone,0,y,1.5,.839,2.131,.149)
      box(face,0x403a39,0,y,1.594,.654,1.937,.076)
      box(face,trim,0,y,1.653,.656,.073,.075)
      box(face,trim,0,y-.996,1.638,.899,.096,.14)
    }
  }
  for(const [y,r,h,m] of [[4.692,1.605,.245,0x683c32],[8.138,1.591,.149,0x653529],[12.006,1.594,.311,0x60352a],[12.193,1.659,.069,iron]]){
    cyl(base,m,0,y,0,r,r,h,10)
  }
  cyl(base,0x863f30,0,13.728,0,1.651,.062,3.069,10)
  cyl(base,iron,0,15.487,0,.036,.021,.538,7)
  ball(base,gilt,0,15.352,0,.072)
}

export function nearbyCorner(parent,{id,points}){
  const bank=id===1553646750,h=bank?12.126:10.986
  const g=group()
  g.name=bank?'Chapel Place corner':'Nevill Street corner';parent.add(g)
  for(let k=0;k<points.length;k++){
    const [x,z]=points[k],[X,Z]=points[(k+1)%points.length]
    const w=Math.hypot(X-x,Z-z)
    const q=place(g,group(),(x+X)/2,0,(z+Z)/2,PI-Math.atan2(Z-z,X-x))
    const shop=bank?k===1||k===3:k>=4
    block(q,0,h/2-.354,-.123,w,h+.708,.246)
    for(const [y,d,b,m] of [[4.131,.224,.113,0x5c3829],[7.489,.184,.139,0x7a432e],[7.919,.224,.093,0x622e22],
      [h-.24,.324,.205,0x65362a],[h-.047,.426,.135,iron]]){
      box(q,m,0,y,d*.364,w+.109,b,d)
    }
    const count=Math.max(1,Math.round(w/(shop?2.813:4.979)))
    for(let j=0;j<count;j++){
      const a=(j+.5)*w/count-w/2
      for(const y of [5.781,9.394])sash(q,a,y+(bank?.518:0),bank)
    }
    if(shop){
      if(bank){
        block(q,0,2.513,.105,w,3.787,.363,stone)
        for(let j=0;j<count;j++){
          const a=(j+.5)*w/count-w/2
          box(q,0x393b3a,a,2.162,.341,1.474,2.393,.163)
          box(q,trim,a,2.237,.457,.081,2.414,.142)
          box(q,trim,a,2.557,.441,1.532,.093,.114)
        }
        box(q,0x233145,0,4.419,.24,w,.573,.388)
      }else fascia(q,w,k)
      rainPipe(q,w/2-.093,h-.295)
    }
  }
  if(bank){
    hips(g,points,h,[[159,32.367,16.37],[151.34,31.751,16.37]],[0,1,1,1,0])
    turret(g)
  }else{
    hips(g,points,h,[[113.05,47.8,13.413],[110.21,52.18,13.418],[104.12,58.15,13.431]],[0,0,1,2,2,2,1,0,0])
  }
  for(const [x,z] of bank?[[154.597,29.769],[160.927,33.567]]:[[113.823,44.353],[111.076,49.124],[103.371,56.519]]){
    block(g,x,h+.943,z,1.343,4.173,.937)
    box(g,stone,x,h+3.065,z,1.476,.125,1.041)
    for(const s of [-1,0,1])cyl(g,0x975742,x+s*.393,h+3.449,z,.139,.116,.668,7)
  }
}
