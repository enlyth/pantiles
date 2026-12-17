// Lower Walk, viewed from the carriageway. Positive local Z faces the bandstand.
import * as T from 'three'
import {group,place,box,cyl,mesh,paint,PI,cos,sin} from './core.js'
import {artwork,plate,caption,iron,ivory,brass,lead} from './masonry.js'

const dark=paint(0x141c20,.57,.19),gilt=paint(0xc49b52,.47,.43)
const stone=paint(0xf8f8f2),bead=new T.SphereGeometry(1,10,7)
function relief(g,c,x,y,z,a,b,d,r=0){
  const o=mesh(g,bead,c,x,y,z)
  // Keep the winding of the instanced beads on the mirrored supporter.
  o.scale.set(a,b,g.scale.x<0?-d:d)
  o.rotation.z=r
}
function curve(g,c,points,r){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  mesh(g,new T.TubeGeometry(path,points.length*3,r,5,false),c)
}

// Paired shields under a crown, between a lion and a unicorn. The escutcheons
// are painted separately so the raised supporters read from along the street.
function arms(parent){
  const g=place(parent,group(),0,3.798,1.317)
  const maroon=paint(0x732038)
  relief(g,ivory,0,.651,0,.425,.508,.113)
  relief(g,maroon,0,1.071,0,.232,.139,.133)
  for(const y of [.941,.991])cyl(g,gilt,0,y,0,.19,.2,.029,18)
  for(let i=-2;i<=2;i++){
    const x=i*.098
    curve(g,gilt,[[.8*x,.986,.08],[x,1.091,.121],[x*.7,1.168,.062],[0,1.196,0]],.016)
    relief(g,brass,x,1.103,.138,.029,.029,.022)
  }
  relief(g,gilt,0,1.235,0,.042,.055,.041)
  for(const s of [-1,1]){
    const side=place(g,group(),0,0,0)
    side.scale.x=s
    const lion=s<0,c=lion?gilt:ivory
    const plinth=[[.028,.119,0],[.366,.15,0],[.561,.256,0],[.948,.079,0],[1.202,.127,0],[1.113,.196,0]]
    curve(side,gilt,plinth,.086)
    curve(side,brass,plinth.map(([x,y])=>[x,y+.021,.079]),.021)
    // Back legs, torso, forelegs and tail, facing inwards.
    relief(side,c,.84,.579,0,.124,.285,.11,.512)
    relief(side,c,.935,.425,0,.126,.135,.129)
    curve(side,c,[[.987,.442,0],[1.092,.318,0],[1.115,.202,.015],[1.049,.195,.037]],.043)
    curve(side,c,[[.955,.406,.07],[.81,.35,.073],[.86,.221,.04],[.771,.215,.04]],.044)
    curve(side,c,[[.748,.755,-.048],[.575,.846,-.054],[.431,.799,0]],.038)
    curve(side,c,[[.758,.723,.075],[.545,.729,.126],[.48,.551,.116]],.045)
    curve(side,c,[[1.01,.429,0],[1.153,.492,0],[1.145,.689,0],[1.042,.76,0],[1.103,.827,0]],.021)
    relief(side,gilt,1.106,.827,0,.045,.027,.033,.491)
    relief(side,c,.735,.816,0,.098,.18,.094,.218)
    if(lion){
      for(let i=0;i<10;i++){
        const t=i*PI/5
        relief(side,gilt,.743+.093*cos(t),.949+.128*sin(t),.039,.042,.072,.065,t-1.86)
      }
      cyl(side,brass,.751,1.113,0,.062,.092,.081,10)
    }else{
      for(let i=0;i<7;i++)relief(side,gilt,.834-i*.012,.791+.045*i,0,.033,.059,.044,-.61)
      cyl(side,gilt,.632,1.105,.037,.026,.002,.265,8).rotation.z=.675
    }
    relief(side,c,.729,.958,.051,.086,.095,.081)
    relief(side,c,.663,.924,.093,lion?.067:.103,.047,.057,.291)
    relief(side,dark,.692,.979,.128,.012,.011,.008)
    relief(side,dark,lion?.615:.577,.923,.139,.019,.014,.009)
  }
  const shields=artwork(640,414,ctx=>{
    const gold='#e3b959',red='#96332e',blue='#336597',cream='#ede8ce'
    ctx.lineWidth=13
    for(const [i,x] of [173,467].entries()){
      ctx.save()
      ctx.beginPath()
      if(!i)ctx.ellipse(x,207,158,186,0,0,PI*2)
      else{
        ctx.moveTo(x-143,45);ctx.lineTo(x+143,45)
        ctx.quadraticCurveTo(x+163,337,x,389)
        ctx.quadraticCurveTo(x-163,337,x-143,45)
      }
      ctx.strokeStyle=gold;ctx.stroke();ctx.clip()
      const count=i?4:2,b=316/count
      for(let j=0;j<count;j++)for(let k=0;k<count;k++){
        const a=x-158+j*b,t=47+k*b
        const field=(i?[cream,gold,red,blue]:[red,red,blue,red])[(j+k*count+(i?k:0))%4]
        ctx.fillStyle=field
        ctx.fillRect(a,t,b,b)
        ctx.save()
        ctx.translate(a,t)
        ctx.scale(b,b)
        ctx.strokeStyle=ctx.fillStyle=i&&field!==red?red:gold
        ctx.lineWidth=.048;ctx.lineCap='round'
        if(!i&&k===1&&j===0){
          ctx.beginPath()
          ctx.moveTo(.31,.15);ctx.lineTo(.89,.24);ctx.lineTo(.56,.83);ctx.closePath()
          for(let n=0;n<6;n++){
            const u=.43+n*.067
            ctx.moveTo(u,.22);ctx.lineTo(u,.774-1.75*Math.abs(u-.557))
          }
          ctx.stroke()
        }else if(i&&(k+j)%3===0){
          for(let n=0;n<4;n++)ctx.fillRect(0,n*.25,1,.12)
          ctx.fillStyle=blue;ctx.fillRect(.42,0,.152,1)
        }else for(let n=0;n<(i?1:3);n++){
          ctx.save()
          ctx.translate(.125,(i?.387:.112)+n*.297)
          ctx.beginPath()
          ctx.arc(.178,.073,.063,0,PI*2);ctx.fill()
          ctx.beginPath()
          ctx.moveTo(.045,.173);ctx.lineTo(.172,.132);ctx.lineTo(.302,.186)
          ctx.moveTo(.179,.093);ctx.lineTo(.521,.089);ctx.lineTo(.423,.194)
          ctx.moveTo(.52,.089);ctx.lineTo(.649,.186)
          ctx.moveTo(.52,.089);ctx.bezierCurveTo(.74,.097,.73,-.038,.582,.022)
          ctx.stroke();ctx.restore()
        }
        ctx.restore()
      }
      if(!i){
        ctx.strokeStyle=blue;ctx.lineWidth=31;ctx.stroke()
        ctx.fillStyle=gold
        for(let j=0;j<32;j++){
          const t=PI*j/16
          ctx.beginPath();ctx.arc(x+149*cos(t),207+176*sin(t),5,0,2*PI);ctx.fill()
        }
      }
      ctx.restore()
    }
  })
  shields.alphaTest=.35
  for(const s of [-1,1])relief(g,gilt,.266*s,.574,.095,.295,.344,.09)
  plate(g,shields,0,.574,.192,1.195,.762)
}

