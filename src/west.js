// The return from Sussex Mews to the Lower Walk. The context geometry for the
// octagonal hall is replaced here using the 17 November 2018 LiDAR flight.
import * as T from 'three'
import {group,place,mesh,box,cyl,bar,buffers,paint,random,lerp,PI,sin,cos,hypot} from './core.js'
import {ground,hit,disc} from './ground.js'
import {bench,lamp} from './furniture.js'

const ink=0x20292b,trim=0xe5e3d8,lead=0x434944
const metal=paint(0x3b4141,.57,.47),steel=paint(0x747975,.47,.53)
const windowGlass=paint(0x4d636b,.23,.45)
const textureCache=new Map()
function texture(name,srgb=true){
  if(!textureCache.has(name)){
    const tex=new T.TextureLoader().load('./'+name+'.webp')
    if(srgb)tex.colorSpace=T.SRGBColorSpace
    tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=6
    textureCache.set(name,tex)
  }
  return textureCache.get(name)
}
function surface(name,tint,normal=.65){
  const path='architecture/'+name
  return new T.MeshStandardMaterial({map:texture(path),color:tint,roughness:.84,
    normalMap:texture(path+'_n',false),normalScale:new T.Vector2(normal,normal)})
}
function slab(parent,m,x,y,z,w,h,d,rot=0,tile=2.8){
  const geo=new T.BoxGeometry(w,h,d),uv=geo.attributes.uv
  for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*(k<8?d:w)/tile,uv.getY(k)*(k>=8&&k<16?d:h)/tile)
  return mesh(parent,geo,m,x,y,z,rot)
}
function barrier(x,z,X,Z,width){
  hit((x+X)/2,(z+Z)/2,hypot(X-x,Z-z),width,-Math.atan2(Z-z,X-x))
}

// Sweep a verge, paint stripe or kerb along a path. Extra samples on its
// long edges let the two sides follow the measured grade independently.
function course(g,m,path,offset,width,height,depth=0){
  const pos=[],ix=[],uv=[]
  let distance=0
  function row(x,z,ux,uz){
    const k=pos.length/3
    for(const side of [-.5,.5]){
      const a=x+ux*(offset+side*width),b=z+uz*(offset+side*width)
      pos.push(a,ground(a,b)+height,b);uv.push(distance/3,(side+.5)*width/3)
    }
    if(depth)for(const side of [-.5,.5]){
      const a=x+ux*(offset+side*width),b=z+uz*(offset+side*width)
      pos.push(a,ground(a,b)+height-depth,b);uv.push(distance/3,-depth/3)
    }
    if(!k)return
    const prev=k-(depth?4:2)
    ix.push(prev,prev+1,k,k,prev+1,k+1)
    if(depth)ix.push(prev,k,prev+2,k,k+2,prev+2,prev+1,prev+3,k+1,prev+3,k+3,k+1)
  }
  const normals=path.map(([x,z],i)=>{
    const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)]
    const A=Math.atan2(z-b,x-a),B=Math.atan2(d-z,c-x)
    const t=!i?B:i===path.length-1?A:A+Math.atan2(sin(B-A),cos(B-A))*.5
    const f=1/Math.max(.65,cos(t-(i?A:B)))
    return [-sin(t)*f,cos(t)*f]
  })
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[a,b]=path[i],len=hypot(a-x,b-z)
    const steps=Math.ceil(len/.63)
    for(let j=i===1?0:1;j<=steps;j++){
      const t=j/steps
      if(j)distance+=len/steps
      row(lerp(x,a,t),lerp(z,b,t),lerp(normals[i-1][0],normals[i][0],t),lerp(normals[i-1][1],normals[i][1],t))
    }
  }
  if(depth){
    const last=pos.length/3-4
    ix.push(0,2,1,1,2,3,last,last+1,last+2,last+1,last+3,last+2)
  }
  mesh(g,buffers(pos,ix,uv),m)
}

// One canvas atlas for the enamel signs, pay station and building name.
function signs(){
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  canvas.width=1024;canvas.height=1024
  function rect(x,y,w,h,colour){ctx.fillStyle=colour;ctx.fillRect(x,y,w,h)}
  function label(s,x,y,sz,family='Arial',weight=600,color='#fcfbf2',max=990){
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.font=weight+' '+sz+'px '+family;ctx.fillText(s,x,y,max)
  }
  const cream='#f6f0dd',dark='#161f22',blue='#144a83'
  for(const [i,text] of ['SUSSEX MEWS','LINDEN PARK ROAD','THE OLD AUCTION HOUSE'].entries()){
    const y=i*164
    rect(0,y,1024,164,dark);rect(10,y+9,1004,146,cream);rect(14,y+13,996,138,dark)
    label(text,512,y+86,100,'Georgia',600,cream,938)
    for(const x of [26,998])for(const dy of [26,138])rect(x-4,y+dy-4,8,8,'#99948b')
  }
  rect(0,500,512,512,cream);rect(8,508,496,496,blue)
  label('P',256,772,470)
  rect(520,500,496,512,blue);rect(530,510,476,492,cream)
  rect(542,522,452,92,blue);label('P',582,571,71)
  label('Linden Park',793,571,51,'Arial',600,cream,325)
  label('Pay and display',768,662,51,'Arial',600,dark,428)
  label('Car park',768,715,40,'Arial',500,dark)
  rect(552,746,432,3,dark)
  for(let j=0;j<5;j++){
    rect(566,775+j*19,270-j%3*26,5,'#596470')
    rect(900,775+j*19,66,5,'#475560')
  }
  rect(552,890,432,88,blue);label('Pay here',766,937,50)
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
  const mat=new T.MeshStandardMaterial({map:tex,roughness:.59})
  return function sign(parent,id,x,y,z,w,rot=0){
    const height=id<3?w*.16:w
    const obj=place(parent,group(),x,y,z,rot)
    box(obj,metal,0,0,0,w+.021,height+.019,.033)
    const geo=new T.PlaneGeometry(w,height),uv=geo.attributes.uv
    const [left,top,sw,sh]=id<3?[2,164*id+2,1020,160]:[id===3?2:522,502,id===3?508:492,508]
    for(let i=0;i<4;i++)uv.setXY(i,(left+sw*uv.getX(i))/1024,1-(top+sh*(1-uv.getY(i)))/1024)
    mesh(obj,geo,mat,0,0,.018)
  }
}

