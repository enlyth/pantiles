// Rooms for viewing through the shop windows. The visitor stays outside
// these premises. All positions are relative to the building's front sill,
// looking in along -Z. See data/architecture/shopRooms.md.
import {PI,sin,cos,lerp} from './core.js'
import {roomMesh} from './shopRoomsMesh.js'
import {sign,board,painting,print} from './shopRoomsAtlas.js'

const ivory=0xfff7db,white=0xfffaff,ink=0x272427,brass=0xc7995c,steel=0xa0b1b6
const oak=0xa56a40,walnut=0x643825,umber=0x3d2720,teak=0x996043
const green=0x304d3d,ruby=0x892e22,navy=0x273347,russet=0xb75835
const {max,min,floor,ceil}=Math
const row=(a,b,n,fn)=>{for(let i=0;i<n;i++)fn(lerp(a,b,(i+.5)/n),(b-a)/n,i)}
const signs={
  bar:()=>board('ON TAP',['Best Bitter','Pale Ale','Porter','Kent Cider','Golden Ale','Lager']),
  cafe:()=>board('COFFEE',['Flat white','Cappuccino','Macchiato','Americano','Mocha','Loose tea']),
  cake:()=>board('BAKED HERE',['Lemon drizzle','Cream scone','Chocolate','Almond tart','Victoria sponge','Carrot cake']),
  lunch:()=>board('LUNCH',['Salad','Baguette','Soup','Tart','House wine']),
  wine:()=>board('WINE',['Pinot Noir','Malbec','Merlot','Shiraz','Pinot Grigio','Chardonnay'])
}
function theme(name,number){
  if(/ragged|charlotte|framptons|wine rooms/i.test(name))return 'bar'
  if(/hattons|cakeshed|söderberg|café|eggs/i.test(name))return 'cafe'
  if(/essence|kirthon|lady|vecchia|kumquat|buzz/i.test(name))return 'dining'
  if(/hotel/i.test(name))return number===58?'hotel':'dining'
  if(/taw|hodges/i.test(name))return 'hair'
  if(/bride/i.test(name))return 'bridal'
  if(/pharmacy/i.test(name))return 'pharmacy'
  if(/greens/i.test(name))return 'market'
  if(/news/i.test(name))return 'news'
  if(/collared/i.test(name))return 'pet'
  if(/sweet/i.test(name))return 'sweets'
  if(/gallery|galleries|beumée|art society|airey/i.test(name))return 'art'
  if(/hills|diamond|jenner/i.test(name))return 'jewel'
  if(/yiju/i.test(name))return 'lacquer'
  if(/futon/i.test(name))return 'home'
  if(/ripples/i.test(name))return 'bath'
  if(/maddisons|house/i.test(name))return 'office'
  return number===29?'antiques':'books'
}
function palette({name,style,seed}){
  // Walls, panelling, accent, timber flooring.
  const colors={
    'The Grey Lady':[0x92705a,0x352934,0x864745,0x624634],
    'La Casa Vecchia':[0x95372e,walnut,0x302827,0xb77752],
    'The Wine Rooms':[0xc59476,0x282626,0x603638,0x634339],
    'The Ragged Trousers':[0xeac492,0x342525,oak,0x75503c],
    'The Pantiles Café':[0xe1d7c6,0x254342,0x6d8c84,0x997353],
    'Hattons':[0xf4eddf,0x3e5262,0x92603b,0xab8663],
    'Essence':[0x38655c,0x213e3f,0xbd9167,0xf2e7ce],
    'Kirthon':[0xf1d6af,0x4b2a22,0x91433e,0x927158],
    'Kumquat':[0xd5b898,0x233b35,0x96523c,0x866047],
    'The Buzz':[0xe0e1d7,0x426976,0x8c7663,0xba9877],
    'The CakeShed':[0xf5f2e8,0x4f6156,0x8fa8a0,0xb2997c],
    'Söderberg':[0xf3ede3,0x856247,0xbb7751,0xc5a27b],
    'Eggs Eleven':[0xf5eedf,0x3c474c,0xd3b073,0xbf9772],
    'Charlotte’s':[0x6e6360,0x203732,0x924537,0x574033],
    'Catherine Hills':[0x484643,0x302f2e,0x899894,0x73533e],
    'Pantiles Bride':[0xffede2,0xc7b094,0xd9ac9c,0xcdb79f],
    'Sweet Fifteen':[0xffefea,0x75aba8,0xf5a5ae,0xdecbab],
    'YiJu':[0xe1c299,0x32201c,ruby,0x98603b],
    'The Tunbridge Wells Hotel':[0xd2c7ab,0x394142,0x854d35,0x73523b]
  }[name]
  if(colors)return colors
  if(style==='art')return [0xfff7ef,0xd1cdc8,0x39322d,0xad846b]
  if(style==='jewel')return [0xf0dec9,0x36363b,0x735849,0x916953]
  if(style==='bath'||style==='pharmacy')return [0xf2f2ed,navy,steel,0xc3aa87]
  return [0xe2dbcd,[0x343b41,green,walnut][seed%3],0x8b634e,0x967155]
}
function roomShell(r){
  const {L,R,h,B,width:w,depth:d,style,box,plane,place,wall,panel,flooring,seed}=r
  const square=r.name==='Essence'||style==='pharmacy'||style==='cafe'&&seed%3===0
  row(L,R,max(1,Math.round(w/(square?5.2:6.18))),(x,t)=>
    plane(x,0,B/2,t,d+.015,flooring,square?'checks':'boards',PI/2,.323))
  plane(0,h,B/2,w,d+.02,style==='bar'?0x715443:0xeee3d6,'plaster',-PI/2,.626)
  const high=style==='art'||style==='bridal'
  function wallRun(span){
    const brick=r.name==='The Ragged Trousers'
    row(-span/2,span/2,ceil(span/(brick?2.16:3.89)),(x,t)=>
      row(0,h,brick?2:1,(y,H)=>plane(x,y,0,t,H,brick?0xf8dfc7:wall,brick?'masonry':'plaster',0,.386)))
    if(!high){
      plane(0,.457,.009,span,.926,panel,'plain',0,.522)
      row(-span/2,span/2,ceil(span/.79),(x,t)=>box(x-t/2,.474,.03,.042,.854,.024,panel))
      box(0,.927,.038,span,.069,.065,panel)
      box(0,.976,.042,span,.02,.063,style==='bar'?brass:panel)
    }
    box(0,.077,.039,span,.137,.063,high?0xd7cabb:panel)
    box(0,h-.071,.047,span,.14,.088,high?ivory:panel)
    box(0,h-.149,.066,span,.03,.13,high?ivory:panel)
  }
  place(0,0,B,0,()=>wallRun(w))
  for(const side of [-1,1])place(side*(R-.002),0,B/2,-side*PI/2,()=>wallRun(d))
  if(style==='bar'||style==='dining'||style==='cafe'){
    const cross=style==='bar'||seed%3===0
    row(cross?B: L,cross?0:R,ceil((cross?d:w)/1.64),(p)=>{
      box(cross?0:p,h-.084,cross?p:B/2,cross?w:.131,.162,cross?.128:d,style==='bar'?umber:panel)
    })
  }
}
function pendant(r,x,z,y,type='shade',size=1){
  const {h,bar,cyl,turned,lamp}=r
  const wide=type==='paper',point=type==='glass'
  const f=type==='lantern'
  const a=wide?.252:point?.087:.167
  bar([x,h,z],[x,y,z],.009,ink)
  cyl(x,h-.056,z,.064,.102,ink)
  cyl(x,y+.129*size,z,.037,.141*size,brass)
  if(wide||f){
    turned(x,y,z,[[-.206*size,.115*size],[-.104*size,.226*size],[0,.258*size],[.124*size,.215*size],[.206*size,.106*size]],
      f?0xe95324:ivory,14,'ribbing',f?3.1:2.5)
    for(const s of [-1,1])cyl(x,y+s*.214*size,z,.099*size,.027,ink)
  }else{
    if(!point)turned(x,y,z,[[-.08*size,a*size],[.05*size,.085*size],[.105*size,.041*size]],type==='brass'?brass:r.panel,12)
    turned(x,y-.083*size,z,[[-.043*size,a*size*.24],[0,a*size*.81],[.054*size,a*size*.39]],0xffd999,9,'plain',6.4)
  }
  lamp(x,y-.17*size,z,point?.72:1.07)
}
function spots(r,x0,x1,z,count){
  const {h,box,cyl,lamp}=r
  box((x0+x1)/2,h-.083,z,x1-x0,.052,.047,ink)
  row(x0,x1,count,x=>{
    cyl(x,h-.146,z,.048,.131,ink,7)
    cyl(x,h-.219,z,.043,.015,ivory,7,5.2)
    lamp(x,h-.266,z,.74)
  })
}
function picture(r,x,y,z,w,h,key,color=umber){
  const {plane,box}=r
  box(x,y,z,w,h,.063,color)
  plane(x,y,z+.033,w-.043,h-.043,ivory)
  plane(x,y,z+.036,w-.121,h-.121,white,key)
}
function plant(r,x,y,z,h,planter=0xb06943){
  const {turned,rnd,bar}=r
  turned(x,y,z,[[0,h*.104],[h*.239,h*.161],[h*.271,h*.171]],planter,9)
  for(let i=0;i<9;i++){
    const a=PI*i*.764
    const l=h*(.19+.26*rnd()),u=sin(a)*l*.663,v=cos(a)*l*.663
    const base=y+h*.215,top=y+h*(.48+.47*rnd())
    const col=[0x557443,0x436433,0x6a863b,0x34562e][i%4]
    bar([x,base,z],[x+u*.7,top-l*.48,z+v*.7],h*.008,col,3)
    const side=h*(.05+.043*rnd())
    const p=[x+u*.53,top-l*.62,z+v*.53],q=[x+u,top,z+v]
    const a1=[x+u*.77-side*cos(a),top-l*.29,z+v*.77+side*sin(a)]
    const b1=[x+u*.77+side*cos(a),top-l*.29,z+v*.77-side*sin(a)]
    r.quad(p,b1,q,a1,[.6*sin(a),.8,.6*cos(a)],col)
    r.quad(p,a1,q,b1,[-.6*sin(a),.8,-.6*cos(a)],col)
  }
}
function fabric(r,x,y,z,w,h,d,col){
  const p=w/2,a=d/2
  r.turned(x,y,z,[[0,p*.91,a*.91],[h*.17,p,a],[h*.76,p,a],[h,p*.91,a*.91]],col,12,'weave')
}
function stool(r,x,z,tall=false,col=walnut){
  const {cyl,bar,shade}=r
  const h=tall?.734:.459
  shade(x,z,.42,.42)
  cyl(x,h-.032,z,.185,.063,col,10)
  for(let i=0;i<4;i++){
    const a=i*PI*.5+PI*.25
    const b=a+PI*.5
    const p=(t,y,d)=>[x+cos(t)*d,y,z+sin(t)*d]
    bar(p(a,.018,.235),p(a,h-.051,.149),.016,ink)
    if(tall)bar(p(a,.209,.212),p(b,.209,.212),.011,brass)
  }
}
function chair(r,x,z,rot,col){
  const {place,box,bar,shade}=r
  place(x,0,z,rot,()=>{
    shade(0,0,.44,.44)
    const bent=/grey|vecchia|essence|kumquat/i.test(r.name)
    if(bent){
      fabric(r,0,.41,0,.472,.087,.437,col)
      const cane=r.name==='Essence'
      box(0,.709,-.187,.35,.209,.04,cane?ivory:col,cane?'cane':'weave')
      const wood=cane?0x4b332e:walnut
      bar([-.213,.844,-.166],[.213,.844,-.166],.027,wood)
      for(const s of [-1,1]){
        bar([s*.192,.839,-.169],[s*.2,.809,.013],.023,wood)
        bar([s*.203,.805,.013],[s*.168,.467,.106],.016,wood)
      }
    }else{
      box(0,.445,0,.431,.078,.418,col,'weave')
      box(0,.723,-.179,.418,.205,.069,col,'weave')
    }
    for(const s of [-1,1]){
      bar([.178*s,.024,.186],[.168*s,.418,.168],.021,walnut)
      bar([.181*s,.02,-.171],[.187*s,bent?.85:.795,-.189],.02,walnut)
    }
  })
}
function glass(r,x,y,z,red=false){
  const {cyl,turned}=r
  cyl(x,y+.048,z,.005,.096,ivory,5)
  cyl(x,y+.004,z,.034,.006,ivory,7)
  turned(x,y,z,[[.087,.018],[.107,.046],[.129,.047]],red?0x852b39:0xdfb769,8)
  // Leave the bowl open, with a bright glass lip and two edge highlights.
  const rim=i=>[x+.04*sin(i*PI*.25),y+.183,z+.04*cos(i*PI*.25)]
  for(let i=0;i<8;i++)r.bar(rim(i),rim(i+1),.0027,ivory,3)
  for(const s of [-1,1])r.bar([x+s*.046,y+.124,z],rim(2*s),.0027,0xf6eee1,3)
}
function cup(r,x,y,z,col=ivory){
  r.cyl(x,y+.006,z,.086,.012,col,9)
  r.turned(x,y,z,[[.009,.041],[.094,.058]],col,9)
  r.cyl(x,y+.096,z,.048,.005,walnut,9)
  r.bar([x+.038,y+.028,z],[x+.072,y+.052,z],.009,col)
  r.bar([x+.072,y+.052,z],[x+.045,y+.079,z],.009,col)
}
function table(r,x,z,dining=true){
  const {place,cyl,box,shade,accent,seed,name,bar,turned,rnd}=r
  const kumquat=name==='Kumquat',essence=name==='Essence'
  const jazz=name==='The Grey Lady'
  const cloth=dining&&(jazz||name==='Kirthon'||name.includes('Hotel'))
  place(x,0,z,(rnd()-.5)*.098,()=>{
    shade(0,0,.68,.62)
    cyl(0,.031,0,.29,.051,ink,9)
    cyl(0,.389,0,.043,.703,ink,7)
    if(dining&&!essence)box(0,cloth?.725:.753,0,.833,cloth?.124:.064,.664,
      cloth||kumquat?ivory:oak,cloth?'weave':kumquat?'plain':'grain')
    else cyl(0,.745,0,essence?.438:.401,.061,essence?umber:seed%3===1?ivory:teak,16)
    const y=dining&&!essence?.79:.78
    for(const side of [-1,1]){
      chair(r,side*(.599+rnd()*.064),rnd()*.073,-side*(1.24+rnd()*.347),accent)
      if(dining){
        if(kumquat)r.plane(side*.229,y-.001,0,.329,.516,ivory,'botanical',PI/2)
        const u=side*.238
        turned(u,y,0,[[0,.084],[.006,.11],[.023,.129]],ivory,11)
        glass(r,side*.218,y,.212,side<0&&jazz)
        for(const s of [-1,1])bar([u-.092,y+.015,s*.151],[u+.092,y+.015,s*.151],.007,steel,4)
        box(u,y+.036,0,.166,.029,.067,cloth?0xac8260:ivory,'weave')
      }else if(side===1)cup(r,.193,y,-.036)
      else cup(r,-.194,y,.045,0x70a2aa)
    }
    if(kumquat||essence){
      cyl(0,y+.045,.067,.041,.09,brass)
      cyl(0,y+.124,.067,.032,.067,ivory,7,5.7)
      if(kumquat){
        box(0,y+.119,-.206,.157,.227,.021,teak)
        r.plane(0,y+.118,-.191,.143,.212,ivory,sign('KUMQUAT','#223b31'))
      }
      r.lamp(0,y+.19,.066,.144)
    }else if(jazz||rnd()<.239)wine(r,0,y,-.073,seed,.921)
    else{
      cyl(0,y+.046,-.026,.045,.092,0xb56f4d)
      for(const side of [-1,1]){
        bar([0,y+.091,-.026],[side*.038,y+.273,0],.004,green,3)
        cyl(side*.038,y+.29,0,.032,.042,seed%2?0xfbb669:ivory,6,2)
      }
    }
  })
}

