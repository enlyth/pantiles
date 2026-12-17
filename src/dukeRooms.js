import {taps,fittings,snugTrim,column} from './dukeBar.js'
import {soft,armchair,glassware,footShade,pint,plate} from './dukeFinish.js'
// No. 17. The side of the pub is as important as the short gable front.
// Its windows look into the oak bar and across the snug to the hearth.
import * as T from 'three'
import {box,bar,cyl,mesh,paint,PI,sin,cos,random,pbr} from './core.js'
import {part,timber,light,turned,face,art,label,text,mahogany,brass,cast,ink,lamp,
  oxblood,fumed,elm} from './pubJoinery.js'
import {oak,ash,cream,chair,tableCard,flowers,flute,bottlesOn,bottle,boards,
  saddle,walnut} from './dukeRoomsFit.js'

import {opening,stop,clearPane} from './dukeEntry.js'
const plum=paint(0x64143e,.775),sage=paint(0x807e72,.768),bone=paint(0xe1d7b9,.757)
const ceiling=pbr('weathered_planks',0xffffff,.515)
ceiling.color.setRGB(4.29,4.91,5.33)
const pale=ash.clone()
pale.color.multiplyScalar(1.29)
const toffee=oxblood.clone()
toffee.color.setRGB(.488,.35,.419)

// Main and terrace doors are open. Keep the stairwell door and the
// adjoining bar-side landing closed as seen in the operator's tour.
export function dukeDoor(parent,x,w,trim,single=false){
  if(!single){
    opening(parent,x,w,trim)
    const g=part(parent,x,0,0)
    for(const s of [-1,1])curtain(g,s*(w*.5+.078),w>1.5?-.593:-.448,s)
    return
  }
  const g=part(parent,x,0,0)
  box(g,trim,0,.556,.044,w,1.356,.147)
  box(g,trim,0,2.704,.035,w,.414,.156)
  face(g,clearPane,0,1.866,.054,w-.131,1.284)
  for(const s of [-1,1]){
    box(g,trim,s*(w-.123)/2,1.866,.051,.123,1.264,.158)
    bar(g,brass,[.359,1.11+s*.099,.157],[.359,1.11+s*.099,.228],.013,6)
  }
  box(g,0x101c21,0,.611,.121,w-.215,1.01,.049)
  box(g,trim,0,.611,.145,w-.289,.933,.039)
  cyl(g,brass,.359,1.11,.228,.017,.017,.233,7)
  box(g,brass,0,.106,.175,w-.189,.053,.019)
}

function curtain(g,x,z,side){
  const geo=new T.PlaneGeometry(1,1,38,8)
  const p=geo.attributes.position
  for(let j=0;j<p.count;j++){
    const u=p.getX(j),v=p.getY(j),a=2*PI*(6*u+.04*v)
    const drape=(1-4*v*v)
    p.setXYZ(j,u*(.356-.095*drape)+side*.092*drape,2.73*v+.024*cos(a)*(.5-v),.049*sin(a)+.009*cos(a*2))
  }
  geo.computeVertexNormals()
  const m=plum.clone()
  m.side=T.DoubleSide
  mesh(g,geo,m,x,1.424,z)
  stop(g,x+side*.049,z,.426,.149)
  for(const t of [-1,1])box(g,brass,x+side*.067,1.089+t*.023,z,.309,.016,.129)
}

