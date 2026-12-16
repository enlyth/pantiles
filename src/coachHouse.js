import * as T from 'three'
import {place,group,box,mesh,bar,cyl,paint,pbr,buffers,PI,cos,sin,lerp,random} from './core.js'
import {ground,disc,hit} from './ground.js'
import {planter,menu} from './furniture.js'
import {ivory,dark,iron,lead,brass,zinc,brick,render,honey,wallTile,roofTile,blockStone,masonry,
        wallFrame,elevation,slabRoof,pitched,pipe,stack,cornice,caption,plate,artwork} from './masonry.js'
import {streetName,lampBracket} from './mewsDetails.js'

const blue=paint(0x3e6086,.49),windowMat=paint(0x475968,.108,.39),rebate=paint(0x292d34,.62)
const opening=paint(0x333b42,.14,.23)
const cladding=paint(0xe8e3d6,.69)
function boarded(q,x,y,z,width,height){
  const count=Math.ceil(height/.151)
  for(let j=0;j<count;j++){
    box(q,j%4===1?0xe4e0d5:cladding,x,y+height*(j+.5)/count,z,width,height/count-.003,.054).rotation.x=-.096
  }
}
function arch(q,x,y,z,r,withBricks=true,n=2){
  const o=place(q,group(),x,y,z)
  const geo=new T.CircleGeometry(r,32,0,PI)
  mesh(o,geo,opening)
  mesh(o,new T.TorusGeometry(r,.035,6,24,PI),ivory,0,0,.036)
  if(withBricks){
    const num=Math.ceil(PI*r/.077)
    for(let i=0;i<num;i++){
      const a=(i+.5)*PI/num,R=r+.134
      const e=box(o,[0x9c4f33,0xa55134,0x90402c,0xa95538,0xb35739][i%5],R*cos(a),R*sin(a),.009,.189,PI*R/num-.005,.084)
      e.rotation.z=a
    }
  }
  for(let i=1;i<n;i++){
    const u=r*(2*i/n-1),h=Math.sqrt(r*r-u*u)
    box(o,ivory,u,h/2,.042,.048,h,.053)
  }
  box(o,ivory,0,0,.041,2*r+.072,.064,.081)
}
const face=artwork(512,512,(c,w,h)=>{
  c.translate(w/2,h/2)
  c.fillStyle='#212328';c.fillRect(-256,-256,512,512)
  c.strokeStyle='#bf9751';c.lineWidth=8;c.beginPath();c.arc(0,0,244,0,PI*2);c.stroke()
  c.fillStyle='#f0cd77';c.font='bold 56px Georgia';c.textBaseline='middle';c.textAlign='center'
  for(let i=0;i<60;i++){
    if(i%5===0)c.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-184,88)
    c.fillRect(-2,-233,4,i%5===0?14:8);c.rotate(PI/30)
  }
  for(const [a,len] of [[-PI/3,122],[PI/3.6,163]]){
    c.save();c.rotate(a);c.beginPath();c.moveTo(-10,34);c.lineTo(-6,-len*.8)
    c.lineTo(-13,-len*.8);c.lineTo(0,-len);c.lineTo(13,-len*.8);c.lineTo(6,-len*.8);c.lineTo(10,34)
    c.closePath();c.fill();c.restore()
  }
  c.beginPath();c.arc(0,0,18,0,PI*2);c.fill()
})
function turret(p){
  const q=place(p,group(),4.78,7.838,-1.331)
  box(q,lead,0,.054,0,1.133,.685,1.23)
  box(q,ivory,0,1.001,0,1.031,1.209,1.015)
  for(let i=0;i<4;i++){
    const f=place(q,group(),0,0,0,i*PI/2)
    boarded(f,0,.438,.514,1.043,1.166)
    for(const s of [-1,1])box(f,ivory,s*.496,1.001,.549,.062,1.159,.054)
    if(i%2===0){
      cyl(f,iron,0,1.002,.575,.428,.428,.077,40).rotation.x=PI/2
      mesh(f,new T.CircleGeometry(.409,40),face,0,1.002,.618)
    }
  }
  box(q,ivory,0,1.627,0,1.217,.121,1.217)
  // Swept zinc cap. The upper four hips meet beneath the weather vane.
  const dims=[[.709,1.683],[.388,1.791],[.178,1.953],[.069,2.19]]
  for(let i=0;i<3;i++){
    const [r,a]=dims[i],[R,b]=dims[i+1]
    cyl(q,paint(0x698887,.43,.38),0,(a+b)/2,0,r*1.414,R*1.414,b-a,4).rotation.y=PI*.25
    for(const k of [-1,1])for(const j of [-1,1])
      bar(q,lead,[k*r,a,j*r],[k*R,b,j*R],.017,6)
  }
  bar(q,iron,[0,2.154,0],[0,2.943,0],.017)
  bar(q,brass,[-.464,2.616,0],[.484,2.616,0],.015)
  cyl(q,brass,.497,2.616,0,.064,0,.13,4).rotation.z=-PI/2
  mesh(q,new T.SphereGeometry(.066,8,6),brass,0,2.856,0)
  for(const s of [-1,1])box(q,brass,-.414,2.616+s*.046,0,.187,.062,.018).rotation.z=-s*.394
}
function roundel(q,x,y,z,text){
  cyl(q,0x182e44,x,y,z,.33,.33,.062,32).rotation.x=PI/2
  caption(q,text,x,y,z+.034,.419,.441,'#182e44','#eeede3',{style:'italic bold',size:.971,border:false})
}
function gable(g){
  const q=wallFrame(g,.61,74.765,-9.055,74.58,true)
  const size=q.len,m=size/2,base=.741,head=3.215
  // Brick piers, sliding stable doors and weatherboards on three bays.
  masonry(q,brick,m,2.619,-.348,size,5.12,.456)
  const spans=[[.231,2.917],[3.313,6.35],[6.746,size-.231]]
  for(const [i,[l,r]] of spans.entries()){
    const x=(l+r)/2,w=r-l
    boarded(q,x,head,-.038,w,5.936-head)
    for(let j=0;j<4;j++){
      const u=l+w*(j+.5)/4,bay=w/4
      box(q,blue,u,(head+base)/2,-.024,bay-.005,head-base,.114)
      for(let k=0;k<6;k++)box(q,0x405e7b,u+bay*((k+.5)/6-.5),base+.468,.044,.006,.88,.028)
      box(q,rebate,u,base+1.586,.036,bay-.134,1.191,.046)
      plate(q,windowMat,u,base+1.582,.06,bay-.208,1.116)
      if(j%3===0){
        for(const y of [base+.696,base+.929])box(q,zinc,u+bay*.301,y,.101,.043,.052,.129)
        bar(q,zinc,[u+bay*.301,base+.696,.174],[u+bay*.301,base+.929,.174],.021)
      }
    }
    box(q,lead,x,head-.029,.057,w,.093,.112)
    masonry(q,blockStone,x,base-.044,.051,w,.158,.254)
    const rArch=i===1?1.345:.663
    arch(q,x,i===1?5.453:4.918,.054,rArch,i===1,i===1?4:2)
    if(i!==2)roundel(q,x,4.23,.095,'S')
    if(i!==0)caption(q,i===1?'SUSSEX MEWS':'THE PANTILES',x,3.728,.049,1.802,.424,'#334659','#dedfd6',{track:.059,border:false,size:.64})
  }
  for(const [x,w] of [[.096,.352],[3.12,.408],[6.546,.408],[size-.096,.352]]){
    const h=5.981+1.828*(1-Math.abs(x-m)/m)
    masonry(q,brick,x,(h+.35)/2,.039,w,h-.35,.392)
  }
  for(const side of [-1,1]){
    for(let j=0;j<14;j++){
      const y=5.926+.147*j,w=Math.max(.04,(7.994-y)*2.39)
      box(q,cladding,m+side*w/2,y,-.038,w,.144,.056).rotation.x=-.083
    }
    const a=[side>0?-.23:size+.23,5.874,.403],b=[m,7.981,.403]
    const o=box(q,ivory,(a[0]+m)/2,6.926,.403,Math.hypot(m-a[0],2.107)+.079,.234,.182)
    o.rotation.z=side*Math.atan2(2.107,m+.23)
  }
  lampBracket(q,3.117,4.046,.293)
  const roof=pitched(g,-9.063,74.316,-9.285,85.925,5.821,9.724,2.056,roofTile,true)
  // The inner ends of the main roof are closed by timber and the shop's wall.
  for(const x of [.567,-9.066]){
    const f=x<0?wallFrame(g,x,74.654,x-.242,85.76,true):wallFrame(g,x-.242,85.76,x,74.654,true)
    elevation(f,brick,-.461,5.881,[])
  }
  turret(q)
  for(const [x,z] of [[-2.355,74.273],[-8.789,74.146]]){
    place(g,planter({seed:67}),x,ground(x,z),z)
    disc(x,z,.323)
  }
  place(g,menu({seed:13}),-1.662,73.783,PI+.173)
  disc(-1.662,73.783,.311)
}
function lowStable(g,x,z,X,Z,y,roof,step,pattern){
  const q=wallFrame(g,x,z,X,Z,true)
  const h=roof-y,w=q.len,unit=w/pattern.length
  masonry(q,brick,w/2,y+h/2-.395,-.242,w,h+.83,.413)
  const windows=[]
  for(let j=0;j<pattern.length;j++){
    const u=(j+.5)*unit,c=pattern[j],b=y+.036
    if(c==='D'){
      box(q,ivory,u,b+1.166,.026,1.19,2.325,.17)
      box(q,blue,u,b+1.118,.116,1.065,2.222,.024)
      for(let k=0;k<12;k++)box(q,0x405e77,u+(k-5.5)*.087,b+1.128,.131,.006,2.176,.004)
      box(q,iron,u-.372,b+1.149,.16,.041,.17,.023)
      box(q,zinc,u-.333,b+1.165,.192,.106,.031,.071)
      for(let k=0;k<17;k++)box(q,[0x94452e,0xb55a39,0x8f533a][k%3],u+(k-8)*.073,b+2.431,.048,.065,.186,.176)
      masonry(q,blockStone,u,b-.028,.141,1.203,.204,.323)
    }else if(c==='W'){
      const width=.877
      const h0=b+.786
      box(q,ivory,u,h0+.546,.011,width,1.093,.114)
      plate(q,opening,u,h0+.522,.081,width-.127,.947)
      arch(q,u,h0+1.072,.054,width*.5-.033,true,4)
      for(const a of [-1,0,1])box(q,ivory,u+a*.179,h0+.539,.11,.018,1.044,.022)
      box(q,ivory,u,h0+1.045,.112,.884,.055,.062)
      masonry(q,brick,u,h0-.049,.046,1.048,.117,.285)
    }else if(c==='S')streetName(q,u,b+1.91,.008)
  }
  for(let i=0;i<w;i+=.433)box(q,lead,i,roof-.159,.162,.054,.154,.344)
  pitched(g,x,z,X,Z,roof,step,1.204)
  pipe(q,.044,y-.23,roof,.13)
  pipe(q,w-.077,y-.243,roof,.13)
  return q
}
export function coachHouse(g,footprints){
  footprints.push([[-9.07,74.58],[.61,74.765],[.42,85.91],[-9.37,85.71]],
    [[-32,74.5],[-9,75.6],[-9,80.5],[-32,79.69]],[[.6,75.363],[12.65,75.94],[12.4,81.637],[.54,81.12]])
  gable(g)
  const shop=lowStable(g,12.65,75.946,.583,75.36,.767,3.968,5.644,'DWWDWWD')
  lampBracket(shop,6.87,3.315,.1)
  caption(shop,'PANTILES PODIATRY',5.16,3.303,.127,1.85,.316,'#243e50','#fff4e7',{track:.024})
  const row=[
    [-9.057,75.587,-15.416,75.29,.007,3.24,'DWWD'],
    [-15.416,75.29,-21.883,74.99,-.328,2.855,'WWDWW'],
    [-21.883,74.99,-27.72,74.71,-.49,2.544,'DSDW'],
    [-27.72,74.71,-32,74.516,-.706,2.43,'WDW']
  ]
  for(const [x,z,X,Z,h,top,pattern] of row)lowStable(g,x,z,X,Z,h,top,5.17,pattern)
  elevation(wallFrame(g,-32,74.516,-32.2,79.633,true),brick,-1.193,2.478)
  elevation(wallFrame(g,12.44,81.488,12.65,75.933,true),brick,.171,4.029)
}
