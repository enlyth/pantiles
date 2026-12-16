// From Bath Square round the east wall of No. 7 to Market Street. The
// bends and levels are surveyed, the service entrances are interpretive.
// See data/geo/pink.md for the references and the measured sections.
import * as T from 'three'
import {group,place,box,cyl,bar,mesh,paint,PI,cos,sin,random} from './core.js'
import {ground,lower,hit,disc} from './ground.js'
import {vintry,rear,porchLevel,serviceLevel} from './pinkSteps.js'
import {nevillOffset} from './grades.js'
import {wallFrame,elevation,slabRoof,masonry,cornice,stack,pipe,brick,honey,render,iron,dark,
  lead,ivory,brass,zinc,blockStone,roofTile,plate,caption,artwork} from './masonry.js'
import {lampBracket,drain,accessCover,channel,streetName} from './mewsDetails.js'
import {bollard,planter,hangingBasket} from './furniture.js'

const chalk=paint(0xe9e7df),black=paint(0x1e2024,.56,.19),reed=paint(0x253836,.55)
const taupe=paint(0xb8af9b),gold=paint(0xb09259,.41,.59)
const petrol=paint(0x193238,.62,.11),plinth=paint(0x332d2b,.78)
const stock=honey.clone()
stock.color.setRGB(.76,.859,.979)
const globe=new T.SphereGeometry(1,12,8)
function ellipsoid(g,m,x,y,z,w,h=w,d=w){
  const k=mesh(g,globe,m,x,y,z)
  k.scale.set(w,h,d)
  return k
}
const point=(q,u,v=0)=>{
  const a=q.rotation.y
  return [q.position.x+u*cos(a)+v*sin(a),q.position.z-u*sin(a)+v*cos(a)]
}
const base=(q,u,v=0)=>ground(...point(q,u,v))
const solid=(q,u,v,w,d,t=0)=>hit(...point(q,u,v),w,d,q.rotation.y+t)
function frame(g,a,b,name){
  const q=wallFrame(g,...a,...b,true)
  q.name=name
  return q
}
const band=(q,m,y,h,d,z=0)=>box(q,m,q.len/2,y,z,q.len,h,d)
function panel(q,x,y,z,w,h,col){
  box(q,0x1a1818,x,y,z,w,h,.046)
  box(q,col,x,y,z+.031,w-.065,h-.066,.03)
  for(const s of [-1,1]){
    box(q,col,x+s*w*.495,y,z+.021,.031,h,.052)
    box(q,col,x,y+s*h*.495,z+.021,w+.027,.03,.052)
  }
}

// Overlapping boards, cut back individually at the window reveals.
function boarding(q,a,b,openings,tint=chalk){
  const n=Math.ceil((b-a)/.176),h=(b-a)/n
  const run=(x,X,y)=>{
    if(X-x<.008)return
    box(q,tint,(x+X)/2,y,.021,X-x,h-.003,.037).rotation.x=-.108
  }
  const sorted=openings.slice().sort((a,b)=>a[0]-b[0])
  for(let j=0;j<n;j++){
    const y=a+h*(j+.5)
    let x=0
    for(const [u,v,w,d] of sorted){
      if(v>=y+h*.5||v+d<=y-h*.5)continue
      run(x,u-w/2,y)
      x=u+w/2
    }
    run(x,q.len,y)
  }
  for(const [x,y,w,d] of openings){
    for(const s of [-1,1])box(q,tint,x+s*(w/2+.028),y+d/2,.032,.065,d+.132,.099)
    box(q,tint,x,y+d+.057,.041,w+.177,.119,.111)
    box(q,dark,x,y-.061,.069,w+.184,.047,.193)
  }
}
function trellis(parent,x,y,w,h){
  // Two opposed ranks of wood laths clipped to the edge of each screen.
  const side=place(parent,group(),x,y,.129,-PI/2)
  for(const z of [-.012,.012]){
    for(let k=.133;k<w+h;k+=.192){
      const a=Math.max(0,k-h),b=Math.min(k,w)
      const f=p=>z<0?p:w-p
      if(b-a>.013)bar(side,black,[f(a),k-a,z],[f(b),k-b,z],.017,4)
    }
  }
  for(const u of [0,w]){
    box(side,dark,u,h*.5,0,.083,h+.1,.087)
    for(const [v,d] of [[.07,.137],[.153,.097],[h-.167,.116],[h-.072,.14]]){
      box(side,black,u,v,0,d,.065,d)
    }
  }
  for(const t of [0,h])box(side,black,w/2,t,0,w+.06,.096,.086)
}
function vintryPorch(q,u,floor){
  // Historic England records a curved flight of four steps under the
  // trellised porch. The concentric noses project into the alley.
  const low=lower(...point(q,u,1.62)),rise=(floor-low)/4
  for(let i=0;i<4;i++){
    const radius=1.001-i*.043,front=1.686-.245*i,level=low+rise*(i+1)
    const path=[[-radius+u,-.063]]
    for(let k=0;k<=22;k++){
      const a=(k/22-.5)*PI
      path.push([u+radius*sin(a),front-.418+.418*cos(a)])
    }
    path.push([u+radius,-.063])
    slabRoof(q,blockStone,path,level-rise-.086,rise+.074)
    slabRoof(q,i===3?taupe:blockStone,path.map(([x,z])=>[x+(x-u)*.014,z+.017]),level-.044,.049)
  }
  // The side lattice and stone returns bound the walk. Leave the
  // central run open to the shallow landing under the canopy.
  for(const s of [-1,1]){
    solid(q,u+s*.796,.419,.194,.906)
    solid(q,u+s*.843,1.101,.163,.641,s*.19)
  }
  const g=place(q,group(),u,floor,0)
  box(g,black,0,1.124,-.121,1.196,2.243,.155)
  for(const s of [-1,1]){
    const x=s*.251
    panel(g,x,.344,-.027,.392,.424,black)
    panel(g,x,1.178,-.027,.392,1.062,black)
    box(g,ivory,s*.611,1.157,.033,.138,2.26,.27)
    box(g,ivory,s*.607,2.205,.082,.181,.195,.331)
    trellis(g,s*.735,.061,.698,2.24)
  }
  box(g,brass,0,.634,.036,.314,.074,.051)
  box(g,iron,0,.637,.068,.248,.034,.012)
  ellipsoid(g,brass,.351,.969,.101,.056)
  box(g,0x44504b,0,1.995,-.021,1.044,.339,.056)
  for(const i of [-1,0,1])box(g,ivory,i*.267,1.992,.037,.027,.337,.046)
  box(g,ivory,0,1.803,.037,1.106,.056,.105)
  for(const [y,w,d,h,m] of [[2.312,1.668,1.024,.104,black],[2.403,1.72,1.044,.105,ivory],
    [2.477,1.813,1.083,.04,ivory],[2.535,1.937,1.137,.094,lead]]){
    box(g,m,0,y,d*.464,w,h,d)
  }
  for(let k=-6;k<=6;k++)box(g,ivory,k*.126,2.367,1.039,.057,.055,.081)
  caption(g,'7',0,2.397,1.061,.117,.127,'#141919','#f8e8c9',{border:false})
  box(g,brass,.94,1.294,.099,.164,.206,.036)
  ellipsoid(g,iron,.94,1.267,.121,.033)
}