function auctionHouse(g,footprints,{brick,slate,sign}){
  // OSM way 1113444047. The intermediate point in the east wall is a door.
  const ring=[[-50.05,55.47],[-50.30,63.01],[-55.52,67.97],[-63.1,67.71],
    [-68.08,62.38],[-68.34,54.71],[-63.19,50.13],[-54.77,50.41]]
  footprints.push(ring)
  const cx=-59.17,cz=59.14
  const hall=group();hall.name='Old Auction House';g.add(hall)
  const roof=[],idx=[],uv=[]
  const panes=[],glazing=[],coords=[]
  const amber=paint(0x758d95,.2,.38)
  const lerpPoint=(p,q,t)=>p.map((n,i)=>lerp(n,q[i],t))
  const point=([x,z],f,y)=>[lerp(cx,x,f),y,lerp(cz,z,f)]
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length]
    const len=hypot(b[0]-a[0],b[1]-a[1])
    const rot=PI-Math.atan2(b[1]-a[1],b[0]-a[0])
    const side=place(hall,group(),(a[0]+b[0])/2,0,(a[1]+b[1])/2,rot)
    slab(side,brick,0,1.12,-.185,len+.09,6.24,.37)
    box(side,lead,0,4.18,.012,len+.17,.19,.32)
    box(side,0x4c4034,0,4.05,.05,len+.1,.108,.16)
    // Brick pilasters recessed below the small dentils, and cast rainwater pipes.
    for(const x of [-len*.46,len*.46]){
      slab(side,brick,x,1.2,.047,.36,5.94,.15)
      box(side,0x704e3d,x,3.72,.10,.45,.14,.21)
    }
    for(let j=-6;j<=6;j++)box(side,0x815c48,j*len/16,3.88,.052,.17,.2,.124)
    cyl(side,ink,-len*.42,1.38,.19,.064,.064,5.61,8)
    if(i===0||i===5||i===7){
      const base=i===0?-.97:-.88
      box(side,ink,0,base+1.35,.023,2.42,2.75,.062)
      for(const s of [-1,1]){
        box(side,windowGlass,s*.57,base+1.5,.065,1.02,1.91,.047)
        box(side,metal,s*.16,base+1.11,.118,.035,.55,.045)
        for(let j=0;j<4;j++)box(side,ink,s*.57,base+.85+j*.44,.105,1.06,.028,.023)
      }
      for(const s of [-1,1])slab(side,brick,s*1.35,base+1.36,.118,.3,2.83,.25)
      box(side,0x958172,0,base+2.78,.16,3.17,.19,.42)
      sign(side,2,0,base+3.25,.11,2.84)
    } else if(i===6||i===4){
      for(const x of [-1.62,1.62]){
        box(side,0xede9d8,x,1.7,.023,1.68,1.89,.086)
        box(side,windowGlass,x,1.7,.075,1.49,1.73,.055)
        for(let j=-1;j<=1;j++){
          box(side,trim,x+.37*j,1.7,.12,.035,1.76,.04)
          box(side,trim,x,1.7+.425*j,.12,1.54,.039,.04)
        }
        box(side,0xafa698,x,.715,.106,1.94,.132,.34)
      }
    }
    // Octagonal tiled roof, a raised white clerestory and its glazed pyramid.
    const v=roof.length/3
    roof.push(...point(a,1.035,4.26),...point(b,1.035,4.26),...point(b,.448,6.43),...point(a,.448,6.43))
    uv.push(0,0,len/3,0,len*.724/3,1.8,len*.276/3,1.8)
    idx.push(v,v+2,v+1,v,v+3,v+2)
    bar(hall,0x564f48,point(a,1.04,4.27),point(a,.44,6.47),.058,6)
    const p=point(a,.45,6.81),q=point(b,.45,6.81)
    box(hall,trim,(p[0]+q[0])/2,6.81,(p[2]+q[2])/2,len*.46,.88,.18,rot)
    box(hall,windowGlass,(p[0]+q[0])/2+sin(rot)*.11,6.8,(p[2]+q[2])/2+cos(rot)*.11,len*.44,.58,.03,rot)
    const apex=[cx,9.27,cz]
    const p0=point(a,.463,7.21),p1=point(b,.463,7.21)
    const index=panes.length/3
    panes.push(...p0,...p1,...apex);coords.push(0,0,1,0,.5,1);glazing.push(index,index+2,index+1)
    bar(hall,trim,p0,p1,.066,6)
    for(let j=0;j<4;j++){
      const v=lerpPoint(p0,p1,j/4)
      bar(hall,trim,v,apex,j===0?.045:.026,5)
      bar(hall,trim,[v[0],6.41,v[2]],v,.042,5)
    }
  }
  mesh(hall,buffers(roof,idx,uv),slate)
  mesh(hall,buffers(panes,glazing,coords),amber)
  cyl(hall,steel,cx,9.35,cz,.11,.054,.26,7)
}