function balcony(g,w,door){
  const y=3.698,z=1.045
  box(g,dark,0,y,z/2,w,.167,z)
  for(let i=0;i<15;i++){
    const x=(i-7)*w/15
    if(Math.abs(x-door)<1.68)continue
    box(g,dark,x,y-.139,.465,.148,.168,.927)
    box(g,dark,x,y-.243,.138,.136,.184,.332)
  }
  for(const h of [.106,.9])box(g,iron,0,y+h,z,w,.032,.036)
  const n=Math.round(w/1.53),pitch=w/n
  // Three interlaced pointed arches to a panel, sharing one bent-iron mesh.
  const bow=new T.QuadraticBezierCurve3(new T.Vector3(0,.105,0),new T.Vector3(.606,.505,0),new T.Vector3(0,.901,0))
  const bend=new T.TubeGeometry(bow,12,.009,4,false)
  for(let i=0;i<=n;i++){
    const x=pitch*(i-n/2)
    box(g,iron,x,y+.489,z,.032,.81,.035)
    if(i===n)break
    for(const s of [-1,1])for(let j=0;j<4;j++){
      const u=x+pitch*(s>0?j:5-j)/5
      mesh(g,bend,iron,u,y,z,s>0?0:PI)
    }
  }
  for(const s of [-1,1]){
    for(const h of [.106,.9])box(g,iron,s*w/2,y+h,z/2,.034,.034,z)
    for(let i=1;i<7;i++)box(g,iron,s*w/2,y+.49,z*i/7,.016,.8,.016)
  }
}

