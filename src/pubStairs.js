// The public WC stair is on the bar side. The Forum stair in the rear room
// serves a different entrance. All dimensions here are local to the bar.
import {PI,box,bar,cyl,pbr,paint,mesh,buffers} from './core.js'
import {part,timber,mahogany,fumed,elm,brass,ink,cast,obstacle,art,label,panel,text,bulb,light} from './pubJoinery.js'
import {wcFlight as stair} from './pubFloor.js'
import {printFrame} from './pubFurniture.js'
import {pin,noticeboard,stickers} from './pubGigs.js'

const plaster=pbr('white_plaster_02',0xc2b596,.088)
const green=paint(0x344844,.47),bead=paint(0x51605a,.54)
function enamel(g,x,y,z,width,words){
  const plate=art('stairs-'+words,420,104,(c,w,h)=>{
    c.fillStyle='#1a2928';c.fillRect(0,0,w,h)
    c.strokeStyle='#d0ac6c';c.lineWidth=3;c.strokeRect(6,6,w-12,h-12)
    text(c,words,w*.5,h*.52,48,w-54,'#f8efcf')
    for(const x of [17,w-17]){
      c.fillStyle='#d0ac6c';c.beginPath();c.arc(x,h*.5,4,0,2*PI);c.fill()
    }
  })
  panel(g,plate,x,y,z,width,width*.248,mahogany)
}
function landingDoor(q,width){
  const a=part(q,0,0,0,PI)
  timber(a,fumed,0,.003,0,width,.025,.164)
  box(a,ink,0,1.049,-.025,width,2.112,.035)
  box(a,green,0,1.025,.005,width-.105,2.035,.043)
  for(const sign of [-1,1]){
    timber(a,mahogany,sign*(width*.5-.044),1.046,.033,.076,2.092,.142)
    for(const [y,h] of [[.499,.716],[1.532,.822]]){
      const x=sign*width*.196,w=.316*width
      box(a,0x2d3e3c,x,y,.028,w,h,.009)
      for(const side of [-1,1]){
        box(a,bead,x+w*.5*side,y,.037,.024,h+.017,.022)
        box(a,bead,x,y+side*h*.5,.036,w,.022,.018)
      }
    }
  }
  for(const y of [.414,1.812])cyl(a,brass,-width*.438,y,.045,.014,.014,.114,8)
  timber(a,mahogany,0,2.089,.036,width,.073,.148)
  box(a,brass,width*.373,.992,.048,.065,.192,.016)
  bar(a,brass,[width*.373,1.035,.061],[width*.373,1.035,.119],.017)
  bar(a,brass,[width*.373,1.035,.119],[width*.23,1.035,.119],.014)
  enamel(a,0,1.524,.065,.32,'W  C')
}
// Shallow caged bulkheads light the handrail landings.
export function bulkhead(g,x,y,z,power){
  const a=part(g,x,y,z)
  cyl(a,cast,0,-.014,0,.122,.117,.046,16)
  bulb(a,0,-.041,0,.084)
  for(let i=0;i<4;i++){
    const p=part(a,0,0,0,PI*.25*i)
    for(const s of [-1,1]){
      bar(p,cast,[s*.096,-.03,0],[s*.077,-.12,0],.0047,6)
      bar(p,cast,[s*.077,-.12,0],[0,-.138,0],.0047,6)
    }
  }
  light(a,0,-.182,0,power)
}
export function wcStair(g){
  const {left,right,top,bottom,n,run,drop}=stair
  const width=right-left,centre=(left+right)/2,flight=n*run,rise=drop/n
  const q=part(g,centre,0,top)
  // Short return at the end of the counter, with an open trimmed portal.
  // Keep a gap above the opening for the pub's beams and the brass sign.
  const wall=part(g,(left+1.026)*.5,0,top-.17,PI)
  const span=left-1.026
  obstacle(wall,0,0,span,.173)
  box(wall,0x3c4849,0,1.363,0,span,2.745,.164)
  timber(wall,fumed,0,.544,.091,span,1.09,.052)
  for(let i=-4;i<=4;i++)timber(wall,elm,i*(span-.076)/8,.552,.126,.043,.949,.028)
  for(const y of [.067,1.016,1.085])timber(wall,mahogany,0,y,.126,span,.058,.067)
  noticeboard(wall,.043,1.798,.113,1.135,['doom','loose','hollow','trad','clobber'])
  timber(wall,fumed,span*.5,1.381,.026,.089,2.764,.257)
  box(q,0x404e4e,0,2.452,-.17,width+.061,.641,.167)
  const trim=part(q,0,0,-.274,PI)
  for(const s of [-1,1]){
    timber(trim,mahogany,s*(width/2-.014),1.07,-.088,.071,2.144,.252)
    timber(trim,elm,s*(width/2-.001),1.065,.039,.089,2.133,.029)
    obstacle(trim,s*(width/2-.014),-.091,.097,.295)
  }
  timber(trim,mahogany,0,2.131,-.066,width+.143,.085,.271)
  enamel(trim,0,2.316,.027,.649,'TOILETS  ↓')
  // Two stringers, oak treads with a returned nosing, and inset anti-slip
  // strips. Heights of the walking surface pass through the tread centres.
  const length=bottom-top
  for(const s of [-1,1]){
    const x=s*(width*.5+.058)
    box(q,plaster,x,.036,length*.5,.123,5.53,length+.124)
    obstacle(q,x,length*.5,.17,length+.146)
    const trim=s*(width*.5-.012)
    const plank=box(q,green,trim,-drop/2+.013,flight*.5,.039,.391,Math.hypot(flight,drop)+.18)
    plank.rotation.x=Math.atan2(drop,flight)
    timber(q,fumed,trim,-drop+.064,(flight+length)*.5,.04,.13,length-flight)
  }
  for(let i=0;i<n;i++){
    const y=-(i+1)*rise,v=i*run
    timber(q,fumed,0,y+rise/2,v+.017,width-.017,rise,.044,0,i)
    timber(q,elm,0,y-.021,v+run/2,width-.012,.042,run+.016,0,i+1)
    timber(q,mahogany,0,y-.02,v+run+.001,width-.028,.044,.04)
    box(q,0x40382c,0,y+.002,v+run-.039,width-.089,.004,.023)
  }
  timber(q,elm,0,-drop-.055,(length+flight)*.5,width,.11,length-flight)
  // Metal brackets below a continuous mahogany handrail. Both ends turn
  // into the wall, with a short level run before the bottom door.
  const x=width/2-.083,y=.892
  for(const v of [0,flight]){
    const h=y-v*drop/flight
    bar(q,mahogany,[x,h,v],[x,h,v+(v?.294:-.113)],.028,14)
    bar(q,mahogany,[x,h,v+(v?.294:-.113)],[width*.5,h,v+(v?.294:-.113)],.028,14)
  }
  bar(q,mahogany,[x,y,0],[x,y-drop,flight],.032,16)
  for(let i=0;i<=4;i++){
    const v=flight*i/4,h=y-drop*i/4
    bar(q,brass,[x,h-.014,v],[x,h-.104,v],.012)
    bar(q,brass,[x,h-.104,v],[width*.5,h-.104,v],.012)
    bar(q,brass,[width*.5-.012,h-.104,v],[width*.5,h-.104,v],.038)
  }
  box(q,plaster,0,0,length+.087,width+.142,5.55,.168)
  obstacle(q,0,length-.045,width+.145,.272)
  landingDoor(part(q,0,-drop,length-.094),width-.045)
  // The soffit drops with the stairs, below the floor above the landing.
  const roof=box(q,plaster,0,2.454-drop*.5,flight/2,width+.024,.168,Math.hypot(flight,drop)+.208)
  roof.rotation.x=Math.atan2(drop,flight)
  box(q,plaster,0,2.429-drop,(length+flight)/2,width+.041,.148,length-flight+.108)
  box(q,0x374042,0,2.614,-.008,width,.424,.069)
  bulkhead(g,centre,2.743,top-.675,.49)
  // The sloping ceiling screens both landing lights at mid-flight.
  // Set the cage flush with the underside and centre it over the treads.
  const middle=part(q,0,roof.position.y,flight/2)
  middle.rotation.x=roof.rotation.x
  bulkhead(middle,0,-.081,0,.274)
  bulkhead(q,0,2.35-drop,flight+.447,.598)
  // Small shielded lights reveal the edge of the oak in the dim flight.
  for(const i of [2,7,11]){
    const b=part(q,width*.5-.018,.283-rise*i,i*run,-PI/2)
    box(b,cast,0,0,0,.176,.082,.034)
    box(b,brass,0,.016,.019,.186,.058,.029)
    box(b,ink,0,-.018,.018,.166,.023,.018)
    for(let j=-2;j<=2;j++)bulb(b,j*.026,-.025,.024,.009)
    light(b,0,-.081,.126,.137)
  }
  // Old bills run down the plaster at the pitch of the flight.
  for(const [i,id,angle] of [[2,'loose',.032],[4,'hollow',-.075],[9,'doom',.038]]){
    const a=part(q,-width*.5+.012,0,i*run,PI/2)
    pin(a,id,0,1.567-i*rise,0,i===9?.525:.413,angle)
  }
  const frame=part(q,-width*.5+.01,0,6.45*run,PI/2)
  printFrame(frame,0,1.541-6.45*rise,.413,.307,7)
  const rail=part(q,width*.5-.012,0,3.3*run,-PI/2)
  stickers(rail,0,.776,0,true)
}
// The older stair at the other end of the building is a tight half-turn
// under the cut corner by the Exchange. The rope spans the landing.
export function forumStair(g){
  const run=.221,rise=.197,drop=12*rise,z=-.317,front=z+5*run
  const exposed=pbr('brick_wall_006',0xb89a84,.537)
  for(const s of [-1,1]){
    box(g,exposed,s*.936,-1.253,.064,.142,2.501,2.707)
    timber(g,elm,s*.913,-.025,.064,.132,.061,2.694)
  }
  box(g,exposed,0,-1.249,-1.277,1.93,2.51,.167)
  box(g,exposed,0,-1.249,1.398,1.93,2.51,.142)
  box(g,ink,0,-drop-.157,.062,1.814,.214,2.661)
  // Top landing and five straight treads leading into seven winders.
  timber(g,fumed,0,-.057,(front+1.527)/2,1.845,.114,1.527-front)
  for(let i=0;i<5;i++){
    const h=-(i+1)*rise,lip=front-i*run
    timber(g,mahogany,-.447,h-.035,lip-run*.5,.857,.07,run)
    timber(g,fumed,-.447,h+rise*.5,lip-.017,.853,rise,.035)
    bar(g,brass,[-.841,h+.004,lip-run+.031],[-.083,h+.004,lip-run+.031],.005,6)
  }
  cyl(g,fumed,0,-.79,z,.101,.095,3.417)
  cyl(g,brass,0,.919,z,.106,.106,.04)
  cyl(g,mahogany,0,.957,z,.115,.095,.048)
  const pt=(t,r,y)=>[-r*Math.cos(t*PI/7),y,z-r*Math.sin(t*PI/7)]
  const verts=[],uv=[],index=[]
  for(let i=0;i<7;i++){
    const h=-(6+i)*rise
    for(let j=0;j<5;j++){
      const t=i+j/5,v=verts.length/3
      for(const [a,r] of [[t,.078],[t,.88],[t+.2,.88],[t+.2,.078]]){
        const p=pt(a,r,h)
        verts.push(...p)
        uv.push(p[0],p[2])
      }
      index.push(v,v+2,v+1,v,v+3,v+2)
      const joint=pt(t,.873,h),other=pt(t+.2,.873,h)
      const a=Math.atan2(other[0]-joint[0],other[2]-joint[2])
      timber(g,fumed,(joint[0]+other[0])*.5,-drop/2,(joint[2]+other[2])*.5,.04,drop,.087,a)
    }
    const riser=part(g,0,0,z,-i*PI/7)
    timber(riser,fumed,-.462,h+rise*.5,-.015,.84,rise,.032)
    bar(riser,brass,[-.823,h+rise+.001,.029],[-.108,h+rise+.001,.029],.005,6)
  }
  mesh(g,buffers(verts,index,uv),mahogany)
  // Guard the exposed edge of the short run and carry the handrail
  // continuously down the curve inside the enclosing wall.
  // At the open side of the landing, return the short outer grip into
  // the newel. The inner handrail still reaches the top tread.
  const path=[[-.782,.911-5*rise,z]]
  bar(g,mahogany,[-.899,.231,.002],[-.782,.231,.002],.033,8)
  bar(g,mahogany,[-.782,.231,.002],path[0],.033,8)
  for(let i=1;i<=14;i++)path.push(pt(i/2,.782,.911-(5+i/2)*rise))
  path.push([.782,.911-drop,.364])
  for(let i=1;i<path.length;i++)bar(g,mahogany,path[i-1],path[i],.033,8)
  for(const [x,y,w] of [path[0],path[7],path[14],path[15]]){
    bar(g,brass,[x,y,w],[x*1.105,y-.099,z+(w-z)*1.102],.014,7)
  }
  timber(g,elm,.009,-(drop+.166)/2,(z+front)/2,.103,drop-.01,front-z)
  const x=.016,u=z+.066,w=front+.069
  // The inner rail terminates on the timber lip of the landing.
  timber(g,fumed,x,.434,w,.107,.883,.107)
  cyl(g,brass,x,.883,w,.082,.078,.025,12)
  cyl(g,mahogany,x,.918,w,.067,.086,.054,12)
  for(const s of [0,1]){
    timber(g,mahogany,x,s?.827:.067,(u+w)*.5,.064,.059,w-u+.052)
    if(s)for(let i=1;i<8;i++)cyl(g,fumed,x,.451,u+i*(w-u)/8,.022,.022,.735,8)
  }
  timber(g,elm,.452,-drop-.044,.163,.879,.088,.977)
  timber(g,fumed,.462,-drop-.073,.371,.855,.126,.656)
  const door=part(g,.458,-drop,.651,PI)
  box(door,cast,0,1.072,0,.817,2.164,.081)
  for(const s of [-1,1])timber(door,elm,s*.385,1.044,.048,.049,2.122,.078)
  enamel(door,0,1.566,.048,.573,'FORUM BASEMENT')
  bar(door,brass,[-.303,.98,.091],[.303,.98,.091],.018)
  timber(g,mahogany,.464,-.138,(z+front)/2,.879,.17,front-z+.007)
  bulkhead(g,.473,-.224,.23,.252)
  light(g,-.507,.265,-.816,.132)
}