function privateFlight(g){
  // No. 17 is glazed but locked. The ninth riser meets a full landing
  // and an inward-opening private door below the first-floor joists.
  const x=-2.555,first=.619,run=.225,rise=.185,top=.043+9*rise,end=first+8*run
  box(g,sage,-2.022,1.95,-1.786,.151,3.858,3.343)
  box(g,sage,-2.574,1.946,-3.475,1.001,3.866,.14)
  box(g,sage,-3.037,3.39,-2.316,.047,.99,2.34)
  box(g,sage,x,3.39,-1.133,.99,1.028,.071)
  boards(g,x,3.87,-2.316,.987,2.343,true,ceiling)
  timber(g,elm,x,2.857,-1.141,.939,.073,.112)
  for(let j=0;j<9;j++){
    const h=.043+rise*(j+1),d=j===8?3.413-end:run,z=-first-j*run-d/2
    timber(g,oak,x,(h-.04)/2,z,.926,h-.04,d,0,j)
    timber(g,elm,x,h-.02,z+.011,.929,.04,d+.022,0,j)
    timber(g,brass,x,h-.004,z+d/2+.022,.869,.007,.005)
  }
  for(const e of [-3,-2.112]){
    timber(g,elm,e,(top+.228)/2,-(first+end)/2,.033,.165,Math.hypot(8*run,8*rise)+.208).rotation.x=Math.atan2(rise,run)
    timber(g,elm,e,top+.056,-2.923,.034,.12,.965)
  }
  const rail=t=>[-2.185,1.107+8*rise*t,-first-8*run*t]
  bar(g,elm,rail(-.038),rail(1),.036,10)
  bar(g,elm,rail(1),[-2.185,top+.879,-2.716],.036,10)
  for(const t of [0,.5,1]){
    const [x,y,z]=rail(t)
    bar(g,brass,[x,y,z],[-2.09,y-.049,z],.013,6)
  }
  const door=part(g,x,top,-3.394)
  timber(door,fumed,0,1,0,.791,2,.044)
  for(const s of [-1,1]){
    timber(door,elm,s*.417,1,.02,.061,2,.059)
    for(const y of [.501,1.475])timber(door,elm,s*.179,y,.024,.298,.84,.022)
  }
  timber(door,elm,0,2.022,.02,.897,.066,.059)
  cyl(door,brass,-.332,.993,.063,.039,.026,.075,10).rotation.x=PI/2
  cyl(g,cast,x,2.869,-.811,.118,.118,.049,12)
  cyl(g,lamp,x,2.818,-.811,.099,.083,.056,12)
  light(g,-2.56,2.261,-1.19,.857)
  // The operator's stair photo shows the nursery rhyme painted on the
  // plaster. Draw a small procession in the shared pub artwork atlas.
  const march=art('duke/steps',440,224,(c,w)=>{
    text(c,'The grand old Duke of York',w*.5,33,39,w*.95,'#211813','Georgia','italic')
    c.strokeStyle=c.fillStyle='#211813'
    c.lineWidth=3.8
    c.lineCap='round'
    const stride=new Path2D('M-21 0H22L15 -20L8 -12L0 -25L-10 -12L-15 -18Z M-13 1Q-8 26 14 15L18 13L12 10L11 2 '+
      'M-5 17L-13 57L5 62L7 26L28 43Q32 45 31 40L8 19Z M-6 22L-29 39L-21 51L-19 49L-22 39L-8 32 '+
      'M-11 59L-34 82L-28 87L-32 80L-5 60 M-2 60L23 81L31 73L23 76L4 62 M-11 47L4 51')
    for(let j=0;j<5;j++){
      c.save()
      c.translate(47+86*j,114-7*j)
      c.stroke(stride)
      c.fillRect(4,5,4,4)
      for(let i=0;i<4;i++)c.fillRect(-3,28+7*i,3,3)
      c.restore()
    }
  })
  const mural=label(g,march,-3.01,2.033,-1.384,1.899,.968)
  mural.rotation.y=PI/2
  mural.material=mural.material.clone()
  mural.material.alphaTest=.33
}

