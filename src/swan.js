// The three covered ways between the Upper Walk, Bath Square and London Road.
// Lengths and local heights follow the survey grid. References in data/geo/swan.md.
import * as T from 'three'
import {greyLady} from './greyLady.js'
import {textureFile,box,bar,cyl,group,place,mesh,buffers,paint,pbr,PI,lerp,cos,sin,random} from './core.js'
import {ground,hit} from './ground.js'
import {bollard,planter} from './furniture.js'
import {pavement} from './paving.js'
import {artwork,caption,plate,wallFrame,elevation,masonry,brick,render,blockStone,
  brass,zinc,iron,ivory,lead,pipe,cornice,pitched} from './masonry.js'

const black=paint(0x20201e,.55,.16),cream=paint(0xe4ddce,.67)
const glowing=new T.MeshStandardMaterial({color:0xffedba,emissive:0xffd19a})
glowing.userData.light='sconce'
const stone=pavement(blockStone.clone(),'stone_pavers',.72)
const plaza=pavement(pbr('brick_pavement_04',0xebd1c2,.47),'brick_pavement_04')
plaza.color.setRGB(1.86,1.39,1.2)
const sidewalk=pavement(pbr('asphalt_04',0x858587,.42),'asphalt_04')
const grass=pbr('gravelly_sand',0x789c48,.51)
grass.vertexColors=true

