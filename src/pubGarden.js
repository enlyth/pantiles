// Outdoor seating at the Sussex Arms. See data/sussex/README.md for the two
// rear views and the survey evidence for the edge of the seating area.
import * as T from 'three'
import {group,place,mesh,box,cyl,bar,paint,buffers,random,lerp,PI,sin,cos} from './core.js'
import {ground,hit,disc} from './ground.js'
import {gardenLeafMaterial} from './sussex.js'
import {dark,iron,lead,zinc,ivory,artwork,plate,caption} from './masonry.js'
import {plank} from './timber.js'

const mount=(g,x,z,a=0)=>place(g,group(),x,ground(x,z),z,a)
const plankMats=new Map()
function timber(m,o){
  // Preserve the grain, rounded edges and end faces on each sawn plank.
  const old=o.material,key=m+'_'+old.id
  if(!plankMats.has(key)){
    const mat=old.clone()
    mat.color.multiply(new T.Color(m))
    plankMats.set(key,mat)
  }
  o.material=plankMats.get(key)
  return o
}
const ash=0x93bcf1,cedar=0xffbe86,pine=0xffe7c6,stained=0x4c545d
export function picnicTable(g,x,z,seed,{y=-.38,angle=seed*.008,againstWall=false,style=0}={}){
  const p=place(g,group(),x,y,z,angle)
  if(againstWall)p.name='Sussex Arms planter table'
  const rear=style>0
  if(rear){
    // Level furniture on uneven setts. Each end follows the underlying grade.
    p.rotation.order='YXZ'
    p.rotation.x=-Math.atan(ground(x+.5*sin(angle),z+.5*cos(angle))-ground(x-.5*sin(angle),z-.5*cos(angle)))
    p.rotation.z=Math.atan(ground(x+.5*cos(angle),z-.5*sin(angle))-ground(x-.5*cos(angle),z+.5*sin(angle)))
  }
  // The planter has its own seat. End both rails under the narrower top
  // and use upright legs on that side to leave the bench clear.
  function crossRail(y,z,w,h,half,s){
    const end=againstWall?.225:half
    plank(p,(end-half)/2,y,z,w,h,half+end,s,PI/2)
  }
  for(const side of [-1,1]){
    const t=side*.512
    for(const k of [-1,1]){
      const upright=againstWall&&k>0,bolt=upright?.14:k*.327
      const leg=plank(p,upright?.14:k*.321,.363,t,.094,.085,upright?.744:.829,seed+side*3+k)
      leg.rotation.order='ZXY';leg.rotation.x=-PI/2;leg.rotation.z=upright?0:k*.46
      cyl(p,zinc,bolt,.384,t+side*.084,.017,.017,.105,9).rotation.x=PI/2
      cyl(p,iron,bolt,.384,t+side*.139,.009,.009,.013,6).rotation.x=PI/2
      if(!(againstWall&&side>0))plank(p,k*.061+side*.582,.456,0,.116,.054,1.467,seed+k+side*7)
    }
    crossRail(.378,t+side*.089,.084,.101,.687,seed+1)
    crossRail(.68,t-side*.085,.079,.089,.373,seed+4)
  }
  plank(p,0,.394,0,.083,.084,1.131,seed+2)
  const boards=againstWall?5:6
  for(let j=0;j<boards;j++){
    plank(p,(j-2.5)*.128,.747,0,.123,.055,1.509,seed+j)
    for(const s of [-1,1])cyl(p,lead,(j-2.5)*.128,.775,s*.427,.005,.005,.003,6)
  }
  if(rear){
    p.traverse(o=>{
      if(o.isMesh&&o.material.normalMap)timber(style===3?0xc9c3ba:pine,o)
    })
  }
  if(style===1||style===2)drinks(p,seed,style)
  else if(style!==4)flowers(p,seed)
  // Keep the aisle-side edge fixed when trimming the planter side.
  const inset=againstWall?.225:0
  hit(x-inset*cos(angle),z+inset*sin(angle),1.44-2*inset,1.56,angle)
  return p
}
function flowers(p,seed){
  const y=.775
  cyl(p,0x68442c,.076,y+.087,.17,.082,.112,.177,10)
  cyl(p,0x442f21,.076,y+.177,.17,.106,.106,.014,10)
  const rng=random(3115+seed)
  for(let i=0;i<21;i++){
    const d=rng()*.12,a=i*2.397
    const tip=[.076+cos(a)*d,y+.204+rng()*.146,.17+sin(a)*d]
    bar(p,0x43532d,[.076,y+.15,.17],tip,.01,4)
    mesh(p,new T.IcosahedronGeometry(.037),i%4===1?0xb93d53:0x587630,...tip).scale.set(1,.72,.54)
  }
}