// A black and cream corner shopfront with a curved display and the small
// low-level street plate, a distinctive landmark when coming up the lane.
function cornerBow(q,y){
  const g=place(q,group(),q.len-1.187,y,0)
  box(g,black,.7,.045,.037,1.507,.432,.36)
  box(g,ivory,.686,.382,.109,1.485,.377,.251)
  for(const h of [.525,.568,3.301,3.394])box(g,ivory,.688,h,.246,1.483,.052,.091)
  caption(g,'PINK   ALLEY',.614,.375,.243,1.062,.174,'#151624','#fffbee',{track:.052,size:1.02})
  const windowPane=paint(0x6a6253,.116,.52)
  for(let j=0;j<5;j++){
    const x=.158+j*.286
    box(g,windowPane,x,1.937,.141,.281,2.703,.046)
    box(g,ivory,x-.144,1.937,.178,.037,2.712,.083)
  }
  for(const y of [.638,1.277,1.965,2.614,3.275])box(g,ivory,.693,y,.187,1.521,.044,.066)
  for(let i=0;i<6;i++){
    const a=(i+.5)*PI/12
    const p=place(g,group(),1.402+.507*sin(a),0,-.274+.507*cos(a),a)
    for(const [h,w,d,z,m] of [[.047,.44,.109,-.011,black],[.396,.337,.103,-.029,ivory],
      [.588,.072,.216,.011,ivory],[1.948,2.67,.064,-.06,windowPane],[3.27,.112,.168,0,ivory]]){
      box(p,m,0,h,z,.156,w,d)
    }
    for(const h of [1.277,1.965,2.614])box(p,ivory,0,h,-.017,.147,.044,.067)
    if(i%2===0)box(p,ivory,-.067,1.958,.012,.049,2.695,.077)
  }
  const nameplate=place(g,group(),1.582,0,.236,.38)
  caption(nameplate,['Built in 1660','as a private house','and made into','a shop in 1768'],0,.395,.046,.258,.276,'#dbd0b5','#5e4c34',
    {border:false,size:.91,style:'italic'})
  solid(q,q.len-.32,.116,1.86,.346)
  solid(q,q.len+.453,-.112,.542,.556)
  box(g,black,-.069,1.683,.116,.139,3.752,.268)
  coachLamp(g,-.091,3.204,.23)
  const guard=place(g,group(),0,3.832,0)
  box(guard,ivory,.916,-.305,-.074,2.273,.498,.796)
  for(const [v,h,t,m] of [[-.548,.055,.354,ivory],[-.44,.081,.38,ivory],[-.081,.061,.414,dark],[.011,.084,.418,lead]])
    box(guard,m,.916,v,t-.043,2.334,h,.086)
  for(let i=0;i<17;i++){
    const u=-.174+.137*i
    cyl(guard,iron,u,.252,.371,.012,.012,.488,6)
    ellipsoid(guard,gold,u,.48,.371,.023,.04,.023)
  }
  for(const y of [.076,.155,.398])box(guard,iron,.922,y,.369,2.245,.021,.031)
  for(let i=0;i<8;i++){
    const x=-.038+.274*i
    mesh(guard,new T.TorusGeometry(.12,.012,4,12),iron,x,.275,.371)
    box(guard,gold,x,.275,.371,.045,.045,.024).rotation.z=.785
  }
}
function numberSeven(g){
  // Original front runs from (84.55,12.60) to (76,9.54). Stand the
  // independent east finish 31 cm out to provide depth for the sashes.
  const q=frame(g,vintry.a,vintry.b,'No. 7 · Pink Alley')
  const y=ground(80.275,11.071),threshold=porchLevel(lower)
  const cuts=[[2.49,threshold,1.14,2.224,'void'],[9.372,y+.947,1.059,1.404,'office'],
    [1.111,y+4.571,1.177,1.703],[3.535,y+4.571,1.123,1.703],[4.959,y+4.534,.598,1.788],
    [1.112,y+7.143,1.088,1.352],[3.365,y+7.143,1.166,1.352],[4.86,y+7.193,.605,1.311]]
  elevation(q,render,-1.326,y+9.189,cuts)
  boarding(q,y+.224,y+9.122,cuts)
  band(q,black,y-.513,1.448,.154,-.009)
  band(q,ivory,y+3.384,.064,.247,.066)
  band(q,ivory,y+3.288,.115,.212,.042)
  band(q,ivory,y+9.08,.187,.265,.033)
  band(q,black,y+9.214,.105,.243,.078)
  for(const x of [.062,11.906])box(q,ivory,x,y+4.668,.038,.128,8.908,.113)
  pipe(q,8.741,-1.17,y+9.214,.128)
  const stackX=6.636
  masonry(q,render,stackX,y+4.391,.113,1.305,10.792,.579)
  for(const [v,w,h,d] of [[.246,1.38,.099,.62],[3.227,1.477,.137,.682],
    [3.374,1.411,.081,.656],[8.774,1.41,.113,.672],[9.705,1.462,.141,.685]]){
    box(q,ivory,stackX,y+v,.105,w,h,d)
  }
  box(q,black,stackX,y-.377,.128,1.39,1.183,.6)
  stack(q,stackX,y+9.79,.065,1.031,.462,2)
  solid(q,stackX,.21,1.39,.482)
  // A narrow façade return hides the thickness of the vertical corner boards.
  for(const x of [.051,q.len-.049])masonry(q,render,x,y+3.676,-.166,.113,10.612,.351)
  vintryPorch(q,2.49,threshold)
  cornerBow(q,y)
}
function numberFive(g){
  const a=[87.24,15.73],b=[85.24,22.14]
  const q=frame(g,a,b,'No. 5 · side return')
  const w=q.len,y=nevillOffset
  // The shop and the flat white return are visible down the lane. Carry
  // the projecting bands around the chamfer at the Nevill Street end.
  elevation(q,render,y+3.78,y+8.54,[[w-1.65,y+4.791,1.156,2.35,'blind']])
  for(const [h,t,d,m] of [[3.877,.193,.267,ivory],[3.996,.071,.191,chalk],[4.577,.116,.159,ivory],
    [4.699,.079,.19,chalk],[7.733,.077,.094,ivory],[8.464,.134,.153,ivory],[8.557,.052,.169,lead]]){
    band(q,m,h+y,t,d+.07,d/2-.035)
  }
  for(const i of [.064,w-2.998,w-.157]){
    box(q,ivory,i,y+6.469,.041,.19,3.667,.127)
    box(q,ivory,i,y+7.801,.09,.26,.192,.188)
  }
  const n=Math.round(w/.258)
  for(let i=0;i<n;i++)for(const s of [-1,1]){
    box(q,ivory,(i+.5)*w/n,y+4.274,.061,.044,.459,.052).rotation.z=s*.57
  }
  const cuts=[[1.376,y+.491,2.313,2.354,'void'],[3.762,y+.491,2.214,2.354,'void'],
    [5.873,y+.122,1.016,2.463,'solid']]
  elevation(q,reed,-1.153,3.073,cuts)
  for(const [h,t,d,m] of [[3.348,.725,.215,reed],[3,.078,.257,reed],[2.93,.063,.241,dark],
    [3.642,.044,.253,reed],[3.718,.079,.279,lead]]){
    band(q,m,h+y,t,d+.028,d/2-.014)
  }
  const baluster=paint(0x41534c,.62)
  for(const i of [.135,2.594,4.984,w-.086]){
    box(q,reed,i,.788,.088,.217,3.057,.26)
    for(const h of [2.16,2.056,-.194,-.075])box(q,baluster,i,h,.091,.287,.064,.307)
    for(const j of [-1,1])box(q,baluster,i+j*.073,.953,.221,.02,1.996,.033)
  }
  const glass=paint(0x48545a,.182,.43)
  for(const [x,v,d,h] of cuts.slice(0,2)){
    box(q,glass,x,v+h/2,-.165,d+.009,h+.009,.046)
    for(const j of [-2,-1,0,1,2]){
      const u=x+j*d/5
      box(q,0x776c58,u,1.749,-.106,d*.181,.749,.057)
      for(let k=-1;k<=1;k++)box(q,0x887959,u+k*.102,1.749,-.064,.013,.751,.037)
    }
    for(const j of [-1,1])box(q,reed,x+j*d*.483,v+h/2,.047,.071,h,.153)
    for(const a of [.028,.792,1.565,2.337])box(q,reed,x,v+a,.05,d,.058,.167)
    box(q,reed,x,v-.077,.075,d+.064,.103,.217)
    for(let j=-1;j<=1;j++)panel(q,x+j*d*.323,-.519,.035,d*.296,.311,reed)
  }
  caption(q,'AND SO TO BED',2.61,2.629,.23,3.916,.458,'#253836','#fdf0d9',{border:false,track:.078})
  pipe(q,w-.156,-1.041,7.873,.209)
  solid(q,q.len/2,.112,q.len,.248)
}

