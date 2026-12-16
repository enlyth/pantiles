// The visible run follows the turned balustrade and cupboard in the bar
// photographs. The return, landing and first-floor doorway are inferred.
import * as T from 'three'
import {box,bar,cyl,mesh,paint,PI,sin,cos} from './core.js'
import {part,timber,turned,art,label,text,light,brass,elm,fumed,lamp} from './pubJoinery.js'
import {ash,oak,chrome} from './dukeRoomsFit.js'
import {plate} from './dukeFinish.js'
import {stop} from './dukeEntry.js'
import {masonry,brick} from './masonry.js'
import {grey,pale,die} from './framptonsHouse.js'
import {bankStairs,bankTurn} from './framptonsFloor.js'
import {gallery} from './framptonsPrints.js'

const honey=ash.clone()
honey.color.setRGB(1.93,1.596,1.168)
const wood=paint(0x2e2723,.346)
const blue=grey.clone()
blue.color.setRGB(.173,.258,.315)
const {start,going,rise,count,front,left,right,rear,spine}=bankStairs
const run=(count-1)*going,turn=bankTurn,mid=count*rise,top=mid*2
const ceiling=top+2.56,gradient=rise/going,rail=.919
const pitch=Math.atan(gradient)

function newel(q,x,y,z){
  const profile=[[.046,0],[.046,.092],[.035,.129],[.027,.241],[.028,.537],
    [.036,.623],[.046,.647],[.051,.679],[.046,.73],[.035,.736],[.042,.858],
    [.056,.872],[.056,.932],[.032,.951],[.061,.988],[.047,1.012],[0,1.034]]
  turned(q,wood,x,y,z,profile,8)
  cyl(q,brass,x,y+.903,z,.062,.062,.034,10)
}
function spindle(g,x,y,z,h){
  const p=turned(g,wood,x,y,z,[[.023,0],[.023,.163],[.016,.213],[.016,.357],
    [.027,.424],[.018,.49],[.017,.642],[.028,.67],[.018,.683],[.021,.783],
    [.028,.817],[.028,.922]],7)
  p.scale.y=h/.922
}

function timberSlope(g,m,y,z,h,d){
  timber(g,m,run/2,y+run*gradient/2,z,run/cos(pitch)+.052,h,d).rotation.z=pitch
}

// Each flight is drawn ascending in +X. A post and turned spindles guard
// the exposed run. The rails around the well continue on brass saddles.
function flight(g,y,a,b,exposed){
  const width=a-b,z=(a+b)*.5
  for(let j=0;j<count;j++){
    const x=j*going,h=y+(j+1)*rise
    timber(g,fumed,x+.019,h-rise/2-.011,z,.033,rise+.023,width,0,j)
    if(j===count-1)continue
    timber(g,elm,x+going/2+.013,h-.026,z,going-.017,.052,width,0,j+3)
    timber(g,honey,x+.004,h-.017,z,.044,.033,width+.004,0,j+5)
    // A narrow dark rebate and fine brass line at the board joint.
    timber(g,wood,x+.004,h-.043,z,.035,.018,width-.016)
    box(g,brass,x+.041,h+.0013,z,.006,.0028,width-.097)
  }
  for(const s of [-1,1]){
    const face=s>0?a:b,open=exposed&&s>0
    const side=face-s*(open?.036:.114)
    timberSlope(g,elm,y+.024,face-s*.035,.174,.081)
    timberSlope(g,fumed,y+.107,face-s*.036,.027,.093)
    bar(g,wood,[0,y+rise+rail,side],[run,y+mid+rail,side],.042,11)
    if(open){
      newel(g,0,y+rise,side)
      newel(g,run,y+mid,side)
      for(let j=0;j<count-1;j++)for(const t of [.25,.75]){
        const x=(j+t)*going
        if(x<.082||x>run-.082)continue
        spindle(g,x,y+(j+1)*rise-.027,side,rail+.036+t*rise)
      }
    }else{
      for(const t of [.073,.35,.63,.925]){
        const x=t*run,Y=y+rise+rail+gradient*x
        cyl(g,brass,x,Y-.129,face-s*.011,.046,.046,.026,9).rotation.x=PI/2
        bar(g,brass,[x,Y-.129,face],[x,Y-.129,side],.012,7)
        bar(g,brass,[x,Y-.129,side],[x,Y-.024,side],.013,7)
      }
      const u=exposed?0:run,Y=y+rise+rail+u*gradient
      bar(g,wood,[u,Y,side],[u,Y,face],.041,10)
    }
  }
}