const oak=0x4e3428
const glass=paint(0xb5aa92,.103,.51),ale=paint(0xb7601a,.147,.22),cider=paint(0xcb8a2e,.162,.24)
const coaster=artwork(144,144,(c,w,h)=>{
  c.fillStyle='#303032';c.fillRect(0,0,w,h)
  c.fillStyle='#efe5c9'
  c.textAlign='center';c.textBaseline='middle'
  c.font='bold 26px Georgia'
  c.fillText('SUSSEX',72,62,118)
  c.fillText('ARMS',72,89,112)
  c.strokeStyle='#c48840';c.lineWidth=2
  c.strokeRect(6,6,132,132)
  c.fillStyle='#ce7844'
  c.beginPath();c.ellipse(71,31,17,9,-.35,0,2*PI);c.fill()
  c.beginPath();c.ellipse(83,22,8,7,0,0,2*PI);c.fill()
})
function drinks(p,seed,style){
  for(const d of [-1,1]){
    const x=style===2&&d>0?.13:d*.214
    const q=place(p,group(),x,.78,d*.251+.217*cos(seed*d),seed*.044+d*.815)
    box(q,0x9c8061,0,0,0,.112,.004,.112)
    plate(q,coaster,0,.0025,0,.112,.112).rotation.x=-PI/2
    if(style===2&&d===-1)continue
    cyl(q,glass,0,.011,0,.034,.031,.017,12)
    cyl(q,d===1?ale:cider,0,.073,0,.031,.041,.117,14)
    cyl(q,ivory,0,.136,0,.041,.041,.012,14)
    mesh(q,new T.TorusGeometry(.041,.002,4,14),glass,0,.143,0).rotation.x=PI/2
  }
}

const postShape=[[.112,0],[.114,.067],[.093,.08],[.081,.211],[.08,.266],[.096,.283],
  [.096,.305],[.076,.324],[.064,.359],[.053,.917],[.061,.933],[.061,.966],[.048,.986],
  [.039,1.995],[.046,2.026],[.045,2.047],[.04,2.055],[.036,2.577],[.063,2.603],
  [.082,2.632],[.082,2.658],[.037,2.695],[.028,2.727],[.059,2.745],[.011,2.842],[0,2.859]]