function shell(g,w,d,wall,block){
  const half=w/2
  // The clipped front and the return both have a clear opening.
  stop(g,-.58,-.052,w-1.086,.487)
  stop(g,-half+.147,-d*.5,.321,d)
  stop(g,0,-d+.094,w,.397)
  stop(g,-2.566,-1.804,1.265,3.574)
  const sideDoor=.682*d
  for(const [a,b] of [[1.16,sideDoor-.698],[sideDoor+.698,d]]){
    stop(g,half-.044,-(a+b)*.5,.454,b-a)
  }
  block(-half+.12,1.318,-d/2-.12,.24,3.208,d-.24,wall)
  block(.12,1.32,-d+.12,w-.24,3.204,.24,wall)
  function frontage(p,lo,hi,openings){
    function pier(a,b,low=-.283,top=2.922,panelled=true){
      const w=b-a,x=(a+b)/2,h=top-low,y=(low+top)/2
      if(w<.002)return
      block(x,y,-.12,w,h,.24,wall,2.45,p)
      if(!panelled)return
      if(top>1.09)box(p,sage,x,(top+1.067)/2,-.253,w,top-1.067,.028)
      if(low<1){
        timber(p,fumed,x,.521,-.256,w,1.021,.036)
        timber(p,mahogany,x,1.042,-.27,w,.067,.059)
      }
    }
    for(const [x,y] of openings){
      if(!y){
        const r=x<0?.512:.692
        pier(lo,x-r)
        lo=x+r
      }else{
        const r=.612,sill=y-.813,head=y+.815
        pier(lo,x-r)
        pier(x-r,x+r,-.283,sill)
        pier(x-r,x+r,head,2.922,false)
        timber(p,elm,x,sill,-.166,1.404,.071,.38)
        timber(p,elm,x,head,-.126,1.383,.054,.281)
        for(const s of [-1,1])timber(p,elm,x+s*.616,y,-.121,.056,1.608,.279)
        lo=x+r
      }
    }
    pier(lo,hi)
  }
  frontage(g,-half,half-1.16,[[-half+.603],[-1.201,1.922],[.694,1.922]])
  const side=part(g,half,0,0,PI/2)
  frontage(side,1.16,d-.24,[[d*.183,1.894],[d*.348,1.894],[d*.51,1.894],[d*.682],[d*.873,1.894]])
  const corner=part(g,half-.58,0,-.58,PI/4)
  for(const s of [-1,1])timber(corner,fumed,s*.808,1.473,-.115,.117,2.899,.261)
  // Return the header and the pub ceiling around the private stairwell.
  const end=3.475,right=-2.022,depth=end-1.16,z=-(end+1.16)/2
  const head=(x,z,w,d)=>block(x,3.436,z,w,1.028,d,wall)
  head(0,-.58,w,1.16)
  head(0,-(d+end)/2,w,d-end)
  head(-half+.12,z,.24,depth)
  head((half+right)/2,z,half-right,depth)
  for(const top of [false,true]){
    const y=top?2.886:.043,m=top?ceiling:oak
    if(top){
      boards(g,0,y,-(d+end)/2,w-.026,d-end,true,m)
      boards(g,(half+right)/2,y,z,half-right,depth,true,m)
    }else boards(g,0,y,-(d+1.16)/2,w-.026,d-1.16,false,m)
    boards(g,-.58,y,-.59,w-1.16,1.14,top,m)
    // Fill the triangular return only inside the clipped corner.
    const v=new T.BufferGeometry(),r=half-1.16
    v.setAttribute('position',new T.Float32BufferAttribute([r,y,-1.16,r,y,-.008,half-.008,y,-1.16],3))
    v.setAttribute('uv',new T.Float32BufferAttribute([0,0,0,.575,.575,0],2))
    v.setIndex(top?[0,2,1]:[0,1,2]);v.computeVertexNormals();mesh(g,v,m)
  }
  const party=part(g,-half+.243,0,0,PI/2)
  box(party,sage,d*.5,1.464,.024,d-.517,2.904,.049)
  for(const u of [1.37,3.65,7.72,10.83]){
    const trim=u===1.37?half-.165+right:0
    timber(g,fumed,trim/2,2.773,-u,w-.33-trim,.211,.193)
  }
  timber(g,fumed,.738,2.787,-6.54,.22,.189,12.743)
  for(const z of [-3.67,-7.731]){
    stop(g,.747,z,.458,.391)
    timber(g,fumed,.747,1.431,z,.153,2.79,.143)
    column(g,.747,z)
    timber(g,elm,.744,1.164,z,.461,.04,.377)
  }
  timber(g,elm,-2.962,2.824,-(12.8+end)/2,.16,.137,12.8-end)
  timber(g,elm,2.962,2.824,-7.025,.16,.137,11.431)
  privateFlight(g)
  return part(g,half,0,0,-PI/2)
}
// Framed topographical prints and the blackboard sit behind three
// different windows. They share the same small decal atlas as the pub.
function picture(g,x,y,z,w,h,id=0){
  const frame=part(g,x,y,z)
  timber(frame,mahogany,0,0,.024,w,h,.048)
  box(frame,brass,0,0,.049,w-.056,h-.056,.009)
  box(frame,bone,0,0,.056,w-.069,h-.069,.009)
  const graphic=art('duke/landscape'+id,184,142,(c,w,h)=>{
    const r=random(17+id*352)
    const grad=c.createLinearGradient(0,0,0,h)
    grad.addColorStop(0,'#6e7770');grad.addColorStop(.57,'#f8d5ab');grad.addColorStop(1,'#907454')
    c.fillStyle=grad;c.fillRect(0,0,w,h)
    for(let k=0;k<3;k++){
      const shade=['#817260','#5a5142','#392e24'][k]
      for(let i=0;i<62;i++){
        c.fillStyle=shade
        c.beginPath()
        c.arc(i*3,80+20*k+16*sin(i*.11)+r()*11,7+r()*12,0,PI*2);c.fill()
      }
      c.fillRect(0,94+20*k,w,h)
      if(k===0)for(let i=0;i<6;i++){
        const x=i*21+7,y=51+r()*20
        c.fillStyle=i%2?'#c6ac83':'#decbab';c.fillRect(x,y,21,44)
        c.fillStyle='#704333';c.fillRect(x-1,y,23,6)
        for(let j=0;j<3;j++)for(let n=0;n<2;n++)c.fillRect(x+2+6*j,y+9+n*10,3,5)
      }
    }
    for(let j=0;j<560;j++){
      c.fillStyle=r()<.6?'#3d30253d':'#e9d9b853'
      c.fillRect(r()*w,r()*h,1+r()*3,.88+r())
    }
  })
  label(frame,graphic,0,0,.068,w*.712,h*.701)
  return frame
}