function wine(r,x,y,z,k,scale=1){
  const c=r.pick([0x361c21,0x3a4e2d,0x1d372d,0x52331c,0x765336])
  r.turned(x,y,z,[[0,.047],[.186*scale,.046],[.229*scale,.019],[.303*scale,.019]],c,6)
  r.cyl(x,y+.107*scale,z,.048,.092*scale,k%5===2?0xc07141:ivory,6)
  r.cyl(x,y+.302*scale,z,.021,.032*scale,k%3?ruby:brass,6)
}
function cabinet(r,x,y,z,w,h,d,panel,top=oak){
  r.shade(x,z,w,d)
  r.box(x,y+h/2,z,w,h,d,panel)
  r.box(x,y+h-.008,z,w+.036,.06,d+.06,top,top===ivory?'plain':'grain')
  r.box(x,y+.079,z,w-.07,.141,d+.026,umber)
  const t=max(1,floor(w/.53))
  row(x-w/2+.031,x+w/2-.031,t,(u,s)=>{
    r.box(u,y+h*.534,z+d*.5+.011,s-.033,h-.22,.028,panel,'grain')
    r.box(u,y+h-.184,z+d*.5+.035,.078,.025,.031,brass)
  })
}
function shelf(r,x,y,z,w,rows,step,d,col,stock){
  const {box}=r
  const H=rows*step
  box(x,y+H*.5,z,w,H,.042,col,'plain',.46)
  for(const s of [-1,1])box(x+s*(w/2-.02),y+H*.5,z+d*.5,.053,H,d,col)
  for(let i=0;i<=rows;i++){
    box(x,y+i*step,z+d*.51,w+.028,.039,d+.014,col)
    if(i<rows)stock(x,y+i*step+.022,z+d*.61,w-.124,i)
  }
}
function drinksRack(r,x,y,z,w,n=3){
  shelf(r,x,y,z,w,n,.38,.207,umber,(u,v,a,d,j)=>{
    row(u-d/2,u+d/2,floor(d/.178),(t,b,k)=>{
      if((k+j)%9!==4)wine(r,t+r.rnd()*.022,v,a,k,.76+r.rnd()*.298)
    })
    r.box(u,v+.334,a,d,.014,.037,0xffe2aa,'plain',3.5)
  })
  r.lamp(x,y+.764,z+.483,.83)
}
function chalk(r,x,y,z,w,h,k){
  r.box(x,y,z,w,h,.069,oak)
  r.plane(x,y,z+.037,w-.076,h-.076,white,signs[k]())
}
// The narrow units at Nos. 40 and 44 have a single long bar. Leave the
// door side clear and turn the racks along the flank of the room.
function narrowBar(r){
  const {name,width:w,L,R,B,box,bar,place,panel,plane}=r
  const tasting=name==='The Wine Rooms'
  const run=-B-1.64
  cabinet(r,.04,0,B+.413,w-.38,.864,.54,panel)
  drinksRack(r,.02,.946,B+.122,w-.48)
  plane(.03,2.454,B+.116,1.472,.288,white,sign(tasting?'THE WINE ROOMS':'THE RAGGED TROUSERS','#352b27','#fff1cd'))
  place(R-.106,0,B+.63,-PI/2,()=>{
    drinksRack(r,run*.5,1.14,0,run,3)
    cabinet(r,run*.5,0,.187,run,.874,.37,panel)
  })
  place(R-1.174,0,B+.804,-PI/2,()=>{
    cabinet(r,run*.5,0,0,run,1.055,.609,panel)
    box(run*.5,1.093,0,run+.161,.063,.76,tasting?umber:oak,'grain')
    bar([-.03,.18,.521],[run,.18,.521],.024,brass,7)
    for(let j=0;j<3;j++){
      const x=(j+.55)*run/3
      pendant(r,x,0,2.12,tasting?'brass':'shade',.82)
      stool(r,x,.752,true,tasting?ruby:walnut)
      glass(r,x,1.144,.192,true)
      if(tasting)wine(r,x-.17,1.127,-.144,j)
      else{
        box(x,1.327,.06,.042,.397,.059,brass)
        box(x,1.499,.064,.125,.101,.083,j===1?ivory:ruby)
      }
    }
  })
  place(L+.056,0,-2.473,PI/2,()=>{
    chalk(r,.46,1.82,.07,1.079,1.235,tasting?'wine':'bar')
    for(const s of [-1,1])picture(r,.28+s*1.491,1.788,.045,.826,.689,painting(s+5))
    if(!tasting){
      box(-.19,.33,.29,3.538,.593,.523,panel)
      box(-.19,.611,.29,3.627,.11,.604,ruby)
      box(-.19,.792,.081,3.614,.581,.183,ruby)
      for(const a of [-1.113,.609]){
        box(a,.411,.872,.094,.819,.094,ink)
        box(a,.834,.872,.645,.057,.684,oak,'grain')
        glass(r,a,.87,.737)
      }
    }
  })
  for(const [a,b] of r.openings)if(b-a>.46){
    const x=(a+b)*.5
    box(x,.885,-.254,b-a,.059,.436,oak,'grain')
    if(tasting){
      row(a+.088,b-.094,5,(u,step,i)=>wine(r,u,.915,-.292,i))
      box(x,.97,-.107,b-a-.015,.103,.053,umber)
    }else{
      plant(r,x,.91,-.198,.354)
      glass(r,x+.295,.93,-.208)
    }
  }
}
function barRoom(r){
  if(r.width<4.5)return narrowBar(r)
  const {width:w,name,L,R,B,h,accent,panel,box,place,cyl,bar,plane}=r
  const ragged=name==='The Ragged Trousers',cocktail=name==='Charlotte’s'
  const stock=w>7.1?2.27:1.68
  drinksRack(r,L+stock*.5+.147,.91,B+.137,stock)
  drinksRack(r,R-stock*.5-.147,.91,B+.137,stock)
  cabinet(r,0,0,B+.37,w-.28,.868,.54,panel)
  const W=w-2*stock-.52
  chalk(r,-W*.188,1.716,B+.116,W*.588,1.176,cocktail?'wine':'bar')
  plane(W*.316,2.058,B+.13,.514,.514,white,'clock')
  picture(r,W*.31,1.424,B+.164,.632,.526,painting(6))
  const across=cocktail||w>=7
  const n=across?5:3
  const x0=across?-w*.03:L+1.48,z0=across?B+1.7:B+2.29
  place(x0,0,z0,across?0:PI/2,()=>{
    const W=across?w*.66:3.71
    cabinet(r,0,0,0,W,1.096,.688,panel,walnut)
    row(-W*.5,W*.5,ceil(W/.137),u=>box(u,.554,.373,.028,.849,.034,oak))
    box(0,.989,.367,W+.095,.036,.08,brass)
    box(0,1.104,.009,W+.165,.07,.847,teak,'grain')
    bar([-.467*W,.213,.479],[.467*W,.213,.479],.021,brass,8)
    row(-.5*W,.5*W,n,(x,t,i)=>{
      stool(r,x,.734,true,r.pick([accent,walnut,ruby]))
      pendant(r,x,-.028,2.191+(i%2)*.053,cocktail?'brass':'shade')
      if(i===0||i===n-1){
        glass(r,x,1.146,.142,true)
        box(x+.108,1.255,.165,.124,.209,.017,ivory)
      }
    })
    for(let j=-2;j<=2;j++){
      const a=j*.169
      cyl(a,1.289,-.083,.023,.319,brass)
      box(a,1.461,-.033,.145,.112,.089,j%2?ivory:ruby)
      box(a,1.385,.038,.023,.038,.206,brass)
    }
  })
  if(ragged){
    place(L+.117,0,B+2.16,PI/2,()=>drinksRack(r,0,1.1,0,3.11,3))
    place(R-.092,0,B*.52,-PI/2,()=>{
      row(-1.97,1.97,3,(u,t,k)=>picture(r,u,1.84,0,.89,.742,painting(k+1)))
    })
    for(const z of [B+1.634,-1.119])table(r,R-1.274,z,false)
  }else{
    for(const s of [-1,1]){
      const x=s*(R-1.09)
      table(r,x,-1.271)
      plant(r,s*(R-.465),0,B+1.114,1.343)
      place(s*(R-.103),0,B*.41,-s*PI/2,()=>picture(r,0,1.722,0,1.589,1.25,painting(s+7),brass))
    }
    if(cocktail)for(let j=-3;j<=3;j++){
      const x=.535*j
      box(x,2.772,B+.409,.024,.611,.037,brass)
      bar([x,2.551,B+.441],[x+.267,2.921,B+.441],.014,brass)
      bar([x+.267,2.921,B+.441],[x+.535,2.551,B+.441],.014,brass)
    }
  }
  for(const [a,b] of r.openings)if(b-a>.34){
    const x=(a+b)/2,y=.892
    box(x,y,-.36,b-a,.068,.537,walnut,'grain')
    if(name==='Framptons'&&b>0)box(b-.45,y*.49,-.237,.845,y*.98,.282,panel)
    for(const side of [-1,1]){
      const u=x+side*(b-a)*.385
      box(u,.634,-.121,.049,.478,.073,ink)
      bar([u,.434,-.127],[u,.873,-.551],.021,ink)
    }
    for(const s of [-1,1]){
      const u=x+s*(b-a)*.289
      stool(r,u,-.679,true)
      glass(r,u,y+.035,-.271)
    }
    if(b>0)plant(r,x,y+.036,-.314,.412,brass)
    else wine(r,x,y+.036,-.359,2)
  }
}
function essenceBar(r){
  // Brasswork, short lamps and tropical planting echo the joiner's
  // photographs of this part of the colonnade.
  const {R,B,h,box,cyl,bar,turned,lamp,panel}=r
  const l=2.312
  for(const side of [-1,1]){
    drinksRack(r,side*1.067,.747,B+.13,2.041,3)
    table(r,side*(R-1.814),B+1.247)
    picture(r,side*(R-1.814),1.786,B+.083,1.537,1.442,'botanical',brass)
    cabinet(r,side*1.118,0,B+.377,2.211,.717,.594,panel)
    for(const p of [.066,1.05,2.135])cyl(side*p,1.567,B+.417,.021,1.846,brass)
  }
  box(0,2.445,B+.429,4.398,.057,.077,brass)
  box(0,1.996,B+.421,4.389,.046,.044,brass)
  const z=B+1.793
  cabinet(r,0,0,z,l*2,1.089,.727,0x663d2b,walnut)
  box(0,.782,z+.379,l*1.981,.424,.038,0x996847,'cane')
  for(const y of [.221,.573,.993])box(0,y,z+.406,l*2,.021,.044,brass)
  box(0,1.103,z,l*2+.13,.062,.864,ivory)
  for(const u of [-1.821,0,1.821]){
    turned(u,1.147,z,[[0,.099],[.12,.137],[.184,.121],[.283,.046]],0x276e4e,10)
    cyl(u,1.44,z,.018,.131,brass)
    turned(u,1.488,z,[[0,.211],[.244,.118]],ivory,12,'weave',2.958)
    lamp(u,1.439,z+.073,.792)
  }
  for(const side of [-1,1]){
    const x=side*(l+.692)
    plant(r,x,0,B+1.269,1.868,panel)
    for(let j=0;j<11;j++){
      const a=.47*sin(j*1.89),b=.238*cos(j*5.79)
      const y=1.34+sin(j*1.4)*.311
      bar([x,.449,B+1.27],[x+a,y,B+1.27+b],.007,green,3)
      const petal=j%2?0xc75574:0xeb8763
      turned(x+a,y,B+1.27+b,[[0,.023],[.055,.088],[.111,.066]],petal,8)
      for(let k=0;k<5;k++){
        const angle=k*1.257
        const X=x+a+.066*sin(angle),Z=B+1.27+b+.066*cos(angle)
        turned(X,y+.044,Z,[[0,.017],[.059,.054],[.085,.028]],k%3?petal:0xe69a71,5)
      }
      cyl(x+a,y+.111,B+1.27+b,.029,.035,0xe7b94b,6)
    }
    pendant(r,side*1.268,B+.978,2.317,'brass',1.228)
  }
  box(0,2.502,B+.449,4.556,.076,.041,brass)
  box(0,h-.226,B+.449,4.556,.064,.041,brass)
  for(let i=-4;i<=4;i++){
    const x=.496*i
    bar([x,h-.218,B+.449],[x,2.529,B+.449],.015,brass)
    bar([x,2.526,B+.449],[x+.267,h-.251,B+.449],.015,brass)
  }
}
function diningRoom(r){
  const {name,B,L,R,h,width:w,accent,panel,box,place,seed}=r
  const eastern=name==='Kumquat',jazz=name==='The Grey Lady'
  const antique=/casa|grey|hotel/i.test(name)
  const count=max(2,floor(w/2.18))
  const lighting=eastern?'lantern':antique?'shade':'brass'
  // An upholstered banquette links the wall tables. Leave the main door
  // sightline clear so the aisles and rear panelling remain visible.
  if(name==='Essence')essenceBar(r)
  else{
    const bx=R*.9
    box(0,.256,B+.442,bx*2,.507,.677,panel)
    box(0,.801,B+.217,bx*2,.686,.191,accent)
    row(-bx,bx,ceil(w/.363),(x,t)=>box(x,.825,B+.32,t-.016,.658,.069,accent))
    row(-R+.186,R-.186,count,(x,t,i)=>{
      table(r,x,B+.988)
      pendant(r,x,B+1.048,2.327+.078*sin(i),lighting)
      if(!jazz||i!==0)picture(r,x,1.887,B+.098,min(t-.311,1.44),1.039,
        eastern&&i===1?'botanical':painting((i+seed)%11),antique?walnut:brass)
    })
  }
  if(jazz){
    const x=L+1.313
    r.plane(x,1.891,B+.131,1.517,.891,white,sign('the grey lady','#351d2a'))
    for(const side of [-1,1]){
      place(side*(R-.139),0,-1.562,-side*PI/2,()=>{
        row(-.438,.438,9,(u,t,k)=>r.cyl(u,1.542,(k%2)*.061,.076,h-.257,k%3?0x5c2730:0x733330,6))
      })
    }
    box(R-.726,.793,-2.542,1.127,1.453,1.663,ink)
    box(R-.724,1.533,-2.542,1.161,.038,1.698,walnut)
    box(R-.724,1.477,-1.704,1.076,.027,.018,brass)
    place(R-1.295,0,-2.49,-PI/2,()=>{
      box(0,.77,.155,1.473,.127,.343,ink)
      row(-.683,.683,36,(u,t,i)=>{
        box(u,.84,.186,t-.003,.032,.264,ivory)
        if(i%7!==2&&i%7!==6)box(u+t*.5,.876,.124,.023,.038,.127,ink)
      })
      stool(r,0,.624)
    })
  }else{
    for(const s of [-1,1]){
      const edge=s*(R-.12)
      place(edge,0,-2.319,-s*PI/2,()=>picture(r,0,1.992,.039,1.751,1.04,
        name==='Essence'||eastern?'botanical':painting(6+(seed+s)%5)))
      plant(r,s*(R-.525),0,-2.428,1.399,antique?teak:panel)
    }
  }
  for(const [a,b] of r.openings)if(b-a>1){
    const n=max(1,floor((b-a)/2.07))
    if(eastern){
      const Y=i=>2.671-.253*sin(PI*i/12)
      const X=i=>lerp(a+.061,b-.061,i/12)
      for(let i=0;i<12;i++){
        r.bar([X(i),Y(i),-.108],[X(i+1),Y(i+1),-.108],.006,green,3)
        r.cyl(X(i),Y(i)-.023,-.107,.019,.043,i%3?0xffe1ab:0xffb768,6,5.8)
      }
    }
    row(a,b,n,(x,t,i)=>{
      table(r,x,-.989)
      pendant(r,x,-.994,eastern?2.28:2.196,lighting)
      if(eastern)pendant(r,x+.593,-1.416,2.48,'paper',.706)
    })
  }
  if(name==='The Buzz'){
    cabinet(r,R-.538,0,-.236,1.054,.675,.404,panel,oak)
    for(const k of [-1,0,1])plant(r,R-.525+.302*k,.699,-.246,.582+k*.075,ivory)
  }
  if(w>8.72){
    const x=name==='Essence'?-2.791:seed%2?-.19:.357
    box(x,h*.5,-2.305,.259,h,.259,panel)
    for(const y of [.176,h-.191])box(x,y,-2.305,.394,.35,.386,oak)
  }
}
function cake(r,x,y,z,k){
  const cols=[0xd99758,0x6e3125,0xeacda1,0xd8aa71]
  r.cyl(x,y+.008,z,.151,.019,ivory,12)
  r.cyl(x,y+.05,z,.029,.096,steel)
  r.cyl(x,y+.1,z,.195,.021,ivory,14)
  r.cyl(x,y+.178,z,.161,.147,cols[k%4],16)
  r.cyl(x,y+.192,z,.165,.022,ivory,16)
  r.cyl(x,y+.256,z,.165,.033,k%2?0x5a2a1e:ivory,16)
  for(let j=0;j<7;j++)r.cyl(x+.114*sin(j*.898),y+.284,z+.114*cos(j*.898),.022,.033,k%2?ivory:ruby,5)
  r.box(x,y+.054,z+.205,.148,.07,.011,ivory)
}
function deliGoods(r,x,y,z,k){
  const {box,turned,cyl,plane}=r
  box(x,y+.026,z,.462,.051,.362,oak,'grain')
  if(r.name==='Söderberg'){
    // Soft piles of cardamom knots and seeded loaves.
    for(const side of [-1,1])for(const dy of [0,.076]){
      const u=x+side*.095,v=z+(dy?.048:-.071)
      turned(u,y+.06+dy,v,[[0,.061],[.047,.104],[.086,.073]],(k+side)%2?0xc78643:0xb05925,8)
      cyl(u,y+.145+dy,v,.05,.012,0xe6a059)
    }
  }else if(k%2){
    for(let i=-1;i<=1;i++){
      const X=x+i*.134
      const colour=[0x943624,0xb68131,0x475231][i+1]
      turned(X,y+.052,z,[[0,.052],[.139,.058],[.161,.047]],colour)
      cyl(X,y+.216,z,.057,.024,brass)
      plane(X,y+.139,z+.061,.092,.081,ivory,sign(i?'JAM':'HONEY','#6b3e2c'))
    }
  }else{
    wine(r,x-.138,y+.052,z,k,1.095)
    for(let j=0;j<2;j++)turned(x+.064,y+.061+.151*j,z,
      [[0,.117,.096],[.061,.157,.107],[.144,.084,.066]],j?0xb66a31:0xd4984b,9)
  }
}
function cafe(r){
  const {name,B,L,R,h,width:w,accent,panel,box,plane,cyl,lamp,place,seed}=r
  const bakery=name==='The CakeShed'||name==='Söderberg',deli=name==='Hattons'
  const goods=deli||name==='Söderberg'?deliGoods:cake
  const eggs=name==='Eggs Eleven'
  const start=L+(eggs?1.258:.139)
  const section=w*.571-(eggs?1.017:0),x=start+section/2
  // This turn in the street is shared with Collared. Tuck the counter
  // behind an angled wood-panelled reveal.
  if(eggs){
    place(L+.564,0,B*.5,-.214,()=>{
      box(0,h*.5,0,.204,h,-B*1.019,panel,'boards')
      place(.101,0,0,PI/2,()=>{
        picture(r,-.816,1.791,.032,1.073,.837,painting(1),teak)
        chalk(r,.711,1.843,.063,.738,1.07,'lunch')
      })
    })
  }
  cabinet(r,x,0,B+.366,section,.872,.594,panel)
  const order=section*.47
  shelf(r,start+.039+order/2,.96,B+.122,order,3,.403,.251,teak,(u,v,a,t,j)=>{
    row(u-t/2,u+t/2,max(3,floor(t/.213)),(m,d,k)=>{
      const col=j===1?accent:iColor(j+k)
      if(j===0||deli)r.turned(m,v,a,[[0,.066],[.117,.092],[.15,.088]],col)
      else box(m,v+.104,a,.142,.212,.116,col)
    })
  })
  function iColor(i){return [ivory,steel,teak,0xa75e4c][i%4]}
  chalk(r,start+.032+order*1.526,1.697,B+.143,order*.953,1.223,deli?'lunch':bakery?'cake':'cafe')
  const counter=B+1.757
  cabinet(r,x,0,counter,section,.989,.744,panel,ivory)
  if(deli||bakery){
    for(const a of [-1,1])for(const b of [-1,1])cyl(x+a*(section/2-.124),1.334,counter+b*.261,.013,.648,brass,6)
    box(x,1.647,counter,section-.127,.035,.633,teak)
    box(x,1.613,counter+.177,section-.185,.022,.057,ivory,'plain',3.5)
    lamp(x,1.544,counter+.19,.583)
    row(x-section/2+.151,x+section/2-.151,max(3,floor(section/.545)),(u,t,k)=>goods(r,u,1.014,counter+.007,k))
  }else{
    box(x,1.268,counter+.104,.958,.481,.412,ruby)
    box(x,1.517,counter+.104,.99,.057,.451,steel)
    plane(x,1.312,counter+.32,.475,.098,white,sign('ESPRESSO','#923b27'))
    for(let j=-2;j<=2;j++)cyl(x+.153*j,1.622,counter+.117,.059,.139,ivory)
    cake(r,x-min(.926,section/2-.221),1.019,counter+.122,1)
    cup(r,x+min(.82,section/2-.129),1.017,counter+.155)
  }
  for(const s of [-1,1])pendant(r,x+s*.263*section,counter+.17,2.329,name==='Söderberg'?'paper':'shade')
  const k=R-1.153
  table(r,k,B+1.172,false)
  plant(r,R-.466,0,-2.297,1.381,panel)
  place(R-.11,0,-2.261,-PI/2,()=>{
    for(const s of [-1,1])picture(r,.793*s,1.801,0,1.162,.944,painting((seed+s)%6))
  })
  for(const [a,b] of r.openings)if(b-a>.55){
    const u=(a+b)*.5,W=b-a
    if(a>0||eggs){
      table(r,u,-1.043,false)
      pendant(r,u,-.941,2.179,deli?'brass':'shade')
      if(eggs)continue
      if(name==='Hattons'||name==='Söderberg')plane(u,1.703,-.031,min(W-.23,1.145),.194,0xfff1cf,sign(name.toUpperCase(),'#1e302a'),0,100,1.87)
    }else{
      cabinet(r,u,0,-.458,W-.081,.801,.691,panel,teak)
      row(a+.108,b-.108,max(2,floor(W/.597)),(t,f,i)=>goods(r,t,.825,-.446,i+seed))
      if(deli||bakery){
        for(const s of [-1,1])r.bar([u+s*W*.38,2.189,-.128],[u+s*W*.38,h,-.128],.006,ink)
        box(u,2.003,-.128,W*.855,.483,.084,oak)
        plane(u,2.003,-.084,W*.855-.043,.431,ivory,sign(deli?'DELI & CAFÉ':name==='Söderberg'?'BAKERY':'BAKED DAILY'))
      }
      pendant(r,u,-.853,2.327,'brass')
    }
  }
  if(deli)plant(r,x-1,1.665,counter,.441,ivory)
}


