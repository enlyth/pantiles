import {oyster as halfShell,lobster as legs,citrus,kitchenTools,champagneCabinet,menu} from './dukeSeafood.js'
import {soft,footShade,glassware} from './dukeFinish.js'
import {stop} from './dukeEntry.js'
// The Old Fishmarket is a glazed pavilion. Place the seven seats on the
// open-kitchen side and the two sixes opposite, leaving the front-to-back
// sightline clear. Original cast-iron mullions and pediments stay outside.
import * as T from 'three'
import {bar,box,cyl,mesh,paint,PI,sin,cos,random,textureFile} from './core.js'
import {part,turned,timber,light,art,label,text,brass,cast,ink,lamp,elm} from './pubJoinery.js'
import {oak,ash,chrome,cream,chair,setting,teal,salt,bottlesOn,bottle,flute,flowers,downlight} from './dukeRoomsFit.js'

const black=paint(0x111f20,.344,.211),nickel=paint(0xe3e0d6,.33,.696),copper=paint(0xde925c,.287,.711)
const granite=new T.MeshStandardMaterial({
  map:textureFile('textures/white_plaster_02_diff.webp'),
  normalMap:textureFile('textures/white_plaster_02_nor_gl.webp',false),
  normalScale:new T.Vector2(.088,.088),roughness:.244
})
granite.color.setScalar(1.271)
const herb=paint(0x48641e),lemon=paint(0xffd146),shell=paint(0xbfa18d,.414),crab=paint(0xcf4922,.291)
const ice=paint(0xe6f0ed,.253,.151)
const oyster=paint(0x464442,.228,.193),body=new T.IcosahedronGeometry(1)
function garnish(p,m,x,y,z,w,h,d,a=0){
  const q=mesh(p,body,m,x,y,z,a)
  q.scale.set(w,h,d)
  return q
}
function shellfish(p,x,y,z,a,lobster=false){
  const g=part(p,x,y,z,a)
  if(lobster){
    legs(g)
    garnish(g,crab,0,0,0,.064,.041,.093)
    for(let j=0;j<5;j++)garnish(g,crab,0,.009-j*.008,.067+j*.021,.047-j*.005,.032,.029)
    for(const s of [-1,1]){
      garnish(g,crab,s*.034,-.034,.166,.029,.016,.037,.41*s)
      garnish(g,crab,s*.079,.012,-.042,.021,.022,.061,-s*.79)
      garnish(g,crab,s*.108,.017,-.114,.038,.023,.066,s*.323)
      garnish(g,oyster,s*.026,.031,-.069,.007,.007,.008)
      bar(g,crab,[s*.019,.014,-.068],[s*.048,.08,-.177],.0037,4)
    }
  }else{
    halfShell(g)
  }
}
function platter(g,x,y,z){
  const p=part(g,x,y,z)
  const pan=[[.128,0],[.206,.031],[.205,.043],[.159,.021],[0,.021]]
  for(const h of [.007,.21])turned(p,nickel,0,h,0,pan,17)
  for(const s of [-1,1])bar(p,chrome,[s*.124,.012,0],[s*.147,.226,0],.007,6)
  garnish(p,salt,0,.255,0,.188,.043,.183)
  for(let k=0;k<7;k++){
    const a=2*PI*k/7
    shellfish(p,.134*cos(a),.287,.137*sin(a),-a+.76)
    garnish(p,herb,.147*cos(a+.12),.295,.149*sin(a+.12),.036,.034,.026)
  }
  shellfish(p,0,.333,0,.621,true)
  citrus(p,-.114,.336,.037,.469)
}

