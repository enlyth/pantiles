// Linden Park Road beyond the west end of the Upper Walk.
// Coordinates, survey and photographic references in data/geo/swan.md.
import * as T from 'three'
import {potteryDisplay,potteryGlass} from './shopRoomsPotteries.js'
import {group,place,mesh,box,bar,cyl,paint,buffers,textureFile,pbr,PI,sin,cos,ramp,lerp,random} from './core.js'
import {ground,upper,hit,disc,lindenHead} from './ground.js'
import {artwork,caption,wallFrame,elevation,masonry,pipe,iron,lead,ivory,zinc,
  render,brick,blockStone,roofTile} from './masonry.js'
import {pavement} from './paving.js'
import {planter,cafe,bollard,menu} from './furniture.js'

const black=paint(0x1c2224,.49,.18),bronze=paint(0x675947,.37,.56)
const tileRed=roofTile.clone()
tileRed.color.setRGB(.89,.41,.253)
const flags=pavement(blockStone.clone(),'stone_pavers',.75)
const pavers=pavement(pbr('brick_pavement_04',0xffffff,.42),'brick_pavement_04')
pavers.color.setRGB(1.74,2.28,2.58)
const street=x=>-29.69-Math.abs(x+94.49)*.132
const streetLevel=x=>3.345+(x+94.49)*.0305
const kerb=x=>street(x)+5.65

// The approach to the A26 climbs from the colonnade to around 84 m AOD.
// Join the cut edges of the flags at x = −91 and the brick walk at z = −0.4.
function plazaLevel(x,z){
  if(z>=-.4)return lerp(lindenHead(-94,z),.754,ramp(-x,98.31,106.7))
  const base=upper(x)
  const t=ramp(-z,.4,18)*ramp(-x,91,98)
  const arrival=lerp(base,streetLevel(x)-.38,t)
  return lerp(arrival,streetLevel(x)+.106,ramp(-z,18,-kerb(x)))
    -1.106*ramp(-x,98.31,106.7)*ramp(z,-17,-.4)
}
function surface(g,x0,x1,start,end,mat,repeat){
  const p=[],u=[],idx=[]
  const n=Math.ceil(x1-x0),m=24
  for(let j=0;j<=m;j++){
    for(let i=0;i<=n;i++){
      const x=lerp(x0,x1,i/n),z=j===m?end(x):lerp(start(x),end(x),j/m),k=p.length/3
      p.push(x,plazaLevel(x,z),z);u.push(x/repeat,-z/repeat)
      if(i&&j)idx.push(k-1,k,k-n-2,k,k-n-1,k-n-2)
    }
  }
  mesh(g,buffers(p,idx,u),mat)
}
function approach(g,plant,road){
  road(g,-148,-41.44,street,streetLevel,kerb)
  surface(g,-113,-91,()=>-18,()=>-.4,pavers,2.63)
  surface(g,-135,-61,kerb,()=>-18,pavers,2.63)
  // Bed the end of the channel below the joint on the crossfall.
  box(g,lead,-94.655,1.796,-.4,7.34,.123,.165)
  // A slotted surface drain follows the change from stone flags to setts.
  const grate=artwork(256,64,(ctx,w,h)=>{
    ctx.fillStyle='#62665f';ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#191b17'
    for(let i=0;i<14;i++)ctx.fillRect(3+i*w/14,7,10,50)
    ctx.fillRect(0,0,3,h)
  })
  grate.map.wrapS=T.RepeatWrapping;grate.metalness=.42
  for(const [x,z,X,Z] of [[-91,-.4,-91,-18],[-91,-18,-84,-18]]){
    const q=wallFrame(g,x,z,X,Z)
    box(q,lead,q.len/2,x===X?1.829:1.899,0,q.len,.109,.202).rotation.z=x===X?0:.02
    const geo=new T.PlaneGeometry(q.len,.166)
    const m=mesh(q,geo,grate,q.len/2,x===X?1.889:1.959,0)
    for(let i=0;i<4;i++)geo.attributes.uv.setX(i,geo.attributes.uv.getX(i)*q.len*1.78)
    m.rotation.order='ZXY';m.rotation.x=-PI/2
    if(x!==X)m.rotation.z=.02
  }
  for(const [x,z,s] of [[-122,-46,1.73],[-113,-43,1.46],[-106,-40,1.44],
    [-101,-47,1.82],[-96.7,-39,1.17],[-91,-45,1.38],[-85.9,-41,1.31],[-74,-44,1.64]]){
    plant(x,z,s,true).position.y=streetLevel(x)+1.21
  }
  // A band of bramble along the bank keeps the road in front of the trees.
  const leaf=new T.MeshStandardMaterial({map:textureFile('trees/foliage.webp'),
    vertexColors:true,side:T.DoubleSide,roughness:.89,alphaTest:.41})
  const p=[],u=[],idx=[],c=[],r=random(5141)
  for(let i=0;i<355;i++){
    const far=i>=176
    const x=-123+r()*50,z=street(x)-(far?15.72:7.05)-r()*2.87
    const y=streetLevel(x)+(far?1.411:.45),h=far?4.16+r()*3.79:1.73+r()*2.31
    for(let j=0;j<12;j++){
      const a=r()*2*PI,X=cos(a),Z=sin(a),w=.25+r()*.536
      const k=p.length/3,t=Math.floor(r()*8),v=.75-.25*Math.floor(t/4)
      for(const b of [0,1])for(const s of [-1,1]){
        p.push(x+s*w*X+b*Z*.72,y+b*h*(.44+r()*.56),z+s*w*Z-b*X*.72)
        u.push(.25*(t%4)+.125+s*.121,v+.24*b)
        const f=(.4+.46*b)*(.6+r()*.6)
        c.push(.91*f,1.02*f,.74*f)
      }
      idx.push(k,k+1,k+2,k+1,k+3,k+2)
    }
  }
  mesh(g,buffers(p,idx,u,null,c),leaf)
}