function castPost(g,x,z){
  const q=mount(g,x,z)
  box(q,dark,0,.023,0,.215,.046,.215)
  mesh(q,new T.LatheGeometry(postShape.map(([u,h])=>new T.Vector2(u,h)),12),iron)
  for(const y of [.633,.676,1.977,2.373])
    cyl(q,iron,0,y,0,y<1?.066:.053,y<1?.064:.051,.029,12)
  q.scale.y=1.116
  disc(x,z,.147)
}
// The two ash-grey back boards angle across the foot of the entrance rail.
function lowBench(g){
  const x=-33.819,z=68.978,a=-.618
  const q=mount(g,x,z,a)
  for(let j=0;j<4;j++)
    timber(ash,plank(q,0,.427,-.153+j*.106,.104,.035,1.391,80+j,PI/2))
  const back=place(q,group(),0,.766,-.21)
  back.rotation.x=-.149
  for(const k of [-1,1]){
    timber(ash,plank(back,0,k*.054,0,.039,.103,1.397,k+85,PI/2))
    const u=k*.626
    box(q,iron,u,.377,0,.036,.043,.406)
    box(q,iron,u,.201,.17,.032,.422,.036)
    box(q,iron,u,.212,-.144,.033,.438,.032)
    box(q,iron,u,.586,-.18,.033,.446,.029).rotation.x=-.17
    box(q,iron,u,.044,.024,.035,.031,.338)
    for(const y of [-.054,.054])cyl(back,zinc,u,y,.019,.006,.006,.006,6).rotation.x=PI/2
    for(const d of [-1,1])cyl(q,lead,u,.446,d*.172,.006,.006,.004,6)
  }
  box(q,iron,0,.049,-.083,1.249,.033,.036)
  hit(x,z,1.412,.451,a)
}
function trough(g,x,z,length,a,seat,seed){
  const q=mount(g,x,z,a),half=length/2
  const width=seat?.357:.494,rows=seat?11:7,top=rows*.103+.056
  const slat=(x,y,z,w,h,d,s,r=0)=>timber(cedar,plank(q,x,y,z,w,h,d,s+seed,r))
  box(q,oak,0,top/2-.014,0,length-.082,top-.034,width-.041)
  for(const k of [-1,1]){
    const u=k*(half-.028),side=k*width/2
    for(const r of [-1,1]){
      const v=slat(u,top*.5-.012,side*r,.056,.063,top+.032,14+r)
      v.rotation.x=-PI/2
    }
    // No fasteners or trim on the side against the pub wall.
    if(k>0||!seat)for(let j=0;j<rows;j++)
      slat(0,.069+.103*j,side,.036,.098,length-.047,j+k+17,PI/2)
    for(let j=0;j<rows;j++)
      slat(u,.069+.103*j,0,.036,.098,width-.048,j+k+10)
    slat(0,top-.014,side,.065,.034,length+.036,4+k,PI/2)
    slat(u,top-.014,0,.075,.034,width-.013,6+k)
  }
  box(q,0x292219,0,top-.041,0,length-.099,.049,width-.071)
  if(seat){
    q.name='Sussex Arms planter bench'
    // A timber banquette runs along the outside of the box, below the sash.
    const lip=width*.5
    for(let j=0;j<4;j++)slat(0,.457,lip+.069+.104*j,.099,.039,length+.021,27+j,PI/2)
    for(const s of [-1,0,1]){
      const u=s*(half-.084)
      slat(u,.406,lip+.201,.064,.064,.454,s+7)
      slat(u,.182,lip+.383,.074,.073,.453,s+6).rotation.x=-PI/2
      slat(u,.238,lip+.205,.063,.061,.429,s+5).rotation.x=-.721
      cyl(q,lead,u,.478,lip+.389,.007,.007,.004,6)
    }
    slat(0,.402,lip+.432,.038,.094,length+.018,11,PI/2)
    hit(x+sin(a)*.22,z+cos(a)*.22,length+.071,width+.489,a)
  }else hit(x,z,length+.062,width+.092,a)
  return q.position.y+top
}