function porch(parent,centre,royal){
  const g=place(parent,group(),centre,0,0),span=royal?1.165:1.365
  const column=new T.CylinderGeometry(.154,.18,2.95,64)
  const p=column.attributes.position
  for(let i=0;i<p.count;i++){
    const f=1-.07*(i%65%4===2)
    p.setXYZ(i,p.getX(i)*f,p.getY(i),p.getZ(i)*f)
  }
  column.computeVertexNormals()
  for(const s of [-1,1]){
    const x=s*span
    mesh(g,column,stone,x,1.575,1.32)
    cyl(g,royal?dark:stone,x,.367,1.32,.189,.181,.754,20)
    for(const [y,r,h] of [[3.01,.173,.04],[3.065,.185,.058],[3.13,.219,.073]])cyl(g,stone,x,y,1.32,r,r+.013,h,24)
    box(g,stone,x,3.183,1.32,.482,.062,.482)
  }
  box(g,ivory,0,3.445,.786,span*2+.566,.478,1.58)
  box(g,stone,0,3.694,.801,span*2+.622,.059,1.624)
  box(g,lead,0,3.759,.82,span*2+.683,.072,1.676)
  if(royal)arms(g)
  else{
    caption(g,'PANTILES ARCADE',0,3.446,1.583,3.14,.427,'#f5f1e7','#323334',{border:false,track:.05})
    caption(g,'49',-span,1.68,1.511,.235,.219,'#faf9f2','#202729',{border:false,style:'bold'})
    for(let i=0;i<12;i++)for(let j=0;j<6;j++)box(g,(i+j)%2?ivory:dark,(i-5.5)*.203,.094,.124+j*.219,.203,.014,.219)
  }
}

function door(parent,x,w,color,glass,arch=true){
  const g=place(parent,group(),x,0,0)
  box(g,color,0,1.218,.079,w,2.43,.153)
  for(const s of [-1,1]){
    const u=s*w*.243
    box(g,stone,s*(w/2+.06),1.218,.083,.115,2.416,.177)
    if(glass){
      plate(g,glass,u,1.595,.16,w*.411,1.425)
      box(g,color,u,1.59,.174,w*.418,.028,.026)
      box(g,color,u,1.59,.174,.023,1.429,.026)
      cyl(g,brass,.119*s,1.156,.209,.015,.015,.348,9)
    }else for(const y of [1.43,2.1])box(g,color,u,y,.16,w*.384,y===1.43?.789:.36,.051)
    box(g,color,u,.495,.163,w*.391,.542,.048)
  }
  box(g,brass,w*.234,.752,.196,.247,.063,.012)
  box(g,stone,0,2.444,.109,w+.252,.075,.193)
  if(!arch)return
  const arc=new T.CircleGeometry(1,32,0,PI)
  mesh(g,arc,dark,0,2.48,.068).scale.set(w/2,.569,1)
  const points=[]
  for(let j=0;j<=16;j++)points.push([w*.5*cos(j*PI/16),2.48+.57*sin(j*PI/16),.108])
  curve(g,stone,points,.052)
  for(const s of [-1,1]){
    const loop=[[0,0],[.182,.219],[.158,.428],[0,.547],[.626,.321],[.698,.092],[.49,0]]
    curve(g,ivory,loop.map(([a,b])=>[s*a*w*.546,2.484+b,.132]),.017)
  }
}

