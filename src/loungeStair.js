// A separate flight rises from the right-hand door to a side landing.
// Wall position and the footprint from loungeFloor agree even on descent.
import * as T from 'three'
import {PI,box,bar,cyl,mesh,paint,random} from './core.js'
import {masonry,render,artwork} from './masonry.js'
import {part,brass,ink,elm,fumed,mahogany,timber,light} from './pubJoinery.js'
import {spot} from './hattonsMaterials.js'
import {exitPanel} from './raggedFit.js'
import {bill,pictureLight,wayfinding} from './loungeArt.js'
import {loungeLevel as level,threshold,steps,going,rise,porch,flight} from './loungeFloor.js'
const centre=2.54,total=level-threshold,end=porch+flight
const slope=Math.atan2(total,flight),length=Math.hypot(total,flight)
const plaster=render.clone()
plaster.color.set(0xaf8d74)
const red=paint(0x612631,.51)
const weave=artwork(512,176,(c,w,h)=>{
  c.fillStyle='#722f3b';c.fillRect(0,0,w,h)
  for(const [n,t] of [[0,'#3c2223'],[2,'#bc8b54'],[5,'#3a2430'],[13,'#b78a5a'],[16,'#832a39'],[21,'#b38b55']]){
    c.fillStyle=t;c.fillRect(n,0,2,h);c.fillRect(w-n-2,0,2,h)
  }
  for(let x=34;x<w-29;x+=17)for(let j=0;j<10;j++){
    const y=j*18+(x%2)*9
    c.strokeStyle='#200e2256';c.lineWidth=3
    c.beginPath();c.moveTo(x-7,y);c.lineTo(x,y-6);c.lineTo(x+7,y)
    c.lineTo(x,y+6);c.closePath();c.stroke()
    c.fillStyle='#e9bf8c45';c.fillRect(x-2,y-2,4,4)
  }
  const r=random(7611)
  for(let i=0;i<22015;i++){
    c.fillStyle=r()<.65?'#ffffde12':'#0b00002b'
    c.fillRect(r()*w,r()*h,r()+.87,r()+.86)
  }
})
const runner=new T.PlaneGeometry()
function cloth(q,x,y,z,w,h,flat=false){
  const carpet=mesh(q,runner,weave,x,y,z)
  carpet.scale.set(w,h,1)
  if(flat)carpet.rotation.x=-PI/2
}
function tread(g,i){
  const v=-porch-(i+.5)*going,y=(i+.5)*rise
  timber(g,elm,centre,y-.021,v,1.642,.042,going+.018,0,i)
  timber(g,fumed,centre,y-.178,v-.008,1.636,.269,going-.021,0,i)
  cloth(g,centre,y+.003,v,1.126,going+.004,true)
  cloth(g,centre,y-rise/2,v+going/2+.01,1.126,rise+.002)
  box(g,brass,centre,y-.009,v+going*.5+.009,1.327,.028,.028)
  for(const s of [-1,1])cyl(g,ink,centre+s*.618,y+.007,v+going*.5+.004,.005,.003,.003,6)
  box(g,ink,centre,y-.033,v+going*.5+.01,1.568,.009,.014)
}
function handrails(room,q){
  for(const s of [-1,1]){
    const x=centre+.692*s
    const anchors=[[x,.925,-.46],[x,.925,-porch],[x,total+.925,-end],[x,total+.925,-end-(s<0?.029:1.209)]]
    for(let i=1;i<anchors.length;i++){
      bar(q,mahogany,anchors[i-1],anchors[i],.041,12)
      bar(q,brass,anchors[i-1],anchors[i-1].map((v,j)=>v+(anchors[i][j]-v)*.039),.043,12)
    }
    for(const a of [anchors[0],anchors[3]])bar(q,mahogany,a,[a[0]+s*.116,a[1],a[2]],.041,12)
    for(let i=0;i<steps;i+=3){
      const z=-porch-i*going-.059,y=.917+i*rise
      bar(q,brass,[x,y,z],[x,y-.131,z],.014)
      bar(q,brass,[x,y-.131,z],[x+s*.116,y-.131,z],.016)
      bar(q,brass,[x+s*.103,y-.131,z],[x+s*.119,y-.131,z],.044,10)
    }
    const d=s<0?end+.068:8.208
    room.solid(x+.036*s,-d*.5,.094,d)
  }
}
function stairWalls(room,q){
  const roof=total+2.741
  for(const s of [-1,1]){
    const x=centre+s*.897,d=s<0?6.77:8.316
    masonry(q,plaster,x,roof/2,-d/2,.177,roof+.284,d+.019)
    room.solid(x,-d/2,.197,d+.025)
    const a=x-s*.103
    for(const [base,h,b,t,m] of [[.517,1.692,.019,.015,red],[1.34,.068,.037,.029,fumed],[1.386,.022,.047,.037,elm],[.073,.267,.049,.02,fumed]]){
      const u=a-s*t
      box(q,m,u,base,-porch/2,b,h,porch+.034)
      // Shear the side panels so their ends meet the landing vertically.
      const panel=new T.BoxGeometry(b,h,flight),pos=panel.attributes.position
      for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)-pos.getZ(i)*total/flight)
      panel.computeVertexNormals()
      mesh(q,panel,m,u,base+total/2,-porch-flight/2)
      if(s===1)box(q,m,u,base+total,-end-.785,b,h,1.648)
    }
    for(let i=0;i<3;i++){
      const f=.166+i*.322+(s>0?.059:0)
      const p=part(q,x-.097*s,1.934+f*total,-porch-flight*f,-s*PI/2)
      bill(p,0,0,0,.443,i*2+(s>0?1:0))
    }
  }
  // Sloped soffit leaves a constant headroom over the run.
  const height=2.921
  box(q,ink,centre,height,-.514,1.771,.173,1.061)
  box(q,ink,centre,height+total/2,-porch-flight/2,1.77,.147,length+.183).rotation.x=slope
  for(let i=0;i<4;i++){
    const f=.076+i*.255
    const fixture=part(q,centre,total*f+height-.104,-porch-flight*f)
    fixture.rotation.x=slope
    cyl(fixture,brass,0,-.011,0,.097,.089,.038,14)
    cyl(fixture,spot,0,-.033,0,.067,.073,.013,14)
    light(fixture,0,-.171,0,1.23)
  }
  const wall=part(q,centre,total,-8.241)
  masonry(wall,plaster,0,1.201,-.103,1.847,3.119,.205)
  box(wall,red,0,.629,.018,1.66,1.372,.044)
  timber(wall,fumed,0,1.355,.049,1.661,.058,.058)
  timber(wall,elm,0,1.392,.064,1.654,.026,.059)
  wayfinding(wall,0,1.861,.037)
  pictureLight(wall,0,2.284,.044)
  timber(wall,fumed,0,.098,.047,1.704,.21,.05)
  room.solid(centre,-8.31,1.881,.304)
  // Opening from the stairwell to the lounge.
  for(const v of [-6.777,-8.221]){
    timber(q,fumed,1.628,total+1.144,v,.308,2.302,.089)
    room.solid(1.628,v,.317,.112)
  }
  box(q,ink,1.642,total+2.472,-7.501,.23,.466,1.463)
  timber(q,fumed,1.629,total+2.231,-7.498,.32,.131,1.586)
  exitPanel(part(q,1.508,total,-7.498,-PI/2),0,2.422,.01)
}
export function stair(room){
  const q=part(room.g,0,-total,0)
  box(q,ink,centre,-.106,-porch/2,1.674,.215,porch)
  cloth(q,centre,.007,-.471,1.126,.926,true)
  box(q,brass,centre,.014,-.016,1.386,.028,.042)
  exitPanel(part(q,centre,0,-.159,PI),0,2.712,.003)
  for(let i=0;i<steps;i++)tread(q,i)
  box(q,fumed,centre,total-.143,-end-.804,1.682,.26,1.627)
  box(q,brass,centre,total-.062,-end,1.596,.109,.033)
  handrails(room,q)
  stairWalls(room,q)
}