// Windows along the white return, and the three deeper sashes above the
// side entrance. The rear turn faces the London Road junction.
function sideElevation(g){
  const a=wallFrame(g,-84.789,-19.02,-84.461,-6.116)
  const end=a.len
  elevation(a,render,1.85,7.986,[
    [1.281,2.794,.771,1.066,'carpet'],[3.054,2.978,1.338,.996,'carpet'],
    [5.017,2.816,.78,1.408,'carpet'],[7.35,2.776,1.063,1.666,'carpet'],
    [8.791,2.002,.988,2.511,'solid'],[11.274,2.877,1.847,1.806,'carpet'],
    [2.778,5.986,1.197,1.773,'carpet'],[5.705,6.553,.48,.613,'carpet'],
    [6.922,5.984,.896,1.638,'carpet'],[7.881,5.984,.896,1.638,'carpet'],
    [8.84,5.984,.896,1.638,'carpet'],[9.799,5.984,.896,1.638,'carpet'],
    [11.71,5.932,1.432,1.716,'carpet']
  ])
  masonry(a,render,end/2,4.921,-.418,end,6.191,.339)
  box(a,iron,end/2,2.056,.023,end,.188,.062)
  for(const [u,y,l] of [[3.052,2.92,1.58],[7.352,2.728,1.18],[11.28,2.817,2.01],
    [2.777,5.929,1.298],[8.363,5.931,3.991],[11.71,5.879,1.618]]){
    box(a,black,u,y,.053,l,.077,.155)
  }
  for(const u of [4.63,6.341,10.373])pipe(a,u,1.998,7.995)
  bar(a,iron,[4.629,5.875,.092],[6.342,5.216,.092],.04)
  bar(a,iron,[6.342,5.216,.092],[6.342,2.517,.091],.041)
  const roof=masonry(a,roofTile,end/2,8.114,-.282,end+.13,.11,1.181,2.65)
  roof.rotation.x=.429
  box(a,ivory,end/2,7.867,.053,end,.148,.21)
  bar(a,black,[0,7.819,.188],[end,7.819,.188],.078)
  const upperFloor=wallFrame(a,2.014,-.068,end-2.676,-.068)
  elevation(upperFloor,tileRed,8.301,10.716,[
    [4.88,8.672,1.021,1.693],[7.291,8.683,1.037,1.69]
  ],{scale:2.766,jamb:render})
  masonry(upperFloor,brick,upperFloor.len/2,9.51,-.47,upperFloor.len,2.425,.398)
  for(const u of [0,upperFloor.len])masonry(upperFloor,tileRed,u,9.51,-.235,.094,2.453,.46)
  const tiled=masonry(upperFloor,roofTile,upperFloor.len/2,10.74,-.318,upperFloor.len+.129,.145,1.191)
  tiled.rotation.x=.337
  bar(upperFloor,black,[0,10.548,.135],[upperFloor.len,10.548,.135],.079)
  box(a,black,1.137,6.849,.042,1.952,1.21,.109)
  caption(a,['The Grey Lady','~MUSIC LOUNGE'],1.137,6.85,.105,1.882,1.159,'#221e1c','#f1edd5',{style:'italic',size:.663})
  const vent=place(a,group(),10.993,2.253,.039)
  box(vent,black,0,0,0,.488,.194,.05)
  for(let j=0;j<5;j++)box(vent,lead,0,-.073+j*.035,.029,.462,.016,.02)
}
// The charcoal restaurant screens and red terrace panels sag between clips.
function canvasPanels(g){
  const fabrics=['La Casa Vecchia','The Grey Lady','Essence'].map(name=>artwork(768,308,(ctx,w,h)=>{
    ctx.fillStyle=name==='Essence'?'#ab3732':'#252526'
    ctx.fillRect(0,0,w,h)
    if(name==='Essence'){
      ctx.strokeStyle='#edc3a2';ctx.lineWidth=6
      for(const [x,y,r,s] of [[384,151,87,2],[406,163,62,1.65],[427,179,41,1.42]]){
        ctx.beginPath();ctx.arc(x,y,r,0,s*PI);ctx.stroke()
      }
    }else{
      ctx.textAlign='center';ctx.fillStyle='#f3e9ce';ctx.font='bold 53px Arial'
      ctx.fillText(name==='The Grey Lady'?name.toUpperCase():name,w/2,65,690)
      ctx.fillRect(90,77,588,2)
      ctx.font='bold 36px Arial'
      ctx.fillText(name==='La Casa Vecchia'?'Mediterranean Restaurant':'Bar, Live Music & Private Functions',w/2,121,676)
      if(name==='The Grey Lady'){
        ctx.strokeStyle='#d2cabb';ctx.lineWidth=2
        ctx.stroke(new Path2D('M421 217L417 188Q415 167 394 166L386 154Q399 137 381 135Q362 135 370 156L355 166L377 161L389 177L363 198L343 188L355 221Q365 237 379 214L399 172M366 161L360 177L374 184L366 213Q362 226 354 204M413 207Q427 225 449 227'))
      }else{
        ctx.font='bold 27px Arial'
        ctx.fillText('01892 544700',w/2,212)
      }
      ctx.font='26px Arial'
      ctx.fillText('www.70-72thepantiles.co.uk',w/2,262)
    }
    const r=random(611)
    for(let i=0;i<29000;i++){
      ctx.fillStyle=r()<.5?'#00000020':'#f9f1d40d'
      ctx.fillRect(r()*w,r()*h,2+r()*4,1)
    }
    ctx.strokeStyle='#67625a';ctx.setLineDash([5,4]);ctx.strokeRect(11,11,w-22,h-22)
  }))
  fabrics[2].side=T.DoubleSide // The red screens carry only a motif.
  const orb=new T.SphereGeometry(.059,12,8)
  function run(start,origin,dx,dz,panels){
    const count=panels.length
    const angle=Math.atan2(-dz,dx),spacing=Math.hypot(dx,dz)
    for(let i=0;i<=count;i++){
      const x=start+dx*i,z=origin+dz*i,y=ground(x,z)
      const post=place(g,group(),x,y,z)
      disc(x,z,.155)
      cyl(post,iron,0,.01,0,.168,.167,.036,22)
      cyl(post,zinc,0,.042,0,.167,.031,.046,22)
      cyl(post,zinc,0,.55,0,.026,.026,1.009,12)
      for(const h of [.103,.927,.997])cyl(post,bronze,0,h,0,.039,.039,.038,12)
      mesh(post,orb,zinc,0,1.059,0)
      if(i===count)break
      const q=place(g,group(),x,y,z,angle)
      q.rotation.z=Math.atan2(ground(x+dx,z+dz)-y,spacing)
      const geom=new T.PlaneGeometry(1,1,36,12),pos=geom.attributes.position,uv=geom.attributes.uv
      for(let j=0;j<pos.count;j++){
        const u=uv.getX(j),v=uv.getY(j),edge=sin(PI*u)
        const height=.186+.774*v-.064*edge+.013*edge*cos(v*2.5+u*14+i)
        const ripple=edge*(.037*sin(19*u+v*3+i)+.017*cos(32*u-v*4)+.069)
        pos.setXYZ(j,.079+u*(spacing-.158),height,ripple)
      }
      geom.computeVertexNormals()
      const design=panels[i]
      mesh(q,geom,fabrics[design])
      if(fabrics[design].side!==T.DoubleSide){
        // Print on both faces of the rippled canvas so the name reads
        // correctly looking down the steps as well as up from the road.
        const back=geom.clone()
        back.index.array.reverse()
        for(let j=0;j<uv.count;j++)back.attributes.uv.setX(j,1-uv.getX(j))
        back.computeVertexNormals()
        mesh(q,back,fabrics[design])
      }
      for(const d of [.217,.926]){
        for(const s of [0,1]){
          const t=s?spacing-.104:.104
          bar(q,bronze,[s*spacing,d,0],[t,d,0],.0087)
          cyl(q,zinc,t,d,.012,.018,.018,.017,9).rotation.x=PI/2
          cyl(q,black,t,d,.024,.008,.008,.009,9).rotation.x=PI/2
        }
      }
    }
    hit(start+dx*count/2,origin+dz*count/2,spacing*count,.227,angle)
  }
  run(-85.224,-.484,0,-1.844,[0,1,0])
  // April 2026, looking in from the steps. Leave the gap by the doorway.
  run(-82.214,.387,1.843,-.041,[0,0,1,0,1])
  run(-71.72,.153,1.843,-.041,[1])
  run(-58,.04,1.71,-.039,Array(6).fill(2))
  // The last tub and the menu on the short return close the gap beside
  // the end column. A second pair of tables is set on the far side.
  for(const [X,Z,n] of [[-84.789,-5.957,42],[-84.303,-5.802,173]]){
    place(g,planter({seed:n}),X,ground(X,Z)-.021,Z).scale.setScalar(.768)
    disc(X,Z,.294)
  }
  place(g,menu({seed:71}),-84.622,ground(-84.622,-5.374),-5.374,.49)
  disc(-84.622,-5.374,.405)
  for(const [z,n] of [[-1.996,14],[-4.628,21]]){
    const t=place(g,cafe({seed:n,umbrella:n===14,color:0x2b3838,dark:true}),-86.423,upper(-86.423),z,n*.107)
    t.scale.setScalar(.893)
    t.rotation.order='ZYX';t.rotation.z=.02
  }
}