// In each passage, local negative Z points towards the Common. Windows,
// boards and vents face inward, standing clear of the underlying walls.
function passage(g,name,x,z,angle,w,d,top,bays){
  const q=place(g,group(),x,0,z,angle)
  q.name=name
  const left=wallFrame(q,-w/2,0,-w/2,-d)
  const right=wallFrame(q,w/2,-d,w/2,0)
  const point=(u,v)=>[x+u*cos(angle)+v*sin(angle),z-u*sin(angle)+v*cos(angle)]
  const floor=(u,v)=>ground(...point(u,v))
  for(const s of [-1,1]){
    const [a,b]=point(s*(w/2+.025),-d/2)
    hit(a,b,.28,d,angle)
    box(q,cream,s*(w/2-.038),top-.054,-d/2,.125,.14,d+.043)
    box(q,ivory,s*(w/2-.075),top-.028,-d/2,.111,.053,d+.069)
  }
  masonry(q,render,0,top+.172,-d/2,w+.53,.344,d+.085)
  for(let j=0;j<=bays;j++){
    const t=-j*d/bays
    for(const [h,r,b] of [[.027,.071,.356],[.071,.063,.294],[.155,.16,.241],[.24,.048,.268]])
      box(q,h===.155?cream:ivory,0,top-h,t,w+.026,r,b)
  }
  for(let j=1;j<=bays;j+=2){
    const v=-(j-.5)*d/bays
    box(q,iron,0,top-.065,v,.32,.143,.32)
    box(q,glowing,0,top-.157,v,.25,.052,.25)
    for(const a of [-1,1])for(const b of [-1,1])box(q,iron,a*.123,top-.152,v+b*.123,.01,.07,.01)
  }
  function end(build,depth,front){
    const [a,b]=point(0,-depth)
    hit(a,b,w,.022+front*2,angle,false)
    build(place(q,group(),0,floor(0,-depth),-depth))
  }
  return {q,left,right,floor,end}
}
const leaded=artwork(768,128,(ctx,w,h)=>{
  const rand=random(731)
  ctx.fillStyle='#211e1e';ctx.fillRect(0,0,w,h)
  for(let i=0;i<18;i++)for(let j=0;j<3;j++){
    const x=w*i/18+1,y=h*j/3+1
    const value=rand()
    ctx.fillStyle=j===1&&i%3===1?'#916727':value>.84?'#9da18c':value>.61?'#dfcd9a':'#bab291'
    ctx.fillRect(x,y,w/18-2.8,h/3-3.3)
    ctx.fillStyle='#ffe6be50'
    ctx.fillRect(x+1,y+1,w/18-6,2.6)
    ctx.fillStyle='#352a1c37';ctx.fillRect(x+1,y+37,w/18-5.5,2.9)
  }
})
leaded.roughness=.3;leaded.metalness=.16
leaded.emissive.set(0xffcd77);leaded.emissiveMap=leaded.map;leaded.emissiveIntensity=.29
const glazing=new T.MeshStandardMaterial({
  color:0x597078,roughness:.146,metalness:.57,envMapIntensity:1.19,
  transparent:true,opacity:.28,depthWrite:false
})
const displayMaps=new Map()
function display(g,image,offset,x,y,w,h){
  if(!displayMaps.has(image)){
    const map=textureFile('architecture/'+image+'.webp')
    const m=new T.MeshStandardMaterial({map,roughness:.32,metalness:.08,color:0x867663,
      emissive:0xffd6a3,emissiveMap:map,emissiveIntensity:.24})
    displayMaps.set(image,m)
  }
  const frame=new T.PlaneGeometry(w,h,6,6)
  const uv=frame.attributes.uv,shade=[]
  for(let i=0;i<uv.count;i++){
    const u=uv.getX(i)-.5,v=uv.getY(i)-.5
    const t=.94-.52*(u*2)**4-.31*(v*2)**4
    shade.push(t,t,t)
    uv.setXY(i,offset+u*.069*w,.49+v*.138*h)
  }
  frame.setAttribute('color',new T.Float32BufferAttribute(shade,3))
  mesh(g,frame,displayMaps.get(image),x,y,.009)
}
function bay(g,x,y,w,h,offset,image='decor_shop'){
  const b=place(g,group(),x,y,0)
  box(b,cream,0,(h-.1)/2,-.047,w,h+.061,.102)
  display(b,image,offset,0,h/2+.094,w-.056,h-.807)
  windowDress(b,image,w,h,offset)
  plate(b,glazing,0,h/2+.091,.172,w-.075,h-.806)
  plate(b,leaded,0,h-.154,.014,w-.061,.277)
  for(const s of [-1,1]){
    box(b,ivory,s*(w/2-.028),h/2,.093,.061,h,.183)
    box(b,cream,s*(w/2-.063),h/2,.152,.018,h,.046)
  }
  for(const a of [.493,h-.313,h])box(b,ivory,0,a,.091,w,.066,.188)
  box(b,cream,0,.474,.112,w+.036,.051,.206)
  box(b,lead,0,.022,.055,w,.201,.086)
  for(let j=0;j<3;j++){
    box(b,0xb4aaa0,w*((j+.5)/3-.5),.286,.015,w/3-.083,.241,.028)
    box(b,cream,w*((j+.5)/3-.5),.286,.036,w/3-.125,.204,.027)
  }
}
const cameraTicket=artwork(126,71,(ctx,w,h)=>{
  ctx.fillStyle='#f1eedf';ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#15355e';ctx.fillRect(0,0,w,27)
  ctx.textAlign='center';ctx.font='bold 19px Georgia'
  ctx.fillStyle='#fff';ctx.fillText('PANTILES',w/2,20)
  ctx.fillStyle='#403930';ctx.font='bold 15px Arial';ctx.fillText('CAMERAS',w/2,46)
  ctx.fillRect(37,56,52,2.7)
})
function windowDress(b,image,w,h,offset){
  // The hotel has curtains pulled back from the display. The flutes narrow
  // and fold more tightly at the brass tie before falling to the sill.
  if(image==='warm_restaurant'){
    const velvet=paint(0x802b2a,.76)
    velvet.side=T.DoubleSide
    for(const s of [-1,1]){
      const p=[],ix=[],uv=[]
      for(let j=0;j<=12;j++)for(let i=0;i<=24;i++){
        const v=j/12,t=i/24,r=.203+.611*(v-.275)**2+.121*Math.exp(-12*v)
        const z=.048+.022*sin(t*37.7+.45*sin(v*5.1))+.02*v
        p.push(s*(w/2-.037-r*t),.513+v*(h-.841),z);uv.push(t,v)
        const k=j*25+i
        if(i&&j)ix.push(k-26,k-1,k,k-26,k,k-25)
      }
      mesh(b,buffers(p,ix,uv),velvet)
      bar(b,0xb79757,[s*(w/2-.02),.925,.089],[s*(w/2-.269),1.097,.079],.021)
      bar(b,ivory,[s*w*.162,.505,.088],[s*w*.162,h-.288,.088],.023)
    }
    return
  }
  if(image==='comfy_cafe'){
    for(let i=0;i<3;i++){
      const x=w*(i-1)*.21
      const pot=paint(i===1?0x98594b:0xd3baa0,.61)
      cyl(b,pot,x,.566,.075,.051,.049,.071,10)
      cyl(b,pot,x,.636,.075,.05,.028,.076,10)
      cyl(b,pot,x,.69,.075,.026,.023,.033,10)
    }
    return
  }
  // Small bodies and lenses are visible in silhouette on two shelves of
  // the camera shop. All shelves share the same materials for batching.
  const gunmetal=paint(0x343333,.39,.32),silver=paint(0x8c8b88,.28,.56),glass=paint(0x152832,.134,.47)
  const rand=random(Math.round(offset*127))
  for(const y of [.746,1.297]){
    box(b,cream,0,y,.071,w-.155,.035,.136)
    for(let k=0;k<4;k++){
      const x=w*(k-1.5)*.219
      const body=place(b,group(),x,y+.018,.067,(rand()-.5)*.48)
      const finish=rand()>.54?silver:gunmetal
      if(rand()<.35){
        const l=.133+.09*rand()
        cyl(body,black,0,l/2,0,.055,.053,l,12)
        cyl(body,silver,0,.023,0,.058,.058,.016,12)
        cyl(body,0xa74a39,0,l-.037,0,.059,.059,.007,12)
        cyl(body,black,0,l,0,.056,.061,.034,12)
      }else{
        box(body,gunmetal,0,.044,0,.155,.088,.066)
        box(body,finish,0,.091,0,.157,.018,.057)
        box(body,finish,0,.111,0,.076,.023,.037)
        cyl(body,silver,-.053,.104,0,.014,.014,.014,8)
        cyl(body,black,0,.044,.057,.037,.042,.063,12).rotation.x=PI/2
        cyl(body,silver,0,.044,.084,.042,.042,.012,12).rotation.x=PI/2
        cyl(body,glass,0,.044,.091,.033,.033,.01,12).rotation.x=PI/2
      }
      plate(b,cameraTicket,x+.124,y+.044,.111,.091,.054).rotation.x=-.177
    }
  }
}