function gallery(r){
  const {B,L,R,h,width:w,box,place,seed,openings,name}=r
  const portrait=name==='Dee Airey'
  spots(r,L+.37,R-.37,B+.823,ceil(w/1.7))
  spots(r,L+.36,R-.36,-.472,ceil(w/1.54))
  const art=(x,y,z,w,h,k)=>picture(r,x,y,z,w,h,painting(portrait?(k%2?4:2):(seed+k)%12),k%4===1?brass:ink)
  row(L+.177,R-.177,max(2,floor(w/1.61)),(x,t,k)=>{
    art(x,1.772,B+.074,t*.832,1.109+(k%2)*.28,k)
    box(x-t*.285,1.039-(k%2)*.144,B+.058,.183,.096,.012,ivory)
  })
  for(const side of [-1,1])place(side*(R-.129),0,B*.5,-side*PI/2,()=>{
    row(-2.22,2.22,3,(x,t,k)=>art(x,1.803,.014,1.174,1.3,k+4+side*2))
  })
  // Sculpture on a plaster plinth. A cast elliptical loop breaks the
  // silhouette in front of the paintings without another image plane.
  function sculpture(x,z,y,size){
    box(x,y/2,z,.52,y,.446,ivory)
    box(x,y+.028,z,.367,.054,.339,ink)
    const a=.192*size,b=.326*size
    const p=t=>[x+sin(t)*a+.113*cos(t),y+.081+b*(1+cos(t)),z+.082*sin(2*t)]
    for(let k=0;k<15;k++)r.bar(p(k*2*PI/15),p((k+1)*2*PI/15),.038+sin(k*.838)*.011,k%2?brass:0x93724b,7)
    r.shade(x,z,.563,.47)
  }
  const wide=openings.filter(([a,b])=>b-a>.57)
  for(const [i,[a,b]] of wide.entries()){
    const t=b-a,x=(a+b)/2
    const side=wide.length===1||i?-1:1
    const span=min(i?1.238:1.403,t*.586)
    const u=x-side*t*.152
    if(i===1&&w>7){
      // A cluster of framed prints resting against a low picture ledge.
      box(x,.323,-.582,t*.803,.621,.614,0xecdac5)
      row(a+.41,b-.41,3,(X,d,k)=>{
        place(X,.638,-.579+.086*cos(k),(k-1)*.19,()=>{
          art(0,.551,.024,d*.964,1.091,k+2)
          box(0,.017,.076,d,.038,.078,walnut)
        })
      })
      continue
    }
    // The easel stands free of the glass. The front legs are splayed.
    for(const s of [-1,1])r.bar([u+.42*s,.032,-.517],[u,.032+2.245,-.839],.031,oak)
    r.bar([u,0,-1.172],[u,1.909,-.768],.03,oak)
    box(u,.93,-.524,span+.138,.053,.117,oak)
    art(u,1.508,-.557,span,1.114,i+7)
    if(t>1.824){
      const u=x+side*t*.318
      if(i===0&&!portrait){
        box(u,.514,-.711,.46,1.028,.445,ivory)
        vase(r,u,1.034,-.706,.628,0x316168)
      }else sculpture(u,-.694,1.098,1.027)
    }
    if(t>3.397)plant(r,u-side*t*.261,0,-.67,.915,ink)
  }
  if(name==='Tunbridge Wells Art Society'){
    box(R-.284,.24,-1.327,.573,.48,1.138,ivory)
    vase(r,R-.286,.491,-1.316,.76,0x336167)
  }
  if(portrait){
    cabinet(r,0,0,B+1.321,w*.581,.876,.691,0x545858)
    chair(r,0,B+1.854,PI,0x333432)
    box(.41,1.191,B+1.325,.578,.422,.064,ink)
    box(.41,.966,B+1.326,.07,.179,.117,steel)
  }else{
    const x=w>7?-.96:.112
    fabric(r,x,0,B+1.847,min(w*.42,2.306),.44,.539,0x64483b)
    if(w>7)sculpture(1.63,B+1.477,.85,1.727)
  }
}
function bust(r,x,y,z,k,scale=1){
  const {turned,bar,cyl}=r
  const m=k%3?ivory:0x2a3033
  const t=scale
  turned(x,y,z,[[0,t*.074,.055*t],[.135*t,.118*t,.084*t],[.21*t,.158*t,.066*t],[.262*t,.063*t,.057*t],[.324*t,.058*t,.052*t]],m,11)
  const p=d=>[x+t*d*.091,y+t*(.086+.16*d*d),z+t*(.089-.034*d*d)]
  for(let j=-4;j<4;j++)bar(p(j/4),p((j+1)/4),.0057*t,k%2?brass:steel,4)
  cyl(x,y+t*.079,z+t*.096,.019*t,.038*t,[0x89ab9e,0x327887,ruby][k%3],6,1.6)
}
function hillsWindow(r,x,w){
  const {box,cyl,bar,plane,turned,lamp,h}=r
  const iron=0x222522
  // Black glazed terrarium near the end of the main window. A ridged
  // roof, raised finials and spider-like feet follow the shop journal.
  const u=x-w*.29,y=.641,z=-.437
  const a=.682,d=.29
  box(u,y+.049,z,2*a+.043,.099,2*d+.054,iron)
  for(const s of [-1,1]){
    for(let i=-2;i<=2;i++){
      const X=u+i*a*.5
      bar([X,y+.091,z+s*d],[X,y+.778,z+s*d],.011,iron)
      bar([X,y+.769,z+s*d],[X,y+1.088,z],.013,iron)
    }
    for(const v of [.184,.691,.777])box(u,y+v,z+s*d,a*2,.023,.027,iron)
    cyl(u+s*a,y+1.12,z,.016,.12,iron)
    cyl(u+s*a,y+1.191,z,.032,.032,brass)
    for(const k of [-1,1])box(u+s*a,y+.779,z+k*.147,.025,.027,.302,iron)
  }
  box(u,y+1.088,z,a*2+.081,.029,.039,iron)
  for(let i=-1;i<=1;i++){
    const top=y+.213+.117*(1-Math.abs(i))
    const x=u+.413*i
    box(x,(top+y)/2,z,.341,top-y,.354,i===0?iron:brass)
    bust(r,x,top,z,i+1,1.086)
  }
  plant(r,u+.524,y+.101,z+.101,.414,0x56402e)
  for(const [i,t] of [.054,.226,.395].entries()){
    const X=x+t*w,H=[.33,.604,.218][i]
    box(X,y+H/2,z,.499,H,.433,i%2?iron:0x887c66)
    if(i!==2)bust(r,X,y+H,z,i+2,1.328)
    else{
      cyl(X,y+H+.188,z,.011,.375,brass)
      box(X,y+H+.373,z,.327,.021,.023,brass)
      for(const s of [-1,1]){
        cyl(X+s*.123,y+H+.273,z,.006,.199,brass)
        turned(X+s*.123,y+H+.09,z,[[0,.012],[.066,.036],[.102,.013]],0x6aaca7)
      }
    }
    box(X,y+.057,-.144,.166,.093,.011,ivory)
  }
  lamp(u,y+1.289,z,.359)
  // Cut-metal hanging lantern, with a second pair of workbench shades.
  const X=.168,Z=-2.277
  bar([X,h,Z],[X,2.535,Z],.01,ink)
  turned(X,2.047,Z,[[-.157,.032],[-.097,.221],[.279,.221],[.501,.026]],0xffd491,8,'plain',5)
  for(let k=0;k<8;k++){
    const t=k*PI*.25,a=sin(t)*.23,b=cos(t)*.23
    bar([X+a,1.95,Z+b],[X+a,2.326,Z+b],.013,bronze)
    bar([X+a,2.326,Z+b],[X,2.571,Z],.014,bronze)
    bar([X+a,1.95,Z+b],[X,1.878,Z],.013,bronze)
  }
  for(const y of [1.949,2.014,2.269,2.331])cyl(X,y,Z,.238,.026,bronze)
  lamp(X,1.815,Z,1.39)
}
const bronze=0x604429
function jewellery(r){
  const {L,R,B,h,width:w,panel,box,plane,lamp,name,openings,place,number}=r
  const hills=number===21
  const rear=name==='The Diamond Setter'&&!number
  const maroon=number===43
  const cw=hills?w*.448:min(3.731,w*.695)
  const x=hills?.67:0
  cabinet(r,x,0,B+1.852,cw,.986,.61,hills?oak:panel,teak)
  const n=max(3,floor(cw/.45))
  row(x-cw/2+.103,x+cw/2-.103,n,(u,t,k)=>bust(r,u,1.012,B+1.793,k,.817))
  for(const s of [-1,1])r.cyl(x+s*(cw*.5-.073),1.191,B+2.13,.014,.396,brass)
  box(x,1.39,B+2.13,cw,.021,.026,brass)
  r.shade(x,B+1.852,cw,.683)
  spots(r,L+.191,R-.19,-.258,ceil(w/1.19))
  for(const [a,b] of openings)if(b-a>.34){
    const u=(a+b)/2,W=b-a,y=hills?.647:.621
    box(u,y/2,-.457,W-.022,y,.807,hills?0x47433d:panel)
    box(u,y-.022,-.457,W-.021,.061,.817,hills?0x575452:ivory)
    if(hills)hillsWindow(r,u,W)
    else{
      const count=max(2,floor(W/.452))
      row(a+.065,b-.065,count,(v,t,k)=>{
        const height=[.066,.212,.121,.389][k%4]
        const col=k%2?ivory:panel
        box(v,y+height/2,-.553,t*.801,height,.341,col)
        bust(r,v,y+height,-.527,k,.972)
        box(v,y+.041,-.253,t*.65,.081,.166,0x835654)
        const ring=j=>[v+.029*sin(j*.6283),y+.109+.029*cos(j*.6283),-.221]
        for(let j=0;j<10;j++)r.bar(ring(j),ring(j+1),.005,k%3?brass:steel,4)
        r.turned(v,y+.131,-.221,[[0,.006],[.016,.015],[.021,.011]],0xfff9ef,6,'plain',2.9)
        box(v,y+.036,-.137,.089,.054,.01,ivory)
      })
      if(rear)for(const s of [-1,1])pendant(r,u+.245*s*W,-.897,2.102,'glass')
    }
  }
  // Shallow display cases on the return walls, seen from the door.
  for(const s of [-1,1])if((s<0&&!hills)||(s>0&&!maroon)){
    place(s*(R-.09),0,-2.417,-s*PI/2,()=>{
      const span=rear?2.011:1.395
      box(0,1.603,.082,span,1.086,.162,hills?oak:panel,'grain')
      box(0,1.618,.168,span-.09,.996,.05,hills?0x4b4a46:0x232730)
      for(const y of [1.193,1.682]){
        box(0,y,.249,span-.071,.043,.235,hills?oak:walnut)
        row(-span*.42,span*.42,rear?5:3,(x,t,i)=>bust(r,x,y+.022,.263,1+i,.987))
        box(0,y+.386,.239,span-.101,.023,.082,ivory,'plain',2.953)
      }
      lamp(0,1.996,.421,.48)
    })
  }
  if(hills){
    const a=-1.59
    box(a,1.476,B+.246,1.847,h,.403,0x55534e)
    box(a,.505,B+.459,1.123,1,.076,ink)
    for(const s of [-1,1])box(a+s*.699,.589,B+.541,.206,1.141,.293,walnut)
    box(a,1.181,B+.529,1.812,.107,.41,walnut)
    box(a,.064,B+.616,1.805,.128,.556,umber)
    box(a,1.962,B+.461,1.171,1.292,.102,oak)
    plane(a,1.947,B+.516,1.026,1.131,white,'mirror')
    for(const s of [-1,1])plant(r,a+s*.676,1.239,B+.601,.384,brass)
    cabinet(r,1.089,0,B+.517,2.478,.911,.737,teak)
    shelf(r,1.139,1.02,B+.132,2.27,3,.372,.196,oak,(u,v,a,w,j)=>{
      for(let k=0;k<5;k++)box(u+(k-2)*.358,v+.093,a,.305,.186,.191,k%2?brass:teak)
    })
    for(const u of [.421,1.719])pendant(r,u,B+.855,2.374,'shade',1.211)
    place(L+.123,0,-2.47,PI/2,()=>picture(r,0,1.725,0,1.132,1.287,painting(4),oak))
  }else{
    const side=maroon?-.171:0
    const size=min(w-.551,5.691)
    cabinet(r,side,0,B+.325,size,.726,.405,panel,brass)
    shelf(r,side,.803,B+.146,size,2,.551,.252,panel,(u,v,a,d,j)=>{
      row(u-d/2,u+d/2,floor(d/.477),(x,t,k)=>bust(r,x,v,a,k+j,.995))
      box(u,v+.472,a+.101,d,.02,.066,ivory,'plain',3)
      lamp(u,v+.386,a+.147,.681)
    })
    plane(side,2.308,B+.126,size*.756,.242,white,sign(name.toUpperCase(),'#36322f'))
    spots(r,L+.313,R-.313,B+.941,ceil(w/1.274))
    if(maroon){
      box(R-.234,h*.5,-2.372,.468,h,2.861,walnut,'boards')
      box(R-.192,h*.5,-.547,.384,h,1.013,walnut,'boards')
      box(R-.165,h*.5,-.045,.324,h,.034,panel)
      place(R-.508,0,-1.642,-PI/2,()=>{
        shelf(r,0,.972,0,1.006,3,.373,.197,walnut,(u,y,z,w,i)=>{
          row(-.421,.421,7,(v,t,k)=>box(v,y+.143,z,.114,.277,.104,(i+k)%3?panel:teak))
        })
      })
      place(R-.496,0,-2.857,-PI/2,()=>picture(r,0,1.74,.01,.93,1.343,painting(4),brass))
    }
    if(rear)box(L+.088,h*.5,-3.318,.174,h,.414,panel)
  }
}
function gown(r,x,y,z,w,H,k,detail=true){
  const {turned,cyl,bar}=r
  const tone=[0xfff4d9,0xfffbef,0xebd9c2,0xf8e6d5][k%4]
  const ring=(t,f,d=f*.76,fold=.088)=>[t*H,f*w,d*w,fold]
  turned(x,y,z,[ring(0,.5),ring(.074,.477),ring(.361,.326),ring(.512,.221),
    ring(.639,.153),ring(.695,.141),ring(.793,.197),ring(.842,.188)],tone,detail?32:10)
  if(!detail)return
  turned(x,y,z,[ring(.83,.177,.139,.025),ring(.887,.185,.115,.012),ring(.909,.064,.064,0),
    ring(.961,.058,.053,0)],0xc49f7c,14)
  cyl(x,y+H*.96,z,.041,.024,brass)
  cyl(x,y+H*.984,z,.022,.061,walnut)
  for(const s of [-1,1]){
    bar([x+s*.128*w,y+H*.81,z+.076*w],[x+s*.14*w,y+H*.894,z],.013,ivory)
    bar([x+s*.124*w,y+H*.889,z+.012],[x,y+H*.817,z+.148*w],.005,white)
  }
  cyl(x,y+H*.691,z,w*.139,.051,k===0?brass:0xd4ba9b,16)
}
function bridal(r){
  const {B,L,R,h,box,bar,cyl,plane,lamp,place}=r
  spots(r,L+.163,R-.187,-.734,4)
  spots(r,L+.163,R-.187,B+.742,3)
  const x=-.551
  box(x,.137,-.614,2.42,.253,1.088,0xd1c0ac)
  for(const s of [-1,1]){
    const X=x+s*.566
    const y=s===1?.287:.34
    cyl(X,(.267+y)/2,-.598,.466,y-.267,ivory,20)
    gown(r,X,y,-.6,s===1?.839:1.054,s===1?1.982:1.895,s===1?1:0)
    lamp(X,2.236,-.548,.316)
  }
  for(const s of [-1,1]){
    const X=s*(R-.391)
    bar([X,2.116,-1.584],[X,2.116,B+.544],.021,brass,7)
    for(const z of [B+.55,-1.584])cyl(X,1.133,z,.021,2.228,brass)
    row(B+.691,-1.576,11,(z,t,k)=>{
      bar([X,2.114,z],[X,1.679,z],.007,oak,4)
      place(X,.197,z,PI*.5,()=>gown(r,0,0,0,.327,1.849,k,false))
    })
  }
  box(0,1.218,B+.096,1.563,2.326,.084,brass)
  plane(0,1.211,B+.141,1.463,2.221,ivory,'mirror')
  fabric(r,-.321,0,B+1.188,1.324,.467,.609,0xdeae9b)
  plane(1.145,.012,-.773,.989,1.422,white,sign('PANTILES BRIDE','#192543'),PI/2)
  pendant(r,.181,-2.582,2.438,'paper')
}