function chalk(g,x,y,z,w,h,id=0){
  const graphic=art('duke/board'+id,286,248,(c,w,h)=>{
    const r=random(77+id)
    c.fillStyle='#242a2b';c.fillRect(0,0,w,h)
    c.strokeStyle='#e5dcbc';c.lineWidth=2;c.strokeRect(10,10,w-20,h-20)
    const list=[['ON THE BAR','London Pride','ESB','Dark Star','Frontier'],['TODAY','Fish & Chips','Garden Peas','Sunday Roast','Fudge Pudding'],['THE DUKE','Welcome','to the','Pantiles','~ Fuller’s ~']][id]
    text(c,list[0],w/2,43,27,w-45,'#f4d894')
    c.fillStyle='#e0c6ac';c.fillRect(40,69,w-80,2)
    for(let i=1;i<5;i++)text(c,list[i],w/2,59+36*i,i%2===0?18:22,w-61,'#f4eee1','Georgia','italic')
    for(let j=0;j<660;j++){
      c.fillStyle=r()<.7?'#83766413':'#e9d9b817'
      c.fillRect(r()*w,r()*h,1+r()*7,1+r()*2)
    }
  })
  timber(g,fumed,x,y,z+.022,w,h,.045)
  label(g,graphic,x,y,z+.051,w-.053,h-.052)
}
function clock(g,x,y,z){
  const q=part(g,x,y,z)
  cyl(q,walnut,0,0,.046,.197,.196,.09,20).rotation.x=PI/2
  cyl(q,brass,0,0,.092,.179,.178,.023,20).rotation.x=PI/2
  cyl(q,cream,0,0,.104,.165,.165,.018,24).rotation.x=PI/2
  for(let i=0;i<12;i++){
    const a=PI*i/6
    box(q,ink,.129*sin(a),.129*cos(a),.117,.009,.029,.006).rotation.z=-a
  }
  for(const [a,l] of [[1.88,.099],[3.282,.073]]){
    box(q,ink,l*.5*sin(a),l*.5*cos(a),.124,.013,l,.014).rotation.z=-a
  }
}
function sconce(p,x,y,z=.07,shade=false){
  const g=part(p,x,y,z)
  box(g,cast,0,.115,0,.107,.264,.039)
  stop(g,0,.17,.263,.342)
  bar(g,brass,[0,.203,0],[0,.203,.207],.012,6)
  cyl(g,brass,0,.138,.203,.023,.021,.131,8)
  turned(g,lamp,0,0,.203,[[0,-.072],[.033,-.054],[.049,-.017],[.044,.036],[.018,.081]],9)
  if(shade){
    cyl(g,paint(0xe4aa6c,.544),0,.056,.207,.133,.069,.147,12)
    cyl(g,lamp,0,-.012,.207,.128,.126,.022,12)
  }else{
    for(const u of [-1,1])for(const v of [-1,1])box(g,cast,u*.11,.033,.204+v*.105,.01,.366,.01)
    for(const u of [-1,1])box(g,cast,0,.033+u*.183,.204,.245,.019,.242)
  }
  light(g,0,-.054,.293,1.36)
}