// Fit the return shopfronts to the four surveyed wall segments around the
// piazza. Only model the faces visible from the colonnade.
function courtyard(g){
  // Clusters share floor levels where the paving allows. Side walls are
  // mitred where two elevations meet at an outward-facing corner.
  const display=[
    [[2,'lounge',.873,0],[3,'art',0,0]],
    [[3,'hall',0,.873]],
    [[3,'club',0,0]],
    [[3,'frames',.856,0],[3,'work',0,0],[2,'hall',0,0]]
  ]
  const walls=[
    [-102.24,-6.65,-101.98,-20.62,5,4.582],
    [-109.84,-5.81,-102.24,-6.65,3,3.855],
    [-108.85,4.43,-109.84,-5.81,3,3.451],
    [-85.08,11.52,-108.85,4.43,8,3.152]
  ]
  for(const [i,[x,z,X,Z,n,top]] of walls.entries()){
    const q=wallFrame(g,x,z,X,Z),l=q.len,t=l/n,levels=[]
    for(let j=0;j<n;j++){
      const f=(j+.5)/n,u=f*l
      const a=lerp(x,X,f),b=lerp(z,Z,f)
      const base=a>=-94?ground(a,b):plazaLevel(a,b)
      const h=top-base,w=t-.383
      levels.push(base+.103)
      const op=place(q,group(),u,base,.296)
      mesh(op,new T.PlaneGeometry(w,h),potteryGlass,0,h/2,.036)
      masonry(op,render,0,-.224,.055,t,.629,.155)
      for(const s of [-1,1]){
        box(op,bronze,s*w/2,h/2,.045,.103,h+.484,.116)
        masonry(op,render,s*(t/2-.076),h/2-.211,.084,.152,h+.548,.209)
      }
      box(op,bronze,0,h*.493,.086,.066,h+.168,.114)
      for(const y of [.114,h-.398,h-.02])box(op,bronze,0,y,.081,w,.067,.109)
      if((j+1)%4===2){
        for(const s of [-1,1]){
          const b=.161*s
          bar(op,zinc,[b,.752,.194],[b,1.475,.194],.019)
          for(const y of [.782,1.425])bar(op,zinc,[b,y,.061],[b,y,.192],.018)
        }
      }
      // Juliet balconies match the projecting dark edges of the upper windows.
      const balcony=Math.min(2.23,.7*t)
      for(const y of [3.255,6.855,10.455]){
        if(y<top||j%3===1)continue
        box(q,black,u,y+1.027,.257,balcony+.106,.054,.078)
        box(q,black,u,y+.112,.257,balcony+.106,.052,.075)
        for(let k=0;k<=13;k++)box(q,black,u+balcony*(k/13-.5),y+.578,.251,.024,.908,.024)
      }
    }
    let first=0
    for(const [count,type,left,right] of display[i]){
      potteryDisplay(q,(first+count*.5)*t,.303,t,top,levels.slice(first,first+count),
        type,150+i*10+first,left,right)
      first+=count
    }
    masonry(q,render,l/2,top+.202,.193,l+.079,.418,.67)
    box(q,bronze,l/2,top+.434,.314,l+.091,.079,.491)
    if(i===0){
      for(const [u,label] of [[.115,'OPTICIAN'],[.326,'PANTILES EYE CENTRE'],[.685,'OPTOMETRIST']]){
        caption(q,label,l*u,top+.204,.544,2.656,.297,'#eeeae2','#544b3c',{border:false,track:.074})
      }
    }
    if(i===1)caption(q,'THE POTTERIES',l*.48,top+.204,.544,3.147,.307,'#eeeae2','#544b3c',{border:false,track:.087})
  }
}