// Full-width boarded platforms. The outer nosing is part of rise ten.
function landing(g,x,X,z,Z,y,dir){
  const n=7,w=X-x,d=Z-z
  const centre=(x+X)/2
  box(g,wood,centre,y-.126,(z+Z)/2,w-.026,.148,d)
  for(let i=0;i<n;i++)timber(g,elm,centre,y-.029,z+d*(i+.5)/n,w,.058,d/n-.003,0,i+2)
  const edge=(dir>0?x:X)
  timber(g,honey,edge,y-.022,(z+Z)/2,.036,.045,d-.003,0,4)
  box(g,brass,edge+.041*dir,y+.002,(z+Z)/2,.007,.003,d-.139)
}

function solidPanel(g,material,pts,z,depth){
  const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
  const geometry=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false})
  const uv=geometry.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.618,uv.getY(i)*.618)
  mesh(g,geometry,material,0,0,z)
}

function cupboard(g){
  // The door head follows the slope of the string. Only the right stile
  // reaches the underside of the landing. The latch is on the short side.
  const a=-3.374,b=-2.407,at=x=>.006+(x-start)*gradient
  const width=b-a,centre=(a+b)/2
  const p=part(g,0,0,front+.103)
  solidPanel(g,blue,[[start-.026,-.018],[turn+.076,-.018],[turn+.076,mid-.051],
    [start-.026,.104]],-.173,.156)
  solidPanel(p,honey,[[a,0],[b,0],[b,at(b)],[a,at(a)]],-.119,.098)
  for(const x of [a,b])timber(p,fumed,x,at(x)/2,0,.079,at(x),.096)
  timber(p,fumed,centre,at(centre),0,width/cos(pitch)+.061,.072,.092).rotation.z=pitch
  for(const x of [a+.09,b-.09])timber(p,elm,x,(at(x)-.021)/2,-.016,.112,at(x)-.049,.037)
  for(const y of [.114,.617])timber(p,elm,centre,y,-.006,width-.151,.102,.047)
  timber(p,oak,centre,.368,-.001,width-.308,.386,.031)
  timber(p,honey,centre,.369,.009,width-.346,.35,.023)
  const l=a+.158,r=b-.158
  solidPanel(p,elm,[[l,.691],[r,.691],[r,at(r)-.154],[l,at(l)-.154]],-.018,.029)
  solidPanel(p,honey,[[l+.019,.715],[r-.019,.715],[r-.019,at(r)-.188],[l+.019,at(l)-.188]],.009,.012)
  timber(p,elm,centre,at(centre)-.097,-.004,(width-.181)/cos(pitch),.093,.041).rotation.z=pitch
  timber(g,elm,(start+b)/2,.084,front+.11,b-start+.086,.137,.071)
  for(const y of [.27,1.41])cyl(p,brass,b-.048,y,.055,.009,.009,.099,7)
  box(p,chrome,a+.087,.846,.058,.054,.174,.039)
  cyl(p,die,a+.087,.841,.081,.011,.011,.013,7).rotation.x=PI/2
  bar(p,brass,[a+.087,.891,.068],[a+.087,.891,.106],.013,7)
  bar(p,brass,[a+.087,.891,.106],[a+.191,.891,.106],.014,7)
}