const whiteWash=render.clone()
whiteWash.color.setRGB(1.025,1.004,.949)
function compressor(q,x,y,large=false){
  const g=place(q,group(),x,y,.106)
  const col=paint(0xb8b6aa)
  const width=large?1.218:.942
  for(const s of [-1,1]){
    box(g,iron,s*width*.337,.063,.16,.057,.12,.386)
    box(g,taupe,s*width*.337,.089,.159,.102,.044,.407)
  }
  box(g,col,0,.444,.143,width,.646,.322)
  box(g,ivory,0,.781,.135,width+.022,.041,.356)
  const fan=-width*.107
  cyl(g,lead,fan,.45,.307,.276,.276,.033,28).rotation.x=PI/2
  for(let i=0;i<5;i++){
    const a=i*PI*2/5
    const wing=ellipsoid(g,dark,fan+.129*sin(a),.45+.129*cos(a),.319,.054,.136,.017)
    wing.rotation.z=.205-a
  }
  for(let i=1;i<=6;i++)mesh(g,new T.TorusGeometry(.044*i,.005,4,24),col,fan,.45,.344)
  for(let i=0;i<4;i++)box(g,col,fan,.45,.347,.012,.558,.026).rotation.z=i*PI/4
  box(g,ivory,width*.323,.664,.31,.192,.072,.024)
  box(g,0x214567,width*.303,.68,.328,.119,.018,.012)
  for(let i=0;i<6;i++)box(g,lead,width*.341,.25+i*.024,.314,.131,.009,.013)
  for(let i=0;i<2;i++){
    const a=-width/2-.061-i*.054
    bar(g,i?iron:taupe,[a,.413,.146],[a,1.113,.096],.026,6)
    bar(g,i?iron:taupe,[a,1.113,.096],[a-.738,1.904,-.121],.026,6)
  }
  solid(q,x,.216,width+.104,.472)
}
function wheelie(q,x,r,bin,lid,size=1){
  const y=base(q,x,.45*size)
  const g=place(q,group(),x,y,.43*size,r)
  g.scale.set(size,Math.min(1.07,size),Math.min(1.09,size))
  for(const s of [-1,1]){
    cyl(g,black,s*.269,.112,-.221,.11,.11,.079,12).rotation.z=PI/2
    cyl(g,lead,s*.306,.11,-.223,.043,.043,.023,10).rotation.z=PI/2
  }
  box(g,bin,0,.572,.024,.541,.901,.61)
  box(g,bin,0,.988,.024,.586,.083,.656)
  box(g,lid,0,1.066,.027,.598,.069,.684)
  box(g,lid,0,1.113,.025,.48,.036,.518)
  for(const s of [-1,1])box(g,lid,s*.187,1.087,.386,.116,.049,.032)
  cyl(g,lid,0,1.043,-.332,.031,.031,.474,10).rotation.z=PI/2
  if(bin===black||bin===0x29543b)caption(g,'♻',0,.674,.336,.236,.25,bin===black?'#242627':'#27563d','#d7d5be',{border:false,size:.98})
  for(const s of [-1,1])box(g,bin,s*.251,.736,.334,.028,.524,.025)
  solid(q,x,.441*size,.674*size,.76*Math.min(1.09,size),r)
}
function serviceCourt(g){
  const a=[85.24,22.14],b=rear.a,c=rear.b
  const q=frame(g,a,b,'Pantiles House · service court')
  const w=q.len
  const cuts=[[1.374,-.721,1.203,2.265,'service'],[3.589,.694,1.179,1.258,'office'],
    [5.437,.694,1.179,1.258,'office'],[7.387,.694,1.179,1.258,'office']]
  for(const x of [1.313,3.617,5.497,7.547])cuts.push([x,3.583,1.041,1.721,'sash'])
  elevation(q,whiteWash,-1.372,7.827,cuts,{weather:.51})
  for(const [x,d] of [[.308,.616],[(w+2.044)/2,w-2.044]])masonry(q,brick,x,-.443,.003,d,1.817,.092)
  for(const h of [2.752,6.025])band(q,ivory,h,.058,.13,.037)
  box(q,lead,(w+2.04)/2,.416,.037,w-2.04,.063,.123)
  for(const x of [.287,2.567,w-.264])pipe(q,x,-1.05,7.99,.138)
  for(const x of [3.589,5.437,7.387]){
    box(q,ivory,x,.65,.068,1.34,.091,.171)
    box(q,ivory,x,2.06,.011,1.36,.148,.061)
  }
  cornice(q,7.838)
  compressor(q,3.527,base(q,3.527,.41))
  wheelie(q,4.96,.154,black,dark)
  wheelie(q,5.842,-.05,0x29543b,0xc4a338)
  compressor(q,7.342,base(q,7.342,.41),true)
  lampBracket(q,.566,1.897,.032)
  const flank=frame(g,b,c,'Pantiles House · rear stair')
  const sill=serviceLevel(lower)
  const bays=[[1.241,sill,1.142,2.377,'solid'],[3.711,.197,1.255,1.613,'blind'],[5.551,.197,1.28,1.613,'blind']]
  for(const u of [1.232,3.589,5.526])bays.push([u,3.381,1.118,1.86])
  elevation(flank,whiteWash,-1.289,8.611,bays)
  cornice(flank,8.65)
  for(const x of [.212,flank.len-.15])pipe(flank,x,-1.19,8.657,.112)
  for(let k=0;k<3;k++){
    const d=1.351-.285*k
    masonry(flank,blockStone,1.243,sill-(2-k)*.134-.107,d*.5,1.571,.214,d)
  }
  solid(flank,1.24,.042,1.583,.142)
  for(const u of [.424,2.057]){
    masonry(flank,whiteWash,u,-.44,.689,.134,1.371,1.511)
    box(flank,taupe,u,.284,.69,.181,.088,1.524)
    solid(flank,u,.707,.161,1.546)
  }
  lampBracket(flank,2.189,1.966)
  slabRoof(g,lead,[b,[94.95,27.377],[97.98,29.442],[99.161,40.781],[83.49,37.066],c],8.498,.186)
  // Finish the short return between the two flat roof levels.
  const joint=wallFrame(g,...b,95.03,26.747)
  masonry(joint,whiteWash,joint.len/2,8.124,0,joint.len,1.123,.293)
  drain(g,86.39,24.169,.306,.568,false,-.634)
  accessCover(g,86.759,27.479,-.621,.462)
}