const flag=new T.BufferGeometry()
flag.setAttribute('position',new T.Float32BufferAttribute([-.105,0,0,.105,0,0,0,-.263,.041],3))
flag.setIndex([0,2,1]);flag.computeVertexNormals()
const streamers=[0xca325f,0x398c84,0xadbc2b,0xdc8291,0xde2c49,0x399ba8].map(color=>new T.MeshStandardMaterial({color,side:T.DoubleSide}))
function bunting(g,x,z,X,Z,n=11){
  const sag=i=>2.789-.19*sin(PI*i/n)
  const at=i=>[x+(X-x)*i/n,sag(i),z+(Z-z)*i/n]
  const a=Math.atan2(z-Z,X-x)
  for(let i=0;i<n;i++){
    bar(g,0x493b33,at(i),at(i+1),.005,4)
    const f=mesh(g,flag,streamers[i%6],...at(i+.5),a+.095*sin(i*1.714))
    f.rotation.z=.103*sin(i-.5)
  }
}

// A rack of upside-down glasses, brass engines, a card terminal, optics
// and a tiled splashback break up the long oak bar in the owner's panorama.
function barRoom(g){
  const r=part(g,-3.371,0,-6.769,PI/2)
  const start=-2.94,end=3.181,w=end-start,x=(start+end)/2
  stop(r,x,1.433,w+.138,2.459)
  timber(r,pale,x,.539,2.148,w,1.025,.581)
  timber(r,oak,x,1.081,2.172,w+.113,.104,.806)
  timber(r,pale,x,1.126,2.191,w+.144,.061,.843)
  timber(r,elm,x,.123,2.432,w+.027,.127,.153)
  for(const v of [.258,.901])timber(r,oak,x,v,2.44,w+.045,.083,.077)
  const bay=w/8
  for(let i=0;i<8;i++){
    const X=start+bay*(i+.5)
    timber(r,oak,X,.581,2.454,bay-.116,.521,.029)
    timber(r,pale,X,.581,2.477,bay-.18,.449,.026,0,i)
    timber(r,pale,X-bay*.5,.556,2.467,.064,.859,.089)
    if(i%2===1)bar(r,brass,[X,.191,2.483],[X,.191,2.659],.015,6)
  }
  bar(r,brass,[start+.095,.191,2.659],[end-.095,.191,2.659],.022,7)
  // Cabinet ends and bookmatched shelving. Keep space above the worktop.
  for(const s of [-1,1]){
    const X=s<0?start+.084:end-.075
    timber(r,pale,X,.534,1.568,.154,1.028,1.519)
    timber(r,oak,X,1.11,1.49,.222,.088,1.494)
  }
  const cabinet=part(r,0,0,.394)
  timber(cabinet,walnut,x,1.332,.078,w+.183,2.629,.143)
  timber(cabinet,oak,x,.541,.369,w,.972,.467)
  timber(cabinet,pale,x,1.048,.386,w+.051,.074,.546)
  timber(cabinet,oak,x,2.559,.281,w+.161,.144,.542)
  const mirror=paint(0xb89b75,.184,.59)
  for(let i=0;i<3;i++){
    const u=start+w*(i+.5)/3
    box(cabinet,mirror,u,1.832,.164,w/3-.093,1.381,.025)
    for(const h of [1.131,1.531,1.928]){
      timber(cabinet,oak,u,h,.28,w/3-.059,.046,.298)
      box(cabinet,brass,u,h+.019,.431,w/3-.089,.019,.012)
      if(i<2||h>1.3)bottlesOn(cabinet,u,h+.023,.303,i===1?10:12,Math.floor(100*h)+i,false,.134)
      else for(let k=0;k<5;k++)flute(cabinet,u+(k-2)*.147,h-.035,.413,true)
    }
    box(cabinet,lamp,u,2.409,.386,1.742,.019,.086)
    light(cabinet,u,2.305,.555,1.55)
    timber(cabinet,pale,u-w/6,1.797,.331,.101,1.468,.407)
  }
  timber(cabinet,pale,end-.021,1.801,.319,.087,1.462,.395)
  for(const s of [-1,1])timber(r,fumed,start+.217+(s+1)*1.729,1.936,1.786,.142,1.642,.142)
  for(let j=0;j<2;j++){
    const z=1.943+.147*j
    timber(r,elm,-.939,2.297,z,3.261,.07,.092)
    for(let k=0;k<19;k++)flute(r,-2.39+k*.159,2.264,z,true)
  }
  for(const x of [-2.578,-1.044,.656])bar(r,brass,[x,2.823,2.003],[x,2.278,2.003],.013,6)
  taps(r)
  fittings(r)
  box(r,cast,1.727,1.187,2.103,.524,.059,.44)
  box(r,ink,1.732,1.356,2.181,.421,.316,.085).rotation.x=.285
  bottlesOn(r,2.646,1.156,2.103,4)
  chalk(r,.924,1.444,2.188,.421,.541,0)
  flowers(r,-2.754,1.156,2.369,12)
  light(r,-1.491,2.465,2.621,1.25)
  light(r,1.529,2.457,2.576,1.32)

}
function booth(g,x,z,a,w){
  const b=part(g,x,0,z,a)
  stop(b,0,.32,w,.658)
  box(b,walnut,0,.216,.3,w,.392,.581)
  soft(b,toffee,0,.452,.328,w-.019,.126,.502,.051)
  soft(b,toffee,0,.74,.112,w,.691,.159,.047).rotation.x=-.115
  cyl(b,saddle,0,1.073,.072,.054,.054,w,8).rotation.z=PI/2
  const n=Math.round(w/.213)
  for(let j=0;j<n;j++)for(const k of [0,1]){
    const u=w*((j+.5+.25*k)/n-.5)
    cyl(b,walnut,u,.692+k*.17,.204-.021*k,.012,.012,.022,6).rotation.x=PI/2
  }
}
function lunch(g,x,z,a=0,round=false,id=1,wood=oak){
  const p=part(g,x,0,z,a)
  const occupied=id===1||id===3
  if(round)stop(p,0,0,.414)
  else stop(p,0,0,.826,.731)
  cyl(p,cast,0,.442,0,.093,.067,.614,8)
  cyl(p,cast,0,.108,0,occupied?.131:.292,occupied?.101:.171,.119,9)
  cyl(p,cast,0,.704,0,.099,.21,.126,8)
  if(round)cyl(p,wood,0,.793,0,.411,.413,.056,30)
  else soft(p,wood,0,.793,0,.826,.056,.728,.012)
  if(occupied)tableCard(part(p,-.203,.821,0,-.257-id*.239),0,0,0,id)
  else tableCard(p,.026,.821,.012,id)
  if(id%2===0)pint(p,.201,.821,.219,id===2)
}
function highTable(g,x,z,id){
  const t=part(g,x,0,z)
  stop(t,0,0,1.03,.823)
  for(const s of [-1,1])for(const k of [-1,1])timber(t,elm,s*.425,.561,k*.323,.084,1.054,.082)
  soft(t,oak,0,1.121,0,1.026,.077,.819,.013)
  timber(t,elm,0,.269,0,.931,.059,.079)
  tableCard(t,.192,1.1595,.023,id)
  pint(t,-.215,1.1595,id===1?.262:-.264,id===3)
  for(const s of [-1,1]){
    chair(t,.123,.649*s,s===1?.041:PI-.113,{height:.751,back:true,wood:ash,ply:true})
    chair(t,-.331,.638*s,s===1?-.091:PI+.124,{height:.751,back:false,wood:ash,ply:true})
  }
}