function lobbyDoor(g){
  const d=part(g,(left+start)/2,top,spine+.124,PI)
  const w=.807
  // Reeded privacy glass with a small illustrated gold leaf device.
  const pane=art('bank/dining',247,353,(c,W,H)=>{
    const wash=c.createLinearGradient(0,0,W,H)
    wash.addColorStop(0,'#b49c7c');wash.addColorStop(.39,'#ead7ad')
    wash.addColorStop(.72,'#bc9162');wash.addColorStop(1,'#947a58')
    c.fillStyle=wash;c.fillRect(0,0,W,H)
    for(let i=0;i<W;i+=4){
      c.fillStyle='#3b2b1726';c.fillRect(i,0,2,H)
      c.fillStyle='#fff6da51';c.fillRect(i+2,0,1,H)
    }
    c.fillStyle='#283039';c.beginPath();c.arc(W/2,H*.472,59,0,2*PI);c.fill()
    c.strokeStyle='#dab476';c.lineWidth=2;c.beginPath();c.arc(W/2,H*.472,54,0,2*PI);c.stroke()
    text(c,'F',W/2,H*.477,69,69,'#f1d290','Georgia','normal')
    text(c,'FRAMPTONS',W/2,H*.721,19,158,'#242327','Georgia')
  })
  pane.m.emissiveMap=pane.m.map;pane.m.emissive.set(0xffd29a);pane.m.emissiveIntensity=.489
  pane.m.userData.indoorLamp=true
  timber(d,wood,0,1.066,0,w,2.132,.072)
  for(const s of [-1,1]){
    timber(d,fumed,s*(w/2+.043),1.111,.027,.086,2.226,.146)
    timber(d,elm,s*(w/2+.021),1.102,.099,.027,2.197,.022)
    timber(d,elm,s*.349,1.074,.041,.106,2.103,.041)
    timber(d,honey,s*.304,1.579,.067,.029,.866,.023)
    timber(d,elm,s*.152,.512,.052,.263,.745,.028)
    timber(d,fumed,s*.152,.512,.066,.214,.693,.029)
    for(const y of [.171,1.94])cyl(d,brass,s*.401,y,.087,.011,.011,.112,8)
  }
  timber(d,fumed,0,2.168,.024,w+.202,.108,.168)
  timber(d,elm,0,2.237,.053,w+.228,.041,.154)
  for(const y of [.111,.943,1.091,2.047])timber(d,elm,0,y,.051,.664,.093,.031)
  for(const y of [1.158,1.997])timber(d,honey,0,y,.066,.602,.027,.018)
  label(d,pane,0,1.578,.059,.588,.821)
  box(d,brass,0,.134,.081,.667,.153,.014)
  plate(d,0,.994,.079,.474,.128,'DINING ROOM')
  box(d,brass,-.348,.922,.093,.067,.214,.041)
  cyl(d,wood,-.349,.882,.12,.01,.01,.021,7).rotation.x=PI/2
  bar(d,brass,[-.349,.964,.087],[-.349,.964,.177],.022,8)
  bar(d,brass,[-.349,.964,.165],[-.216,.964,.165],.021,9)
  box(d,brass,0,.009,.141,.846,.015,.081)

  // The landing turns left into the door, clear of the top nosing.
  const p=part(g,left+.009,top+1.442,(rear+spine)/2,PI/2)
  const sign=art('bank/direction',366,153,(c,W,H)=>{
    c.fillStyle='#273239';c.fillRect(0,0,W,H)
    c.strokeStyle='#d4aa6a';c.lineWidth=2
    c.strokeRect(6,6,W-12,H-12)
    c.strokeRect(10,10,W-20,H-20)
    text(c,'DINING ROOM',W/2,51,29,291,'#f5d8a6','Georgia','normal')
    c.beginPath()
    c.moveTo(227,102);c.lineTo(143,102);c.lineTo(164,83)
    c.moveTo(143,102);c.lineTo(164,121)
    c.lineWidth=4;c.stroke()
  })
  timber(p,fumed,0,0,0,.593,.274,.037)
  label(p,sign,0,0,.021,.559,.237)
  for(const s of [-1,1])for(const t of [-1,1]){
    cyl(p,brass,s*.246,t*.086,.026,.005,.005,.008,7).rotation.x=PI/2
  }
}
// The U-shaped guard wraps round the end of the centre wall at the
// intermediate landing. A sconce and a window-side rail light the turn.
function handrails(g){
  const r=.177,h=mid+rail
  let p=[turn,h,spine+r]
  for(let i=1;i<=12;i++){
    const a=PI*i/12,q=[turn+sin(a)*r,h,spine+cos(a)*r]
    bar(g,wood,p,q,.041,9)
    p=q
  }
  const z=-6.447,x=right-.119
  const y=front-.036
  newel(g,turn,mid,z)
  bar(g,wood,[turn,h,y],[turn,h,z],.043,9)
  bar(g,wood,[turn,h,z],[-2.014,h,z],.043,9)
  bar(g,wood,[-2.014,h,z],[-2.014,h,-6.767],.043,9)
  bar(g,wood,[-2.014,h,-6.767],[x,h,-6.767],.043,9)
  bar(g,wood,[x,h,-6.767],[x,h,rear+.115],.043,9)
  for(const [u,v] of [[-2.014,z],[-2.014,-6.767],[x,-6.767],[x,rear+.115]]){
    cyl(g,wood,u,h,v,.044,.044,.087,12)
    cyl(g,brass,u,h-.019,v,.045,.045,.008,12)
  }
  bar(g,wood,[x,h,rear+.115],[turn,h,rear+.115],.043,9)
  for(let i=1;i<6;i++)spindle(g,turn,mid,y+(z-y)*i/6,rail)
  for(const v of [-7.051,-7.568,-8.329]){
    cyl(g,brass,right-.007,h-.159,v,.044,.044,.041,9).rotation.z=PI/2
    bar(g,brass,[x,h-.159,v],[right,h-.159,v],.014)
    bar(g,brass,[x,h-.159,v],[x,h-.019,v],.014)
  }
  // Solid timber infill behind the shelves underneath the letter F.
  timber(g,elm,(turn-1.871)/2,h-.464,z+.039,-1.871-turn-.019,.934,.067)
  for(const a of [turn+.134,-2.104])bar(g,brass,[a,h-.138,z+.04],[a,h-.034,z],.016)
}