function six(p,x,z,id){
  const g=part(p,x,0,z,PI/2)
  stop(g,0,0,2.17,1.037)
  for(const side of [-1,1]){
    timber(g,oak,side*.908,.503,0,.111,.901,.793)
    timber(g,elm,side*.908,.111,0,.134,.123,.871)
    // The high chairs face a brass foot rail between the trestles.
    bar(g,brass,[-.884,.264,side*.312],[.884,.264,side*.312],.018,10)
    for(let k=-1;k<=1;k++){
      const a=PI*(1-side)/2+.048*sin(k+side+id)
      chair(g,k*.686,side*.699,a,{height:.666,wood:ash})
      if(k)setting(g,k*.686,1.049,side*.261,a)
    }
  }
  timber(g,oak,0,.897,0,1.811,.122,.286)
  soft(g,ash,0,1.001,0,2.167,.096,1.022,.014)
  if(id===1){
    platter(g,-.226,1.049,.018)
    flowers(g,.839,1.049,.021,4,1)
  }else{
    flowers(g,.231,1.049,0,8,2)
    bottle(g,-.683,1.049,.011,3,1,true)
    for(const s of [-1,1])shellfish(g,s*.686,1.074,s*.255,s*1.108)
  }
  for(const s of [-1,1]){
    cyl(g,cream,s*.474,1.108,0,.033,.032,.116,7)
    cyl(g,chrome,s*.474,1.169,0,.03,.023,.014,7)
  }
  downlight(g,0,3.116,0,.866,1.182,black,true)
}

// Offset rows of glazed bottle-green tiles, with a narrow bevel to catch
// light at the arrises. One shared tile shape at all four counter faces.
const glazes=[0x03482e,0x064b32,0x114f37,0x024130,0x0b4731].map(c=>paint(c,.228,.149))
let tile
function tiled(g,x,z,a,w,n=22){
  const fg=part(g,x,0,z,a),r=random(9317),len=w/n
  box(fg,cream,0,.589,-.013,w,.904,.028)
  if(!tile){
    const v=[-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0,
      -.461,-.442,.81,.461,-.442,.81,.461,.442,.81,-.461,.442,.81]
    const idx=[4,5,6,4,6,7]
    for(let j=0;j<4;j++){
      const k=(j+1)%4
      idx.push(j,k,k+4,j,k+4,j+4)
    }
    tile=new T.BufferGeometry()
    tile.setAttribute('position',new T.Float32BufferAttribute(v,3))
    tile.setIndex(idx);tile.computeVertexNormals()
  }
  for(let row=0;row<8;row++)for(let j=0;j<n+row%2;j++){
    const half=row%2&&(j===0||j===n)
    const x=(j+.5-n*.5-(row%2)*.5)*len+(half?(j>0?-1:1)*.25*len:0)
    const q=mesh(fg,tile,glazes[Math.floor(r()*glazes.length)],x,.195+.112*row,.004)
    q.scale.set(len*(half?.5:1)-.006,.106,.009)
  }
}