// A flat-roofed office block on the mapped footprint of Pantiles House.
// Its central entrance is set almost two metres back from the parking bays.
const offices=[[88.21,31.9],[77.35,29.29],[77,30.89],[74.74,30.23],[74.97,28.36],
  [69.47,26.87],[68.15,33.1],[83.81,36.73]]
function officeWing(q,n){
  const span=q.len/n,cuts=[]
  for(let i=0;i<n;i++){
    const x=(i+.5)*span
    cuts.push([x,.885,1.347,2.052,'void'],[x,4.161,1.371,1.89,'void'])
  }
  elevation(q,stock,-1.486,9.606,cuts,{jamb:stock,scale:1.646})
  band(q,plinth,-1.043,.441,.103,-.004)
  for(let i=0;i<n;i++){
    const x=(i+.5)*span
    officeSash(q,x,.885,1.347,2.052,i,true)
    officeSash(q,x,4.161,1.371,1.89,i,false)
    box(q,lead,x,8.563,.574,1.832,.147,1.268)
    for(const j of [-1,1]){
      masonry(q,roofTile,x+j*.842,7.481,.492,.144,2.095,1.024,3.12)
      box(q,ivory,x+j*.786,7.499,.983,.094,2.009,.124)
    }
    const glazing=place(q,group(),x-.792,0,.912);glazing.len=1.584
    elevation(glazing,ivory,6.332,8.532,[[.792,6.459,1.505,1.894,'void']])
    officeSash(glazing,.792,6.459,1.505,1.894,i+1,false)
    box(q,ivory,x,6.422,.947,1.792,.135,.331)
  }
  const roof=masonry(q,roofTile,q.len/2,7.701,.251,q.len+.014,3.55,.216,3.075)
  roof.rotation.x=-.352
  band(q,lead,6.214,.154,.383,.841)
  band(q,lead,6.124,.097,.872,.417)
  band(q,lead,9.558,.175,.428,-.023)
  for(const u of [.119,q.len-.13]){
    pipe(q,u,-1.2,5.747,.126)
    bar(q,iron,[u,5.643,.126],[u,6.024,.884],.052,8)
  }
}
function officeBlock(g,footprints){
  footprints.push(offices)
  slabRoof(g,roofTile,offices,9.493,.14)
  // The ridge rises another storey behind the eastern dormers.
  const upper=wallFrame(g,83.172,32.257,89.233,33.719)
  masonry(upper,roofTile,upper.len/2,10.196,-1.971,upper.len,1.36,4.017,3.12)
  for(const s of [-1,1]){
    const slab=masonry(upper,roofTile,upper.len/2,11.724,-2+s*1.219,upper.len+.073,.17,3.111,3.02)
    slab.rotation.x=s*.727
  }
  box(upper,lead,upper.len/2,12.781,-2,upper.len+.154,.14,.212)
  for(const u of [.118,upper.len-.235])stack(upper,u,9.569,-1.867,.73,3.653,2)
  const walls=[]
  for(let j=0;j<offices.length;j++)walls.push(frame(g,offices[j],offices[(j+1)%offices.length],'Pantiles House'))
  officeWing(walls[0],5);officeWing(walls[4],2)
  const moss=0x207444,crimson=0x9a1829
  for(const [u,r,m,w] of [[2.177,-.041,moss,1.56],[3.033,.094,0x5f9431,.941],
    [3.914,-.048,crimson,1],[4.675,.077,0xc69113,.864],[5.388,-.119,crimson,.987],[6.151,.197,crimson,1.044]]){
    wheelie(walls[0],u,r,m,m,w)
  }
  for(const j of [1,3,6]){
    const q=walls[j]
    elevation(q,stock,-1.448,9.611,[],{scale:1.646})
    band(q,lead,9.601,.137,.332)
  }
  const side=walls[5],cuts=[]
  for(const x of [1.34,4.876])for(const y of [.15,3.217,6.447])cuts.push([x,y,1.438,1.736,'office'])
  elevation(side,stock,-1.433,9.61,cuts,{scale:1.646})
  cornice(side,9.586,.092,lead)
  pipe(side,side.len-.185,-1.26,9.56,.119)
  const entry=walls[2],x=entry.len/2
  const level=base(entry,x,.191)+.086
  elevation(entry,whiteWash,-1.335,9.61,[[x,level,1.24,2.392,'solid'],[x,3.147,1.447,2.034],[x,6.55,1.368,1.932]])
  masonry(entry,blockStone,x,level-.099,.135,1.687,.169,.483)
  solid(entry,x,.162,1.692,.419)
  caption(entry,['PANTILES','HOUSE'],x,1.807,.066,1.196,.347,'#232d33','#ffefcc',{track:.166})
  box(entry,zinc,.301,.309,.021,.194,.501,.098)
  for(let j=0;j<4;j++){
    box(entry,ivory,.327,.175+j*.081,.083,.087,.037,.015)
    ellipsoid(entry,dark,.249,.175+j*.081,.103,.014)
  }
  box(entry,lead,x,2.174,.868,2.309,.108,1.979)
  box(entry,ivory,x,2.113,.863,2.247,.042,1.909)
  box(entry,lead,x,5.973,.866,2.469,.172,2.174)
  lampBracket(walls[1],.862,1.538)
  const line=(a,b,c,d)=>channel(g,a,b,c,d,.173,false)
  line(...offices[0],...offices[1])
  line(...offices[4],...offices[5])
  for(const [x,z] of [[70.16,26.452],[74.224,27.642],[77.982,28.925],[87.656,31.072]]){
    place(g,bollard(),x,ground(x,z),z)
    disc(x,z,.123)
  }
}
export function pinkAlley(g,footprints){
  numberSeven(g)
  backs(g,footprints)
  numberFive(g)
  serviceCourt(g)
  officeBlock(g,footprints)
  vintryGully(g)
}
function coachLamp(q,x,y,z){
  const g=place(q,group(),x,y,z)
  box(g,iron,0,-.017,0,.121,.346,.112)
  box(g,iron,0,.023,.308,.081,.056,.723)
  for(let i=0;i<2;i++){
    const f=t=>[.004,-.041-.104*i+(.071+.058*i)*sin(t*PI*2.091)*t,.158+.193*i+(.099+.091*i)*cos(t*PI*2.091)*t]
    for(let k=0;k<16;k++)bar(g,iron,f(k/16),f((k+1)/16),.013,5)
  }
  const glass=paint(0xdfdcc8,.293,.057).clone()
  glass.emissive.setHex(0x965822);glass.userData.light='lantern'
  const a=place(g,group(),0,-.359,.61,.138)
  const taper=(m,h,r,R,d)=>cyl(a,m,0,h,0,r,R,d,4).rotation.y=PI/4
  taper(glass,-.012,.179,.298,.458)
  taper(black,-.255,.211,.203,.048)
  taper(black,.229,.35,.352,.042)
  taper(black,.308,.336,.09,.121)
  cyl(a,iron,0,.39,0,.097,.046,.091,8)
  ellipsoid(a,iron,0,.461,0,.047)
  for(const i of [-1,1])for(const j of [-1,1])bar(a,iron,[i*.13,-.243,j*.13],[i*.22,.233,j*.22],.018,5)
}
const officeGlass=[]
function officeSash(q,x,y,w,h,id,arch){
  const g=place(q,group(),x,y,0)
  const sash=y>6?ivory:petrol
  const index=(id+(arch?0:2))%4
  if(!officeGlass[index]){
    const m=artwork(128,196,(c,w,h)=>{
      const fill=c.createLinearGradient(0,0,w,h)
      fill.addColorStop(0,'#253236');fill.addColorStop(1,'#101615')
      c.fillStyle=fill;c.fillRect(0,0,w,h)
      const blind=[.58,.787,.21,.962][index]*h
      c.fillStyle=['#afb7ba','#e1d5bf','#dce2de','#d9d8ce'][index]
      c.fillRect(0,0,w,blind)
      c.fillStyle='#454741';c.fillRect(0,blind,w,2)
      if(index===0){
        c.fillStyle='#2a637b';c.fillRect(w*.673,h-32,22,32)
        c.fillStyle='#e6dec1';c.fillRect(w*.673+3,h-29,16,14)
      }
    })
    m.roughness=.174;m.metalness=.154
    m.userData.light='pane'+id
    officeGlass[index]=m
  }
  plate(g,officeGlass[index],0,h/2,-.108,w,h)
  for(const s of [-1,1]){
    box(g,sash,s*(w-.062)/2,h/2,-.066,.069,h,.105)
    box(g,sash,0,h/2+s*(h-.065)/2,-.061,w-.085,.066,.12)
  }
  box(g,sash,0,h*.493,-.031,w,.063,.143)
  box(g,lead,0,-.052,-.027,w+.068,.082,.227)
  if(!arch)return
  const n=19
  for(let i=0;i<n;i++){
    const p=2*(i+.5)/n-1
    const b=box(g,[0x746050,0x785c47,0x766353,0x705144][i%4],p*(w+.119)/2,h+.135-.081*p*p,.016,(w+.116)/n-.004,.24,.047)
    b.rotation.z=-p*.226
  }
  box(g,petrol,0,h-.005,-.012,w,.053,.059)
}
// Service doors on the back of the Lower Walk. Original shop projections
// vary in depth. The occupied wings here close the joints between them.
function footprint(g,map,edge,rear,h){
  const path=edge.concat(rear)
  map.push(path)
  slabRoof(g,roofTile,path,h-.156,.176,.026)
}
function verticalDuct(q,x,y,H){
  const steel=paint(0xa4a5a2,.523,.506)
  cyl(q,steel,x,(H+y)/2,.245,.168,.168,H-y,16)
  for(let i=y+.121;i<H-.1;i+=1.45){
    box(q,lead,x,i,.115,.14,.166,.211)
    cyl(q,zinc,x,i,.245,.178,.178,.054,16)
  }
  for(const d of [-.11,.108])cyl(q,steel,x,H+d,.245,.225,.225,.034,16)
  cyl(q,lead,x,H,.246,.144,.144,.198)
  cyl(q,zinc,x,H+.152,.246,.235,.078,.083)
  cyl(q,zinc,x,y+.017,.109,.173,.173,.418).rotation.x=PI/2
}
function bayPlant(q,u,offset,seed){
  const [x,z]=point(q,u,offset)
  place(q.parent,planter({seed}),x,ground(x,z),z)
  disc(x,z,.369)
}
function basket(q,u,h,seed){
  box(q,iron,u,h-.146,.056,.064,.423,.074)
  box(q,iron,u,h,.286,.052,.06,.528)
  bar(q,iron,[u,h-.316,.068],[u,h,.407],.016,6)
  place(q,hangingBasket({seed}),u,h,.468)
}
function grate(q,x,y,w=.531,h=.322){
  box(q,lead,x,y,.045,w+.055,h+.041,.071)
  box(q,dark,x,y,.086,w,h,.024)
  for(let k=0;k<7;k++)box(q,zinc,x,y+((k+.5)/7-.5)*h,.107,w-.01,.017,.043).rotation.x=-.412
}
function dukeRear(g,footprints){
  const a=[42.959,18.137],b=[49.842,18.503]
  const q=frame(g,a,b,'Duke of York · service entrance')
  const y=base(q,3.248),floor=y+.267,w=q.len
  const cuts=[[1.143,floor+.683,1.119,1.468,'blind'],[3.437,floor,1.122,2.369,'solid'],
    [5.537,floor+.683,1.211,1.478,'sash']]
  for(const x of [1.291,3.464,5.632])cuts.push([x,4.576,1.239,1.722])
  elevation(q,render,-.134,7.51,cuts,{jamb:whiteWash})
  band(q,black,.455,.696,.12)
  band(q,lead,3.742,.116,.209,.068)
  cornice(q,7.484,.053,chalk)
  const side=frame(g,[42.97,17.487],a,'Duke of York · corner')
  elevation(side,render,-.116,7.524)
  band(side,black,.455,.691,.11)
  pipe(q,.216,y-.06,7.568,.144)
  pipe(q,4.269,y-.151,7.46)
  box(q,iron,3.435,floor+2.496,.411,1.681,.099,.936)
  for(const s of [-1,1])bar(q,iron,[3.432+s*.726,floor+2.093,.044],[3.432+s*.726,floor+2.49,.765],.024,6)
  caption(q,['THE DUKE OF YORK','~DELIVERIES'],3.439,floor+1.545,.053,.813,.217,'#222017','#f4deac',{track:.036})
  for(let k=0;k<2;k++){
    masonry(q,blockStone,3.443,floor-.114-.157*k,.163+.139*k,1.404,.244,.345+k*.279)
  }
  solid(q,3.443,.311,1.458,.682)
  grate(q,5.291,3.296)
  verticalDuct(q,6.012,4.089,8.123)
  lampBracket(q,2.537,3.314)
  basket(q,6.267,3.745,689)
  bayPlant(q,.852,.489,74)
  footprint(g,footprints,[a,b],[[49.728,17.337],[43.04,17.293]],7.483)
  return b
}