function lampBracket(g,x,y,z,angle){
  const p=part(g,x,y,z,angle)
  cyl(p,brass,0,0,.026,.083,.083,.038,10).rotation.x=PI/2
  bar(p,brass,[0,0,.051],[0,0,.168],.014,8)
  cyl(p,die,0,.036,.166,.029,.029,.117,9)
  turned(p,lamp,0,.12,.166,[[.091,-.019],[.128,-.019],[.082,.143],[.071,.146]],16)
  for(const [h,r] of [[.106,.129],[.259,.079]])cyl(p,brass,0,h,.166,r,r,.007,14)
  light(p,0,.059,.336,.917)
}

// A steel tie, conduit and a diffused ceiling light. Keep the lights
// mounted to solid walls or to the ceiling and clear of both flight lines.
function stairLight(g){
  lampBracket(g,-4.997,2.121,spine+.084,0)
  lampBracket(g,right,4.012,-7.638,-PI/2)
  lampBracket(g,-3.228,5.248,rear,0)
  const h=ceiling-.036
  for(const z of [-8.396,-7.967]){
    bar(g,die,[left,h,z],[right,h,z],.018,8)
    for(let i=0;i<4;i++)cyl(g,die,left+.483+i*.982,h,z,.029,.029,.087,8)
  }
  for(const x of [-5.082,-2.577]){
    cyl(g,brass,x,h-.041,-7.969,.11,.11,.072,11)
    turned(g,lamp,x,h-.123,-7.969,[[0,-.083],[.09,-.062],[.113,-.024],[.107,.048]],12)
    light(g,x,h-.303,-7.969,1.35)
  }
  light(g,-3.616,2.816,-6.475,.488)
  light(g,-2.098,4.488,-7.349,.421)
}