function service(g){
  const r=part(g,-1.097,0,-4.165,PI/2),length=5.269
  // Front service counter, marble ledge with a brass foot rail.
  box(r,black,0,.529,0,length,.984,.684)
  tiled(r,0,.354,0,length)
  for(const s of [-1,1])tiled(r,s*(length*.5+.013),0,s*PI/2,.702,3)
  soft(r,granite,0,1.079,.127,length+.134,.073,1.01,.011)
  timber(r,ash,0,.891,-.439,length+.039,.055,.244)
  bar(r,brass,[-2.539,.247,.557],[2.539,.247,.557],.024,8)
  for(let j=-2;j<=2;j++)bar(r,brass,[j*1.23,.245,.374],[j*1.23,.245,.571],.016,6)
  for(let k=-3;k<=3;k++){
    const x=k*.715
    const guest=k===-2||k===-1
    chair(r,x,guest?.939:.822,guest?(k===-2?-.264:.248):.047*cos(k),{height:.731,wood:oak,ply:true})
    setting(r,x,1.1155,.22,0)
  }
  // The chef works in view of the stools. Reflected glass rack, pass
  // lamps and a row of copper pans run along the centre of the kitchen.
  for(const end of [-1,1]){
    bar(r,brass,[end*2.294,1.113,-.139],[end*2.294,2.437,-.139],.017,7)
    cyl(r,brass,end*2.294,1.146,-.139,.046,.034,.064,8)
  }
  for(const h of [1.812,2.332])bar(r,brass,[-2.344,h,-.146],[2.344,h,-.146],.022,8)
  for(let j=0;j<7;j++)flute(r,-2.016+.127*j,1.797,-.142,true)
  for(let j=0;j<7;j++)flute(r,1.24+.127*j,1.802,-.142,true)
  for(const k of [-2,-1,0,1,2])downlight(r,k*.97,2.313,-.152,.499,.926,copper)
  for(const s of [-1,1]){
    bottlesOn(r,1.956*s,1.116,-.097,4,s+11,true,.117)
    platter(r,.714*s,1.116,-.116)
  }
  // Iced shellfish at the short return nearest the entrance.
  const stand=part(r,-2.997,0,-.821,-PI/2)
  box(stand,black,0,.527,0,1.944,.96,.702)
  box(stand,nickel,0,1.037,0,2.017,.104,.739)
  box(stand,ice,0,1.098,0,1.954,.076,.662)
  for(const s of [-1,1]){
    box(stand,chrome,0,1.115,s*.327,2.017,.139,.045)
    box(stand,chrome,s*.973,1.12,0,.042,.131,.633)
  }
  const fish=random(517)
  for(let j=0;j<44;j++)garnish(stand,ice,fish()*1.77-.88,1.133,fish()*.535-.27,.076,.044,.062,PI*fish())
  for(const side of [-1,1]){
    for(let k=-2;k<=2;k++)shellfish(stand,.242*k,1.175,side*.165,fish()*PI)
    shellfish(stand,side*.724,1.189,side*.028,.579+fish()*.421,true)
    citrus(stand,side*.883,1.164,-.149)
    garnish(stand,herb,side*.849,1.183,-.095,.093,.058,.071)
  }
  menu(stand,-.522,1.237,-.267,'Native Oysters','THE OLD FISH MARKET')
  menu(stand,.531,1.237,.253,'Whitstable Rock','KENT • OYSTERS').rotation.y=PI
  downlight(stand,0,3.136,0,.851,1.357,nickel,true)
}
// Freestanding cook line set inside the long sash windows. Low glazed
// racks let the view continue through the pavilion to the pub terrace.
function kitchen(g){
  const r=part(g,-3.168,0,-4.375,PI/2)
  box(r,black,0,.519,.349,5.425,.896,.668)
  box(r,nickel,0,.985,.374,5.527,.091,.819)
  const row=5.4/8
  for(let j=0;j<8;j++){
    const x=(j-3.5)*row
    box(r,nickel,x,.537,.701,row-.021,.72,.044)
    box(r,chrome,x,.751,.737,.259,.03,.047)
    if(j<3){
      box(r,black,x,.466,.731,.44,.403,.031)
      box(r,paint(0x53605d,.248,.272),x,.475,.75,.378,.353,.018)
      for(const u of [-1,0,1])cyl(r,ink,x+u*.143,.853,.745,.032,.032,.042,7).rotation.x=PI/2
      for(const side of [-1,1]){
        cyl(r,cast,x+side*.146,1.045,.427,.131,.129,.023,10)
        if(j===1&&side===1)continue
        const m=(j+side)%2===0?nickel:copper
        turned(r,m,x+side*.146,1.053,.427,[[.098,0],[.123,.025],[.127,.106],[.119,.113],[.112,.044],[0,.039]],11)
        box(r,cast,x+side*.146,1.139,.622,.037,.028,.217)
      }
    }
  }
  box(r,ink,-1.692,2.27,.447,2.236,.212,.963)
  box(r,nickel,-1.696,2.444,.446,2.172,.241,.759)
  box(r,nickel,-1.705,2.818,.316,1.298,.589,.45)
  box(r,chrome,-1.692,2.245,.918,2.215,.154,.059)
  box(r,lamp,-1.692,2.156,.767,2.052,.019,.081)
  light(r,-1.692,2.024,.768,1.39)
  for(let k=0;k<11;k++)box(r,cast,-2.584+k*.176,2.142,.337,.078,.059,.572).rotation.x=-.094
  for(const x of [-.473,.671,1.809,2.623]){
    cyl(r,black,x,1.826,.204,.021,.022,1.694,6)
    cyl(r,brass,x,2.669,.207,.033,.027,.058,7)
  }
  for(const h of [1.473,1.984,2.509]){
    timber(r,oak,1.08,h,.246,3.152,.043,.391)
    box(r,brass,1.081,h-.024,.436,3.173,.019,.022)
  }
  for(let j=0;j<6;j++){
    const x=-.201+j*.523
    for(let n=0;n<4;n++){
      const d=j%2===0?.129:.093
      cyl(r,j<3?salt:teal,x,1.511+n*.026,.273,d*.793,d,.026,10)
    }
    if(j<3)bottlesOn(r,x,2.007,.207,3,j,true,.13)
    else{
      for(let n=0;n<2;n++){
        const u=x+n*.199-.111
        cyl(r,nickel,u,2.123,.264,.083,.084,.23,8)
        cyl(r,copper,u,2.249,.264,.092,.088,.032,8)
      }
    }
  }
  // High tap, twin bowls and a chopping board.
  for(const s of [-1,1]){
    box(r,chrome,1.903+s*.274,1.037,.443,.516,.035,.464)
    box(r,black,1.903+s*.274,1.052,.443,.449,.017,.397)
    box(r,brass,1.903+s*.13,1.085,.136,.046,.122,.043)
  }
  const arc=[[1.903,1.018,.141],[1.903,1.286,.141],[1.903,1.334,.211],[1.903,1.334,.294],[1.903,1.282,.353]]
  for(let k=0;k<4;k++)bar(r,chrome,arc[k],arc[k+1],.015,7)
  timber(r,ash,.707,1.059,.509,1.014,.057,.458)
  for(let k=0;k<4;k++)garnish(r,lemon,.431+.113*k,1.124,.449+.053*cos(5*k),.063,.044,.044,.292*sin(k))
  bottlesOn(r,-.171,1.034,.365,4,28)
  kitchenTools(r)
}