// Small broadleaf sprays share the plane-tree atlas. Mottled, rounded cores
// hold the silhouette at a distance while the leaves break up the clipped edge.
function hedgeBuilder(g,rng,leaf,core){
  return function hedge(x,z,X,Z,width,height,base=.2){
    const length=hypot(X-x,Z-z),a=(X-x)/length,b=(Z-z)/length
    const pos=[],norm=[],uv=[],ix=[],col=[]
    const stems=[],ind=[],c=[],u=[]
    const n=Math.ceil(length/.41),loop=9
    const at=(s,h,o)=>[x+s*a-b*o,ground(x+s*a,z+s*b)+h,z+s*b+a*o]
    const top=s=>height*(.90+.065*sin(s*2)+.04*cos(4.5*s)-.16*Math.exp(-Math.min(s,length-s)*2))
    for(let j=0;j<=n;j++){
      const s=j*length/n
      for(let i=0;i<=loop;i++){
        const t=i*2*PI/loop
        const y=top(s)*(.49+.51*cos(t))
        const end=j===0||j===n
        const r=width*(.31+.06*rng())*(end?.01:1)
        stems.push(...at(s,base+(end?.4*height:y),r*sin(t)))
        const shade=(.8+.6*rng())*(.48+.72*y/height)
        c.push(.54*shade,.72*shade,.39*shade);u.push(s/1.45,2*i/loop)
        const k=stems.length/3-1
        if(i&&j)ind.push(k-loop-2,k-loop-1,k,k-loop-2,k,k-1)
      }
    }
    mesh(g,buffers(stems,ind,u,null,c),core)
    for(let j=0;j<length*76;j++){
      const s=rng()*length,t=(rng()-.5)*4.7,h=top(s)
      const y=base+h*(.51+.50*cos(t))+.105*rng()
      const r=width*(.34+.16*rng())*sin(t)
      const p=at(s,y,r),yaw=Math.atan2(b,a)+(rng()-.5)*1.2
      const turn=(rng()-.5)*1.7+t*.56
      const dx=-b*sin(turn),dz=a*sin(turn),dy=cos(turn)
      const m=.34+rng()*.35,shade=(.68+rng()*.47)*(.53+.43*(y-base)/height)
      const u0=Math.floor(rng()*4)*.25,v0=rng()<.5?.5:.75
      const k=pos.length/3
      for(let row=0;row<2;row++)for(const e of [-1,1]){
        const w=e*m*.49,l=m*(row-.44)
        pos.push(p[0]+w*cos(yaw)+l*dx,p[1]+l*dy+e*.022,p[2]+w*sin(yaw)+l*dz)
        const nx=-b*sin(t)+e*.21*a,nz=a*sin(t)+e*.21*b,ny=.56+.42*cos(t)
        const f=1/hypot(hypot(nx,nz),ny)
        norm.push(nx*f,ny*f,nz*f)
        uv.push(u0+(e===1?.249:.001),v0+row*.248+.001)
        const light=shade*(row===1?1:.62)
        col.push(.78*light,light,.82*light)
      }
      ix.push(k,k+1,k+2,k+1,k+3,k+2)
    }
    mesh(g,buffers(pos,ix,uv,norm,col),leaf)
    barrier(x,z,X,Z,width*.84)
  }
}