function stairWalls(g){
  // A full-height spine makes the two adjacent walking levels disjoint.
  // On the bar side the ceiling ends just short of the rising handrail.
  const h=ceiling,m=(left+right)/2,w=right-left
  masonry(g,pale,m,h/2,rear-.121,w+.361,h+.211,.231)
  masonry(g,pale,left-.114,5.016,-7.325,.229,3.094,3.097)
  masonry(g,pale,right+.107,4.087,-7.321,.213,4.94,3.082)
  masonry(g,pale,m,4.953,front+.095,w+.312,3.042,.198)
  masonry(g,grey,(left+turn)/2,(top-.1)/2,spine,turn-left,top-.019,.137)
  // Recess the upper door into the spine to leave a complete landing at
  // the head of the flight, including the space beside the latch.
  masonry(g,grey,(start+turn)/2,(h+top)/2,spine,turn-start,h-top+.148,.137)
  masonry(g,pale,(left+start)/2,(h+top)/2,spine+.197,start-left,h-top+.184,.138)
  masonry(g,grey,start+.029,(h+top)/2,spine+.091,.058,h-top+.114,.297)
  box(g,pale,m,h+.103,-7.336,w+.137,.206,3.057)
  box(g,wood,m,3.542,front+.046,w+.081,.23,.134)
  box(g,die,turn+.432,4.726,front+.014,.949,2.772,.121)
  // The corner of the dining-room floor projects over the first few
  // steps. Both flights retain more than two metres above every tread.
  const edge=-3.316
  box(g,pale,(left+edge)/2,top-.124,(front+spine)/2,edge-left,.163,front-spine)
  timber(g,elm,edge,top-.104,(front+spine)/2,.071,.211,front-spine)
  masonry(g,pale,edge-.071,(top+h)/2,(front+spine)/2,.149,h-top,front-spine)
  for(const z of [rear+.031,spine-.096])timber(g,elm,(left+turn)/2,h-.049,z,turn-left,.103,.09)
  timber(g,elm,(left+start)/2,top+.091,rear+.019,start-left,.18,.032)
  timber(g,elm,left+.029,top+.078,(rear+spine)/2,.046,.141,spine-rear)
  // Return by the bar occupies the same recess as the service shelving.
  timber(g,fumed,-2.059,1.734,-6.523,.811,.107,.215)
  timber(g,fumed,-2.357,1.073,-6.35,.139,1.596,.18)
  // Return the rail around the brick pier above the serving shelves.
  masonry(g,grey,-2.142,4.16,-6.303,.571,4.982,.199)
  masonry(g,brick,-1.693,4.088,-6.395,.43,4.871,.536,1.73)
  timber(g,elm,-2.155,3.539,-6.411,.594,.154,.077)
  timber(g,fumed,-2.409,4.083,-6.148,.083,4.602,.633)
  timber(g,oak,-2.171,2.89,-6.419,.572,.064,.027)
  const end=part(g,right,0,0,-PI/2)
  gallery(end,-7.246,3.381,0,.527,3)
  gallery(end,-8.144,3.608,0,.622,4)
  gallery(g,-4.137,2.371,spine+.072,.704,1)
  gallery(g,-3.374,2.804,spine+.072,.543,2)
  gallery(g,-2.873,3.249,spine+.072,.372,3)
  gallery(g,-2.179,3.555,rear-.013,.774,2)
  gallery(g,-2.879,3.898,rear-.013,.483,1)
  gallery(g,-3.724,4.678,rear-.013,.69,0)
  gallery(g,-4.548,5.259,rear-.013,.671,3)
  gallery(g,-5.193,5.191,rear-.013,.472,4)
  gallery(g,-5.223,4.802,rear-.013,.412,2)
  const last=part(g,0,0,spine-.068,PI)
  gallery(last,4.127,5.243,0,.648,0)
  gallery(last,3.761,4.704,0,.481,2)
  gallery(last,3.093,4.342,0,.687,1)
}