function chalkboard(g,x,y,z,index){
  const p=part(g,x,y,z)
  const tile=art('fish/board'+index,248,302,(c,w,h)=>{
    c.fillStyle='#172928';c.fillRect(0,0,w,h)
    c.strokeStyle='#d1b987';c.lineWidth=2;c.strokeRect(6,6,w-12,h-12)
    const lines=index===0?
      ['Oysters','Whitstable Rock','Native','Maldon Gold','Jersey Rock','Colchester']:
      ['Market fish','Whole plaice','Lemon sole','Sea bass','Dover sole','Monkfish']
    text(c,lines[0],w/2,53,31,w-35,'#f7dbac','Georgia','italic')
    c.fillStyle='#f0c98a';c.fillRect(31,83,w-62,2)
    for(let i=1;i<6;i++)text(c,lines[i],w/2,86+i*34,18,w-55,'#fff2d6','Georgia','normal')
    text(c,'•    •    •',w/2,h-23,9,88,'#e6cc98')
  })
  timber(p,elm,0,0,.012,.851,1.036,.05)
  label(p,tile,0,0,.044,.801,.986)
}

function wineRack(g){
  const p=part(g,-.317,0,-7.798)
  box(p,black,0,.539,.21,4.781,.969,.477)
  champagneCabinet(p)
  timber(p,granite,0,1.052,.252,4.847,.085,.581)
  box(p,black,0,1.861,-.074,2.643,1.839,.13)
  timber(p,elm,0,2.719,.038,4.861,.114,.432)
  for(const x of [-2.324,-1.317,0,1.317,2.324])box(p,black,x,1.923,.074,.069,1.687,.204)
  for(const s of [-1,1]){
    chalkboard(p,s*1.811,1.986,.159,s<0?0:1)
    bottlesOn(p,s*1.878,1.095,.237,6,24+s,true,.115)
    for(let i=0;i<3;i++){
      const y=1.14+i*.461
      timber(p,oak,s*.665,y,.174,1.232,.046,.393)
      bottlesOn(p,s*.665,y+.023,.216,7,12+i*4+s,true,.139)
    }
    box(p,lamp,s*.666,2.652,.173,1.227,.022,.141)
    light(p,s*.666,2.554,.316,1.239)
  }
  // The sign reads from the entrance and the daily boards flank the wine.
  const title=art('fish/pass',414,82,(c,w,h)=>{
    c.fillStyle='#20453d';c.fillRect(0,0,w,h)
    c.strokeStyle='#ecbc6f';c.strokeRect(4,5,w-8,h-10)
    text(c,'THE OLD FISH MARKET',w/2,h/2,26,w-46,'#fff1cd')
  })
  menu(p,.016,1.176,.471,'Champagne','BY THE GLASS')
  box(p,brass,0,2.692,.273,2.783,.347,.107)
  label(p,title,0,2.689,.337,2.729,.319)
  // Slatted wine cabinet and brass trim are visible from Pink Alley.
  for(let j=-5;j<=5;j++)timber(p,oak,j*.226,1.892,-.146,.213,1.589,.035)
  const back=part(p,0,1.974,-.197,PI)
  box(back,brass,0,0,0,2.148,.683,.038)
  box(back,black,0,0,.023,2.129,.661,.029)
  label(back,title,0,0,.045,2.048,.487)
  for(const s of [-1,1])downlight(back,s*.921,1.131,.015,.498,.531,brass)
}