// Two parked cycles against a Sheffield stand by the service-lane wall.
function cycleStand(g,x,z){
  const base=ground(x,z),stand=place(g,group(),x,base,z,PI/2)
  const black=0x28282a
  for(const s of [-1,1]){
    cyl(stand,metal,s*.409,.37,0,.033,.033,.76,8)
    cyl(stand,metal,s*.409,.04,0,.075,.075,.08,8)
    bar(stand,metal,[s*.409,.72,0],[s*.337,.805,0],.033,7)
  }
  box(stand,metal,0,.805,0,.72,.062,.064)
  const tyre=new T.TorusGeometry(.327,.021,5,32),rim=new T.TorusGeometry(.298,.013,4,28)
  for(const s of [-1,1]){
    const frame=s===1?0x425f5d:0x8c4938
    const bike=place(stand,group(),.1*s,.015,s*.27,s===1?0:PI)
    bike.rotateX(-.092)
    for(const k of [-1,1]){
      const hub=k*.535
      mesh(bike,tyre,black,hub,.345,0)
      mesh(bike,rim,steel,hub,.345,0)
      cyl(bike,steel,hub,.345,0,.038,.038,.142,7).rotation.x=PI/2
      for(let j=0;j<10;j++){
        const a=PI*j/10,dx=cos(a)*.294,dy=sin(a)*.294
        bar(bike,steel,[hub+dx,.345+dy,0],[hub-dx,.345-dy,0],.00265,3)
      }
    }
    const socket=[-.06,.307,0],seat=[-.212,.841,0],head=[.376,.824,0],fork=[.416,.68,0]
    for(const [a,b,r] of [[socket,seat,.022],[socket,fork,.025],[seat,head,.018],[head,fork,.023]]){
      bar(bike,frame,a,b,r,7)
    }
    for(const k of [-1,1]){
      const rear=[-.535,.345,k*.049]
      bar(bike,frame,rear,seat,.011,5);bar(bike,frame,rear,socket,.012,5)
      bar(bike,frame,[.535,.345,k*.049],fork,.013,5)
      bar(bike,black,[-.528,.345+k*.038,.061],[-.06,.307+k*.087,.061],.006,4)
      bar(bike,steel,[-.06,.307,k*.07],[-.06+k*.116,.307+k*.104,k*.075],.014,5)
      box(bike,black,-.06+k*.116,.307+k*.104,k*.112,.088,.019,.106)
    }
    cyl(bike,metal,-.06,.307,.056,.098,.098,.022,14).rotation.x=PI/2
    cyl(bike,steel,-.06,.307,.073,.032,.032,.036,8).rotation.x=PI/2
    bar(bike,steel,seat,[-.239,.966,0],.016,7)
    const saddle=mesh(bike,new T.SphereGeometry(1,8,5),0x382e2b,-.227,.976,0)
    saddle.scale.set(.133,.037,.077)
    bar(bike,steel,head,[.346,.992,0],.017,7)
    bar(bike,steel,[.346,.992,0],[.411,1.017,0],.014,6)
    bar(bike,metal,[.411,1.017,-.227],[.411,1.017,.227],.013,6)
    for(const k of [-1,1]){
      bar(bike,black,[.411,1.017,k*.19],[.325,1.045,k*.296],.019,6)
      bar(bike,metal,[.398,.996,k*.18],[.367,.972,k*.259],.006,4)
    }
    box(bike,0xa42920,-.249,.862,0,.033,.059,.049)
  }
  hit(x,z,.63,1.94)
}

function streetFixtures(g,sign){
  cycleStand(g,-43.13,64.27)
  function post(x,z,h,r=.047){
    const y=ground(x,z)
    cyl(g,metal,x,y+h*.5,z,r,r*.78,h,9)
    cyl(g,lead,x,y+.138,z,r*1.45,r*1.28,.30,9)
    disc(x,z,r*1.4)
    return y
  }
  for(const [x,z,rot] of [[-83.3,20.6,1.64],[-75.1,34.7,-1.58],[-71.4,48.2,-1.99],[-43.3,53.45,1.6]]){
    const y=post(x,z,5.62,.073)
    const head=place(g,group(),x,y+5.65,z,rot)
    box(head,metal,0,0,.21,.24,.12,.67)
    const opal=new T.MeshStandardMaterial({color:0xefeaca,roughness:.34,emissive:0x352e17})
    opal.userData.light='street'
    box(head,opal,0,-.058,.275,.174,.052,.43)
  }
  for(const [x,z,rot] of [[-74.6,41.1,-1.94],[-43.22,47.4,-.38],[-44,57.4,1.38]]){
    const y=post(x,z,2.68)
    sign(g,3,x+sin(rot)*.057,y+2.32,z+cos(rot)*.057,.63,rot)
  }
  for(const [x,z,rot] of [[-69.5,48.05,PI],[-44.4,55.2,PI/2]]){
    const y=ground(x,z)
    const machine=place(g,group(),x,y,z,rot)
    box(machine,lead,0,.09,0,.64,.18,.58)
    box(machine,0x294b63,0,1,0,.55,1.83,.44)
    box(machine,ink,0,1.94,.01,.64,.09,.51)
    box(machine,0x789485,0,1.5,.226,.42,.38,.022)
    box(machine,ink,0,1.49,.245,.31,.16,.015)
    box(machine,0xa1b9a2,0,1.49,.262,.28,.125,.015)
    box(machine,ink,0,.85,.224,.37,.11,.026)
    box(machine,steel,0,.80,.252,.40,.025,.095)
    for(let j=0;j<4;j++)box(machine,j<3?0xcbc6a7:0x6cb363,-.159+j*.103,1.15,.24,.077,.068,.017)
    sign(machine,4,.74,1.48,.035,.82)
    cyl(machine,metal,.74,.89,0,.036,.036,1.8,8)
    hit(x+.38*cos(rot),z-.38*sin(rot),1.55,.5,rot)
  }
  for(const [x,z,rot] of [[-73.1,27.8,-1.55],[-43.3,39.75,.04]]){
    const seat=place(g,bench(),x,ground(x,z),z,rot)
    seat.scale.setScalar(.91);hit(x,z,1.72,.65,rot)
  }
  for(const [x,z] of [[-36.6,42.4],[-36.55,51.6]]){
    place(g,lamp(),x,ground(x,z),z);disc(x,z,.13)
  }
  for(const [x,z] of [[-43.1,60.8],[-48.8,46.4],[-56.6,47.31],[-70.3,38.9],[-83.2,23.6],[-75.7,29],[-77.8,18.9],[-40.1,61]]){
    const y=ground(x,z)
    const drain=place(g,group(),x,y+.016,z,.12)
    drain.rotation.x=-Math.atan(ground(x,z+.5)-ground(x,z-.5))
    drain.rotation.z=Math.atan(ground(x+.5,z)-ground(x-.5,z))
    box(drain,metal,0,0,0,.49,.018,.53)
    for(let j=-4;j<=4;j++)box(drain,0x191d1c,j*.048,.01,0,.027,.008,.39)
  }
}