function nameplate(g,text,x,y,w,h){
  box(g,black,x,y,.022,w+.018,h+.018,.042)
  caption(g,text,x,y,.048,w,h,'#202120','#fbf3d9',{size:.855,track:.032})
}
function vent(g,x,y){
  box(g,black,x,y,.008,.198,.118,.025)
  for(let i=-2;i<=2;i++)box(g,lead,x,y+i*.019,.026,.181,.009,.021)
}

// Red brick to the east, the shop windows with leaded fanlights to the west.
function flatHouse(g){
  const w=1.838,L=13.67,H=4.911
  const {q,left,right,floor,end}=passage(g,'Flat House Passage',71.968,-6.656,-.126,w,L,H,6)
  elevation(right,brick,1.147,H+.1,[[2.191,2.196,1.513,2.138,'office'],[4.362,2.03,1.072,2.282,'service']],{scale:2.448})
  masonry(right,brick,L/2,3,-.28,L,3.946,.09)
  masonry(right,brick,L-.068,3.065,-.14,.188,3.566,.313)
  nameplate(right,['FLAT HOUSE','PASSAGE'],L-2.456,3.149,.862,.353)
  for(let i=0;i<6;i++){
    const u=(i+.5)*L/6,y=floor(0,-u)
    vent(right,L-u,y+.262)
    if(i%2===0)vent(right,L-u,H-.464)
    bay(left,u,y,L/6-.18,H-y-.277,.124+i*.049)
  }
  for(let i=0;i<=6;i++){
    const u=i*L/6
    masonry(left,brick,u,3.062,-.013,.216,3.904,.238)
    masonry(left,brick,u,floor(0,-u)+.282,.033,.229,.41,.207)
    box(left,cream,u,H-.19,.058,.295,.069,.171)
  }
  for(const side of [left,right]){
    box(side,ivory,L/2,H-.111,.064,L,.034,.095)
    box(side,cream,L/2,H-.141,.053,L,.022,.081)
  }
  const front=wallFrame(q,-w/2-.156,.055,w/2+.16,.055)
  elevation(front,render,H+.151,8.354,[[1.075,5.759,1.055,1.974]])
  masonry(q,render,0,6.7,-3.159,w+.557,3.295,5.9)
  box(q,lead,0,8.405,-3.05,w+.652,.132,6.53)
  cornice(front,8.301)
  const sewer=place(q,group(),-.553,1.559,-5.401)
  sewer.rotation.x=.047
  box(sewer,iron,0,0,0,.486,.035,.639)
  box(sewer,lead,0,.022,0,.438,.012,.591)
  for(let i=-8;i<=8;i++)box(sewer,iron,0,.03,.031*i,.377,.005,.012)
  pipe(right,.166,1.77,4.85)
  // The raised walk stops at z = −18. Extend the final paving bay
  // to the back of the footway, underneath the last pair of doorsteps.
  const paving=masonry(q,stone,0,1.844,-12.571,2.007,.133,2.905)
  paving.rotation.x=.048
  end(pavingWork,8.055,.164)
  for(const x of [-.615,.815])place(q,bollard(),x,2.13,-15.448)
}