export function stair(g){
  const q=part(g)
  q.name='Framptons stair'
  stairWalls(q)
  flight(part(q,start,0,0),0,front,spine+.065,true)
  flight(part(q,turn,0,spine,PI),mid,spine-rear,.065,false)
  landing(q,turn,right,rear,front,mid,1)
  landing(q,left,start,rear,spine+.132,top,-1)
  handrails(q)
  cupboard(q)
  lobbyDoor(q)
  stairLight(q)

  // The apron at the foot, both flights and both landings are open.
  // The balustrade and full-height divider disallow shortcuts between
  // floors. The first-floor door is closed at the end of the walk.
  stop(q,(start+turn)/2,front+.035,run+.139,.202)
  stop(q,-2.938,front+.121,1.116,.177)
  stop(q,-2.025,-6.131,1.03,.691)
  stop(q,-1.711,-6.399,.512,.571)
  stop(q,right+.075,-7.597,.171,2.29)
  stop(q,(left+turn)/2,spine,turn-left+.176,.213)
  stop(q,(left+right)/2,rear-.046,right-left,.131)
  const mat=art('bank/step',211,97,(c,W,H)=>{
    c.fillStyle='#44392e';c.fillRect(0,0,W,H)
    c.strokeStyle='#b79a66';c.lineWidth=2;c.strokeRect(8,8,W-16,H-16)
    text(c,'UPSTAIRS',W/2,50,22,134,'#edd5a1','Georgia','normal')
  })
  box(q,die,-5.189,.006,-5.803,.808,.015,.481)
  label(q,mat,-5.189,.015,-5.803,.794,.477).rotation.x=-PI/2
}

function serviceDoor(p,x,z,w=1.048,title='STAFF'){
  const g=part(p,x,0,z)
  timber(g,elm,0,1.161,0,w,2.281,.112)
  timber(g,wood,0,1.143,.064,w-.109,2.148,.044)
  for(const s of [-1,1]){
    timber(g,fumed,s*(w/2+.059),1.204,.013,.12,2.408,.209)
    for(const y of [.561,1.65]){
      timber(g,elm,s*(w-.089)/4,y,.078,(w-.249)/2,.976,.042)
      timber(g,fumed,s*(w-.089)/4,y,.101,(w-.349)/2,.863,.029)
    }
  }
  timber(g,fumed,0,2.333,.046,w+.272,.166,.223)
  box(g,brass,0,.153,.121,w-.121,.189,.016)
  plate(g,0,1.606,.133,.372,.107,title)
  box(g,brass,w*.392,1.031,.126,.056,.157,.067)
  cyl(g,die,w*.393,1.011,.161,.009,.009,.011,7).rotation.x=PI/2
  bar(g,brass,[w*.394,1.074,.174],[w*.24,1.074,.177],.016,8)
  stop(g,0,.045,w+.189,.255)
}

export function shell(g){
  masonry(g,grey,-5.819,1.74,-4.519,.255,3.903,8.966)
  masonry(g,pale,.021,1.873,-8.883,11.798,4.098,.198)
  stop(g,-5.814,-4.473,.323,9.111)
  stop(g,0,-8.879,11.974,.312)
  for(const s of [-1,1]){
    box(g,die,0,3.636,-4.512+s*4.356,11.799,.564,.322)
    if(s>0)box(g,die,5.739,3.642,-4.581,.421,.578,8.992)
    else box(g,die,-5.739,3.642,-3.005,.421,.578,5.833)
  }
  timber(g,fumed,-5.665,.121,-4.586,.092,.232,8.441)
  timber(g,elm,-5.643,.973,-4.437,.086,.057,8.363)
  timber(g,fumed,0,.101,-8.709,11.517,.197,.113)
  // Join the smaller stair ceiling to the main bar canopy.
  box(g,0xded4c5,0,3.568,-2.963,11.902,.295,5.942)
  box(g,pale,2.301,3.554,-7.404,7.298,.285,3.209)
  box(g,grey,-5.884,3.421,-7.394,.292,.559,3.192)
  masonry(g,pale,1.241,1.572,-7.778,5.296,3.531,.202)
  // Back service lobby and the short wall that takes the coffee board.
  masonry(g,grey,2.556,1.627,-6.733,2.434,3.478,.246)
  masonry(g,grey,3.685,1.711,-7.612,.239,3.518,1.882)
  stop(g,1.216,-7.464,5.241,1.773)
  serviceDoor(g,4.714,-8.683,1.119,'PRIVATE')
  light(g,4.717,2.984,-7.667,.941)
}