function approaches(g,{brick,stone,sign,hedge}){
  const curb=0xaaa69a,yellow=0xc8a341,chalk=0xcccac0
  const doubleYellow=path=>{
    for(const o of [-.07,.07])course(g,yellow,path,o,.071,.018)
  }
  function lowWall(x,z,X,Z,h,w=.33){
    const n=Math.ceil(hypot(X-x,Z-z)/2.9),angle=-Math.atan2(Z-z,X-x)
    const step=hypot(X-x,Z-z)/n
    for(let i=0;i<n;i++){
      const a=lerp(x,X,(i+.5)/n),b=lerp(z,Z,(i+.5)/n),y=ground(a,b)
      slab(g,brick,a,y+h*.5-.105,b,step+.006,h+.21,w,angle)
      slab(g,stone,a,y+h+.023,b,step-.012,.091,w+.085,angle,1.9)
    }
    barrier(x,z,X,Z,w)
  }
  // The loop below the old hotel, including the retained portion of the
  // former rear court and the double yellow lines outside the mews.
  lowWall(-72,19.4,-72.35,35.7,.42,.34)
  lowWall(-72.35,35.7,-69.3,39.1,.49,.39)
  lowWall(-69.3,39.1,-48.5,40.7,.64,.36)
  lowWall(-48.5,40.7,-48.2,34.8,.74,.35)
  lowWall(-72,19.4,-68.6,18.8,.44,.34)
  hedge(-71.1,20,-71.5,35,1.5,1.45,.24)
  hedge(-71,35.5,-68.3,38.3,1.21,1.5,.24)
  hedge(-69.15,38.48,-49.2,40.1,1.42,1.22,.39)
  hedge(-48.98,39.4,-48.95,34.65,1.32,1.05,.42)
  // Gated access to the service yard at the back of the lower terrace.
  for(let j=0;j<=8;j++){
    const x=-48.12+6.48*j/8,z=35.2
    const y=ground(x,z)
    box(g,metal,x,y+.55,z,.059,1.19,.063)
  }
  for(const h of [.21,1.06])box(g,metal,-44.88,ground(-45,35.2)+h,35.2,6.5,.065,.049)
  barrier(-48.16,35.2,-41.6,35.2,.11)
  lowWall(-73.1,47.1,-52.3,48.35,.58)
  lowWall(-52.3,48.35,-48,49.6,.58)
  lowWall(-48,49.6,-44.15,51.15,.58)
  lowWall(-44.15,51.15,-44.18,56.55,.61)
  lowWall(-44.24,61.95,-44.6,68.9,.66)
  hedge(-66.3,48.08,-54,48.82,1.18,.95,.51)
  hedge(-53.5,49,-45.12,51.7,1.14,.81,.48)
  hedge(-44.9,51.8,-44.98,55,1.03,1.04,.44)
  hedge(-44.91,62.7,-45.2,68.3,1.14,1.16,.53)
  hedge(-43.9,71.22,-35.1,73.1,1.35,1.63,.01)
  hedge(-39,73.75,-32.1,75.9,1.6,1.49,.05)
  lowWall(-44.38,69.4,-35.2,72.54,.54)
  sign(g,0,-70.53,ground(-70.53,38.04)+.31,38.04,1.36,-.84)
  sign(g,1,-72.29,ground(-72.29,23.1)+.25,23.1,1.77,-PI/2-.02)
  const lindenLeft=[[-82.65,11.4],[-83.26,19.8],[-84.13,29.1],[-84,32.3],[-84.9,34.1],[-86.3,35]]
  const lindenRight=[[-68.9,15.85],[-71.4,15.9],[-73.4,16.5],[-74.2,18.2],[-75.8,28.1],[-75.7,36.9],[-74.3,39.25],[-71.6,40.9],[-67.3,41.44]]
  const mewsSouth=[[-75.25,50.9],[-75.29,47.64],[-74.6,46.49],[-73.2,46.04],[-43,47.58],[-42.51,48.15],[-42.83,56.75]]
  const lindenFar=[[-86.8,42],[-84.8,43.1],[-83.3,45.3],[-82.6,50.8],[-84.4,60]]
  for(const [path,dir] of [[lindenLeft,1],[lindenRight,-1],[mewsSouth,1],[lindenFar,1]]){
    course(g,curb,path,0,.165,.083,.127)
    course(g,stone,path,dir*.78,1.38,.067,.095)
    course(g,0x504d46,path,dir*1.482,.036,.068)
  }
  doubleYellow([[-74.92,36.6],[-74.07,38.9],[-71.55,40.42],[-67,40.92],[-48.15,42.3],[-46.3,42.05]])
  doubleYellow([[-72.6,45.76],[-43.36,47.18],[-42.2,47.9],[-42.46,56.8]])
  doubleYellow([[-42.37,61.35],[-42.43,67.29],[-41.77,68.79],[-40.46,69.46],[-34.71,71.1]])
  doubleYellow([[-38.42,66.97],[-39.54,66.09],[-39.86,63.78],[-39.53,51.16]])
  for(let j=0;j<9;j++){
    const z=43+j*3.6
    course(g,chalk,[[-79.4,z],[-79.3,z+1.74]],0,.103,.02)
  }
  for(let j=0;j<7;j++){
    const z=41.2+j*.65
    for(const x of [-74.4,-74.16])course(g,chalk,[[x,z],[x,z+.44]],0,.094,.023)
  }
  // Spaces behind the retaining wall on the two sides of the hall.
  for(let j=0;j<7;j++){
    const z=51.18+j*2.47
    course(g,chalk,[[-70.41,z],[-74.52,z]],0,.079,.012)
    if(j<3||j>4)course(g,chalk,[[-44.81,z],[-49.48,z]],0,.073,.016)
  }
  for(let j=0;j<11;j++){
    const x=-70+j*2.38
    course(g,chalk,[[x,69.2],[x,74.8]],0,.078,.013)
  }
  // Reflective bollards mark the edge of the traversable section.
  for(let j=0;j<6;j++){
    const x=-83+j*1.32,z=47.93+.049*j
    const y=ground(x,z)
    cyl(g,ink,x,y+.355,z,.089,.069,.73,7)
    cyl(g,0xd2d0b9,x,y+.57,z,.083,.081,.059,7)
    disc(x,z,.095)
  }
}