function woods(g){
  const w=1.514,L=10.612,H=4.376
  const {q,left,right,floor,end}=passage(g,'Woods Passage',84.551,-3.154,-.291,w,L,H,5)
  for(const side of [left,right]){
    masonry(side,render,L/2,2.22,-.083,L,4.578,.172)
    const rise=side===left?1.156:-1.156
    const plinth=box(side,black,L/2,.911,.009,L+.107,.213,.033)
    plinth.rotation.z=Math.atan2(rise,L)
    box(side,cream,L/2,H-.184,.027,L,.049,.098)
  }
  for(const u of [1.258,3.528,5.799,8.121]){
    const y=floor(0,-u)
    bay(left,u,y,1.923,H-.284-y,.072+u*.024,'comfy_cafe')
  }
  nameplate(right,['WOODS','PASSAGE'],L-1.856,2.242,.712,.293)
  nameplate(left,['WOODS','PASSAGE'],L-1.126,2.978,.712,.293)
  pipe(right,6.99,.534,4.312,.057)
  for(let i=0;i<3;i++){
    const a=1.616+i*1.71
    const y=floor(0,a-L)
    box(right,lead,a,y+1.416,.035,1.366,1.607,.064)
    const p=place(right,group(),a,y+.692,.065)
    display(p,'art_studio',.531+i*.141,0,.715,1.261,1.506)
    box(p,ivory,0,1.485,.013,1.366,.048,.064)
    box(p,ivory,0,-.052,.013,1.379,.091,.121)
    for(const z of [-.617,0,.617])box(p,ivory,z,.738,.032,.048,1.53,.061)
  }
  end(chainedPlanters,9.213,.098)
  masonry(q,stone,0,1.365,-10.746,w+.109,.30,1.012)
  for(const x of [-.697,1.038])place(q,bollard(),x,1.532-x*.04,-12.283)
  box(q,cream,0,4.492,.034,w+.252,.246,.185)
  box(q,lead,0,4.67,.027,w+.372,.051,.248)
}
// One projecting bay of the hotel spans the passage. Above it the eaves,
// downpipe and sash lights continue across to the weatherboarded neighbour.
function swan(g){
  const w=2.664,L=6.65,H=6.097
  const {q,left,right,end}=passage(g,'Swan Passage',-20.3,-8.44,.0727,w,L,H,3)
  const face=wallFrame(q,-1.477,3.306,1.483,3.306)
  elevation(face,render,6.391,15.366,[
    [1.48,6.964,1.34,2.05],[1.48,10.104,1.34,1.58],[1.48,13.067,1.34,1.58]
  ])
  for(const h of [9.443,12.409])box(face,ivory,1.48,h,.022,2.936,.093,.104)
  for(const s of [-1,1]){
    for(const v of [.011,.082])box(q,cream,s*(1.426-v),10.91,3.38,.092,8.879,.139)
    masonry(q,render,s*1.417,10.901,-1.717,.116,9.009,9.961)
  }
  masonry(q,render,0,10.941,-1.93,2.948,9.123,9.532)
  pitched(q,-1.463,3.293,1.462,3.293,15.43,10.044,2.167)
  cornice(face,15.391)
  masonry(q,render,0,H+.206,1.621,2.978,.421,3.548)
  box(q,cream,0,H-.009,3.458,2.992,.108,.117)
  box(q,ivory,0,H+.344,3.424,2.983,.086,.261)
  caption(q,'The Tunbridge Wells Hotel',0,H+.168,3.425,2.73,.224,'#e6e2d9','#292a2a',{border:false,size:.952})
  for(let i=-2;i<=2;i++){
    cyl(q,iron,i*.537,H-.052,2.935,.061,.058,.099)
    cyl(q,glowing,i*.537,H-.108,2.935,.052,.052,.031)
  }
  for(const a of [left,right]){
    masonry(a,render,L/2,4.087,-.047,L,4.176,.098)
    box(a,lead,L/2,2.689,.036,L,.406,.084)
    box(a,cream,L/2,2.929,.046,L,.084,.103)
    box(a,cream,L/2,H-.215,.052,L,.103,.141)
  }
  bay(left,1.45,2.49,2.596,3.055,.82,'warm_restaurant')
  nameplate(left,['SWAN','PASSAGE'],3.896,4.189,.805,.374)
  nameplate(right,['SWAN','PASSAGE'],L-.939,4.189,.805,.374)
  for(const a of [1.591,3.388]){
    const p=place(right,group(),a,3.402,0)
    display(p,'comfy_cafe',.54+a*.044,0,.992,1.079,1.923)
    for(const x of [-.559,0,.559])box(p,ivory,x,.992,.048,.069,1.952,.082)
    for(const y of [.011,.914,1.95])box(p,ivory,0,y,.049,1.221,.067,.089)
    box(p,black,0,-.071,.066,1.273,.082,.169)
  }
  pipe(left,L-.138,2.51,H-.234)
  const sign=place(left,group(),5.413,4.557,.069)
  box(sign,black,0,0,0,.761,1.357,.092)
  caption(sign,'THE TUNBRIDGE WELLS HOTEL',0,.522,.056,.684,.12,'#242525','#e5d6b0',{border:false,size:.75})
  for(let i=0;i<2;i++)menuCard(sign,i)
  swanSteps(q)
  end(hotelGate,6.312,.117)
}
// At the walk limits the ironwork and temporary works meet the fronts
// of their collision volumes. Keep the sightline to the Common above them.
function hotelGate(g){
  const sphere=new T.SphereGeometry(1,14,9)
  const ring=new T.TorusGeometry(.052,.0085,6,17)
  const cap=x=>1.144+.151*cos(PI*x/1.277)
  for(const s of [-1,1]){
    const p=1.267*s
    box(g,iron,p,.733,0,.084,1.591,.089)
    for(const y of [.072,1.437,1.514])box(g,black,p,y,0,.11,.042,.111)
    mesh(g,sphere,iron,p,1.563,0).scale.set(.065,.065,.065)
    const a=.036,b=1.18
    for(const x of [a,b])box(g,iron,x*s,.689,0,.043,1.267,.05)
    for(const y of [.134,.98,1.214]){
      cyl(g,black,1.222*s,y,0,.023,.023,.121)
      box(g,iron,p,y,.048,.126,.061,.019)
      cyl(g,brass,p,y,.061,.009,.009,.016,8).rotation.x=PI/2
    }
    for(const y of [.11,.239])box(g,iron,(a+b)/2*s,y,0,b-a,.034,.039)
    // Nine cast rings between the lower rails. Short lengths of round
    // bar form two continuous bowed rails across the meeting stiles.
    for(let i=0;i<9;i++){
      const x=lerp(a,b,i/9),X=lerp(a,b,(i+1)/9)
      const h=cap(x),H=cap(X)
      mesh(g,ring,iron,(x+X)*s/2,.175,0)
      if(i){
        box(g,iron,x*s,(.227+h+.164)/2,0,.021,h+.164-.227,.021)
        cyl(g,iron,x*s,h+.16,0,.027,.023,.041,8)
        cyl(g,brass,x*s,h+.213,0,.022,.001,.075,6)
      }
      for(const offset of [0,.119])bar(g,iron,[x*s,h+offset,0],[X*s,H+offset,0],.018)
    }
    box(g,iron,.036*s,1.366,0,.044,.215,.053)
    mesh(g,sphere,brass,.036*s,1.496,0).scale.set(.031,.035,.031)
  }
  box(g,black,.088,.932,.018,.153,.209,.062)
  cyl(g,brass,.065,.963,.055,.031,.034,.027).rotation.x=PI/2
  bar(g,brass,[.061,.966,.094],[.185,.966,.094],.016)
  bar(g,brass,[.065,.966,.058],[.065,.966,.094],.017)
  cyl(g,brass,.065,.882,.057,.022,.022,.019).rotation.x=PI/2
  box(g,iron,.065,.882,.069,.005,.019,.008)
  box(g,iron,0,.159,.023,.072,.284,.032)
}

