// Stocked at real counter scale. The café photography shows cakes set on
// stands, an open wooden tray of pastries and cut tulips amongst the plates.
import * as T from 'three'
import {group,box,cyl,bar,mesh,buffers,paint,random,PI,sin,cos} from './core.js'
import {hattonsPoint,hattonsYaw} from './hattonsFloor.js'
import {exhibit} from './shopExhibits.js'
import {artwork} from './masonry.js'
import {turned,timber,elm} from './pubJoinery.js'
import {print,type,label} from './camerasGraphics.js'
import {part,oval,pin,padded,black,ink,walnut,oak,steel,paper,porcelain,porcelainGlass,clear,bronze} from './hattonsMaterials.js'

const sponge=paint(0xbc793a,.726),cream=paint(0xffedcc,.698),icing=paint(0xf8ead8,.474)
const jam=paint(0x9c141a,.383),ganache=paint(0x351912,.307)
const coffee=paint(0x9f5a28,.518),berry=paint(0xc71c32,.426),green=paint(0x52643b,.64)
const ring=new T.TorusGeometry(.031,.006,5,12)
function servingPlate(g,r,mat){
  const a=turned(g,mat,0,0,0,[[.001,.008],[.61,.008],[.62,.038],[.95,.123],
    [1,.156],[.967,.183],[.735,.078],[.001,.066]],18)
  a.scale.setScalar(r)
}
export function cup(g,x,y,z,colour=porcelain,latte=false){
  const q=part(g,x,y,z)
  turned(q,colour,0,0,0,[[.001,.001],[.027,.001],[.036,.009],[.044,.034],
    [.046,.089],[.041,.089],[.04,.019]],12)
  const ear=mesh(q,ring,colour,.044,.051,0)
  ear.scale.set(.751,.887,.999)
  if(latte){
    pin(q,coffee,0,.081,0,.042,.008)
    const foam=print(q,'hattons latte',0,.0854,0,.083,.083,112,112,(c,W)=>{
      c.translate(W/2,W/2)
      c.fillStyle='#d09255';c.beginPath();c.arc(0,0,55,0,2*PI);c.fill()
      c.strokeStyle='#ead6b8';c.lineWidth=2.5
      c.beginPath();c.arc(-1,0,48,.24,5.15);c.stroke()
      c.fillStyle='#f8edcf'
      for(let i=0;i<7;i++)for(const s of [-1,1]){
        c.beginPath();c.ellipse(s*(14-i),22-i*7,19-i*1.82,4.68,-s*.487,0,2*PI);c.fill()
      }
      c.beginPath();c.ellipse(0,-3,2.22,39,0,0,2*PI);c.fill()
    })
    foam.rotation.x=-PI/2
  }
  return q
}
export function saucer(g,x,y,z,angle=0){
  const q=part(g,x,y,z,angle)
  servingPlate(q,.083,porcelain)
  cup(q,0,.006,0,porcelain,true)
  bar(q,steel,[-.069,.017,.012],[-.038,.019,.073],.002,6)
  oval(q,steel,-.066,.017,.017,.007,.002,.012).rotation.y=.41
}
function utensil(q,x,z,fork){
  box(q,steel,x,.003,z,.011,.004,.145)
  if(fork){
    for(let k=-1;k<=1;k++)box(q,steel,x+k*.006,.006,z-.089,.003,.003,.038)
    box(q,steel,x,.006,z-.069,.017,.004,.008)
  }else box(q,steel,x+.003,.005,z-.061,.016,.004,.112)
}
export function lunch(g,x,y,z,rot,breakfast=true){
  const q=part(g,x,y,z,rot)
  servingPlate(q,.137,breakfast?porcelain:ink)
  const toast=padded(q,sponge,-.013,.023,.008,.16,.029,.111)
  toast.rotation.y=.36
  const r=random(breakfast?719:393)
  for(let k=0;k<12;k++){
    const t=r()*PI*2
    const o=oval(q,k%3?0x709240:0xabc260,.073*cos(t),.048+r()*.006,.041*sin(t),.028,.008,.014,true)
    o.rotation.set(.26+r()*.45,r()*2*PI,.51)
  }
  if(breakfast){
    for(const s of [-1,1]){
      oval(q,cream,.031*s,.065,.017*s,.041,.024,.032)
      oval(q,0xe9a442,.03*s,.083,.016*s,.02,.008,.018)
    }
    for(let k=0;k<3;k++)oval(q,0xbd4721,.075-.009*k,.047,.033-.022*k,.018,.014,.017)
  }else{
    for(let k=0;k<5;k++)oval(q,0xe98c5f,.081-.032*k,.065,.003,.026,.009,.039).rotation.y=.377
    for(let k=0;k<4;k++)oval(q,0x648244,.074-r()*.143,.074,.03-r()*.069,.009,.007,.008,true)
  }
  box(q,paper,.175,.003,0,.067,.005,.246)
  utensil(q,.163,0,true);utensil(q,.186,.012,false)
  saucer(q,-.203,0,-.03,PI-.475)
}
export function specials(g,x,y,z,angle=0){
  const q=part(g,x,y,z,angle)
  box(q,0x493730,0,.006,0,.166,.012,.232)
  const menu=print(q,'hattons lunch menu',0,.013,0,.147,.206,243,330,(c,w,h)=>{
    c.fillStyle='#f7f0de';c.fillRect(0,0,w,h)
    const fg='#28312f'
    type(c,'H A T T O N S',w/2,29,26,fg,w*.891,'Georgia')
    type(c,'ROYAL TUNBRIDGE WELLS',w/2,49,10,fg,w*.83)
    for(const [i,t] of ['BRUNCH','Granola & yoghurt    5.25','Avocado toast    8.75',
      'Poached eggs    6.50','Full breakfast    10.50','LUNCH','Minestrone    6.95',
      'Three cheese toastie    6.50','Tuna sandwich    5.50'].entries()){
      const title=i===0||i===5
      type(c,t,w*.5,77+i*27,18,title?'#a77d56':fg,w*.877,'Georgia',title?'bold':'normal')
    }
  })
  menu.rotation.x=-PI/2
  box(q,steel,0,.016,-.099,.061,.008,.013)
}
const leaf=buffers([0,0,0,-.018,.053,.006,-.01,.108,0,0,.15,.011,.024,.079,-.012],
  [0,4,1,1,4,2,2,4,3],[0,0,0,.4,0,.7,.5,1,1,.6])