function fountain(g){
  const x=-97.27,z=2.43
  const p=place(g,group(),x,plazaLevel(x,z),z,PI/2)
  const pale=paint(0xe8e8e3,.32)
  // Three broad receding steps below the plinth. The end of the piazza
  // actually meets the slope here, below the flats at The Potteries.
  const riser=paint(0x697373,.53,.17)
  for(let i=0;i<3;i++){
    const d=5.02-i*.654
    box(p,riser,0,-.31+i*.226,-.202,d+2,.86,d)
    box(p,lead,0,.13+i*.226,-.202,d+2.008,.036,d+.012)
  }
  box(p,pale,0,.707,-.41,2.72,.238,2.26)
  box(p,lead,0,.839,-.41,2.49,.047,2.081)
  const steel=artwork(256,704,(ctx,w,h)=>{
    const r=random(284)
    ctx.fillStyle='#d6d7d3';ctx.fillRect(0,0,w,h)
    for(let i=0;i<2400;i++){
      ctx.fillStyle=r()>.5?'#eae7de4f':'#675f5623'
      ctx.fillRect(r()*w,r()*h,.7,32*r())
    }
    for(let i=0;i<32;i++){
      ctx.strokeStyle='#696e7094';ctx.lineWidth=2.5
      ctx.beginPath();ctx.arc(27,40,151+i*12.1,0,2*PI);ctx.stroke()
    }
  })
  steel.color.set(0xb8b8b7);steel.metalness=.66;steel.roughness=.237;steel.side=T.DoubleSide
  for(let i=0;i<3;i++){
    const q=place(p,group(),0,.863,-.41,2*PI*i/3+.816)
    const h=[3.774,2.656,3.274][i]
    const panel=buffers([-.741,.185,.43,.741,.573,.43,-.741,h,.43,.741,h-.579,.43],
      [0,1,2,1,3,2],[0,0,1,0,0,1,1,1])
    mesh(q,panel,steel)
    box(q,zinc,0,.652,.359,.756,1.304,.097)
    bar(q,zinc,[-.741,.178,.43],[-.741,h,.43],.021)
    bar(q,zinc,[-.741,h,.43],[.741,h-.579,.43],.023)
  }
  for(const s of [-1,1]){
    const y=s>0?.163:-.22
    // The southern planter follows the glazing, clear of the second door.
    const q=place(p,group(),s*3.89,y,-.674,s<0?-PI/2-.29:0)
    box(q,black,0,.165,0,3.21,.467,.739)
    for(let i=-1;i<=1;i++){
      const tree=place(q,planter({seed:42+6*i}),i*1.074,-.108,0)
      tree.scale.setScalar(1.261)
    }
  }
}