function chainedPlanters(g){
  for(const s of [-1,1]){
    const x=.516*s
    place(g,bollard(),x,-.021-s*.014,0).scale.set(1,1.22,1)
    for(const t of [.54,.916])cyl(g,brass,x,t,0,.079,.079,.021)
    const plant=place(g,planter({seed:s>0?181:135}),s*.336,.057-s*.012,-.546)
    plant.scale.setScalar(.917)
  }
  // Interlocking oval links alternate between two planes along each sag.
  const link=new T.TorusGeometry(.017,.004,5,11)
  for(const [height,drop] of [[.914,.167],[.537,.093]]){
    for(let i=0;i<29;i++){
      const t=i/14-1
      const o=mesh(g,link,iron,.441*t,height-drop*(1-t*t),0)
      o.scale.set(1.352,.719,1)
      o.rotation.order='ZXY'
      o.rotation.z=Math.atan2(2*t*drop,.441)
      o.rotation.x=i%2?1.873:.303
    }
  }
}
// Portable rail and a few loose paving flags show why the through route
// stops here, while preserving the view of the passage on its far side.
function pavingWork(g){
  const reflector=paint(0xb33b2f,.53),white=paint(0xe8e6db,.48)
  const sign=artwork(480,360,(ctx,w,h)=>{
    ctx.fillStyle='#f5f2e8';ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#c22b24'
    ctx.beginPath();ctx.roundRect(10,10,w-20,h-20,11);ctx.fill()
    ctx.fillStyle='#f5f2e8';ctx.textAlign='center';ctx.font='bold 81px Arial'
    ctx.fillText('FOOTPATH',w/2,140,429);ctx.fillText('CLOSED',w/2,271,401)
    const rand=random(141)
    for(let i=0;i<2500;i++){
      const u=rand(),v=rand()
      ctx.fillStyle=i%4?'#4b301728':'#ebd39a4b'
      ctx.fillRect(w*u,h*v,(.5+rand()**7*7)*(.36+v),1+rand()*2.1)
    }
  })
  for(const s of [-1,1]){
    const x=s*.597
    const foot=place(g,group(),x,-s*.017,0)
    foot.rotation.x=.048
    box(foot,black,0,.031,-.121,.173,.077,.539)
    box(foot,lead,0,.082,-.052,.128,.038,.302)
    for(let i=0;i<4;i++)box(foot,iron,0,.069,-.291+i*.107,.156,.018,.018)
    box(g,zinc,x,.583,0,.047,1.094,.054)
    box(g,iron,x,1.132,0,.051,.022,.059)
    bar(g,zinc,[x,.687,-.013],[x,.052,-.349],.021)
  }
  for(const y of [.202,.989]){
    box(g,zinc,0,y,.049,1.416,.154,.051)
    for(let i=-3;i<=3;i++)box(g,i%2?reflector:white,i*.198,y,.078,.198,.138,.009)
    for(const s of [-1,1])cyl(g,lead,s*.597,y,.087,.014,.014,.009,6).rotation.x=PI/2
  }
  for(const x of [-.25,.25])box(g,lead,x,.612,.029,.036,.743,.025)
  box(g,zinc,0,.661,.053,.61,.461,.025)
  plate(g,sign,0,.661,.071,.6,.45)
  for(const x of [-.251,.251])for(const y of [.471,.851])cyl(g,zinc,x,y,.076,.008,.008,.009,8).rotation.x=PI/2

  const orange=paint(0xee6836,.57)
  for(const [x,d] of [[-.512,1.054],[.37,3.231]]){
    const p=place(g,group(),x,d*.048-x*.024,-d,d*.356)
    box(p,black,0,.025,0,.331,.071,.331)
    for(const [a,b,m] of [[.054,.258,orange],[.258,.409,white],[.409,.551,orange]]){
      cyl(p,m,0,(a+b)/2,0,.136-.19*a,.136-.19*b,b-a,14)
    }
    cyl(p,iron,0,.552,0,.019,.019,.004,14)
  }
  const r=random(3621)
  for(let i=0;i<4;i++){
    const slab=masonry(g,stone,-.163,.128+i*.068,-2.036,.72,.066,.481)
    slab.rotation.y=.192+r()*.154
  }
  const panel=masonry(g,stone,-.604,.493,-3.336,.067,.696,.469)
  panel.rotation.z=.55
}

