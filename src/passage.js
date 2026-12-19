// Coach & Horses Passage, viewed from the Lower Walk. The two covered walks
// are separate undercrofts, joined by a short, crooked open-air alley.
import * as T from 'three'
import {cover} from './shelter.js'
import {place,group,box,mesh,bar,cyl,paint,pbr,buffers,PI,cos,sin,lerp,random} from './core.js'
import {ground,disc,hit} from './ground.js'
import {railing,planter} from './furniture.js'
import {lowerShops} from './lowerShops.js'
import {flowers} from './architecture.js'
import {ivory,dark,iron,lead,brass,zinc,brick,render,honey,wallTile,roofTile,blockStone,masonry,
        wallFrame,elevation,slabRoof,pitched,pipe,stack,cornice,caption,plate,artwork} from './masonry.js'
import {channel,streetName,pubBoard,lampBracket,downlight,accessCover,drain} from './mewsDetails.js'

const bloom=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.87})
const underpass=['COACH & HORSES','PASSAGE']
export const plots={
  market:[[5.35,23.5],[-4.1,23.88],[-3.5,34.55],[5.65,33.8]],
  carpets:[[18.6,23.3],[9.3,23.4],[9.8,33.1],[19,33.1]],
  hall:[[-14.5,35.32],[5.65,33.8],[7.9,36],[8.55,46.6],[6.6,48.1],[-14.5,48.6]],
  north:[[9.8,33.1],[24,33.2],[23.4,47.3],[21.5,47.4],[12.4,48.1],[12.4,36.2],[10.2,35.7]],
  dowding:[[-8.8,49],[6.6,48.1],[7,50.7],[6.5,61.5],[-8.8,61.6]],
  eridge:[[10.9,49.5],[12.4,48.1],[21.5,47.4],[21.6,71.8],[19.5,74.4],[11.2,74.3],[11.1,65],[10.2,62]],
}
function flowerBox(q,x,h,w=1.3){
  box(q,iron,x,h-.069,.151,w,.203,.34)
  box(q,0x383633,x,h+.005,.166,w+.041,.043,.382)
  const f=mesh(q,flowers(w,random(Math.floor(x*h*3818))),bloom,x,h+.08,.225)
  f.scale.y=1.52
}
function doorHood(q,x,h,name){
  for(const s of [-1,1]){
    const a=x+s*.6
    box(q,ivory,a,h/2,.059,.106,h,.135)
    for(const b of [-.041,0,.041])box(q,ivory,a+b,h/2,.139,.013,h,.041)
    box(q,ivory,a,.304,.099,.148,.39,.184)
  }
  box(q,ivory,x,h+.107,.075,1.465,.241,.157)
  caption(q,name,x,h+.115,.156,1.213,.17,'#e8e1d4','#171719',{style:'italic',border:false})
  masonry(q,blockStone,x,h+.254,.165,1.625,.113,.416)
  box(q,lead,x,h+.322,.177,1.668,.021,.431)
}
function lowerWalk(g){
  const bella=wallFrame(g,5.35,23.5,-4.1,23.88,true)
  const open=[[.869,.122,1.087,2.51,'solid'],[8.59,.132,1.087,2.51,'solid','Entrance']]
  for(const x of [2.551,6.78]){
    open.push([x,.868,1.136,1.917,'blind'],[x,4.135,1.175,1.735,'sash'],[x,6.92,1.152,1.354,'sash'])
    for(const y of [.81,4.101])flowerBox(bella,x,y)
  }
  // Carry the backing wall across the join to the Corn Exchange. At a
  // glancing angle a gap between the rendered panels revealed Frant Road.
  box(bella,0xbeb9ae,4.751,4.34,-.612,9.592,8.96,.224)
  elevation(bella,render,-.12,8.87,open)
  cornice(bella,3.49);cornice(bella,8.83)
  for(let y=.23;y<3.26;y+=.32){
    for(const [x,w] of [[.15,.287],[1.61,.34],[4.66,2.97],[7.69,.46],[9.3,.249]])
      box(bella,0xada99f,x,y,.001,w,.006,.005)
  }
  for(const [x,n] of [[.869,'Market House'],[8.59,'Belle Vue']])doorHood(bella,x,2.69,n)
  for(const y of [2.57,6.11])caption(bella,'Bella Vou',4.69,y,.018,1.82,.41,'#e5e1d8','#272422',{style:'bold italic',border:false})
  pipe(bella,9.365,.12,8.95)
  box(bella,dark,4.735,.239,.005,6.48,.259,.032)
  place(bella,railing(6.54),4.737,.118,.75)
  hit(.61,23.32,6.54,.87,-Math.PI+.04)
  box(bella,0xce9228,4.74,5.106,.085,.284,.233,.161)
  box(bella,0xdec9ae,4.74,5.094,.164,.235,.13,.013)
  pitched(g,5.39,23.5,-4.21,23.89,8.84,10.39,2.25)
  stack(g,3.62,10,27.92,1.11,2.28,3)
  const shop=wallFrame(g,18.6,23.3,9.3,23.4,true)
  elevation(shop,render,-.16,4.093,[
    [1.65,.82,2.58,2.17,'void'],[3.903,.452,1.082,2.544,'void'],
    [5.203,.45,1.091,2.55,'void'],[7.36,.811,2.693,2.182,'void']
  ])
  lowerShops(shop)
  for(const a of [2.28,6.99]) {
    box(shop,dark,a,3.313,.073,4.493,.551,.135)
    caption(shop,a<4?'The Pantiles Gallery':'Fine Oriental Carpets',a,3.313,.145,4.406,.465,'#f2eee6','#161929',{border:false})
  }
  for(const a of [3.903,5.203])for(let i=0;i<2;i++){
    masonry(shop,blockStone,a,.09+.158*i,.465-.21*i,1.259,.357,.488)
  }
  hit(14.01,23.06,2.51,.76)
  box(shop,dark,4.64,.253,.016,9.28,.275,.051)
  box(shop,dark,4.62,3.688,.055,9.235,.045,.117)
  const over=wallFrame(g,18.6,23.3,5.35,23.5)
  const win=[]
  for(const a of [1.73,5.03,8.697,11.62]){
    win.push([a,4.395,1.279,1.78],[a,7.483,1.278,1.53])
  }
  elevation(over,render,4.077,10.063,win)
  for(const y of [4.13,9.91,10.19])cornice(over,y,.047)
  box(over,ivory,over.len/2,10.21,-.074,over.len,.575,.176)
  pitched(g,18.63,23.3,5.31,23.5,9.93,9.831,1.94)
  stack(g,17.45,11.05,28.01,1.345,1.917,3)
  for(const a of [.089,9.18,13.221])pipe(over,a,.096,10.12)
  const eave=wallFrame(g,5.65,33.8,19,33.1)
  elevation(eave,honey,4.08,10.045,[[1.31,4.55,1.137,1.86],[1.31,7.53,1.137,1.57],[4.724,4.55,1.137,1.86],[4.724,7.53,1.137,1.57]])
  cornice(eave,10.035)
  elevation(wallFrame(g,5.66,33.8,5.35,23.5),render,8.86,10.02)
}
function firstTunnel(g){
  const left=wallFrame(g,9.3,23.4,9.8,33.1,true)
  elevation(left,render,-.16,4.092,[[3.18,.985,1.257,1.933],[6.998,1.006,1.214,1.858]],{jamb:ivory})
  const right=wallFrame(g,5.65,33.8,5.35,23.5,true)
  elevation(right,render,-.131,4.1,[[2.55,.981,1.32,1.83],[6.26,1.144,1.264,1.653]])
  streetName(left,1.37,2.484,0,underpass)
  streetName(right,right.len-1.417,2.495,0,underpass)
  lampBracket(right,right.len-1.15,3.662)
  lampBracket(left,5.73,3.546)
  for(const s of [left,right]){
    const a=s===left?1:-1,l=s.len
    for(const x of [l*.487,l*.93])masonry(s,render,x,2.114,.072,.248,3.943,.158)
    const base=box(s,dark,l*.5,.26,.014,l,.178,.059)
    base.rotation.z=a*.0127
    for(const x of [l*.12,l*.87]) {
      box(s,ivory,x,3.563,.066,.177,.284,.136)
      box(s,0x8d8778,x,3.514,.143,.07,.043,.022)
    }
    box(s,ivory,l*.5,4.057,.06,l,.048,.12)
  }
  pipe(right,.207,.269,4.097)
  pipe(left,left.len-.088,.244,4.076)
  slabRoof(g,render,cover(g,[[5.31,23.502],[9.33,23.425],[9.826,33.605],[5.627,33.831]]),4.071,.164)
  channel(g,9.322,23.952,9.81,33.14,.439)
  channel(g,5.65,33.71,5.355,23.973,.39)
  pubBoard(g,9.013,24.974,PI+.81)
  drain(g,7.503,25.04,.167,.147)
}
function strip(g,x,z,X,Z){
  const n=Math.ceil(Math.hypot(X-x,Z-z)/.202),a=-Math.atan2(Z-z,X-x)
  const tiles=[0x87533d,0x714739,0x875446,0x784938,0x765044,0x84513f]
  for(let i=0;i<n;i++){
    const A=lerp(x,X,(i+.5)/n),B=lerp(z,Z,(i+.5)/n)
    for(const s of [-1,1]){
      const q=box(g,tiles[(i*17+(s>0?1:3))%6],A+s*.052*sin(a),ground(A,B)-.008,B+s*.052*cos(a),
        Math.hypot(X-x,Z-z)/n-.003,.032,.101,a)
      q.rotateZ((ground(A+.08*cos(a),B-.08*sin(a))-ground(A-.08*cos(a),B+.08*sin(a)))/.16)
    }
  }
}
function courtBetween(g){
  // The market hall steps into the open gap. A clipped corner, then a bow
  // in the wall, shifts the sightline two metres east before the second arch.
  const run=[[5.65,33.8],[7.178,34.857],[7.69,35.292],[7.9,36],[8.55,46.6],[8.424,47.193],[8.075,47.556],[6.6,48.1],[7,50.7]]
  const opp=[[9.8,33.1],[10.2,35.7],[12.4,36.2],[12.4,41.83],[12.4,48.1],[10.9,49.5]]
  for(const [line,flip] of [[run,true],[opp,false]]){
    for(let j=1;j<line.length;j++){
      const [a,b]=line[j-1],[c,d]=line[j]
      const span=flip?[c,d,a,b]:[a,b,c,d]
      const f=wallFrame(g,...span,true)
      const west=flip&&j===4
      const brickside=!flip
      const upper=flip?9.35:9.82
      const windows=[]
      if(brickside&&f.len>4)for(const t of [.26,.735]){
        windows.push([f.len*t,4.19,1.19,1.899,'office'],[f.len*t,7.36,1.14,1.75,'office'])
      }
      if(west)windows.push([4.52,.34,1.42,2.29,'service'],[7.853,4.486,1.151,1.8])
      elevation(f,brickside?honey:render,.019,upper,windows,{soldiers:brickside,weather:.52})
      if(!brickside)box(f,dark,f.len/2,.348,.013,f.len,.145,.051)
      box(f,ivory,f.len/2,upper,.028,f.len+.08,.207,.225)
      if(f.len>3){
        pipe(f,.182,.321,upper+.024)
        lampBracket(f,f.len*.51,3.57)
      }
      if(f.len>.77)channel(g,...span,.316,brickside)
      if(west){
        for(let i=0;i<4;i++){
          const h=2.57+i*.029
          box(f,lead,1.75,h,.034,.51,.018,.061)
        }
        caption(f,'PRIVATE',4.519,1.758,.044,.481,.126,'#14202c','#e6dece')
      }
    }
  }
  slabRoof(g,roofTile,plots.hall,9.31)
  slabRoof(g,roofTile,plots.north,9.76)
  const south=wallFrame(g,21.5,47.4,6.6,48.1)
  const openings=[]
  for(const a of [2.274,5.338,8.27,11.7,14.12])for(const y of [4.62,7.734])openings.push([a,y,1.202,1.63,'office'])
  elevation(south,wallTile,3.66,9.885,openings)
  cornice(south,9.855)
  elevation(wallFrame(g,7,50.7,10.9,49.5),render,3.667,5.09)
  slabRoof(g,render,cover(g,[[6.61,48.1],[12.51,47.83],[10.99,49.81],[6.99,51.02]]),3.654,.165)
  // Screened returns facing Frant Road.
  const outer=wallFrame(g,23.4,47.3,24,33.2)
  elevation(outer,honey,-.7,9.85,[[3.1,4.4,1.08,1.6],[9.36,4.4,1.18,1.69]])
  for(const [x,z] of [[9.85,38.1],[10.09,43.99]])accessCover(g,x,z,.069)
}

