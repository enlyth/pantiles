// Timber seats, green parasols and the low screen opposite the Fish Market.
// Local x follows the pub wall towards Pink Alley. Positive z is the pavement.
import * as T from 'three'
import {group,place,box,cyl,bar,mesh,buffers,paint,PI,sin,cos,random} from './core.js'
import {ground,lower,hit} from './ground.js'
import {dukeLevel,sideDoor,stepRun} from './dukeFloor.js'
import {plank} from './timber.js'
import {parasol} from './furniture.js'
import {artwork,plate,caption,masonry,blockStone,lead,iron,zinc,brass} from './masonry.js'

const green=paint(0x17583e,.43,.38),staff=paint(0x835332,.52)
const cloth=paint(0x245743,.86),cord=paint(0xcebc93,.81)
const oak=paint(0x965931,.62),ebony=paint(0x32302c,.6)

function picnic(p,seed,timber){
  const span=timber?1.78:1.85,post=span*.368
  // Sets have a gap between the long boards for drainage and the pole.
  for(let i=0;i<6;i++){
    const z=(i-2.5)*.116
    plank(p,0,.746,z,.109,.05,span,seed+i,PI/2)
    for(const s of [-1,1])cyl(p,lead,s*post,.772,z,.005,.005,.003,6)
  }
  for(const s of [-1,1]){
    const a=post*s
    for(const k of [-1,1]){
      plank(p,0,.445,.58*s+.068*k,.13,.05,span-.036,seed+7+k+s,PI/2)
      if(timber){
        const leg=plank(p,a,.356,k*.359,.082,.103,.82,seed+3+k)
        leg.rotation.x=PI/2-k*.444
        cyl(p,zinc,a+s*.046,.38,k*.35,.019,.019,.018,10).rotation.z=PI/2
        cyl(p,iron,a+s*.059,.38,k*.35,.009,.009,.008,6).rotation.z=PI/2
      }else{
        // Folded green steel channels with rubber feet.
        box(p,green,a,.212,k*.554,.055,.431,.04).rotation.x=-k*.14
        box(p,green,a,.399,k*.566,.069,.039,.286)
        box(p,green,a,.479,k*.253,.051,.52,.048).rotation.x=-k*.17
        box(p,green,a,.026,k*.472,.058,.047,.373)
        box(p,ebony,a,.012,k*.608,.072,.028,.086)
        cyl(p,zinc,a+s*.033,.389,k*.546,.012,.012,.021,6).rotation.z=PI/2
      }
    }
    if(timber){
      plank(p,a+s*.087,.367,0,.086,.106,1.369,seed+2)
      plank(p,a-s*.087,.676,0,.086,.096,.647,seed+5)
      const brace=plank(p,a*.59,.541,0,.079,.071,.548,seed+s,PI/2)
      brace.rotation.order='ZYX';brace.rotation.z=-s*.568
    }else{
      box(p,green,a,.25,0,.05,.054,1.115)
      box(p,green,a,.704,0,.051,.051,.639)
      bar(p,green,[s*post,.333,.027],[s*.233,.717,.027],.02,7)
    }
  }
}