// A small seamless understorey material keeps holes in the leaf sprays from
// exposing a uniform coloured wall between the branches.
function leafLitter(){
  const c=document.createElement('canvas'),ctx=c.getContext('2d'),rand=random(2288)
  c.width=c.height=512
  ctx.fillStyle='#303e29';ctx.fillRect(0,0,512,512)
  for(let j=0;j<13500;j++){
    const x=rand()*512,y=rand()*512,angle=rand()*PI
    const s=2+rand()*7
    const tone=31+rand()*65+23*sin(.039*x)*cos(.049*y)
    ctx.fillStyle='hsl('+(76+rand()*35)+' 31% '+(tone*.37)+'%)'
    for(const X of [x,x+(x<256?512:-512)])for(const Y of [y,y+(y<256?512:-512)]){
      if(X< -10||Y< -10||X>522||Y>522)continue
      ctx.beginPath();ctx.ellipse(X,Y,s,s*.51,angle,0,PI*2);ctx.fill()
    }
  }
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4
  return new T.MeshStandardMaterial({map,vertexColors:true,roughness:.94,side:T.DoubleSide})
}

function woodedRise(g,rng,leaf,core){
  // The land climbs over 9 m beyond the edge of the car park. The ground
  // profile and tree line are sampled from the same flight as the passage.
  const positions=[],uv=[],colors=[],index=[]
  for(let j=0;j<=14;j++)for(let i=0;i<=22;i++){
    const x=-123+4*i,z=72+4*j
    const h=-1.77+Math.max(0,z-73)*.204+Math.max(0,z-98)*.057+Math.sin(x*.46+z*.22)*.68
    positions.push(x,h,z);uv.push(i*.4,j*.4)
    colors.push(.62,.72,.54)
    const n=i+j*23
    if(i&&j)index.push(n-24,n-1,n,n-24,n,n-23)
  }
  mesh(g,buffers(positions,index,uv,null,colors),core)
  const v=[],u=[],rgb=[],idx=[],norm=[]
  function crown(x,y,z,r,h){
    // One shaded core and a fan of outward-facing sprays per distant crown.
    const shell=new T.SphereGeometry(1,8,5)
    const p=shell.attributes.position,t=shell.attributes.uv,c=[]
    const warm=.4+rng()*.46
    for(let k=0;k<p.count;k++){
      const dx=p.getX(k),dy=p.getY(k),dz=p.getZ(k)
      const s=.84+.09*sin(dx*5+dz*14+dy*6+x)+.05*cos(dx*9+dy*13+z)
      p.setXYZ(k,r*dx*s,h*dy*s,r*dz*s)
      t.setXY(k,t.getX(k)*3,t.getY(k)*2)
      const light=(.58+.38*dy)*(.72+.39*rng())
      c.push(light*warm,light,light*.75)
    }
    shell.setAttribute('color',new T.Float32BufferAttribute(c,3))
    mesh(g,shell,core,x,y,z)
    for(let j=0;j<53;j++){
      const theta=rng()*PI*2,up=rng()*1.7-.7,d=Math.sqrt(1-up*up)
      const a=cos(theta),b=sin(theta)
      const X=x+r*a*d*.89,Y=y+h*up*.92,Z=z+r*b*d*.89
      const w=r*(.19+rng()*.18),shade=(.47+up*.31)*(.8+rng()*.45)
      const start=Math.floor(rng()*4)*.25,base=rng()<.5?.5:.75,k=v.length/3
      for(const j of [0,1])for(const sign of [-1,1]){
        const off=w*(j-.39)*.85
        v.push(X-w*b*sign+off*a,Y+off*1.8,Z+w*a*sign+off*b)
        norm.push(a*.76,.65,b*.76)
        u.push(start+(sign===1?.249:.001),base+.001+j*.248)
        const br=shade*(j?1.06:.7)
        rgb.push(br*warm,br,br*.84)
      }
      idx.push(k,k+1,k+2,k+1,k+3,k+2)
    }
  }
  for(let x=-108;x< -33;x+=4.4){
    const z=84+4*cos(x*.25)
    crown(x,3.2+rng()*1.9,z,4.6+rng(),4.3+rng()*1.6)
    crown(x,9+3*cos(x*.14)+3*rng(),z+13,6+rng()*2,6+rng()*3)
  }
  for(let z=52;z<80;z+=4.4)crown(-94-rng()*2,1.8+rng()*1.8,z,3.4+rng()*1.3,3.7+rng()*1.5)
  for(let z=26;z<80;z+=7.1)crown(-111-rng()*4,4.2+rng()*4,z,6.7+rng()*2,7+rng()*4)
  mesh(g,buffers(v,idx,u,norm,rgb),leaf)
}