// Widths and centres follow the three groups of bays (3, 3, 2). Keep the
// 51 entrance lined up with the two column colliders in world.js.
const bays=w=>[-.44,-.322,-.196,-.066,.058,.182,.315,.437].map(x=>w*x)
// The raised parapet sits over the middle of the second group of sashes.
function parapet(parent,x,H){
  const g=place(parent,group(),x,H,0)
  const shape=new T.Shape()
  shape.moveTo(-3.68,.47)
  shape.lineTo(-3.68,.896)
  shape.bezierCurveTo(-2.741,.896,-3.45,1.895,-2.586,1.895)
  shape.bezierCurveTo(-1.008,1.895,-1.481,2.224,0,2.224)
  shape.bezierCurveTo(1.481,2.224,1.008,1.895,2.586,1.895)
  shape.bezierCurveTo(3.45,1.895,2.741,.896,3.68,.896)
  shape.lineTo(3.68,.47)
  shape.closePath()
  mesh(g,new T.ExtrudeGeometry(shape,{depth:.298,bevelThickness:.033,bevelSize:.027,bevelSegments:2}),stone,0,0,-.188)
  for(const s of [-1,1]){
    const scroll=[[2.798,1.742],[2.709,1.436],[3.044,1.031],[2.803,.887],[2.729,1.008],[2.838,1.014]]
    curve(g,ivory,scroll.map(([x,y])=>[s*x,y,.161]),.052)
  }
  caption(g,['ROYAL','VICTORIA'],0,1.275,.154,5.16,1.36,'#f8f8f2','#192024',{border:false,size:1.028,style:'bold',track:.086})
}
export function victoriaFront(g,w,H,glass,sash,flowerbox){
  const centres=bays(w),x0=centres[2],other=centres[6]
  parapet(g,centres[4],H)
  balcony(g,w,x0)
  porch(g,x0,true)
  box(g,dark,0,.296,.036,w,.594,.132)
  door(g,x0,1.747,dark,glass)
  door(g,other,1.379,dark,glass,false)
  for(let i=0;i<8;i++){
    if(i===2||i===6)continue
    sash(g,centres[i],1.902,0,1.38,2.29,3,4,ivory)
  }
  for(let j=1;j<=6;j++)box(g,0xbebab2,0,j*.467+.34,.001,w,.017,.011)
  const plain={border:false}
  caption(g,'51',x0-.992,1.51,.183,.203,.218,'#f6f3eb','#192024',{...plain,style:'bold'})
  caption(g,'calverley.',centres[1],1.816,.159,.87,.183,'#f4f4f1','#2d3d4b',{...plain,style:'italic'})
  caption(g,['ROYAL VICTORIA','HOUSE'],other,2.739,.033,1.647,.441,'#f3f1e7','#272826',plain)
  for(const s of [-1,1]){
    const x=other+s*1.103
    curve(g,dark,[[x,2.15,.011],[x,2.036,.212],[x,2.211,.363]],.026)
    relief(g,ivory,x,2.317,.363,.137,.137,.137)
  }
  for(const x of [-w/2+.25,-.132*w,.249*w,w/2-.25]){
    box(g,stone,x,(H+3.82)/2,.038,.39,H-3.82,.14)
    for(let j=0;j<4;j++)box(g,stone,x,H-.574+j*.085,.077,.425+j*.033,.074,.172+j*.02)
    box(g,ivory,x,H+.627,0,.52,.309,.4)
    box(g,stone,x,H+.794,0,.587,.059,.467)
  }
  for(const x of centres.slice(4))flowerbox(x,3.978,.812,.757)
}
export function victoriaLevel(g,w,y,level,sash){
  for(const x of bays(w)){
    const first=level===1,h=first?2.67:level===2?2.108:1.89
    const mid=y-(first?.217:0)
    sash(g,x,mid,0,1.46,h,first?2:3,first?1:4,0x27282a)
    if(first)box(g,ivory,x,mid+.848,.132,1.312,.051,.038)
    for(const s of [-1,1]){
      box(g,dark,x+s*.693,mid,.116,.134,h+.102,.064)
      box(g,iron,x+s*.693,mid,.151,.067,h+.054,.026)
      box(g,dark,x+s*.693,mid+h*.5+.047,.128,.141,.129,.094)
    }
    box(g,dark,x,mid+h*.5+.036,.111,1.259,.113,.068)
  }
}

export function cornFront(g,glass,sash){
  porch(g,0,false)
  door(g,0,1.854,dark,glass,false)
  caption(g,'ANTIQUES & FINE ART',0,2.768,.044,2.147,.31,'#f5f0e7','#484334',{border:false})
  for(const s of [-1,1]){
    sash(g,4.141*s,1.871,0,2.073,2.28,5,5,ivory)
    caption(g,'Bella Vou',s*5.697,5.926,.021,.947,.304,'#f7f7f1','#222427',{border:false,style:'bold'})
    box(g,dark,s*1.129,2.749,.091,.151,.306,.183)
    const side=place(g,group(),-5.5+s*.027,3.46,1.018,s*PI/2)
    caption(side,['Bella Vou','~AESTHETICS'],0,0,0,1.037,.539,'#f6f4ee','#454346',{style:'italic',border:false})
  }
  box(g,iron,-5.5,3.884,.75,.044,.043,1.5)
  box(g,ivory,-5.5,3.46,1.018,.046,.536,1.035)
  box(g,0x832428,-1.154,1.63,.037,.321,1.575,.087)
  for(const z of [.659,1.382])cyl(g,brass,-5.5,3.811,z,.017,.017,.213,6)
}

export function terraceDoor(g,x,blue){
  door(g,x,1.038,blue?0x16415b:0x243532,null)
}