const glazing=new T.MeshStandardMaterial({color:0x8aa8af,metalness:.32,roughness:.066,
  opacity:.37,transparent:true,depthWrite:false})
const litPaint=new T.MeshStandardMaterial({color:0xdcd9c6,emissive:0xbfbba2,emissiveIntensity:.255})
function lobby(f,x,name){
  const q=place(f,group(),x,.299,0)
  const w=2.082,d=3.13,y=2.585
  // A shallow recessed office lobby, with the glazed entrance set back
  // between real brick returns and a pair of lift doors beyond.
  box(q,litPaint,0,y/2,-d,w,y,.08)
  masonry(q,blockStone,0,.005,-d/2,w,.052,d)
  box(q,litPaint,0,y,-d/2-.013,w,.056,d-.026)
  for(const s of [-1,1]){
    box(q,litPaint,s*1.023,y/2,-2.012,.062,y,2.22)
    box(q,0x435050,s*.51,1.111,-d+.084,.727,2.17,.072)
    box(q,0x586062,s*.51,1.105,-d+.126,.683,2.11,.034)
    box(q,iron,s*.513,1.105,-d+.149,.013,2.094,.014)
    box(q,iron,s*.976,y/2,-.843,.108,y,.155)
    box(q,zinc,s*.452,.102,-.844,.874,.123,.065)
    box(q,zinc,s*.452,2.382,-.844,.881,.132,.068)
    box(q,0x658389,s*.014,y/2,-.842,.006,2.234,.014)
    for(const h of [.777,1.485])bar(q,zinc,[s*.079,h,-.884],[s*.079,h,-.694],.017,7)
    bar(q,zinc,[s*.079,.767,-.694],[s*.079,1.492,-.694],.023,8)
    masonry(q,brick,s*1.146,1.296,-.428,.234,2.593,.855)
    downlight(q,s*.567,y-.03,-1.498)
  }
  box(q,iron,0,y-.069,-.836,w,.145,.156)
  plate(q,glazing,0,y/2,-.827,1.934,2.523)
  box(q,0x2b2d2c,0,.036,-1.201,1.85,.028,.665)
  box(q,0xb7a08a,1.407,1.604,.015,.51,.251,.032)
  caption(q,[name,'HOUSE'],1.407,1.604,.036,.48,.22,'#af9781','#151615',{font:'Arial',border:false,style:'bold',size:.678})
  if(name==='FRANT'){
    const logo=artwork(384,243,(c,w,h)=>{
      c.fillStyle='#839b96';c.fillRect(0,0,w,h)
      c.lineWidth=33;c.strokeStyle='#233e53';c.beginPath();c.arc(192,84,58,.52,PI*1.54);c.stroke()
      c.fillStyle='#19201f';c.font='bold 61px Arial';c.textAlign='center';c.fillText('SOCOTEC',192,215)
    })
    plate(q,logo,-.459,1.522,-.809,.779,.49)
  }
  caption(q,'PUSH',.208,1.351,-.81,.163,.076,'#f8f5e3','#22282a',{font:'Arial',border:false})
  box(q,lead,-1.222,1.18,.043,.134,.406,.077)
  for(let j=0;j<3;j++)for(let i=0;i<4;i++)box(q,zinc,-1.257+j*.037,1.103+i*.038,.091,.029,.025,.014)
}
function secondTunnel(g){
  const left=wallFrame(g,10.9,49.5,10.2,62,true)
  const right=wallFrame(g,6.5,61.5,7,50.7,true)
  elevation(left,brick,.004,3.71,[[1.74,.757,1.417,1.766,'office'],[5.19,.273,2.083,2.614,'void'],[10.6,1.038,1.332,1.58,'office']],{recess:.89,soldiers:true,weather:.47})
  elevation(right,honey,0,3.71,[[3.5,.79,1.99,1.942,'office'],[6.241,.273,2.083,2.614,'void'],[8.325,.266,1.118,2.603,'service']],{recess:.89,soldiers:true,weather:.46})
  for(const [side,x,n] of [[left,5.19,'DOWDING'],[right,6.241,'FRANT']]){
    lobby(side,x,n)
    for(const y of [.322,.396,.47]){
      const a=side===left?[1.972,9.9]:[2.467,10.026]
      for(const k of a)box(side,0x705245,k,y,.013,side===left?3.928:k<5?4.894:1.5,.066,.058)
    }
  }
  slabRoof(g,render,cover(g,[[6.972,50.175],[10.956,49.37],[10.214,62],[6.47,61.498]]),3.665,.14)
  for(let i=0;i<4;i++)downlight(g,8.954-i*.18,3.664,51.265+2.756*i)
  channel(g,10.905,49.593,10.685,53.27,.376)
  channel(g,10.568,56.379,10.239,61.79,.375)
  channel(g,6.519,61.467,6.749,56.317,.42)
  channel(g,6.931,51.769,6.989,50.835,.38)
  pipe(right,.093,.239,3.682)
  drain(g,8.653,57.833,.181,.224)
  const under=wallFrame(g,6.5,61.5,10.2,62)
  elevation(under,wallTile,3.665,9.766,[[1.85,4.417,1.32,1.621,'office'],[1.85,7.661,1.32,1.662,'office']])
  slabRoof(g,roofTile,[[6.6,48.1],[12.4,48.1],[10.2,62],[6.5,61.5]],9.73,.207)
  cornice(under,9.831)
}
export function passage(g,footprints){
  footprints.push(...Object.values(plots))
  const p=group();p.name='Coach and Horses Passage';g.add(p)
  lowerWalk(p);firstTunnel(p);courtBetween(p);secondTunnel(p)
  const gutter=[[7.296,23.16],[7.814,33.09],[10.062,36.51],[10.23,46.392],[8.92,50.408],[8.396,61.6]]
  for(let i=1;i<gutter.length;i++)strip(p,...gutter[i-1],...gutter[i])
}