function furniture(g){
  const lit=new T.MeshStandardMaterial({color:0xfff1d8,emissive:0xffdfab})
  lit.userData.light='sconce'
  const parking=artwork(192,292,(ctx,w,h)=>{
    ctx.fillStyle='#eeeeda';ctx.fillRect(0,0,w,h)
    ctx.strokeStyle='#343837';ctx.lineWidth=5
    ctx.beginPath();ctx.roundRect(5,5,w-10,h-10,11);ctx.stroke()
    ctx.fillStyle='#333532';ctx.font='bold 30px Arial';ctx.textAlign='center'
    ctx.fillText('Restricted',96,44);ctx.fillText('parking',96,78);ctx.fillText('ZONE',96,269)
    ctx.strokeStyle='#a13035';ctx.fillStyle='#203976'
    ctx.lineWidth=13
    ctx.beginPath();ctx.arc(96,157,58,0,2*PI);ctx.fill();ctx.stroke()
    ctx.beginPath();ctx.moveTo(55,116);ctx.lineTo(137,198);ctx.stroke()
  })
  const sign=place(g,group(),-91.264,plazaLevel(-91.264,-18.62),-18.62,.21)
  cyl(sign,zinc,0,1.493,0,.044,.044,3.062)
  box(sign,lead,0,2.579,.052,.648,.964,.046)
  mesh(sign,new T.PlaneGeometry(.621,.941),parking,0,2.579,.078)

  for(const [x,z] of [[-89.1,-12.97],[-98.9,-19.617],[-91.8,-22.061]]){
    const y=plazaLevel(x,z)
    const p=place(g,group(),x,y,z,.352)
    cyl(p,lead,0,2.831,0,.062,.038,5.763,10)
    cyl(p,iron,0,.411,0,.082,.08,.879,10)
    bar(p,lead,[0,5.69,0],[-.524,5.968,0],.037)
    box(p,lead,-.674,5.986,0,.512,.118,.231)
    box(p,lit,-.674,5.913,0,.461,.051,.21)
  }
  for(let j=0;j<8;j++){
    const x=-89.664-j*.368,z=-6.211-j*2.123
    place(g,bollard(),x,plazaLevel(x,z)-.059,z)
  }
  for(const [x,z] of [[-99.6,-14.92]]){
    const q=place(g,group(),x,plazaLevel(x,z)-.051,z)
    cyl(q,bronze,0,.074,0,.821,.811,.351,16)
    cyl(q,black,0,.245,0,.766,.766,.046,16)
    for(let i=0;i<18;i++){
      const a=2*PI*i/18
      bar(q,lead,[.33*cos(a),.271,.33*sin(a)],[.737*cos(a),.271,.737*sin(a)],.017,5)
    }
  }
  for(const [x,z] of [[-100.86,-7.45],[-100.93,-16.41],[-88.46,-8.32],[-88.46,-10.087]]){
    const p=place(g,planter({seed:144}),x,plazaLevel(x,z)-.039,z)
    p.scale.setScalar(1.31)
  }
  // Sheffield stands beside the kerb.
  for(let j=0;j<4;j++){
    const x=-88.06-.223*j,z=-14.737-j*.89
    const p=place(g,group(),x,plazaLevel(x,z),z,.34)
    for(const s of [-1,1]){
      cyl(p,zinc,s*.361,.327,0,.027,.027,.746,8)
      bar(p,zinc,[s*.361,.697,0],[s*.312,.764,0],.026)
    }
    bar(p,zinc,[-.323,.764,0],[.323,.764,0],.027)
  }
}

export function greyLady(g,plant,road){
  const west=place(g,group(),0,0,0)
  west.name='Linden Park Road at the Grey Lady'
  approach(west,plant,road)
  sideElevation(west)
  canvasPanels(west)
  courtyard(west)
  fountain(west)
  furniture(west)
}