function snug(g,side,d){
  const back=part(g,0,0,-d+.244)
  stop(back,0,.189,6.064,.476)
  stop(back,-.067,.491,1.94,.706)
  for(let k=0;k<25;k++){
    const x=(k-12)*.244
    timber(back,k%4===1?elm:oak,x,1.383,.045,.241,2.76,.086,0,k)
  }
  timber(back,ink,0,2.659,.187,6.023,.182,.438)
  const brick=pbr('brick_wall_006',0xbeafa4,.62)
  function hearth(x,y,z,w,h,depth){
    const geom=new T.BoxGeometry(w,h,depth)
    const {uv,position:p,normal:n}=geom.attributes
    for(let i=0;i<p.count;i++){
      const u=Math.abs(n.getX(i))>.5?p.getZ(i):p.getX(i)
      uv.setXY(i,(u+x)/2.03,(p.getY(i)+y)/2.03)
    }
    mesh(back,geom,brick,x,y,z)
  }
  const offset=-.076
  for(const s of [-1,1])hearth(offset+s*.709,.552,.254,.413,1.092,.532)
  hearth(offset,1.857,.25,1.836,1.523,.543)
  box(back,ink,offset,.544,.174,1.03,1.097,.165)
  box(back,cast,offset,.091,.485,1.952,.096,.716)
  box(back,cast,offset,.245,.536,.874,.072,.27)
  for(let k=-3;k<=3;k++)box(back,cast,offset+k*.13,.302,.652,.019,.203,.023)
  for(let j=0;j<5;j++){
    const log=cyl(back,walnut,offset+(j%2===1?-.096:.096),.342+j*.058,.484,.062,.058,.471,7)
    log.rotation.z=PI/2+.106*sin(j);log.rotation.y=(j%2-.5)*.66
  }
  timber(back,fumed,offset,1.159,.471,1.932,.095,.34)
  timber(back,mahogany,offset,1.87,.56,1.119,.895,.086)
  box(back,brass,offset,1.87,.607,1.042,.827,.024)
  box(back,paint(0x827365,.113,.721),offset,1.87,.624,.99,.767,.024)
  // The narrow return behind the bar has a glazed service door.
  timber(back,sage,-1.989,1.329,.124,1.972,2.519,.096)
  snugTrim(back,side)
  for(const y of [1.601,1.889]){
    timber(back,elm,1.347,y,.147,.693,.041,.179)
    for(let j=-2;j<=2;j++)bottle(back,1.343+j*.112,y+.021,.165,j+3,.66)
  }
  sconce(back,1.892,1.812,.106)
  picture(back,2.467,2.043,.093,.464,.456,1)
  picture(back,2.454,1.501,.095,.459,.477,2)
  picture(side,-10.028,1.675,.324,.452,.475,3)
  sconce(side,-9.689,1.924,.337,true)
  clock(side,-10.417,2.102,.329)
  booth(back,1.911,.111,0,1.989)
  booth(side,-11.071,.264,0,2.397)
  lunch(g,1.819,-11.744,.016,false,2,ash)
  chair(g,1.196,-11.682,-PI/2-.125,{wood:walnut})
  chair(g,1.689,-11.107,.168)
  lunch(g,1.909,-10.528,0,true,4,elm)
  armchair(g,1.269,-10.612,-1.591,true)
  chair(g,1.812,-9.909,.123,{wood:saddle})
  const left=part(g,-3.004,0,-11.306,PI/2)
  sconce(left,-.523,2.012,.005,true)
  // Centre the print on the 428 mm strip between the menu and the WC return.
  picture(left,1.164,1.784,-.007,.417,.498,3).scale.setScalar(.72)
  light(g,-.061,2.409,-11.348,1.319)
}