function salon(r){
  const {L,R,B,h,width:w,style,panel,accent,name,place,cyl,box,lamp,plane,shade,openings}=r
  const pale=name==='Natasha Hodges'
  const wood=pale?0x9c7852:0x483731
  const col=pale?0xd8b9a1:0x242327
  const count=pale?4:2
  spots(r,L+.237,R-.237,-1.153,ceil(w/1.73))
  row(L+.136,R-.136,count,(x,t,i)=>{
    // Lit mirror set over a floating worktop. A hydraulic chair in front.
    box(x,1.688,B+.131,t*.642,1.84,.109,wood)
    plane(x,1.715,B+.188,t*.581,1.724,ivory,'mirror')
    for(const s of [-1,1])box(x+s*t*.3,1.717,B+.192,.033,1.627,.033,ivory,'plain',4)
    box(x,.938,B+.431,t*.812,.096,.492,wood)
    for(let j=0;j<3;j++)cyl(x-.461+j*.118,1.081,B+.419,.046,.19,pale?white:0xbba781)
    lamp(x,2.437,B+.587,.89)
    const z=B+1.726
    place(x,0,z,PI+(i%2?.316:-.21),()=>{
      cyl(0,.044,0,.329,.056,steel,14)
      cyl(0,.285,0,.092,.525,steel)
      fabric(r,0,.492,0,.639,.154,.612,col)
      box(0,.808,-.266,.646,.47,.192,col)
      for(const s of [-1,1]){
        box(.333*s,.652,0,.066,.264,.43,steel)
        box(.334*s,.79,0,.073,.055,.447,col)
        r.bar([.21*s,.507,.137],[.21*s,.105,.578],.017,steel)
      }
      box(0,.119,.562,.459,.026,.091,steel)
      shade(0,0,.704,.591)
    })
  })
  for(const [a,b] of openings)if(b-a>.7){
    const x=(a+b)/2,w=b-a
    if(a>0){
      cabinet(r,x,0,-.559,w*.773,.768,.61,wood,ivory)
      cosmetics(r,x,.794,-.47,w*.714,0)
      cosmetics(r,x,1.011,-.762,w*.682,1)
      box(x,.896,-.756,w*.71,.226,.205,col)
      plane(x,1.718,-.102,min(w*.78,1.951),.31,white,sign(pale?'HAIR STUDIO':'TAW','#222321'))
    }else{
      fabric(r,x,0,-1.019,w*.78,.534,.713,col)
      box(x,.629,-1.334,w*.719,.565,.161,col)
      plant(r,a+.284,0,-.581,1.388,ivory)
    }
  }
  for(const s of [-1,1]){
    place(s*(R-.124),0,-2.237,-s*PI/2,()=>{
      picture(r,0,1.735,0,1.12,1.339,painting(4))
    })
  }
}
function cosmetics(r,x,y,z,w,j){
  const col=[0x315638,ivory,0xdfc092,0x888f94,0x954c35]
  row(x-w/2,x+w/2,max(2,floor(w/.152)),(u,t,i)=>{
    const h=.181+(1+cos(i*1.41+j))*.044
    r.cyl(u,y+h/2,z,.051,h,col[(floor(i/3)+j)%5],7)
    r.cyl(u,y+h,z,.037,.044,ink,7)
    r.plane(u,y+h*.5,z+.054,.082,.082,0xe4ceb1)
  })
}
function grocery(r){
  const {L,R,B,width:w,h,box,plane,lamp,place,cyl,turned,rnd,openings}=r
  const labels=['APPLES','ORANGES','PEARS','TOMATOES','LEMONS','PLUMS','EGGS','PEACHES']
  const colors=[0xb74a2b,0xf29329,0x92a856,0xd03f26,0xebd652,0x70415c,0xe0c398,0xeb8e5a]
  function tray(x,y,z,w,i,deep){
    const c=colors[i%colors.length]
    const tint=i%2?oak:0xbc9259
    box(x,y+.082,z,w,.16,.446,tint,'boards')
    for(const s of [-1,1])box(x+s*(w*.5-.018),y+.126,z,.031,.245,.45,tint)
    const n=deep?4:max(4,floor(w/.142))
    for(let j=0;j<(deep?1:2);j++)row(x-w*.5+.053,x+w*.5-.053,n,(u,t,k)=>{
      const h=.156+rnd()*.074
      turned(u,y+h,z+(j?-.076:.078),[[-.059,.033],[.011,.072],[.069,.036]],c,deep?4:6)
    })
    plane(x,y+.083,z+.227,w*.569,.121,ivory,sign(labels[i%8],'#253127'))
  }
  spots(r,L+.383,R-.383,B+.849,6)
  cabinet(r,0,0,B+.369,w-.319,.724,.641,green)
  shelf(r,0,.825,B+.132,w-.342,3,.457,.541,oak,(x,y,z,W,j)=>{
    row(x-W/2,x+W/2,8,(u,t,k)=>tray(u,y,z,t-.039,k+j*3,true))
  })
  cabinet(r,1.072,0,B+1.878,3.014,.985,.761,green)
  box(1.188,1.177,B+1.825,.561,.344,.301,steel)
  plane(0,2.588,B+.093,3.419,.376,white,sign('OLIVER GREENS','#193b2c'))
  for(const [a,b] of openings)if(b-a>.76){
    const x=(a+b)/2,w=b-a
    cabinet(r,x,0,-.722,w-.063,.617,1.161,green)
    for(let j=0;j<2;j++){
      if(j===1)box(x,.778,-1.011,w-.076,.33,.514,oak)
      row(a+.088,b-.088,5,(u,t,k)=>tray(u,.641+j*.313,-.424-j*.566,t-.035,k+j*4+(x>0?3:0),false))
    }
    for(let k=0;k<2;k++)pendant(r,x+(k-.5)*1.936,-.774,2.343,'shade')
  }
  for(const s of [-1,1]){
    plant(r,s*(R-.553),0,-2.124,1.426,green)
    place(s*(R-.139),0,B*.519,-s*PI/2,()=>chalk(r,0,1.773,0,1.305,1.21,'lunch'))
  }
}
function office(r){
  const {L,R,B,width:w,name,number,h,box,cyl,plane,place,openings,accent,panel}=r
  const agency=name==='Maddisons'
  if(agency){
    box(L+.226,h/2,-3.84,.454,h,.783,panel,'boards')
    box(L+.227,1.206,-3.437,.384,2.407,.034,oak)
  }
  const hotel=number===58
  spots(r,L+.269,R-.269,B+1.462,ceil(w/1.563))
  if(hotel){
    cabinet(r,-.448,0,B+1.832,w*.681,1.116,.884,walnut,oak)
    shelf(r,0,.983,B+.09,2.93,5,.208,.181,teak,(x,y,z,W,j)=>{
      row(x-W/2,x+W/2,9,(u,t,i)=>{
        box(u,y+.081,z,.028,.171,.194,walnut)
        if((i+j)%3!==1)box(u+t*.49,y+.064,z,.131,.103,.036,ivory)
        cyl(u-.106,y+.078,z+.121,.016,.053,brass)
      })
    })
    r.cyl(.67,1.172,B+2.094,.09,.041,brass)
    plane(-.468,.859,B+2.333,1.371,.176,white,sign('RECEPTION'))
    plane(0,2.493,B+.143,.501,.501,white,'clock')
    for(const s of [-1,1]){
      pendant(r,s*1.092-.348,B+1.788,2.271,'brass')
      plant(r,s*(R-.406),0,-1.059,1.632,walnut)
      fabric(r,s*(R-1.297),.086,-.835,.982,.446,.751,accent)
      box(s*(R-1.297),.714,-1.115,.941,.606,.24,accent)
    }
  }else{
    row(L+.286,R-.286,max(2,floor(w/2.5)),(x,t,k)=>{
      const z=B+(k%2?2.229:1.854)
      box(x,.779,z,t*.768,.078,.743,oak)
      for(const side of [-1,1])box(x+t*side*.334,.394,z,.09,.762,.666,panel)
      box(x,1.024,z,.063,.397,.107,steel)
      box(x,1.248,z,.596,.377,.071,ink)
      r.shade(x,z,t*.79,.803)
      chair(r,x,z-.663,0,ink)
      chair(r,x+.12,z+.694,PI-.257,accent)
      picture(r,x,1.755,B+.123,min(1.557,t*.764),.915,painting(k+2))
      cup(r,x-.473,.826,z-.111)
    })
    for(const [a,b] of openings)if(b-a>.45){
      const x=(a+b)/2,w=b-a
      if(agency){
        const count=max(2,floor(w/.446))
        row(a+.032,b-.032,count,(u,t,k)=>{
          for(const s of [-1,1])r.bar([u+s*t*.395,.318,-.228],[u+s*t*.395,h,-.228],.006,steel)
          for(let i=0;i<3;i++){
            const y=.666+i*.585
            box(u,y,-.21,t*.853,.531,.024,panel)
            plane(u,y,-.195,t*.81,.504,ivory,print((k+i)%6,true),0,100,1.612)
          }
        })
      }else{
        cabinet(r,x,0,-.451,w*.941,.707,.612,0xb7b4a5)
        for(const s of [-1,1])plant(r,x+w*.298*s,.727,-.454,.659,ivory)
      }
    }
  }
  place(R-.126,0,-2.281,-PI/2,()=>picture(r,0,1.884,0,1.127,1.043,painting(3)))
}
function bottlesAndBooks(r,x,y,z,w,j){
  const {style,box,cyl,plane,pick,rnd}=r
  const n=max(2,floor(w/(style==='books'?.117:.189)))
  const col=[0xa3533a,0x335b65,0x539175,0xba973b,0x933f5d,0x899a73,0x5e81a0]
  row(x-w/2,x+w/2,n,(u,t,i)=>{
    const colour=col[(j*2+floor(i*.5))%col.length]
    if(style==='books'){
      const H=.206+.131*rnd()
      box(u,y+H*.5,z,t-.004,H,.19,pick(col))
      box(u,y+.049,z+.096,t-.021,.022,.012,brass)
      box(u,y+H-.062,z+.096,t-.021,.011,.012,ivory)
    }else if(style==='sweets'){
      cyl(u,y+.118,z,.077,.235,colour,7)
      cyl(u,y+.252,z,.083,.041,j%2?ivory:brass,7)
      plane(u,y+.121,z+.083,.106,.076,ivory)
    }else{
      const k=style==='pharmacy'
      const H=.177+.075*rnd()
      box(u,y+H*.5,z,t-.017,H,.138,k?ivory:colour)
      box(u,y+H*.699,z+.072,t-.032,.047,.009,k?colour:ivory)
    }
  })
}
function retail(r){
  const {B,L,R,h,width:w,style,panel,name,box,plane,place,openings,level}=r
  const health=style==='pharmacy',papers=style==='news',books=style==='books'
  const sweet=style==='sweets',pet=style==='pet'
  const wood=health?0xe1e7de:sweet?0xbd927c:books?walnut:teak
  const side=pet?1.134:sweet?.563:0
  const n=books?6:4
  const x=-side*.48
  const span=w-.417-side
  const title=health?'DISPENSARY':pet?'LEADS & COLLARS':sweet?'SWEET FIFTEEN':books?'OLD BOOKS':'PAPERS & CARDS'
  spots(r,L+.27,R-.27-side,B+1.034,max(2,ceil(w/1.757)))
  cabinet(r,x,0,B+.362,span,books?.438:.759,.591,panel,wood)
  shelf(r,x,books?.539:.791,B+.147,span,n,books?.355:.392,.371,wood,
    (u,v,z,t,j)=>bottlesAndBooks(r,u,v,z,t,j))
  if(!books)plane(x,2.546,B+.174,min(2.37,w*.641),.241,white,sign(title,'#263439'))
  if(!books){
    const X=health?-.911:pet?-1.566:sweet?-1.161:.547
    cabinet(r,X,0,B+1.717,w*.415,.996,.733,panel,wood)
    box(X+.326,1.154,B+1.731,.411,.266,.231,ink)
  }
  if(side){
    // The diagonal party wall with the adjoining shop closes the back
    // corner. A bank of shelves follows its angle, keeping the stock clear.
    const X=R-side*.5
    place(X,0,B*.5,pet?.214:.105,()=>{
      box(0,h*.5,0,.202,h,-B*1.018,wood)
      place(-.116,0,0,-PI/2,()=>{
        shelf(r,0,.757,.012,3.628,4,.399,.261,wood,(u,y,z,t,j)=>bottlesAndBooks(r,u,y,z,t,j))
      })
    })
  }
  for(const [a,b] of openings)if(b-a>.546){
    const x=(a+b)/2,w=b-a
    if(health){
      cabinet(r,x,0,-.477,w-.059,.628,.664,panel,ivory)
      for(const s of [-1,1]){
        const u=x+s*w*.224
        box(u,.768,-.534,.762,.235,.331,ivory)
        cosmetics(r,u,.903,-.538,.749,1)
      }
      cosmetics(r,x,.661,-.246,w*.871,0)
      if(x<0){
        const c=0x71ec9a
        box(x,1.814,-.144,.136,.676,.074,c,'plain',2.8)
        box(x,1.814,-.149,.662,.129,.073,c,'plain',2.8)
      }
      spots(r,a,b,-.833,2)
    }else if(papers){
      box(x,.376,-.681,w-.076,.75,.971,walnut)
      for(let j=0;j<3;j++){
        const y=.572+j*.389,z=-.217-j*.252
        box(x,y-.21,z,w-.05,.451,.174,wood)
        const n=max(3,floor(w/.351))
        row(a+.083,b-.083,n,(u,t,k)=>{
          box(u,y+.163,z,t*.903,.342,.076,ivory)
          plane(u,y+.163,z+.042,t*.88,.338,white,print((k+j+(x>0?3:0))%6))
        })
      }
      pendant(r,x,-.62,2.251)
    }else if(books){
      const H=.763
      box(x,H*.5,-.347,w-.04,H,.681,wood)
      for(let i=0;i<4;i++)box(x-.152,H+.037+i*.074,-.341,.412,.072,.264,i%2?ivory:walnut)
      plant(r,x+.292,H,-.364,.598)
    }
  }
  if(pet||sweet)place(L+.14,0,-2.246,PI/2,()=>{
    for(const s of [-1,1])picture(r,s*.75,1.71,0,1.019,1.271,painting(s+2),brass)
  })
}