// Keep the service-side walls of Sussex House in scale with the occupied
// floors on the Lower Walk. Pipework follows the step in the rear elevation.
function serviceYard(g,{brick,slate}){
  const foot=ground(-68.8,17.7)
  const door=paint(0x344346,.61,.07)
  function casement(parent,x,y,w=1.16,h=1.45){
    box(parent,lead,x,y,0,w+.22,h+.19,.08)
    box(parent,trim,x,y,.04,w+.16,h+.13,.085)
    box(parent,windowGlass,x,y,.095,w,h,.072)
    box(parent,trim,x,y,.14,.049,h,.046)
    for(const s of [-.48,0,.48])box(parent,trim,x,y+s*h,.139,w+.02,.043,.05)
    box(parent,0xc2c1b4,x,y-h/2-.084,.123,w+.4,.113,.41)
  }
  function pipe(parent,x,h){
    cyl(parent,ink,x,h*.45,.14,.057,.057,h*1.12,8)
    for(const y of [.15,2.2,h*.6,h-.25])cyl(parent,metal,x,y,.14,.076,.076,.076,7)
  }
  const end=place(g,group(),-69.69,foot,23.16,-PI/2-.125)
  for(const x of [-3.09,-.47,2.65])casement(end,x,1.46,1.13,1.32)
  for(const x of [-4.63,4.68])pipe(end,x,8.45)
  box(end,0x595852,0,-.02,.025,10.84,.63,.08)
  const back=place(g,group(),-59.617,foot,29.977,-.125)
  for(let j=0;j<8;j++){
    const x=-9.18+j*2.62
    if(j!==2&&j!==6)casement(back,x,1.37,1.13,1.52)
    else{
      box(back,trim,x,1.07,.065,1.53,2.47,.18)
      box(back,door,x,1,.17,1.25,2.30,.075)
      box(back,windowGlass,x,1.53,.217,.98,.93,.042)
      for(const t of [-.33,0,.33])box(back,door,x+t,1.53,.24,.047,.958,.04)
      box(back,0xaaa18c,x+.47,.92,.24,.124,.085,.117)
      box(back,lead,x,2.49,.285,1.87,.13,.69)
      box(back,0x767773,x,-.103,.38,1.5,.22,.8)
    }
    if((j&3)===0)pipe(back,x-1.22,8.75)
  }
  box(back,0x514e46,0,-.17,.035,21.5,.49,.09)
  // Low brick projection and storage doors below the main eaves.
  slab(g,brick,-50.6,.96,34.47,3.48,3.89,6.46,-.029)
  slab(g,slate,-50.6,3.04,34.47,3.77,.33,6.73,-.029)
  box(g,lead,-50.6,2.86,37.86,3.82,.146,.19,-.029)
  for(const x of [-51.24,-50.14]){
    box(g,door,x,.67,37.76,1.06,2.23,.14)
    for(let k=0;k<6;k++)box(g,0x26363b,x-.42+k*.166,.67,37.84,.016,2.18,.017)
  }
  hit(-50.6,34.47,3.52,6.51,-.029)
  // A gated bin recess on the opposite side of the yard.
  for(const [x,z] of [[-71.04,32],[-70.12,32.06],[-69.2,32.13],[-68.3,32.2]]){
    const y=ground(x,z)
    box(g,ink,x,y+.61,z,.75,.92,.74)
    box(g,0x295047,x,y+1.122,z,.82,.122,.83)
    for(const s of [-1,1])cyl(g,ink,x+s*.31,y+.141,z+.293,.117,.117,.082,6).rotation.z=PI/2
  }
}