export function dukeRoom(g,w,d,wall,block){
  const side=shell(g,w,d,wall,block)
  const front=part(g,0,0,-.263,PI)
  const party=part(g,-1.945,0,-1.876,PI/2)
  picture(party,-.457,1.751,0,.754,.611,1)
  plate(party,.959,1.202,.039,.484,.079,"PRIVATE STAIRS")
  sconce(party,.22,1.974,.038,true)
  chalk(party,.915,1.786,0,.687,.931,2)
  picture(party,.023,2.412,.004,.464,.329,0)
  sconce(front,.254,2.045,0)
  sconce(side,-3.46,1.932,.265)
  sconce(side,-5.579,1.889,.263,true)
  sconce(side,-7.626,1.91,.263)
  picture(side,-7.873,1.548,.267,.437,.428,2)
  for(const s of [-1,1])timber(front,elm,.25+s*1.082,1.001,.181,.114,.356,.186)
  timber(front,oak,.288,1.129,.182,2.926,.065,.405)
  stop(front,.288,.211,2.926,.494)
  flowers(front,-.677,1.162,.193,11)
  flowers(front,1.126,1.162,.221,4)
  chalk(front,-.102,1.439,.198,.396,.532,1)
  chalk(front,.582,1.422,.176,.369,.498,0)
  chair(front,-.635,.617,0,{height:.751,back:false,wood:oak,ply:true})
  highTable(g,2.398,-2.811,3)
  highTable(g,2.393,-4.982,1)
  // Stools pulled up to the serving edge, clear of the column and
  // the opening between the west entrance and the hearth.
  for(const [z,a] of [[-7.386,-.409],[-8.474,.373]]){
    chair(g,-.367,z,PI/2+a,{height:.7285,back:false,wood:ash,ply:true,radius:.238})
  }
  lunch(g,-1.097,-1.931,.103,false,1,ash)
  chair(g,-1.145,-2.551,PI+.12,{wood:walnut})
  chair(g,-1.117,-1.329,.08,{wood:saddle})
  armchair(g,-.469,-1.957,1.272)
  lunch(g,2.162,-6.721,.011,true,3,elm)
  chair(g,2.132,-6.132,-.049)
  chair(g,1.539,-6.684,-1.558,{wood:walnut})
  chair(g,2.135,-7.325,PI-.085,{wood:saddle})
  lunch(g,.514,-5.456,.059,true,0)
  armchair(g,.527,-4.842,.182)
  armchair(g,.563,-6.106,PI-.129)
  flowers(g,.745,1.188,-3.554,12)
  barRoom(g)
  snug(g,side,d)
  bunting(g,-1.824,-3.855,2.948,-1.494,10)
  bunting(g,.802,-3.728,2.943,-7.492,9)
  bunting(g,-2.686,-8.022,2.883,-9.662,11)
  bunting(g,2.92,-9.779,2.91,-12.349,6)
  glassware(g)
  for(const child of g.children)if(child.userData.dukeFloor)footShade(g,child)
}
