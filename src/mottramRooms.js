// The raised mug wall and the tableware room. Furniture positions have
// been estimated from overlapping interior views, not surveyed.
import * as T from 'three'
import {exhibit} from './shopExhibits.js'
import {mottramAngle,shopPoint} from './mottramFloor.js'
import {box,cyl,bar,mesh,paint,PI,cos,sin,random} from './core.js'
import {part,timber,oak,ash,light,graphic,text,label,print,face,turned,pendant,spotRail,
  rack,cream,white,dark,iron,chrome,brass,green,glow,glass,obstacle} from './mottramFit.js'
import {glazes,ware,mug,pan,plates,bowls,saucer,drink,price,cartons,packet,toolboard,
  textiles,rollingPin} from './mottramStock.js'

const navy=paint(0x202c43,.489),butter=paint(0xf1cc4e,.493),burnt=paint(0xb56130,.654)
const counter=paint(0x918770,.571),pendantGreen=paint(0x536452,.413,.495)
const cool=new T.MeshStandardMaterial({color:0xfffdf3,emissive:0xc6e2ff,emissiveIntensity:.424})
cool.userData.indoorLamp=true

function cupWall(g){
  const p=part(g,-7.334,0,-6.348)
  const r=random(560)
  // Small cream cubbies below a grid of mugs suspended by their handles.
  const q=part(p,.125,0,.013),w=1.284,h=.853
  const chimes=new T.Group(),hooks=[]
  box(q,green,0,1.183,0,w,2.374,.085)
  for(let i=0;i<5;i++)box(q,cream,(i/4-.5)*w,h*.5,.176,.029,h,.279)
  for(let j=0;j<4;j++){
    const y=.045+j*(h-.045)/3
    box(q,cream,0,y-.014,.176,w,.028,.28)
    for(let i=0;i<4;i++){
      const u=((i+.5)/4-.5)*w,id=j*4+i
      mug(q,u-.052,y,.203,id,.339,.132)
      mug(q,u+.078,y,.173,(id+3)%8,-2.77,.117)
    }
  }
  for(let j=0;j<8;j++){
    const y=1.073+j*.174
    box(q,iron,0,y,.062,w,.007,.008)
    for(let i=0;i<7;i++){
      const u=(i-3)*.178
      if(j===0)continue
      bar(q,chrome,[u,y,.044],[u,y+.021,.192],.0041,5)
      const hook=part(j===4?chimes:q,u,y+.011,.181,1.134*r()-.624)
      // Rotate about the centre of the handle so its pin stays attached.
      hook.rotation.z=1.054+r()*.691
      if(j===4)hooks.push(hook.rotation.z)
      mug(hook,-.062,-.057,0,(i*5+j*3)%11-3,0,.107)
    }
  }
  const tune=[0,2,4,5,4,2,4,6],beat=.185
  exhibit(q,chimes,{
    map:['Play the mug wall',...shopPoint(-7.209,-4.817),mottramAngle+PI/2,.063,'Trevor Mottram'],
    point:[0,1.743,.192],radius:.588,duration:2.3,
    sound({tone},reverse){
      tune.forEach((slot,j)=>{
        const hz=524*2**([0,2,4,5,7,9,12][reverse?6-slot:slot]/12)
        tone(j*beat,hz,hz,.53,.083)
        tone(j*beat,hz*2.64,hz*2.64,.17,.021)
      })
    },
    move(t,reverse,reduce){
      chimes.children.forEach((hook,i)=>{
        let offset=0
        tune.forEach((slot,j)=>{
          const age=t-j*beat
          if(age>0&&age<1&&i===(reverse?6-slot:slot))
            offset+=sin(17*age)*Math.exp(-4*age)*(1-age)
        })
        hook.rotation.z=hooks[i]+offset*(reduce?.095:.55)
      })
    }
  })
  for(let j=0;j<8;j++)box(q,iron,(j-3.5)*.178,1.694,.049,.009,1.339,.009)
  obstacle(q,0,.143,1.365,.45)
  const lit=part(p,-1.052,.016,.028)
  box(lit,green,0,1.285,0,.858,2.496,.11)
  box(lit,cool,0,1.302,.066,.777,2.287,.064)
  const letters='GLASSWARE'
  const im=graphic('display',133,388,(c,w,h)=>{
    c.fillStyle='#dce7e9';c.fillRect(0,0,w,h)
    for(let i=0;i<letters.length;i++)text(c,letters[i],96,39+37.8*i,27,29,'#393e41','Georgia','normal')
    c.strokeStyle='#738784';c.lineWidth=1.5
    for(let j=0;j<4;j++){
      const y=32+j*88;c.beginPath()
      c.moveTo(18,y);c.bezierCurveTo(7,y+48,57,y+48,46,y);c.closePath();c.stroke()
      c.fillStyle='#738784';c.fillRect(31,y+36,2,24);c.fillRect(18,y+60,29,2)
    }
  })
  label(lit,im,0,1.308,.102,.719,2.125)
  light(lit,0,1.42,.284,1.42)
  box(lit,green,0,.137,.205,.792,.264,.417)
  for(let i=0;i<3;i++){
    plates(lit,(i-1)*.216,.278,.291,.084,3,7)
    mug(lit,(i-1)*.216,.341,.28,4+i)
  }
  obstacle(lit,0,.222,.801,.445)
  const wine=rack(g,-6.068,-6.218,0,.929,.389,[.114,.474,.813,1.184,1.517,1.871,2.208],{back:true})
  for(let j=0;j<6;j++)for(let i=0;i<5;i++){
    const x=(i-2)*.145,y=[.114,.474,.813,1.184,1.517,1.871][j]
    ware(wine,x,y,.024,'goblet',i+j)
  }
  for(let i=0;i<5;i++)drink(wine,(i-2)*.147,2.208,.012,.163,2+i)
}
export function chinaRoom(g){
  cupWall(g)
  const levels=[.166,.563,.967,1.326,1.715,2.067]
  for(const side of [-1,1]){
    for(const [z,width] of [[-1.394,1.326],[-5.41,1.138]]){
      const p=rack(g,-7.24+side*1.417,z,-side*PI/2,width,.448,levels,{solid:true})
      const span=width-.146
      for(let j=0;j<levels.length;j++){
        const y=levels[j]
        if(side===-1&&j===1){
          for(let i=0;i<3;i++)plates(p,(i-1)*.295,y,0,.116,7,i+2)
        }else if(j===3&&side>0)textiles(p,0,y+.321,.126,5)
        else cartons(p,0,y,.069,span,Math.round(31*j-z*17+side*6))
        price(p,-.067,y-.036,.217,Math.round(j*1.1))
      }
    }
  }
  // End caps face the openings between the three levels.
  const end=part(g,-7.244,0,-.423,PI)
  toolboard(end,0,1.809,.043,.981,8,8)
  box(end,green,0,.963,.012,1.173,1.907,.069)
  textiles(end,0,1.269,.047,5)
  obstacle(end,0,.081,1.178,.149)
  for(const s of [-1,1]){
    const p=part(g,-7.27+s*1.716,0,-3.301,s===1?-PI/2:PI/2)
    for(const y of [2.352,2.431])box(p,green,0,y,0,2.594,.076,.207)
  }
  spotRail(g,-7.311,-3.301,2.577,6,.981,PI/2,1.61)
}