function menuCard(g,i){
  const m=artwork(174,622,(ctx,w,h)=>{
    ctx.fillStyle='#eee4ce';ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#45362c';ctx.font='italic 21px Georgia';ctx.textAlign='center'
    ctx.fillText(i?'Evening':'Lunch',w/2,39)
    const rand=random(119+i)
    for(let j=0;j<4;j++){
      const top=72+j*137
      ctx.fillStyle='#7e4937';ctx.fillRect(w/2-21,top,42,4)
      ctx.fillStyle='#584c43'
      for(let k=1;k<5;k++){
        ctx.fillRect(13,top+k*24,72+rand()*46,2.85)
        ctx.fillRect(148,top+k*24,15,2.85)
        ctx.fillStyle='#7b736b';ctx.fillRect(13,top+k*24+6,49+64*rand(),1.9)
        ctx.fillStyle='#584c43'
      }
    }
  })
  plate(g,m,i?.167:-.167,-.101,.051,.302,1.08)
}

// The walk ends inside the opening. Two flights rise behind
// the hotel from the low court to the common-side pavement, measured at
// roughly 2.9 m, 3.85 m and 5 m relative to the walk's model datum.
function swanSteps(q){
  const a=-4.084,b=1.236,start=-6.623,end=-17.741
  const west=wallFrame(q,a,start,a,end)
  elevation(west,render,2.319,11.86,[
    [2.551,3.831,1.433,1.947],[5.417,3.828,1.219,2.472,'solid','Hotel'],
    [9.103,5.263,1.855,2.252],[2.528,7.356,1.311,1.976],[5.601,7.356,1.311,1.976],
    [9.096,8.063,1.416,1.914]
  ])
  const east=wallFrame(q,b,end,b,start)
  elevation(east,render,2.339,13.531,[
    [1.545,5.154,1.308,2.283,'solid'],[4.497,5.124,1.009,1.931],[7.851,4.335,1.272,1.898],
    [1.553,8.524,1.351,1.972],[4.435,8.524,1.351,1.972],[7.857,8.524,1.351,1.972]
  ])
  // Front and copings return around both sides of the stair court.
  cornice(east,13.481);cornice(west,11.791)
  pitched(q,a,start,a,end,11.872,8.41,2.03)
  pitched(q,b,end,b,start,13.576,7.946,1.288)
  pipe(west,1.013,2.48,11.922);pipe(east,5.913,3.59,13.51)
  pipe(east,10.698,2.63,13.54)
  for(const [u,h] of [[4.022,4.588],[8.209,5.891]]){
    box(west,iron,u,h+.751,.071,.134,.437,.099)
    bar(west,iron,[u,h+.81,.071],[u,h+.81,.527],.025)
    cyl(west,glowing,u,h+.604,.477,.107,.126,.304,8)
    cyl(west,iron,u,h+.803,.477,.173,.061,.102,8)
    cyl(west,iron,u,h+.427,.477,.044,.135,.072,8)
  }
  const mid=(a+b)/2
  const slab=(y,d,D)=>{
    for(let j=0;j<4;j++){
      const dx=(b-a)/4,x=a+(j+.5)*dx
      masonry(q,stone,x,y-.194,-(d+D)/2,dx-.004,.388,D-d+.001)
      masonry(q,stone,x,y-.016,-d,dx-.004,.046,.044)
    }
  }
  slab(2.561,6.921,8.05)
  slab(3.822,10.346,13.544)
  slab(4.994,15.84,17.784)
  for(const [t,h,rise] of [[8.05,2.561,1.261],[13.544,3.822,1.172]]){
    for(let k=0;k<7;k++)slab(h+rise*(k+1)/7,t+k*.328,t+(k+1)*.328)
    for(const x of [a+.157,mid,b-.18]){
      const z=t-.071
      bar(q,iron,[x,h+.917,-z],[x,h+rise+.969,-z-2.488],.034)
      for(let j=0;j<3;j++){
        const k=j/2
        bar(q,iron,[x,h+rise*k-.1,-z-2.488*k],[x,h+.917+(rise+.052)*k,-z-2.488*k],.023)
      }
    }
  }
  for(const x of [a+.619,b-.633])place(q,planter({seed:141}),x,3.83,-11.138)
  for(const x of [a+.547,b-.588])place(q,bollard(),x,5.005,-17.174)
}
// The pavement outside the passages continues below the curbs on London
// Road. Long bands give the road its changing width, fall and grassy bank.
function road(g,a,b,center,height,front,join=false){
  const n=Math.ceil((b-a)*1.64)
  const band=(mat,f,h,r,y,scale=3.68)=>{
    const p=[],i=[],u=[],c=[]
    for(let j=0;j<=n;j++){
      const x=lerp(a,b,j/n)
      const z=f(x),Z=r(x),l=height(x)
      const grassBand=mat===grass
      const hill=t=>t<.5?0:sin(x*.4+t)*.19+sin(x*1.41+t*2)*.071
      p.push(x,l+h+hill(h),z,x,l+y+hill(y),Z)
      if(grassBand)for(const t of [h,y]){
        const value=.86+.27*cos(x*.83+t*2)*sin(x*.39)+.12*sin(x*5.71+t)
        c.push(value*(.81+.07*sin(x)),value,value*.81)
      }
      if(f===r)u.push(x/scale,(l+h)/scale,x/scale,(l+y)/scale)
      else u.push(x/scale,-z/scale,x/scale,-Z/scale)
      if(j)i.push(2*j-2,2*j,2*j+1,2*j-2,2*j+1,2*j-1)
    }
    if(join){
      // Match the tapered end of the road to the Nevill Street surface.
      for(const [distance,t] of [[f(b)-center(b),h],[r(b)-center(b),y]]){
        const phase=(distance+4.13)/8.31
        const [X,Y,Z]=distance>4.5?[110.33,.62,-6.102]:
          distance>4.18?[110+.085*(distance-4.18),.62,-8+distance-4.18]:
          distance>=-4.13?[116-6*phase,.505,-17+9*phase]:
          [116-(distance+4.13)*.28,.505+t,-17+distance+4.13]
        p.push(X,Y,Z);u.push(X/scale,-Z/scale)
        if(mat===grass)c.push(.72,.94,.8)
      }
      const k=2*n
      i.push(k,k+2,k+3,k,k+3,k+1)
    }
    mesh(g,buffers(p,i,u,null,c.length?c:null),mat)
  }
  const at=d=>x=>center(x)+d
  band(stone,front,-.235,front,.107,2.68)
  band(plaza,front,.107,at(4.428),.116,2.18)
  band(stone,at(4.428),.116,at(4.202),.11)
  band(stone,at(4.202),.11,at(4.18),-.014)
  band(sidewalk,at(4.18),-.014,at(0),.035)
  band(sidewalk,at(0),.035,at(-4.13),-.014)
  for(const t of [0,.145])band(paint(0xd4ac4c),at(3.991-t),-.006,at(3.902-t),-.006)
  band(stone,at(-4.13),-.014,at(-4.14),.071)
  band(stone,at(-4.14),.071,at(-4.33),.079)
  band(grass,at(-4.33),.079,at(-8.05),1.314,4.6)
  band(grass,at(-8.05),1.314,at(-10.3),1.889,4.6)
  band(plaza,at(-10.3),1.889,at(-11.528),1.946,3.05)
  band(grass,at(-11.528),1.946,at(-37.6),6.239,4.31)
  for(let i=a+2.45;i<b;i+=5.491){
    box(g,paint(0xe2d9c1),i,height(i)+.046,center(i),1.786,.017,.127,
      -Math.atan(center(i+.5)-center(i-.5)))
  }
}