// The fabric is slightly concave between its ribs. The dark skirt falls below
// the stitched seam, leaving the aisle below clear at full walking height.
function parasol(g,x,z){
  const p=mount(g,x,z,.112)
  const m=artwork(256,256,(c,w,h)=>{
    c.fillStyle='#44454a';c.fillRect(0,0,w,h)
    const rng=random(3621)
    for(let j=0;j<6102;j++){
      c.fillStyle='rgba(237,236,227,'+.054*rng()+')'
      c.fillRect(w*rng(),h*rng(),1,1+rng()*6)
    }
    c.fillStyle='#30323a'
    for(const y of [1,245])c.fillRect(0,y,w,3)
    c.fillStyle='#55545b'
    c.fillRect(0,242,w,2)
  })
  m.roughness=.911;m.side=T.DoubleSide
  const v=[],uv=[],idx=[],tint=[],r=1.341,n=8,arc=PI*2/n
  const point=(a,t,k)=>{
    const x=lerp(cos(a),cos(a+arc),t),z=lerp(sin(a),sin(a+arc),t)
    const sag=sin(t*PI)
    const d=r*k*(1-.032*sag*k)
    const y=2.893-k*.611-.057*sag*k-.061*sin(k*PI)
    return [d*x,y,d*z]
  }
  function vertex(q,u,w,light){
    v.push(...q);uv.push(u,w);tint.push(light,light,light)
  }
  for(let j=0;j<n;j++){
    const a=j*arc
    for(let k=0;k<=6;k++)for(let i=0;i<=6;i++){
      const u=i/6,t=k/6,h=Math.min(1,t*1.2),b=v.length/3
      const q=point(a,u,h)
      if(k===6)q[1]-=.103+.046*sin(u*PI)
      const f=(k===6?.633:.94)*(.94+.06*cos(u*2*PI))*(1-.22*t**2)
      vertex(q,u,1-t,f)
      if(k&&i)idx.push(b-8,b-7,b-1,b-1,b-7,b)
    }
    const end=point(a,0,1),hinge=point(a,0,.522)
    end[1]-=.014;hinge[1]-=.029
    bar(p,lead,[0,2.859,0],hinge,.021,5)
    bar(p,lead,hinge,end,.021,5)
    bar(p,zinc,[0,2.066,0],hinge,.014,6)
    mesh(p,new T.SphereGeometry(.024,7,4),dark,...end)
  }
  mesh(p,buffers(v,idx,uv,null,tint),m)
  cyl(p,iron,0,1.442,0,.036,.034,2.922,10)
  cyl(p,lead,0,.035,0,.29,.274,.069,13)
  for(const y of [.87,2.061,2.731,2.909])cyl(p,lead,0,y,0,.059,.056,.068,10)
  cyl(p,dark,0,2.964,0,.091,.082,.061,10)
  cyl(p,iron,0,2.991,0,.106,.069,.028,10)
}