function backs(g,footprints){
  const duke=dukeRear(g,footprints)
  const p0=[49.531,19.213],p1=[55.439,20.166],p2=[61.8,21.17],p3=[65.28,22.001]
  const corner=frame(g,duke,p0,'Service entrance · No. 15')
  elevation(corner,brick,-.32,9.767)
  const shop=frame(g,p0,p1,'No. 15 · rear')
  const side=wallFrame(g,...p0,50.946,11.686)
  elevation(side,brick,-.462,9.746)
  pipe(shop,shop.len-.147,-.37,9.805,.122)
  const floor=base(shop,1.597)+.182
  const cuts=[[1.417,floor,1.153,2.273,'service'],[3.973,.985,1.923,1.735,'office']]
  for(let i=0;i<3;i++)for(const h of [4.023,6.997])cuts.push([1.059+1.925*i,h,1.147,1.867])
  elevation(shop,honey,-.371,9.762,cuts,{soldiers:true})
  band(shop,lead,.107,.614,.128,.011)
  cornice(shop,9.737)
  streetName(shop,.625,3.266,.041,'PINK ALLEY')
  caption(shop,'15',1.41,1.97,.048,.176,.134,'#292928','#fff4dd',{border:false})
  bayPlant(shop,2.61,.417,1824)
  lampBracket(shop,2.233,2.891,.096)
  masonry(shop,blockStone,1.417,floor-.131,.108,1.305,.26,.347)
  solid(shop,1.417,.152,1.324,.349)
  grate(shop,4.732,.633,.516,.226)
  footprint(g,footprints,[p0,p1],[[56.415,12.83],[50.675,11.92]],9.763)
  const main=frame(g,p1,p2,'No. 13 · yard')
  const y=base(main,4.445)+.187
  const windows=[[1.362,.981,1.537,1.543,'sash'],[4.366,y,1.531,2.414,'solid']]
  for(const x of [1.389,4.372])for(const h of [4.067,7.035])windows.push([x,h,1.339,1.964,'sash'])
  elevation(main,whiteWash,-.767,9.899,windows)
  band(main,plinth,-.224,.632,.148)
  cornice(main,9.845)
  band(main,chalk,3.596,.114,.148)
  pipe(main,.211,-.281,9.784)
  pipe(main,5.939,-.715,9.886,.097)
  verticalDuct(main,2.957,2.341,10.426)
  solid(main,2.937,.154,.41,.562)
  for(const x of [3.33,5.365])box(main,ivory,x,y+1.208,.062,.154,2.533,.192)
  masonry(main,blockStone,4.378,y-.169,.118,2.041,.332,.416)
  solid(main,4.378,.176,2.142,.413)
  box(main,lead,4.363,y+2.553,.195,2.387,.152,.588)
  caption(main,'13',4.361,y+1.779,.051,.182,.156,'#202422','#ffeacb',{border:false})
  grate(main,.887,.56)
  footprint(g,footprints,[p1,p2],[[63.422,13.567],[56.415,12.83]],9.898)
  const wing=frame(g,p2,p3,'No. 11 · rear')
  elevation(wing,honey,-.992,10.438,[[1.882,.813,1.313,1.687],[1.899,4.071,1.313,1.88],[1.878,7.418,1.313,1.854]],{soldiers:true})
  cornice(wing,10.38,.08,taupe)
  pipe(wing,wing.len-.128,-.779,10.337,.141)
  lampBracket(wing,.486,2.782)
  compressor(wing,1.627,base(wing,1.63,.405))
  footprint(g,footprints,[p2,p3],[[66.619,14.01],[63.422,13.567]],10.428)
  // The back of Collared projects beyond the adjacent clapboard. A
  // narrow return, ductwork and a narrower sash sit in the recess.
  const p4=[70.54,23.02],p5=[71.10,21.845]
  const bay=frame(g,p3,p4,'No. 9 · rear projection')
  const u=base(bay,3.758)+.196
  const insert=[[1.186,.511,1.19,1.591,'office'],[3.636,u,1.041,2.369,'solid']]
  for(const x of [1.218,3.598])for(const v of [3.608,6.58,9.612])insert.push([x,v,1.093,1.819])
  elevation(bay,render,-1.063,12.406,insert)
  cornice(bay,12.404)
  band(bay,lead,9.055,.118,.147)
  band(bay,lead,3.071,.104,.208)
  band(bay,plinth,-.551,.462,.116,.018)
  masonry(bay,blockStone,3.639,u-.174,.164,1.301,.343,.38)
  solid(bay,3.639,.172,1.353,.431)
  pipe(bay,4.827,-.971,12.35,.126)
  grate(bay,1.198,-.006)
  basket(bay,2.865,2.755,25)
  bayPlant(bay,4.867,.552,86)
  const west=wallFrame(g,...p3,66.616,14.012)
  elevation(west,whiteWash,-1.054,12.403)
  const east=frame(g,p4,p5,'No. 9 · service return')
  elevation(east,whiteWash,-1.078,12.407)
  const depth=wallFrame(g,...p5,73.714,15.207)
  elevation(depth,whiteWash,8.351,12.396)
  footprint(g,footprints,[p3,p4,p5],[[73.714,15.207],[66.616,14.012]],12.344)
  stack(bay,3.921,12.358,-1.486,.772,1.326)
  const end=[80.809,24.39]
  const seven=frame(g,p5,end,'No. 7 · rear weatherboarding')
  const baseLine=ground(80.275,11.071)
  const pane=[[1.433,-.051,1.205,1.576,'office'],[4.19,-.044,1.317,1.562,'blind'],[7.854,-.684,1.136,2.296,'service']]
  for(const j of [1.245,4.132,7.895])pane.push([j,3.934,1.211,1.903],[j,6.834,1.211,1.391])
  elevation(seven,whiteWash,-1.263,baseLine+9.175,pane)
  boarding(seven,2.918,baseLine+9.13,pane)
  band(seven,lead,baseLine+9.14,.151,.231,.03)
  band(seven,ivory,2.92,.162,.236,.031)
  band(seven,dark,-.994,.586,.146,.021)
  for(const a of [.352,5.783,9.62])pipe(seven,a,-1.216,baseLine+9.14,.121)
  for(const x of [6.718,8.932])box(seven,ivory,x,.483,.039,.191,2.761,.238)
  box(seven,lead,7.813,1.896,.261,2.673,.204,.837)
  lampBracket(seven,6.871,1.722,.08)
  for(let k=0;k<2;k++)masonry(seven,blockStone,7.838,-.816-.151*k,.163+k*.153,1.397,.241,.372+k*.287)
  solid(seven,7.835,.31,1.48,.711)
  grate(seven,3.84,-.378,.613,.251)
  compressor(seven,1.604,-.977)
  bayPlant(seven,9.141,.494,201)
  const turn=frame(g,end,[80.785,23.78],'No. 7 · mitre')
  elevation(turn,whiteWash,-1.342,baseLine+9.166)
  band(turn,ivory,2.933,.182,.244,.035)
  footprint(g,footprints,[p5,end],[[80.85,23.733],[71.114,19.466]],baseLine+9.166)
}
// The gully in the August 2025 view turns into the alley and runs down
// towards the bins. Keep the three narrow courses tangent to the fall.
function vintryGully(g){
  const clay=[0x92624c,0x7e5545,0x99624b,0x694b3f,0x794839,0x67493e]
  const line=new T.CatmullRomCurve3([[86.658,13.75],[86.111,16.988],[84.933,20.52],
    [84.368,22.69],[83.85,25.121],[82.87,28.581],[82.515,29.75]].map(([x,z])=>new T.Vector3(x,0,z)))
  const n=Math.ceil(line.getLength()/.213),rng=random(13466)
  for(let i=0;i<n;i++){
    const a=line.getPointAt(i/n),b=line.getPointAt((i+1)/n)
    const theta=-Math.atan2(b.z-a.z,b.x-a.x)
    const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5,h=ground(x,z)
    const q=place(g,group(),x,h,z)
    const fall=(ground(b.x,b.z)-ground(a.x,a.z))/b.distanceTo(a)
    const slope=(ground(x+.13*sin(theta),z+.13*cos(theta))-ground(x-.13*sin(theta),z-.13*cos(theta)))/.26
    q.rotation.set(-Math.atan(slope),theta,Math.atan(fall),'YXZ')
    for(let j=-1;j<=1;j++)box(q,clay[Math.floor(rng()*clay.length)],0,.0017+Math.abs(j)*.003,j*.087,b.distanceTo(a)-.005,.022,.082)
    if(i>8&&rng()<.299){
      const dz=rng()<.5?.137:-.137
      for(let k=0;k<7;k++){
        const u=(rng()-.5)*.111
        const blade=box(q,[0x696533,0x56582c,0x858049][k%3],u,.024,dz,.007,.028+rng()*.053,.004)
        blade.rotation.set((rng()-.5)*1.18,rng(),(rng()-.5)*2.2)
      }
    }
  }
  drain(g,85.945,17.455,.443,.301,false,-1.884)
  drain(g,82.873,28.555,.606,.357,false,-1.888)
  accessCover(g,84.387,19.839,-1.921,.439)
  for(const [x,z] of [[52.288,20.425],[65.627,23.853],[72.64,24.648]]){
    drain(g,x,z,.405,.248,false,-.218)
  }
  accessCover(g,57.921,22.779,-.166,.558)
  accessCover(g,78.697,26.465,-.258,.462)
}