export function upperLinks(g,plant){
  flatHouse(g)
  woods(g)
  swan(g)
  road(g,-41.44,4.61,x=>-39.92+Math.abs(x+21.8)*.166,x=>5.007-.008*(x+21.8),()=>-25.306)
  const east=x=>x<=74.04?-28.7+(x-74.04)*.2131:-28.7+(x-74.04)*.517
  road(g,54.08,97.2,east,x=>2.102-(x-72)*.042,
    // Follow the rear wall of Cadena House behind the two dining rooms.
    x=>x<65.4?-22.13+.12669*(x-54.08):x<67.1?lerp(-20.696,-19.887,(x-65.4)/1.7):
      x<79?-19.887:x<82.79?lerp(-19.887,-13.45,(x-79)/3.79):
      -13.45+.52*Math.max(0,x-89.7),true)
  for(const [x,z,y] of [[-30,-53,6.89],[-19,-51,6.05],[79,-41,3.586],[89,-38,3.876]]){
    plant(x,z,1.36,true).position.y=y
  }
  common(g,plant,east)
  greyLady(g,plant,road)
}

// Beyond the kerb the Common rises quickly. Use the existing lime texture
// for low sprays alongside the path and darker cover below the taller trees.
function common(g,plant,east){
  for(const [x,z,y,scale] of [[70,-45,3.8,.97],[75.1,-44,4.2,1.54],[84,-40,3.3,.85],
    [93.4,-33,3.019,1.05],[96,-31.5,3.223,.89],[101,-27,2.8,1.34],[106,-28,2.38,.95],
    [103,-39,4.679,1.43],[67,-41.7,3.483,.9],[-25.1,-53,6.547,1.2],
    [100.7,-31.05,3.3,1.12],[98.4,-36.5,3.76,1.17]]){
    plant(x,z,scale,true).position.y=y
  }
  const map=textureFile('trees/foliage.webp')
  const leaf=new T.MeshStandardMaterial({map,roughness:.95,alphaTest:.42,side:T.DoubleSide,vertexColors:true})
  const rand=random(1349)
  const p=[],idx=[],uv=[],c=[]
  function tuft(x,y,z,h){
    for(let i=0;i<23;i++){
      const angle=rand()*2*PI,d=rand()**.4*.6*h,w=(.13+rand()*.225)*h
      const X=x+d*cos(angle),Z=z+d*sin(angle)
      const tile=Math.floor(rand()*8),u=(tile%4)*.25,v=.75-Math.floor(tile/4)*.25
      const k=p.length/3
      for(const r of [0,1])for(const s of [-1,1]){
        const spread=.9*r+.1,f=.29+.68*r
        p.push(lerp(x,X,spread)-w*s*sin(angle),y+r*h*(.5+.51*rand()),lerp(z,Z,spread)+w*s*cos(angle))
        uv.push(u+.125+s*.119,v+.243*r)
        c.push(f*(.62+.38*rand()),f*(.82+.31*rand()),f*(.76+.37*rand()))
      }
      idx.push(k,k+1,k+2,k+1,k+3,k+2)
    }
  }
  for(let j=0;j<160;j++){
    const x=66+rand()*36,d=12.52+rand()*3.54
    tuft(x,3.722-.042*(x-72),east(x)-d,.92+rand()*2.71)
  }
  for(let j=0;j<42;j++){
    const x=84+rand()*13,d=5.4+rand()*2.03
    tuft(x,2.073+(d-4.36)*.315-.042*(x-72),east(x)-d,.33+rand()*.76)
  }
  mesh(g,buffers(p,idx,uv,null,c),leaf)
}