// The foliage uses the same small procedural atlas as the front terrace.
function foliage(g){
  const rnd=random(79316),v=[],uv=[],idx=[],colors=[]
  const tones=[0x6b8135,0x89964b,0x58742a,0x4d6222,0x798b38,0x6f8c4e]
  function shoot(id,x,y,z,a,pitch,len,w,c){
    const cc=new T.Color(c)
    const i=v.length/3,du=cos(a),dv=sin(a)
    const u=.5*(id%2),t=id<2?.5:0
    const twist=rnd()*.9-.45
    for(let j=0;j<=2;j++){
      const s=j*.5
      for(const d of [-1,1]){
        const r=w*d*.5
        v.push(x+len*du*s*cos(pitch)+dv*r,y+len*(sin(pitch)*s+.41*s*(1-s))+r*twist,z+len*dv*s*cos(pitch)-du*r)
        uv.push(u+(d===1?.496:.004),t+.004+.493*s)
        const light=.62+s*.475
        colors.push(cc.r*light,cc.g*light,cc.b*light)
      }
    }
    idx.push(i,i+1,i+2,i+1,i+3,i+2,i+2,i+3,i+4,i+3,i+5,i+4)
  }
  function bush(x,y,z,h,r,count){
    for(let i=0;i<count;i++){
      const a=i*2.39996,d=r*Math.sqrt(rnd())
      const b=y+rnd()*(h-.16)*(1-.35*(d/r)**2)
      const u=x+cos(a)*d,w=z+sin(a)*d
      if(i%9===0)bar(g,0x594435,[x,y-.081,z],[u,b,w],.013,4)
      shoot(i%5?3:2,u,b,w,a+.41,rnd()*1.28-.279,.112+rnd()*.201,.161+.103*rnd(),tones[i%6])
      if(i%3===0)shoot(2,u,b,w,a-.62,rnd()*.73,.117+rnd()*.112,.129,tones[(i+2)%6])
    }
  }
  return {
    plant:bush,
    trail(x,y,z,n){
      for(let j=0;j<n;j++){
        const a=PI+rnd()*1.67-.835,b=y-.073*j
        shoot(3,x,b,z+.045*cos(j*1.763),a,-1.213+rnd()*.423,.245,.183,tones[j%6])
        shoot(2,x,b,z,a,-.547,.127,.094,tones[(j+2)%6])
      }
    },
    emit(){mesh(g,buffers(v,idx,uv,null,colors),gardenLeafMaterial())}
  }
}
function gate(g,plants){
  // End of the parking wall. The taller boards turn the corner and disappear
  // behind the small vented gable. The pedestrian route stays on their left.
  const a=[-38.26,71.92],b=[-38.371,73.568],c=[-35.371,74.326]
  for(const [i,start,end] of [[0,a,b],[1,b,c]]){
    const [x,z]=start,[X,Z]=end
    const angle=-Math.atan2(Z-z,X-x),w=Math.hypot(X-x,Z-z)
    const h=1.791,N=Math.round(w/.108)
    const q=mount(g,(x+X)/2,(z+Z)/2,angle)
    const rnd=random(i+530)
    for(let j=0;j<N;j++){
      const t=(j+.5)/N
      const thick=.031+.007*rnd(),u=(t-.5)*w
      const local=ground(lerp(x,X,t),lerp(z,Z,t))-q.position.y
      const height=h+.044-local*.4+.024*rnd()
      const upright=plank(q,u,local+height/2-.072,.007*rnd(),w/N+.001,thick,height,j+41)
      upright.rotation.x=-PI/2
      timber(stained,upright)
    }
    for(const dir of [-1,1]){
      const u=dir*w/2
      timber(stained,plank(q,u,.841,0,.102,.102,1.942,11)).rotation.x=-PI/2
      box(q,dark,u,1.821,0,.122,.037,.123)
    }
    for(const level of [.217,1.488]){
      timber(stained,plank(q,0,level,.056,.046,.128,w,level>1?19:16,PI/2))
      for(const s of [-1,1]){
        const u=s*(w/2-.249)
        box(q,iron,u,level,-.028,.441,.069,.013)
        box(q,lead,s*(w/2-.065),level,-.043,.035,.162,.032)
        for(const dir of [-1,1])cyl(q,zinc,u+dir*.133,level,-.037,.008,.008,.012,6).rotation.x=PI/2
      }
    }
    if(i){
      box(q,iron,0,.906,-.012,.018,1.736,.043)
      box(q,lead,0,.877,-.047,.318,.038,.027)
      for(const k of [-1,1])cyl(q,zinc,.11*k,.884,-.064,.009,.01,.021,6).rotation.x=PI/2
      const sign=place(q,group(),-.546,1.346,-.026,PI)
      caption(sign,['PRIVATE','~NO PARKING'],0,0,0,.317,.206,'#cab66a','#232321',
        {font:'Arial',style:'bold',size:.666,track:.042})
    }
    hit((x+X)/2,(z+Z)/2,w+.142,.184,angle)
  }
  const x=-38.058,z=71.877,y=ground(x,z)
  plants.plant(x,y,z,1.312,.563,628)
  plants.plant(x-.51,y,z-.169,.94,.318,221)
  // Leave the brickwork and gate hardware visible below the hedge.
  for(let j=0;j<8;j++){
    plants.plant(-38.113+j*.339,y+.912,74.04+j*.102,1.279+.228*sin(j*1.821),.298,121)
  }
  disc(x,z,.664)
  disc(x-.51,z-.169,.438)
}
export function pubGarden(g){
  const plants=foliage(g)
  const top=trough(g,-33.979,66.908,2.176,-PI/2,true,88)
  for(let j=0;j<9;j++){
    const z=65.991+j*.232
    plants.plant(-33.984,top-.038,z,.273+.202*sin(2*j)**2,.103,27)
    if(j%3===0)plants.trail(-34.114,top+.094,z,j===3?4:2)
  }
  castPost(g,-34.176,68.164)
  lowBench(g)
  // Keep an 80 cm aisle at x = −36 between the two rows. A walker
  // arriving from the garden steps can turn directly between the tables.
  for(const [x,z,angle,seed,style] of [[-34.657,63.946,1.531,97,3],[-34.92,66.908,0,119,2],
    [-37.092,64.066,-.017,41,4],[-37.154,66.482,.031,33,1]]){
    picnicTable(g,x,z,seed,{y:ground(x,z),angle,againstWall:style===2,style})
  }
  parasol(g,-37.092,64.066)
  const edge=trough(g,-38.2,64.05,3.034,PI/2,false,26)
  for(let j=0;j<10;j++)plants.plant(-38.219,edge-.023,62.794+j*.282,.725+.241*cos(j*2.5),.138,52)
  gate(g,plants)
  plants.emit()
}