// Street-facing bays of the modern block. Register the bronze frames to the
// existing context model by using the actual two vertices along the road.
function potteries(g,{stone,brick,sign,hedge}){
  hit(-85.442,11.344,.71,.344,0,false)
  const x=-85.08,z=11.52,X=-88,Z=33.2
  const angle=PI-Math.atan2(Z-z,X-x),length=hypot(X-x,Z-z)
  const p=place(g,group(),(x+X)/2,0,(z+Z)/2,angle)
  const wall=paint(0x675947,.37,.57),brass=paint(0xb39768,.43,.56)
  const shop=new T.MeshStandardMaterial({color:0x686065,map:texture('architecture/decor_shop'),metalness:.26,roughness:.19})
  const lobby=new T.MeshStandardMaterial({color:0x696a67,map:texture('architecture/comfy_cafe'),metalness:.31,roughness:.21})
  const unit=length/7
  const front=place(p,group(),0,0,.104)
  for(let j=0;j<7;j++){
    const a=(j-3)*unit,t=1-(j+.5)/7
    const y=ground(lerp(x,X,t),lerp(z,Z,t))
    const sill=y+.094,top=2.88,h=top-sill,m=(sill+top)/2
    slab(front,stone,a,y-.278,.12,unit-.008,.78,.29)
    const geo=new T.PlaneGeometry(unit-.19,h),uv=geo.attributes.uv
    for(let k=0;k<4;k++)uv.setXY(k,
      (j<3?.566:.07)+(j%3+uv.getX(k))*.127,.305+uv.getY(k)*.414)
    mesh(front,geo,j<3?lobby:shop,a,m,.175)
    for(const b of [-1,1])box(front,wall,a+b*(unit/2-.08),m,.173,.159,h+.06,.143)
    box(front,wall,a,top,.142,unit,.11,.263)
    box(front,wall,a,sill+.058,.186,unit,.124,.156)
    box(front,wall,a,m,.206,.069,h,.097)
    box(front,wall,a,top-.5,.206,unit,.06,.097)
    if(j===1||j===5){
      for(const s of [-1,1]){
        const w=a+s*.145
        bar(front,brass,[w,y+.67,.332],[w,y+1.48,.332],.021,7)
        for(const b of [.706,1.436])bar(front,brass,[w,y+b,.24],[w,y+b,.337],.018,6)
      }
    }
  }
  for(let k=0;k<4;k++){
    const h=3.24+3.59*k
    box(p,wall,0,h,.208,length,.114,.38)
    if(k!==0){
      const a=-3*unit,level=h+.12
      slab(p,stone,a,level,.672,unit+.28,.148,1.37)
      for(const side of [-1,1]){
        const offset=a+side*unit/2
        box(p,metal,offset,level+.63,1.27,.047,1.15,.047)
        box(p,metal,offset,level+1.18,.74,.058,.058,1.15)
        for(let n=0;n<7;n++)box(p,metal,offset,level+.63,.24+n*.14,.021,1.1,.029)
      }
      box(p,metal,a,level+1.18,1.27,unit+.15,.062,.062)
      for(let n=0;n<21;n++)box(p,metal,a+(n-10)*unit/21,level+.62,1.27,.022,1.082,.024)
    }
  }
  barrier(x+.33,z,X+.33,Z,.32)
  // Low retaining walls sit beyond the walkable kerb on either side of
  // Linden Close. The central gap preserves the view down the road.
  slab(g,brick,-94.4,-.88,37.55,13.2,2.04,.39,-.32)
  slab(g,stone,-94.4,.17,37.55,13.3,.093,.45,-.32)
  hedge(-99.38,35.3,-88.8,38.6,1.11,1.38,1.07)
  slab(g,brick,-86.91,-.95,57.61,.39,1.94,24.23)
  slab(g,stone,-86.91,.05,57.61,.48,.081,24.3)
  hedge(-87.48,46,-87.48,67,1.18,1.21,1)
  sign(g,1,-86.69,-.27,47.18,1.9,PI/2)
}

export function west(g,footprints,plant){
  const rng=random(1113444047),section=group()
  g.add(section);section.name='Linden Park Road and western Sussex Mews'
  const brick=surface('red_bricks_04',0xdac4a4)
  const slate=surface('roof_slates_03',0x9c9991)
  const stone=new T.MeshStandardMaterial({map:texture('textures/stone_pavers_diff'),
    normalMap:texture('textures/stone_pavers_nor_gl',false),normalScale:new T.Vector2(.42,.42),
    roughness:.87,color:0xcfc7b4})
  const leaf=new T.MeshStandardMaterial({map:texture('trees/foliage'),alphaTest:.45,
    side:T.DoubleSide,roughness:.94,vertexColors:true})
  const core=leafLitter()
  const sign=signs(),hedge=hedgeBuilder(section,rng,leaf,core)
  auctionHouse(section,footprints,{brick,slate,sign})
  approaches(section,{brick,stone,sign,hedge})
  serviceYard(section,{brick,slate})
  potteries(section,{stone,brick,sign,hedge})
  streetFixtures(section,sign)
  woodedRise(section,rng,leaf,core)
  for(const [x,z,s] of [[-66.7,35.3,.71],[-52.4,37,.64],[-66.6,49.7,.83],
    [-88.8,36.6,.68],[-88.9,57,1.1],[-84.4,74,1.18],[-75.4,79,1.3],
    [-67.2,81.5,1.4],[-45,77.3,1.09],[-39.5,78.4,1.34]]){
    plant(x,z,s,true)
    if(z<48&&x>-86)disc(x,z,.24*s)
  }
}