const leafy=new T.MeshStandardMaterial({color:0x547232,roughness:.633,side:T.DoubleSide})
export function tulips(g,x,y,z,n,seed=1){
  const q=part(g,x,y,z),r=random(239+seed)
  const tall=n>=6
  const vase=tall?porcelainGlass:porcelain
  turned(q,vase,0,0,0,[[.001,.001],[.057,.001],[.061,.018],[.06,.129],
    [.048,.146],[.044,.158],[.045,.173],[.046,.177],[.038,.177]],11)
  for(let i=0;i<n;i++){
    const a=2*PI*i/n+.183*r(),h=.268+.082*r()+.041*(tall?1:0)
    const d=.045+r()*.066,u=d*cos(a),v=d*sin(a)
    bar(q,green,[u*.17,.117,v*.17],[u,h,v],.0038,5)
    for(let j=0;j<(i%2?1:2);j++){
      const o=mesh(q,leaf,leafy,u*.186,.124,v*.163,PI*.5-a+.577*j)
      o.rotation.order='YXZ';o.rotation.x=.516+r()*.674
      o.scale.set(1.06,1+r()*.282,.72)
    }
    const f=part(q,u,h,v,PI/2-a)
    f.rotation.order='YXZ';f.rotation.x=.218+r()*.511
    const tone=(i+seed)%5
    const colour=[0xc63833,0xe88a41,0xa02346,0xfff2cd,0xd1a731][tone]
    oval(f,colour,0,.015,0,.018,.027,.019,true)
    for(let k=0;k<3;k++){
      const p=part(f,0,0,0,k*PI*2/3)
      oval(p,colour,0,.018,.013,.015,.026,.01,true).rotation.x=.154
    }
  }
  return q
}
function pedestal(g,r,y){
  turned(g,porcelain,0,0,0,[[.017,.001],[.079,.001],[.076,.012],[.041,.023],
    [.022,y*.51],[.03,y-.025],[r,y-.008],[r+.003,y+.012],[r-.005,y+.014],
    [r-.017,y],[.001,y]],19)
}
// Flecks and air pockets at the scale of a few millimetres across each
// cut surface. The same crumb map and UV scale serve both flavours.
const crumb=artwork(512,72,(c,w,h)=>{
  const r=random(5512)
  const p=c.getImageData(0,0,w,h),a=p.data
  for(let j=0;j<w*h;j++){
    const x=j%w,y=j>>9
    const t=199+72*(r()-.41)+(sin(x*.078+y*.176)+cos(x*.18-y*.385))*9
    const k=r()<.033?.53:1
    a[4*j]=t*k;a[4*j+1]=t*k*.967;a[4*j+2]=t*k*.873;a[4*j+3]=255
  }
  c.putImageData(p,0,0)
},true)
crumb.roughness=.792
const baked=(()=>{
  const geom=new T.CylinderGeometry(.138,.139,.041,43,4)
  const p=geom.attributes.position,c=[]
  for(let j=0;j<p.count;j++){
    const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
    const a=Math.atan2(z,x),r=1+.011*cos(a*11)+.009*sin(a*17+y*27)
    const f=1.18-.269*Math.abs(y/.021)+.132*cos(a*17+y*23)
    p.setXYZ(j,x*r,y+.00184*sin(a*7),z*r)
    c.push(f,f,f)
  }
  geom.setAttribute('color',new T.Float32BufferAttribute(c,3))
  return geom
})()
const victoria=crumb.clone(),cocoa=crumb.clone()
victoria.color.set(0xf2a45d)
cocoa.color.set(0x6c3728)
function gateau(g,y,k){
  const raspberry=k===0
  const layer=raspberry?cocoa:victoria
  for(let j=0;j<3;j++){
    mesh(g,baked,layer,0,y+.02+.05*j,0,.69*j)
    if(j!==2){
      cyl(g,cream,0,y+.044+.05*j,0,.138,.139,.013,22)
      cyl(g,jam,0,y+.05+.05*j,0,.14,.14,.004,22)
    }
  }
  cyl(g,raspberry?ganache:icing,0,y+.143,0,.141,.139,.016,24)
  const r=random(512+k)
  for(let j=0;j<(raspberry?23:12);j++){
    const a=j*2.399
    const d=raspberry?.028*Math.sqrt(j):.109
    const x=cos(a)*d,z=sin(a)*d
    oval(g,raspberry?berry:cream,x,y+.163,z,.019,.017,.019,true)
    if(raspberry){
      for(let i=0;i<4;i++)oval(g,r()>.5?0xc82a35:0xa11428,x+.008*cos(i*PI/2),
        y+.175,z+.008*sin(i*PI/2),.006,.005,.006,true)
    }else oval(g,j%2?berry:0x3f354e,x,y+.175,z,.011,.014,.011,true)
  }
}
const pastry=(()=>{
  const p=[],i=[],uv=[],color=[]
  for(let j=0;j<=22;j++){
    const u=j/22,a=(u-.5)*2.49
    const radius=.006+.028*sin(u*PI)**.85*(j%3===0?.82:1.077)
    for(let k=0;k<=7;k++){
      const phi=k/7*2*PI,d=.074+radius*cos(phi),y=radius*sin(phi)
      const t=p.length/3
      p.push(d*sin(a),.031+y,.048-d*cos(a))
      uv.push(u,k/7)
      const tone=(.71+.226*cos(phi))*(j%3===0?.762:1)
      color.push(tone,tone*.445,tone*.149)
      if(j&&k)i.push(t-9,t-8,t-1,t-1,t-8,t)
    }
  }
  return buffers(p,i,uv,null,color)
})()
function woodenTray(g){
  timber(g,elm,0,.017,0,.466,.034,.306)
  for(const s of [-1,1]){
    timber(g,elm,.226*s,.05,0,.018,.105,.312)
    timber(g,elm,0,.046,.153*s,.449,.089,.018)
    for(const t of [-1,1])pin(g,black,.204*s,.065,.163*t,.004,.006,true)
  }
  for(let j=0;j<6;j++){
    const p=mesh(g, pastry,0xffffff,(j%2-.5)*.195,.036+Math.floor(j/2)*.016,
      (Math.floor(j/2)-1)*.078,.138*sin(j*7.82))
    p.rotation.x=-.169
  }
}
const glazed=paint(0xf6ead7,.416)
function cakeCover(stand,y){
  const dome=group()
  turned(dome,clear,0,0,0,[[.165,0],[.171,.005],[.169,.011],[.166,.154],
    [.157,.194],[.129,.218],[.078,.236],[.025,.244],[0,.244]],32)
  turned(dome,bronze,0,0,0,[[0,.241],[.038,.241],[.034,.247],[.011,.251],
    [.011,.267],[.024,.277],[.022,.289],[0,.295]],18)
  mesh(dome,new T.TorusGeometry(.166,.004,6,40),bronze,0,.006,0).rotation.x=PI/2
  dome.position.y=y
  exhibit(stand,dome,{
    map:['Lift the cake dome',...hattonsPoint(-.195,-6.96),hattonsYaw+PI/2,-.214,'Hattons'],
    point:[0,y+.167,0],radius:.32,reach:2,duration:2.6,
    sound({tone}){
      for(const t of [0,2.53]){
        tone(t,1220,1220,.43,.046)
        tone(t,2094,2094,.32,.025)
        tone(t,339,165,.08,.08)
      }
    },
    move(t,reverse,reduce){
      const lift=reduce?Number(t<2.54):T.MathUtils.smoothstep(t,0,.64)*(1-T.MathUtils.smoothstep(t,1.87,2.54))
      dome.position.y=y+.377*lift
      dome.position.x=.189*lift**3
      dome.rotation.z=-.19*lift**3
    }
  })
}
export function bakery(q){
  const r=random(212)
  for(const [j,a] of [[0,[-.683,.026,.104]],[1,[.718,-.056,.143]]]){
    const p=part(q,a[0],0,a[1]);pedestal(p,.176,a[2]);gateau(p,a[2],j)
    if(j===1)cakeCover(p,a[2])
  }
  const slice=part(q,-.027,0,.048,.188)
  pedestal(slice,.157,.076)
  for(let k=0;k<4;k++){
    padded(slice,sponge,0,.121,(k-1.5)*.051,.154,.099,.049)
    padded(slice,glazed,0,.17,(k-1.5)*.051,.138,.017,.048)
    for(let j=0;j<3;j++)oval(slice,0xf3d482,r()*.113-.053,.181,(k-1.5)*.051,.008,.005,.005,true)
  }
  const boxOfPastries=part(q,-1.363,.037,-.025,.242)
  timber(q,elm,-1.395,.027,-.143,.372,.054,.04,.242)
  timber(q,elm,-1.333,.007,.094,.372,.014,.035,.242)
  boxOfPastries.rotation.x=.173
  woodenTray(boxOfPastries)
  const muffinStand=part(q,1.255,0,-.018)
  pedestal(muffinStand,.165,.063)
  for(let j=0;j<4;j++){
    const x=1.255+(j%2-.5)*.121,v=(Math.floor(j/2)-.5)*.121-.018
    pin(q,0x955128,x,.098,v,.041,.069)
    oval(q,0xa0592c,x,.139,v,.055,.039,.055)
    for(let k=0;k<6;k++)oval(q,ganache,x+.034*sin(k*2.384),.166,v+.034*cos(k*2.384),.007,.006,.008,true)
  }
  // A matching pair of covered sweet jars and a pot of cake forks on
  // the back edge leave the front strip clear for the handwritten tickets.
  for(let j=0;j<2;j++){
    const jar=part(q,.958+j*.193,0,-.329)
    pin(jar,porcelainGlass,0,.093,0,.082,.186)
    pin(jar,oak,0,.188,0,.087,.023)
    oval(jar,walnut,0,.209,0,.023,.019,.023,true)
    label(jar,j?'COCOA':'SUGAR',0,.087,.083,.111,.043,'#efe6ce','#352821','bold','Georgia',45)
  }
  const forks=part(q,-1.005,0,-.32)
  pin(forks,porcelain,0,.058,0,.059,.115)
  for(let j=0;j<7;j++){
    const f=part(forks,.021*cos(j*1.31),.108,.023*sin(j*1.31),j*1.72)
    f.rotation.z=.172*sin(j*2.07)
    box(f,steel,0,.011,0,.007,.115,.004)
    box(f,steel,0,.068,0,.017,.007,.006)
    for(let i=-1;i<=1;i++)box(f,steel,i*.007,.089,0,.003,.041,.005)
  }
  tulips(q,-.357,0,-.117,7,1)
  tulips(q,.36,0,-.077,7,5)
  for(const [j,t] of ['Butter croissant','Chocolate raspberry','Lemon drizzle','Victoria sponge','Chocolate muffin'].entries()){
    const a=part(q,(j-2)*.651,0,.338)
    timber(a,elm,0,.014,0,.183,.027,.061)
    const f=part(a,0,.057,0)
    f.rotation.x=-.323
    box(f,ink,0,0,0,.164,.079,.012)
    label(f,t,0,.001,.007,.152,.047,null,'#f4ead6','italic','Georgia',52)
  }
}