export function folded(p,fabric=cloth,strap=green){
  // Bunched folds taper round the staff and kick out below the strap.
  const v=[],idx=[],uv=[],h=[1.57,1.62,1.95,2.14,2.31,2.68,2.81]
  const widths=[.232,.227,.148,.119,.147,.086,.043],n=64
  for(let j=0;j<h.length;j++)for(let i=0;i<=n;i++){
    const a=i*2*PI/n,fold=cos(8*a+j*.14),r=widths[j]*(1+.113*fold+.063*sin(3*a))
    const y=h[j]+(j<2?.025*fold:0),k=v.length/3
    v.push(r*cos(a),y,r*sin(a));uv.push(i/n,j/6)
    if(i&&j)idx.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
  }
  mesh(p,buffers(v,idx,uv),fabric)
  cyl(p,staff,0,1.39,0,.024,.024,2.78)
  cyl(p,strap,0,2.134,0,.143,.142,.072,24)
  cyl(p,brass,0,2.823,0,.043,.027,.058)
  for(let i=0;i<8;i++){
    const a=i*PI/4-.025
    bar(p,cord,[.248*cos(a),1.594,.248*sin(a)],[.249*cos(a),1.65,.249*sin(a)],.006,5)
  }
}
function service(p,seed){
  const dark=seed%2===0
  const x=seed%3?.42:-.59,z=seed%2?.187:-.193
  const c=place(p,group(),x,.771,z,seed*1.71)
  // Beer mats, faceted glass catches and a head of foam.
  box(c,dark?0x782528:0xe6c192,0,.002,0,.102,.004,.102)
  cyl(c,0xdac9a5,0,.005,0,.042,.042,.002,16)
  cyl(c,zinc,0,.014,0,.031,.031,.013,14)
  cyl(c,paint(dark?0x883414:0xe7a230,.23,.06),0,.083,0,.029,.044,.133,16)
  cyl(c,0xf5e4bd,0,.152,0,.044,.044,.016,16)
  cyl(c,zinc,0,.162,0,.045,.045,.004,16)
  for(const s of [-1,1])bar(c,zinc,[s*.028,.016,.009],[s*.043,.16,.009],.0016,4)
  if(dark){
    const b=place(p,group(),-.36,.772,.036,.16)
    for(const s of [-1,1]){
      const panel=place(b,group(),0,.044,s*.025,s<0?PI:0)
      panel.rotation.x=-.515
      box(panel,0xe8dfc3,0,0,0,.18,.1,.004)
      caption(panel,'RESERVED',0,0,.0034,.17,.036,'#e7dfc6','#1b3222',{border:false,style:'bold'})
    }
  }
}
// A little two-colour drawing of the promenade woven along the bottom hem.
function screenPrint(){
  const m=artwork(768,276,(c,w,h)=>{
    const r=random(227)
    c.fillStyle='#ece9de';c.fillRect(0,0,w,h)
    c.fillStyle='#ede0bf';c.fillRect(0,h-33,w,33)
    c.fillStyle='#544733';c.fillRect(0,h-36,w,4)
    for(let i=0;i<19;i++){
      const x=i*42-6,y=h-64-r()*19
      c.fillStyle='#594a3a'
      c.fillRect(x,y,43,h-36-y)
      c.beginPath();c.moveTo(x,y);c.lineTo(x+10,y-10);c.lineTo(x+34,y-10);c.lineTo(x+42,y);c.fill()
      c.fillRect(x+34,y-17,4,12)
      c.fillStyle='#e6d6ad';c.fillRect(x+2,y+2,39,h-38-y)
      c.fillStyle='#634d3c';c.fillRect(x,y+19,42,3)
      for(let j=0;j<3;j++){
        c.fillRect(x+6+12*j,y+5,6,10)
        c.fillRect(x+5+12*j,y+22,2,h-y-57)
      }
      if(i%5===2){
        c.fillStyle='#393b30';c.fillRect(x+19,h-97,4,62)
        for(let j=0;j<45;j++){
          const a=6.28*r(),b=Math.sqrt(r())*21
          c.beginPath();c.arc(x+21+cos(a)*b,h-89+sin(a)*b*1.18,3+r()*4,0,PI*2);c.fill()
        }
      }
    }
    c.textAlign='center';c.fillStyle='#39483e'
    c.font='32px Georgia';c.fillText('THE  DUKE  OF  YORK',w/2,98)
    c.fillStyle='#91733c';c.fillRect(346,120,76,2)
    c.font='15px Georgia';c.fillText('T H E    P A N T I L E S',w/2,149)
    c.strokeStyle='#b8b3a4';c.lineWidth=2;c.strokeRect(6,6,w-12,h-12)
    for(let k=0;k<14000;k++){
      c.fillStyle=r()>.5?'#ffffff18':'#3413030c';c.fillRect(r()*w,r()*h,1,3)
    }
  })
  m.side=T.DoubleSide;m.roughness=.89
  return m
}

export function windbreak(p,a,b,mat){
  const w=b-a-.116
  const v=[],u=[],idx=[]
  for(let j=0;j<=6;j++)for(let i=0;i<=24;i++){
    const t=i/24,k=j/6,billow=sin(t*PI),n=v.length/3
    v.push((t-.5)*w,.235+k*.538-.013*billow,billow*(.026*sin(k*PI)+.004*sin(t*39)))
    u.push(t,k)
    if(i&&j)idx.push(n-26,n-25,n,n-26,n,n-1)
  }
  mesh(p,buffers(v,idx,u),mat)
  for(const y of [.222,.784]){
    bar(p,zinc,[-w/2,y,0],[w/2,y,0],.011,8)
    for(const s of [-1,1])bar(p,brass,[s*w/2,y,0],[s*(b-a)/2,y,0],.007)
  }
}