function vase(r,x,y,z,h,color){
  const {turned,cyl}=r
  turned(x,y,z,[[0,.158*h],[.109*h,.171*h],[.461*h,.291*h],[.657*h,.223*h],
    [.761*h,.092*h],[.956*h,.105*h],[h,.168*h]],color,12)
  for(const [t,s] of [[.097,.174],[.668,.221],[.962,.124]])cyl(x,y+t*h,z,s*h,.031*h,navy,12)
}
function antiques(r){
  const {B,L,R,width:w,panel,accent,box,plane,lamp,place,openings,style}=r
  const asian=style==='lacquer'
  const wood=asian?0x3b211b:0x673e2a
  const red=asian?0x872e20:0x72462a
  const c=asian?1.312:1.586
  for(const s of [-1,1]){
    const x=s*(R-c*.5-.226)
    cabinet(r,x,0,B+.527,c,.882,.719,red,wood)
    if(asian){
      box(x,1.617,B+.524,c,1.446,.666,wood,'boards')
      box(x,2.416,B+.524,c+.059,.156,.706,red)
      for(const k of [-1,1]){
        box(x+k*c*.241,1.598,B+.866,c*.463,1.333,.061,red,'boards')
        for(const y of [1.09,1.929])box(x+k*c*.433,y,B+.906,.109,.056,.029,brass)
        box(x+k*.066,1.613,B+.911,.117,.214,.026,brass)
      }
    }else{
      shelf(r,x,.914,B+.153,c,3,.441,.423,wood,(u,v,a,t,k)=>{
        row(u-t*.5,u+t*.5,4,(X,d,j)=>vase(r,X,v,a,.267+.114*r.rnd(),[ivory,0x88a591,0xb06f41][(k+j)%3]))
      })
    }
    place(s*(R-.138),0,-2.5,-s*PI/2,()=>picture(r,0,1.937,0,1.136,1.581,painting(asian?4:2),wood))
  }
  picture(r,0,1.822,B+.127,asian?1.231:2.422,1.414,painting(asian?5:3),wood)
  spots(r,L+.46,R-.46,B+1.084,3)
  cabinet(r,0,0,B+1.097,2.394,.776,.684,wood,red)
  vase(r,.61,.799,B+1.099,.725,ivory)
  plant(r,-.391,.799,B+1.139,.797,navy)
  for(const [a,b] of openings)if(b-a>.451){
    const x=(a+b)/2,t=b-a
    const W=min(1.627,t*.719)
    place(x,0,-.72,(x<0?1:-1)*.06,()=>{
      cabinet(r,0,0,0,W,.814,.673,x<0?wood:red,teak)
      if(x>0)plant(r,W*.277,.839,.012,.834,0xa26537)
      else vase(r,W*.244,.839,0,.662,0x6d9081)
      vase(r,-W*.228,.839,.091,.496,ivory)
      vase(r,.033,.839,.107,.346,0x7e989a)
    })
    if(t>2.12){
      const u=x+(x<0?-1:1)*t*.363
      chair(r,u,-1.259,x>0?-.43:.46,wood)
    }
    pendant(r,x,-1.137,2.183,asian?'lantern':'shade')
  }
}
function home(r){
  const {L,R,B,h,box,plane,place,lamp,width:w,openings}=r
  const blue=0x354d5b,cloth=0x78918b,rose=0x97735a
  // A high display dais follows the street rising behind this corner.
  const step=.436
  box(L+1.791,step*.5,B*.5-.589,3.614,step,-B-1.155,oak,'boards')
  box(L+1.742,.101,B*.5-.446,3.57,.201,-B-.902,teak,'boards')
  function sofa(x,y,z,t,color){
    place(x,y,z,0,()=>{
      box(0,.253,0,t,.214,.986,oak)
      for(const s of [-1,1]){
        for(const k of [-1,1])box(s*(t*.5-.15),.114,k*.324,.087,.228,.091,walnut)
        box(s*(t*.5-.06),.416,0,.107,.466,.964,oak)
      }
      row(-t*.5+.096,t*.5-.096,3,(u,d,i)=>{
        fabric(r,u,.314,.018,d,.174,.856,color)
        box(u,.724,-.399,d-.016,.647,.217,color)
      })
      for(const s of [-1,1])fabric(r,s*(t*.5-.449),.466,-.186,.568,.506,.289,s===1?ivory:0xdfa74e)
      r.shade(0,0,t,.95)
    })
  }
  sofa(L+1.661,step,B+1.154,2.61,blue)
  sofa(R-1.72,0,B+1.063,2.639,cloth)
  for(const s of [-1,1]){
    cabinet(r,s*1.479,0,B+.483,1.442,.644,.635,teak,oak)
    picture(r,s*1.459,1.741,B+.127,1.417,1.343,painting(s+9))
    vase(r,s*1.394,.664,B+.583,.536,ivory)
    pendant(r,s*1.374,-2.011,2.242,'paper')
    pendant(r,s*2.184,-1.541,2.421,'paper',.744)
    plant(r,s*(R-.556),s<0?step:0,-2.093,1.481,panelColor(s))
  }
  function panelColor(s){return s<0?ivory:teak}
  // This corner wraps a support of the neighbouring spring colonnade.
  box(3.75,h*.5,-.332,.521,h,.548,teak,'boards')
  box(3.75,.102,-.33,.856,.204,.632,walnut)
  box(3.75,h*.5,-.046,.416,h,.045,ivory)
  plane(3.75,1.382,-.02,.362,.467,white,sign('NEW','#254466'))
  for(const [a,b] of openings)if(b-a>1.9){
    const x=a<0?-2.987:2.151
    sofa(x,.276,-.624,2.33,a<0?cloth:rose)
    box(x,.117,-.639,2.661,.309,1.116,ivory)
    plane(x+.477,1.568,-.058,.856,.754,white,sign('SALE','#17315c'))
    pendant(r,x-.56,-.684,2.344,'paper')
  }
  cabinet(r,4.919,0,-.498,1.089,.821,.698,oak)
  plant(r,4.936,.845,-.474,.949,0x99967e)
  spots(r,L+.35,R-.351,B+1.523,6)
}
function bathroom(r){
  const {L,R,h,B,width:w,box,plane,place,cyl,bar}=r
  const navy=0x273a4b
  plane(0,1.412,B+.109,w-.111,2.814,white,'tiles',0,.463)
  const x=-1.451
  cabinet(r,x,0,B+.579,2.12,.743,.682,navy,ivory)
  box(x,1.795,B+.141,1.957,1.401,.054,navy)
  plane(x,1.794,B+.174,1.86,1.319,white,'mirror')
  for(const s of [-1,1]){
    r.turned(x+s*.473,.754,B+.603,[[0,.205,.134],[.131,.316,.19]],ivory)
    bar([x+s*.473,.752,B+.325],[x+s*.473,1.025,B+.325],.019,brass)
    bar([x+s*.473,1.025,B+.325],[x+s*.473,1.025,B+.511],.019,brass)
    box(x+s*1.09,1.818,B+.206,.041,.832,.058,ivory,'plain',3.519)
  }
  const u=1.611
  for(const s of [-1,1])cyl(u+s*1.131,1.233,B+1.751,.025,2.462,brass)
  box(u,2.464,B+1.746,2.277,.035,.045,brass)
  box(u,1.224,B+.44,.053,2.441,.051,brass)
  box(u,2.422,B+.754,.041,.033,.626,brass)
  cyl(u,2.353,B+1.076,.185,.036,brass,12)
  plant(r,1.315,0,-2.106,1.471,navy)
  spots(r,L+.379,R-.379,B+1.081,6)
}
export function shopRoom(parent,opts){
  const {name,number}=opts,style=theme(name,number)
  const level=name==='The Buzz'?.339:name==='Futon Company'?.244:name==='Imperial Pharmacy'?.352:
    name==='Framptons'?.449:number===7||number===9||name==='YiJu'?.224:
    name==='The Diamond Setter'&&!number?.392:name==='Catherine Hills'?.165:.132
  const r=roomMesh(parent,{...opts,style,level})
  ;[r.wall,r.panel,r.accent,r.flooring]=palette(r)
  roomShell(r)
  if(style==='bar')barRoom(r)
  else if(style==='cafe')cafe(r)
  else if(style==='dining')diningRoom(r)
  else if(style==='jewel')jewellery(r)
  else if(style==='art')gallery(r)
  else if(style==='bridal')bridal(r)
  else if(style==='hair')salon(r)
  else if(style==='office'||style==='hotel')office(r)
  else if(style==='market')grocery(r)
  else if(style==='home')home(r)
  else if(style==='bath')bathroom(r)
  else if(style==='antiques'||style==='lacquer')antiques(r)
  else retail(r)
  r.finish()
  // Retain the close-range dog mannequins, sweet jars and bathroom fittings
  // already fitted to these bespoke windows in architecture.js.
  return !['pet','sweets','bath'].includes(style)
}

// Shared fittings for the shopfronts around The Potteries.
export {cabinet,chair,fabric,pendant,picture,plant,spots,vase}