function lantern(g,x,z){
  // Large fluted cake mould with a brass utensil handle and exposed bulbs.
  const p=part(g,x,2.359,z)
  const H=.428,n=40
  const mold=new T.LatheGeometry([[.424,.012],[.448,.011],[.456,.051],[.545,H-.045],[.565,H],[.012,H]]
    .map(([u,v])=>new T.Vector2(u,v)),n)
  const q=mold.attributes.position
  for(let i=0;i<q.count;i++){
    const scale=Math.floor(i/6)%2?.849:1
    q.setXYZ(i,q.getX(i)*scale,q.getY(i),q.getZ(i)*scale)
  }
  mold.computeVertexNormals()
  const m=pendantGreen.clone();m.side=T.DoubleSide
  mesh(p,mold,m)
  cyl(p,brass,0,.009,0,.391,.391,.031,30)
  for(let i=0;i<5;i++){
    const a=i*2*PI/5,r=.266
    const u=r*cos(a),v=r*sin(a)
    cyl(p,brass,u,-.049,v,.05,.042,.093,8)
    turned(p,glow,u,-.159,v,[[0,.004],[.042,.011],[.063,.071],[.039,.134],[.023,.141]],11)
  }
  cyl(p,dark,0,.541,0,.008,.008,.292,7)
  light(p,0,-.217,0,1.854)
}
function wave(g){
  // Curved orange ceiling panel carrying a trail of little bright spoons.
  const path=new T.CatmullRomCurve3([[-14.952,2.989,-3.856],[-14.07,2.981,-1.823],[-12.15,2.989,-1.39],[-11.54,2.991,-2.562],[-10.293,2.991,-3.685],[-9.379,2.987,-3.68]].map(v=>new T.Vector3(...v)))
  const vertices=[],uv=[],index=[],v=new T.Vector3(),t=new T.Vector3()
  const head=new T.SphereGeometry(1,7,4)
  const N=47
  for(let i=0;i<=N;i++){
    path.getPointAt(i/N,v);path.getTangentAt(i/N,t)
    const half=.242+.059*Math.sin(.4*i)
    for(const s of [-1,1]){
      const u=v.x+s*half*t.z,w=v.z-s*half*t.x
      vertices.push(u,v.y,w);uv.push(i/N,(s+1)*.5)
      if(i%2===1&&i>2){
        const x=u*.973+.027*v.x,z=w*.973+.027*v.z
        const y=v.y-.111-.082*(1+sin(i*791+s))
        bar(g,chrome,[x,v.y,z],[x,y,z],.004,5)
        mesh(g,head,i%4===1?chrome:brass,x,y,z).scale.set(.024,.039,.011)
      }
    }
    if(i){
      const k=2*i
      index.push(k-2,k,k-1,k-1,k,k+1)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(index);geo.computeVertexNormals()
  const colour=burnt.clone()
  colour.side=T.DoubleSide
  mesh(g,geo,colour)
  lantern(g,-11.641,-3.868)
  for(const [x,z,h] of [[-13.93,-2.737,2.245],[-13.69,-3.633,2.067],[-13.345,-2.962,2.366]])pendant(g,x,z,3.018,h,chrome,1.022)
}
function table(g,x,z,w,d,h,colour){
  const p=part(g,x,0,z)
  obstacle(p,0,0,w+.035,d+.027)
  timber(p,colour,0,h-.027,0,w,.054,d)
  for(const s of [-1,1]){
    box(p,colour,0,h-.111,s*(d/2-.085),w-.121,.133,.067)
    box(p,colour,s*(w/2-.085),h-.111,0,.067,.133,d-.121)
    for(const k of [-1,1])box(p,colour,s*(w/2-.098),h/2-.023,k*(d/2-.098),.075,h-.055,.075)
  }
  return p
}
function displayTable(g){
  const p=table(g,-12.658,-3.155,1.046,2.178,.789,ash)
  for(let i=0;i<3;i++){
    const h=[.071,.123,.094][i]
    const u=(i%2?1:-1)*.217,z=(i-1)*.704
    bowls(p,u,.789,z,.21,h,[0x82b6ac,0x38534b,0xf9edd4][i],1,true)
    for(const s of [-1,1]){
      const v=z+s*.158,col=s===1?0x224891:0x586f72,x=-u+.064*s
      const stem=paint(col,.272,.22)
      turned(p,stem,x,.789,v,[[0,0],[.046,.001],[.052,.017],[.019,.027],[.011,.128],
        [.027,.145],[.024,.17],[0,.17]],12)
      cyl(p,s===1?butter:burnt,x,1.059,v,.011,.008,.209,7)
    }
    if(i===0)price(p,-.158,.753,1.093,4)
  }
  for(const s of [-1,1]){
    const q=table(g,-12.663+.617*s,-3.244-.51*s,.392,.398,.459,ash)
    box(q,oak,0,.463,0,.386,.02,.385)
  }
  rollingPin(p,-.155,.828,-.218,.067)
  const prep=table(g,-14.068,-.772,1.702,.723,.866,butter)
  for(const z of [-.239,.239])box(prep,green,0,.296,z,1.58,.026,.025)
  box(prep,butter,0,.359,0,1.578,.056,.593)
  for(const side of [-1,1]){
    box(prep,butter,.375*side,.754,.297,.67,.096,.044)
    cyl(prep,brass,.375*side,.753,.328,.021,.021,.028,9).rotation.x=PI/2
    plates(prep,.461*side,.866,.031,.18,6,side===1?3:6)
    pan(prep,.493*side,.387,.019,.132,2,side===1?3:5)
  }
  saucer(prep,-.527,.866+.313,-.171,7,.204,true)
  bowls(prep,.036,.866,.061,.182,.134,0x77b5ae,2,true)
  const ladder=part(g,-10.642,0,-.953,.108)
  obstacle(ladder,0,0,1.337,.841)
  for(const s of [-1,1]){
    for(const k of [-1,1])bar(ladder,ash,[s*.642,0,.343*k],[s*.496,1.674,0],.036,6)
    cyl(ladder,brass,s*.505,1.616,0,.026,.026,.147,9).rotation.x=PI/2
  }
  for(let j=0;j<4;j++){
    const w=1.163-j*.073,y=.247+.343*j
    timber(ladder,ash,0,y-.022,0,w,.044,.563-j*.077)
    for(let i=0;i<3;i++){
      if(j%2===0)plates(ladder,(i-1)*w*.293,y,0,.118,6,i+j)
      else ware(ladder,(i-1)*w*.293,y,0,j===1?'jug':'pot',i+j)
    }
  }
}
function cookwareWall(g){
  const tones=[0x708991,0xdbc152,0xd18550,0x5d6f67]
  for(let j=0;j<4;j++){
    const p=part(g,-15.198,0,-1.07-j*1.48,PI/2)
    obstacle(p,0,.167,.1+1.408,.442)
    box(p,tones[j],0,1.352,-.044,1.478,2.677,.073)
    for(const y of [.198,.674,1.158,1.629]){
      timber(p,white,0,y-.027,.145,1.472,.054,.336)
      for(const u of [-.579,.579])box(p,cream,u,y-.11,.009,.041,.176,.032)
    }
    for(const s of [-1,1])box(p,white,s*.731,1.083,.065,.034,2.003,.098)
    for(let k=0;k<4;k++){
      const u=(k-1.5)*.337
      if(j%2===0)bowls(p,u,.198,.15,.149,.122,glazes[(j+k)%8],2)
      else plates(p,u,.198,.14,.145,7,k+2)
      pan(p,u,.674,.172,.122+.014*sin(3*j+k),k===3&&j%2===0?3:2,j+k).rotation.y=.171*cos(k+j)
      if(j===1)ware(p,u,1.158,.147,'pot',k+j)
      else pan(p,u,1.158,.162,.107,j%2===0?4:3,k)
      if(j===0||j===3)ware(p,u,1.629,.147,k%2===1?'jug':'coffee',j+k)
      else bowls(p,u,1.629,.15,.138,.12,glazes[j+k],1,true)
      price(p,u,.651,.318,j*k+2)
    }
    for(const k of [-1,0,1]){
      const u=k*.409
      const r=.151+.019*cos(5*k+j*1.16)
      const stain=j===2&&k!==0
      const q=pan(p,u,2.524-r*2.29,.167,r,stain?0:1)
      q.rotation.set(PI/2,PI/2,.114*sin(j+k*7.2))
      bar(p,iron,[u,2.551,0],[u,2.51,.184],.008,6)
      if(j===1||j===3){
        packet(p,u+.044,2.297,.239,1+j,.064,.107,.01).rotation.z=-.124
      }
    }
  }
}
const utensil=(()=>{
  const s=new T.Shape()
  s.moveTo(-.84,-.5)
  s.lineTo(.92,-.5)
  s.lineTo(.91,.26)
  s.quadraticCurveTo(.74,.54,-.84,.5)
  s.closePath()
  return new T.ExtrudeGeometry(s,{depth:1,steps:1,curveSegments:3,bevelEnabled:false})
})()
function casework(g){
  const p=part(g,-12.155,0,-5.892)
  obstacle(p,0,-.054,4.813,1.247)
  box(p,counter,0,.491,.301,4.837,.982,.67)
  timber(p,ash,0,.992,.301,4.892,.071,.731)
  for(let i=0;i<8;i++){
    const x=(i-3.5)*.596
    box(p,0x85785c,x,.493,.644,.583,.931,.029)
    box(p,0x968769,x,.493,.664,.557,.891,.019)
    box(p,brass,x,.737,.697,.113,.012,.056)
  }
  const wall=part(p,0,0,-.528)
  box(wall,0xab8e65,0,1.424,0,4.923,2.897,.093)
  for(const s of [-1,1]){
    const q=part(wall,1.417*s,0,.084)
    box(q,white,0,1.473,.071,1.397,2.298,.215)
    box(q,cool,0,1.554,.192,1.22,1.728,.032)
    for(const side of [-1,1])box(q,cream,.648*side,1.49,.213,.062,2.168,.274)
    box(q,dark,0,2.469,.231,1.336,.208,.236)
    print(q,s===1?'W Ü S T H O F':'C O O K ’ S    T O O L S',0,2.466,.352,1.231,.157,'#201d20','#eee6ce','Helvetica')
    // Bright glazed cabinets and tiers of dark-handled kitchen utensils.
    box(q,cream,0,2.129,.254,1.238,.116,.167)
    print(q,s===1?'CLASSIC    /    SOLINGEN':'P R O F E S S I O N A L',0,2.132,.343,1.167,.099,'#ede5d6','#211b19')
    bar(q,chrome,[-.576,1.013,.341],[.576,1.013,.341],.012,6)
    for(let j=0;j<3;j++){
      const y=1.179+j*.394
      box(q,white,0,y-.038,.267,1.257,.047,.123)
      for(let i=0;i<13;i++){
        const u=(i-6)*.09
        const grip=part(q,u,y,.263,.021*sin(i*2.34)+.17*j)
        grip.rotation.x=-.2
        box(grip,iron,0,.061,0,.027,.129,.036)
        const length=.168+.054*Math.sin(i*.486+j)
        const radius=.014+.011*(.53+.5*Math.cos(i+j))
        const blade=part(grip,0,.127+.5*length,0)
        blade.scale.set(radius,length,.006)
        mesh(blade,utensil,i%3===1?chrome:iron)
        box(grip,chrome,0,.122,0,.032,.009,.043)
        for(const b of [.029,.085])box(grip,cream,0,b,.019,.006,.006,.004)
      }
    }
    light(q,0,1.726,.442,.781)
    face(q,glass,0,1.486,.357,1.246,1.769)
    pendant(p,1.281*s,.228,3.01,2.241,chrome,1.222)
    for(let i=0;i<4;i++){
      const u=1.62*s+(i-1.5)*.167
      packet(p,u,1.029,.307,i+3,.146,.19,.119,-.181)
    }
  }
  toolboard(wall,0,2.078,.159,1.103,9,5)
  toolboard(wall,0,1.615,.159,1.103,10,9)
  const top=part(p,0,1.03,.35)
  box(top,white,0,.005,0,1.04,.011,.417)
  for(const x of [-.84,.75]){
    mug(top,x,0,.095,3,.3,.143)
    for(let j=0;j<3;j++){
      const tool=part(top,x,0,.095)
      tool.rotation.z=(j-1)*.267
      cyl(tool,ash,0,.199,0,.009,.011,.298,7)
      cyl(tool,j%2?butter:ash,0,.365,0,.031,.042,.082,8)
    }
  }
}
export function tableware(g){
  wave(g)
  displayTable(g)
  cookwareWall(g)
  casework(g)
  const logo=part(g,-9.381,0,-3.276,-PI/2)
  box(logo,navy,0,2.691,0,2.964,.362,.181)
  print(logo,'TREVOR   MOTTRAM',0,2.682,.094,2.813,.263,'#16243b','#dfb34c')
  for(const s of [-1,1]){
    box(logo,navy,1.255*s,1.243,-.114,.156,2.566,.25)
    box(logo,burnt,1.151*s,1.338,-.091,.082,2.368,.213)
  }
  const linens=part(g,-9.425,0,-1.229,-PI/2)
  box(linens,navy,0,1.22,-.164,1.79,2.556,.243)
  for(const h of [1.947,1.512])textiles(linens,0,h,.012,6,h<1.7?3:0)
  box(linens,counter,0,.53,.254,1.46,1.064,.578)
  timber(linens,oak,0,1.052,.263,1.547,.078,.62)
  for(let j=0;j<7;j++)drink(linens,(j-3)*.172,1.095,.124,.205,j)
  obstacle(linens,0,.231,1.569,.701)
  const post=part(g,-9.456,0,-4.934,-PI/2)
  box(post,navy,0,1.193,-.189,.861,2.483,.181)
  textiles(post,0,1.914,-.05,4)
  textiles(post,0,1.497,-.05,4)
  spotRail(g,-14.394,-3.339,3.027,4,1.217,PI/2,1.185)
  spotRail(g,-10.424,-2.773,3.014,3,1.073,PI/2,1.065)
}