function notice(p){
  for(const s of [-1,1]){
    const q=place(p,group(),0,.501,s*.129,s<0?PI:0)
    q.rotation.x=-.237
    box(q,ebony,0,.024,0,.549,.798,.036)
    for(const d of [-1,1]){
      plank(q,d*.295,0,0,.049,.045,1.015,2).rotation.x=PI/2
      box(q,oak,0,d*.414+.038,0,.546,.045,.041)
      cyl(q,brass,d*.293,.456,.027,.012,.012,.018,9).rotation.x=PI/2
    }
    const m=artwork(288,428,(c,w,h)=>{
      const r=random(89)
      c.fillStyle='#242a2a';c.fillRect(0,0,w,h)
      for(let i=0;i<1800;i++){
        c.fillStyle='#d9d4ca0a';c.fillRect(w*r(),h*r(),r()*49,r()*2)
      }
      c.textAlign='center'
      for(const [i,[label,size,y]] of [['THE DUKE OF YORK',24,42],['Sunday',47,126],['Roasts',52,176],
        ['––––– ✦ –––––',22,225],['Local ales',36,283],['Fresh food',36,337],['F U L L E R ’ S',20,394]].entries()){
        c.fillStyle=i%3?'#f0ead8':'#eac376'
        c.font=(i%3?'italic ':'')+size+'px Georgia';c.fillText(label,w/2,y,w-38)
      }
      c.strokeStyle='#eac376';c.lineWidth=1.8;c.strokeRect(7,7,w-14,h-14)
    })
    plate(q,m,0,.024,.022,.543,.796)
  }
  for(const x of [-.295,.295])bar(p,lead,[x,.284,-.178],[x,.284,.178],.006)
}

export function dukeTerrace(g){
  const root=group();root.name='Duke of York terrace';g.add(root)
  const angle=-Math.atan2(6.6,-.35),x0=43.7,z0=4.61
  // The feet follow the crossfall of the brick paving. The two door
  // thresholds by contrast are level with the pub floor.
  const xy=(u,v)=>[x0+u*cos(angle)+v*sin(angle),z0-u*sin(angle)+v*cos(angle)]
  function position(u,v,width,depth,offset=0,level=false){
    const [x,z]=xy(u,v),theta=angle+offset
    const base=place(root,group(),x,ground(x,z),z,theta)
    hit(x,z,width,depth,theta)
    if(level)return base
    const dx=cos(theta),dz=-sin(theta)
    const rise=(a,b)=>ground(x+.5*a,z+.5*b)-ground(x-.5*a,z-.5*b)
    const tilt=group();base.add(tilt)
    tilt.rotation.set(-Math.atan(rise(-dz,dx)),0,Math.atan(rise(dx,dz)))
    return tilt
  }
  // Natural timber A-frame on the short elevation underneath the hanging sign.
  const front=position(-1.026,-3.228,1.78,1.438,PI/2-.018)
  picnic(front,18,true);service(front,1)
  notice(position(1.061,2.697,.653,.526,-.982))
  {
    const count=2,d=stepRun
    const [x,z]=xy(sideDoor,d/2)
    const f=place(root,group(),x,lower(x,z),z,angle)
    const h=dukeLevel-f.position.y
    for(const s of [-1,1]){
      const u=.713*s
      const [X,Z]=xy(sideDoor+u,d/2)
      hit(X,Z,.083,d+.127,angle,false)
      for(const k of [-1,1]){
        const y=h*(k<0?1:.5)
        cyl(f,iron,u,y+.387,k*.294,.018,.018,.814,7)
        cyl(f,brass,u,y+.772,k*.294,.029,.029,.061,8)
      }
      bar(f,iron,[u,h+.792,-.327],[u,h*.5+.792,.349],.023,8)
    }
    for(let j=0;j<count;j++){
      const top=h-j*h/count,run=d-(count-1-j)*.272
      masonry(f,blockStone,0,top-.113,(run-d)/2,1.527+j*.004,.22,run)
      masonry(f,blockStone,0,top-.024,run-d/2,1.538+j*.004,.047,.079)
    }
  }
  for(const [u,v,turn,seed,shade] of [[2.364,1.795,-.014,12,1],[4.431,1.804,.019,17,0],
    [6.473,1.814,-.008,23,1],[11.452,1.327,.034,28,2]]){
    const set=position(u,v,1.852,1.458,turn)
    picnic(set,seed,false)
    if(seed!==17)service(set,seed)
    const mast=place(set,group(),0,0,0,seed*.71)
    mast.rotation.order='ZXY';mast.rotation.z=.049
    if(shade===1){
      parasol(mast,0x1c513e)
      mast.scale.set(.864,.963,.864)
    }else if(shade===2)folded(mast)
  }
  const mat=screenPrint()
  const start=1.406,grid=1.527,v=2.746
  for(let k=0;k<=4;k++){
    const u=start+k*grid,q=position(u,v,.22,.22,0,true)
    cyl(q,zinc,0,.026,0,.151,.125,.043,18)
    cyl(q,zinc,0,.465,0,.021,.021,.878,12)
    for(const y of [.071,.821,.893])cyl(q,brass,0,y,0,.032,.03,.034,12)
    mesh(q,new T.SphereGeometry(.042,10,6),zinc,0,.924,0)
    if(k<4)windbreak(position(u+grid/2,v,grid,.066),u,u+grid,mat)
  }
}