function mosaic(g,w,d){
  const a=document.createElement('canvas')
  a.width=a.height=128
  const c=a.getContext('2d')
  c.fillStyle='#333736';c.fillRect(0,0,128,128)
  c.fillStyle='#e7e2d3';c.beginPath()
  for(let k=0;k<8;k++){
    const j=(k+.5)*PI/4
    c.lineTo(64+66*cos(j),64+66*sin(j))
  }
  c.closePath();c.fill()
  c.strokeStyle='#9d9991';c.lineWidth=2.9;c.stroke()
  const map=new T.CanvasTexture(a)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(w/.226,d/.226)
  const mat=new T.MeshStandardMaterial({map,roughness:.504})
  const floor=mesh(g,new T.PlaneGeometry(w-.067,d-.062,63,82),mat,0,.041,-d*.5)
  floor.rotation.x=-PI/2
  footShade(g,floor)
}

export function fishRoom(g,w,d){
  // Preserve a straight entrance between the counter stools and tables.
  stop(g,0,.369-d,w+.292,.974)
  for(const s of [-1,1]){
    stop(g,s*w*.5,-d*.5,.399,d+.374)
    stop(g,s*w/3,.082,w/3+.17,.438)
  }
  stop(g,-1.887,-3.92,2.89,6.29)
  stop(g,-.341,-7.561,4.916,.851)
  timber(g,cream,0,3.142,-d*.5,w-.15,.064,d-.066)
  for(let j=0;j<5;j++)timber(g,black,0,2.982,-.176-j*(d-.346)/4,w-.151,.227,.135)
  for(const s of [-1,1]){
    timber(g,black,s*3.157,3.032,-d*.5,.14,.214,d-.059)
    timber(g,oak,s*3.168,.994,-d*.5,.388,.076,d-.087)
    for(const z of [-.193,-d+.191]){
      box(g,black,3.143*s,1.901,z,.145,2.013,.142)
      for(const h of [1.088,2.707])box(g,brass,3.143*s,h,z,.189,.059,.184)
    }
  }
  service(g)
  kitchen(g)
  six(g,1.951,-1.936,1)
  six(g,1.958,-5.337,2)
  wineRack(g)
  glassware(g)
  mosaic(g,w,d)
}
