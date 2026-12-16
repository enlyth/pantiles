// The Sussex's wraparound counter and newspaper-lined canopy. The local
// x axis points towards the terrace. The long run faces out of the bar.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {PI,sin,cos,paint,bar,box,mesh,cyl,random,group} from './core.js'
import {part,brass,steel,cast,ink,fumed,mahogany,elm,timber,turned,ring,
  obstacle,art,label,text,light,string,pendant} from './pubJoinery.js'
import {stool,bottle} from './pubFurniture.js'

const marine=paint(0x344d5e,.442),indigo=paint(0x253746,.495),edge=paint(0x556878,.391)
const polish=paint(0x1d1917,.187,.371),mahoganyLip=paint(0x6d3829,.268)
const radius=.238,half=3.092,reach=2.094

function slab(g,y,height,r,ext,depth,lip,material){
  const a=half+ext,b=depth,l=lip
  const s=new T.Shape()
  s.moveTo(-a,b)
  s.lineTo(-a,r-ext)
  s.quadraticCurveTo(-a,-ext,-a+r,-ext)
  s.lineTo(a-r,-ext)
  s.quadraticCurveTo(a,-ext,a,r-ext)
  s.lineTo(a,b)
  s.lineTo(a-l,b)
  s.lineTo(a-l,l-ext)
  s.lineTo(-a+l,l-ext)
  s.lineTo(-a+l,b)
  s.closePath()
  const geometry=new T.ExtrudeGeometry(s,{depth:height,curveSegments:8,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:1})
  geometry.rotateX(-PI/2)
  const {uv,position:p,normal:n}=geometry.attributes
  for(let i=0;i<p.count;i++){
    const side=Math.abs(n.getX(i))>.81
    const u=side?p.getZ(i):p.getX(i),v=Math.abs(n.getY(i))>.62?p.getZ(i):p.getY(i)
    uv.setXY(i,u*.428,.494+v*.437)
  }
  mesh(g,geometry,material,0,y)
}
function counter(g){
  const n=45,w=2*(half-radius)/n
  slab(g,.053,.975,radius,-.091,reach,.492,indigo)
  slab(g,.012,.112,radius+.015,-.036,reach,.568,marine)
  slab(g,.112,.027,radius+.018,-.028,reach,.577,edge)
  slab(g,.978,.082,radius+.036,.011,reach+.027,.652,mahogany)
  slab(g,1.061,.024,radius+.057,.064,reach+.064,.696,mahoganyLip)
  slab(g,1.086,.023,radius+.057,.058,reach+.059,.698,mahogany)
  for(let j=0;j<n;j++)box(g,j%7?marine:indigo,(j-(n-1)*.5)*w,.549,-.071,w-.004,.873,.047)
  for(const s of [-1,1]){
    const dx=half-.064,z0=-.245,n=14
    for(let j=0;j<n;j++)box(g,marine,s*dx,.549,z0-(j+.5)*(reach-.245)/n,.046,.872,(reach-.245)/n-.004)
    for(let i=0;i<7;i++){
      const t=(i+.5)/7*PI/2
      box(g,marine,s*(half-radius+.17*sin(t)),.549,-radius+.17*cos(t),.0361,.873,.041,s*t)
    }
    // Returns have their own slightly lower raised outer moulding.
    timber(g,mahogany,s*(half-.217),1.091,-1.221,.371,.042,1.776)
  }
  // Lifting hatch catches, seams and a hardwood finger rail.
  for(const x of [-1.439,-.079,1.101]){
    box(g,fumed,x,1.003,.006,.019,.084,.013)
    box(g,ink,x,.542,-.041,.008,.884,.012)
    box(g,brass,x-.013,.984,.012,.073,.038,.017)
    bar(g,brass,[x,.967,.037],[x,.884,.037],.005)
    ring(g,brass,x,.864,.039,.026,.004,12).rotation.x=PI/2
  }
  timber(g,mahogany,0,.989,.017,5.648,.037,.036)
  // The panel springs into two short shoulders on rounded corners.
  obstacle(g,0,-reach/2,2*half-.144,reach+.053)
  obstacle(g,0,-1.121,2*half+.065,reach-.21)
  for(const s of [-1,1])obstacle(g,s*(half-.213),-.205,.247)
}

// Original illustrated scraps echo the salvaged newsprint beneath the
// mouldings. The stories are decorative, not archival transcriptions.
function news(id,w=566,h=186){
  return art('news'+id,w,h,(c,w,h)=>{
    const r=random(id*871+13)
    c.fillStyle='#d8c4a0';c.fillRect(0,0,w,h)
    const headings=['THE GAZETTE','The Pantiles','AT THE WELLS','KENT & SUSSEX','IN THE MEWS','The Advertiser']
    const subtitles=['An afternoon beneath the limes','Grand concert this Saturday','To the waters by coach',
      'A new season for the promenade','Local cricket on the Common','Summer at the colonnade']
    const frame=(a,b,d,l,theme)=>{
      c.save();c.translate(a,b);c.scale(d/130,l/74)
      c.fillStyle='#ae9975';c.fillRect(0,0,130,74)
      c.strokeStyle='#5b5141';c.lineWidth=.86
      for(let k=0;k<19;k++){
        const x=r()*130,y=r()*47
        c.beginPath();c.moveTo(x,y);c.lineTo(Math.min(130,x+8+r()*14),y-.58);c.stroke()
      }
      if(theme===0){
        c.fillStyle='#756147';c.fillRect(32,31,73,37)
        c.beginPath();c.moveTo(24,31);c.lineTo(66,10);c.lineTo(113,31);c.fill()
        c.fillStyle='#d8c8a3'
        for(let j=0;j<6;j++){
          c.fillRect(34+j*13,35,5,31)
          c.fillRect(32+j*13,34,9,4)
        }
      }else if(theme===1){
        c.fillStyle='#504332'
        for(let j=0;j<2;j++){
          c.beginPath();c.ellipse(56+j*31,24,12,14,j*.3,0,PI*2);c.fill()
          c.beginPath();c.moveTo(54+j*31,27);c.lineTo(27+j*31,69);c.lineTo(73+j*31,69);c.fill()
        }
      }else{
        c.fillStyle='#614d39'
        for(let i=0;i<4;i++){
          c.fillRect(6+i*30,33+i*2,28,35-i*2)
          c.fillRect(8+i*30,25,6,26)
        }
        c.fillStyle='#e7d1aa'
        for(let i=0;i<12;i++)c.fillRect(8+i*10,44,5,10)
      }
      c.strokeRect(0,0,130,74);c.restore()
    }
    for(let i=0;i<5;i++){
      c.save()
      const d=w/5+r()*17,idx=(id*5+i)%6
      c.translate(i*w/5+1,-2-r()*12)
      c.rotate((r()-.5)*.204)
      c.fillStyle=['#e2d0ad','#d6c19e','#e7dbbf','#dfc79d','#d4c9ae'][Math.floor(r()*5)]
      c.fillRect(0,0,d,h+28)
      c.fillStyle='#827259';c.fillRect(1,1,d-3,1.5)
      text(c,headings[idx],d/2,17,13,d-9,'#564734')
      text(c,subtitles[idx],d/2,30,7,d-9,'#5f5346')
      const mode=(i+id)%5,ey=38+r()*59,eh=31+r()*29
      if(mode!==4)frame(5,ey,d-11,eh,Math.floor(r()*3))
      for(let j=0;j<2;j++)for(let k=36;k<h+17;k+=4){
        if(mode!==4&&k>ey-4&&k<ey+eh+3)continue
        c.fillStyle=r()<.5?'#85745a':'#62574a'
        let x=5+j*d*.477
        const limit=x+d*.447
        while(x<limit){
          const length=3+r()*14
          c.fillRect(x,k,Math.min(limit-x,length),1.36)
          x+=length+1+r()*1.6
        }
      }
      c.restore()
    }
  })
}
function cutting(g,x){
  const p=part(g,x,0,-.314)
  timber(p,fumed,0,1.889,0,.212,1.586,.236)
  for(let i=0;i<4;i++){
    const side=part(p,0,1.898,0,i*PI/2)
    const d=i%2?.232:.208
    for(let j=0;j<2;j++){
      const tile=label(side,news(11+j+i),0,-.347+j*.675,(i%2?.109:.121),.675,d)
      tile.rotation.z=PI/2
    }
  }
  for(const y of [1.149,2.504]){
    timber(p,mahogany,0,y,0,.234,.077,.266)
    timber(p,elm,0,y+.053,0,.244,.026,.277)
  }
}
function canopy(g){
  cutting(g,-2.193)
  cutting(g,2.313)
  box(g,indigo,0,2.505,-.293,6.249,.409,.698)
  for(let j=0;j<6;j++){
    const x=(j-2.5)*1.019
    label(g,news(j),x,2.517,.059,.991,.267)
    box(g,marine,x-.512,2.518,.077,.037,.318,.045)
  }
  for(const [h,d,s] of [[2.311,.082,.092],[2.362,.055,.029],[2.659,.061,.034],[2.693,.096,.055]]){
    box(g,marine,0,h,d*.549,6.266,s,d)
    if(h<2.4)box(g,brass,0,h-.028,d*.979,6.237,.006,.014)
  }
  const bulbs=[-3.055,-2.017,-.997,-.006,1.019,2.03,3.056]
  for(let i=1;i<bulbs.length;i++)string(g,[bulbs[i-1],2.695,.131],[bulbs[i],2.686,.131],.038+i%2*.023)
  for(const s of [-1,1]){
    const a=part(g,s*2.954,0,-1.25,s*PI/2)
    box(a,indigo,0,2.504,-.043,1.289,.418,.395)
    label(a,news(9),0,2.516,.158,1.231,.277)
    for(const y of [2.323,2.683])box(a,marine,0,y,.154,1.301,.067,.046)
    string(a,[-.635,2.692,.181],[.638,2.692,.181])
  }
  for(const x of [-2.639,-1.513,-.129,1.326,2.673])pendant(g,x,.209,2.114,2.764,1.51)
}
const clipTitles=[
  ['LONG MAN','BEST BITTER','#3f3151','#f6ece0'],
  ['INDEPENDENCE','PALE ALE','#e9c44e','#282522'],
  ['RHUBARB','CRAFT CIDER','#9e3630','#fff4e4'],
  ['MEON','CIDER','#eee6cf','#314d69'],
  ['GOOD MORNING','CAPTAIN','#211f20','#efe6cd'],
  ['FONTHILL','BREWING CO.','#c9a363','#262225'],
  ['BECK’S','VIER','#e2d6bf','#222628'],
  ['LAGER','PREMIUM','#484038','#efd48a'],
  ['LITTLE JUICE','PALE ALE','#a82532','#fffada'],
  ['PILSNER','ORIGINAL','#cfc2a4','#2d3636'],
  ['AMBER','KENT','#b36836','#f8e3bc']
]
function badge(p,x,y,z,i,rect=false){
  const [title,kind,bg,fg]=clipTitles[i]
  const tile=art('tap'+i,172,172,(c,w,h)=>{
    c.fillStyle=fg;c.fillRect(0,0,w,h)
    c.fillStyle=bg
    if(rect)c.fillRect(5,5,w-10,h-10)
    else {c.beginPath();c.arc(86,86,79,0,2*PI);c.fill()}
    text(c,i%2?'✧':'✦',w/2,34,35,74,fg)
    text(c,title,w/2,77,24,w-32,fg,i%3?'Arial':'Georgia')
    text(c,kind,w/2,105,16,w-41,fg,'Arial')
    text(c,'•   •   •',86,132,15,63,fg)
  })
  if(rect){
    box(p,brass,x,y,z,.124,.158,.017)
    label(p,tile,x,y,z+.009,.118,.153)
    return
  }
  const r=i<6?.071:.064
  cyl(p,steel,x,y,z,r,r,.017,16).rotation.x=PI/2
  const geo=new T.CircleGeometry(r-.003,24)
  const ref=tile.geo.attributes.uv,uv=geo.attributes.uv
  for(let j=0;j<uv.count;j++)
    uv.setXY(j,ref.getX(0)+(ref.getX(1)-ref.getX(0))*uv.getX(j),ref.getY(2)+(ref.getY(0)-ref.getY(2))*uv.getY(j))
  mesh(p,geo,tile.m,x,y,z+.009)
}
function engines(g){
  const y=1.115
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.209-.144+(i>2?.052:-.052)
    const p=part(g,x,y,-.387)
    turned(p,brass,0,0,0,[[.087,0],[.087,.011],[.076,.017],[.071,.027],[.049,.031],[.049,.059],
      [.058,.068],[.058,.082],[.042,.105],[.027,.127],[.023,.222]],15)
    const t=part(p,0,.117,0)
    t.rotation.x=(i%2?.064:.032)
    turned(t,polish,0,0,0,[[.021,0],[.023,.092],[.037,.173],[.044,.241],[.038,.303],[.02,.348]],16)
    turned(t,brass,0,.342,0,[[.022,0],[.027,.009],[.027,.017],[.013,.023],[.023,.036],[.021,.047],[.007,.056],[0,.056]],12)
    box(t,brass,0,.063,.034,.037,.114,.043)
    badge(t,0,.076,.063,i,i===0||i===3)
  }
  for(let j=0;j<5;j++){
    const p=part(g,1.027+j*.218,y,-.384)
    turned(p,steel,0,0,0,[[.053,0],[.058,.012],[.043,.019],[.039,.132],[.028,.142],[.028,.283]],21)
    const bend=mesh(p,new T.TorusGeometry(.106,.028,18,11,PI/2),steel,.108,.282,0)
    bend.rotation.set(0,PI/2,PI/2)
    bend.position.set(0,.282,-.106)
    bar(p,steel,[0,.388,-.101],[0,.388,-.193],.028,10)
    bar(p,steel,[0,.388,-.18],[0,.317,-.211],.013,8)
    bar(p,ink,[0,.314,-.211],[0,.279,-.219],.008)
    cyl(p,ink,0,.483,-.161,.013,.014,.197,9)
    cyl(p,polish,0,.558,-.168,.014,.021,.107,10)
    bar(p,steel,[0,.351,-.027],[0,.466,-.043],.012)
    badge(p,0,.474,-.017,6+j)
  }
  for(let i=0;i<5;i++){
    const x=1.03+i*.218
    ring(g,steel,x,1.244,-.384,.039,.003,13)
    ring(g,steel,x,1.146,-.384,.044,.004,13)
  }
  const mats=['FONTHILL','THE FORUM','THE PANTILES','LONG MAN','SUSSEX ARMS'].map((name,i)=>art('rubber'+i,416,129,(c,w,h)=>{
    c.fillStyle='#1f1919';c.fillRect(0,0,w,h)
    const fg=['#dbc798','#eacc8c','#decb9a','#e3d0b5','#caa576'][i]
    if(i%2){
      text(c,name,w/2,57,52,w-46,fg,i===1?'Arial':'Georgia')
      text(c,i===1?'INDEPENDENT LIVE MUSIC':'B R E W E R Y',w/2,98,17,w-39,'#c5af89','Arial')
      return
    }
    text(c,name,w/2,34,32,w-56,fg)
    for(let j=0;j<5;j++){
      c.fillStyle=['#854333','#b6974f','#798698','#aa6b42','#534051'][j]
      c.beginPath();c.arc(84+j*62,82,27,0,PI*2);c.fill()
      text(c,['✦','✧','✦','✷','✣'][(j+i)%5],84+j*62,82,25,47,'#e0cd90')
    }
  }))
  for(const [i,x] of [-2.641,-1.467,-.193,.934,2.686].entries()){
    const mat=part(g,x,0,-.136,[.018,-.051,.012,-.018,-.025][i])
    box(mat,ink,0,1.114,0,.612,.008,.204)
    label(mat,mats[i],0,1.1186,0,.604,.198).rotation.x=-PI/2
  }
}

const crystal=new T.MeshStandardMaterial({color:0xc4d2d6,roughness:.083,metalness:.7,transparent:true,
  depthWrite:false,side:T.DoubleSide})
crystal.forceSinglePass=true
// Transmission through thin stemware is highest at normal incidence.
// Let the local lighting probe colour both the bowl and the raised rims.
crystal.onBeforeCompile=s=>{
  const token='#include <opaque_fragment>'
  s.fragmentShader=s.fragmentShader.replace(token,`
    float edge=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.23);
    float highlight=smoothstep(.61,2.6,max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)));
    diffuseColor.a=min(.773,.029+.589*edge+.206*highlight);
    outgoingLight+=vec3(.384,.392,.408)*edge;
  `+token)
}
const rim=paint(0xbcb7ae,.22,.631)
const dimpled=(()=>{
  const geometry=new T.CylinderGeometry(.043,.041,.13,30,14,true)
  const {position:p}=geometry.attributes
  for(let j=0;j<p.count;j++){
    const y=p.getY(j),a=Math.atan2(p.getX(j),p.getZ(j))
    const t=sin(4*PI*(y+.065)/.13)*cos(a*5)
    const k=.997-.063*Math.abs(t)
    p.setXYZ(j,p.getX(j)*k,y,p.getZ(j)*k)
  }
  geometry.computeVertexNormals()
  return geometry
})()
function glasses(g){
  // Stemware slides into double runners. Dimpled tankards hang by their
  // handles in between. Collect the clear bodies into one draw call.
  const clear=group(),parts=[]
  const r=random(173),wire=paint(0x99826a,.291,.782)
  for(let i=0;i<42;i++){
    const x=-2.817+i*.139
    if(Math.abs(x+2.193)<.169||Math.abs(x-2.313)<.176)continue
    const mug=Math.abs(x)<.833
    const stem=!mug&&i%5>1
    const count=mug?2:3
    if(!mug)for(const s of [-1,1]){
      const xx=x+s*.022
      bar(g,wire,[xx,2.231,.031],[xx,2.231,-.548],.004,6)
      for(const z of [.021,-.54])bar(g,wire,[xx,2.232,z],[xx,2.289,z],.004,6)
    }
    for(let j=0;j<count;j++){
      const z=-.035-j*.136+(r()-.4)*.019
      const c=part(clear,x,2.231,z),frame=part(g,x,2.231,z)
      if(mug){
        c.rotation.z=frame.rotation.z=.878+(r()-.5)*.231
        c.rotation.y=frame.rotation.y=-.106-r()*.32
        c.position.x=frame.position.x=x-.108
        c.position.y=frame.position.y=2.208
        mesh(c,dimpled,crystal,0,-.126,0)
        cyl(c,crystal,0,-.184,0,.04,.041,.012,14)
        for(const h of [-.19,-.18,-.067,-.061])ring(frame,rim,0,h,0,.042,.0014,15)
        const handle=new T.CatmullRomCurve3([
          new T.Vector3(.041,-.153,0),new T.Vector3(.073,-.138,0),
          new T.Vector3(.077,-.096,0),new T.Vector3(.041,-.08,0)])
        mesh(c,new T.TubeGeometry(handle,8,.008,6),crystal)
        mesh(frame,new T.TubeGeometry(handle,8,.0017,4),rim)
        bar(g,steel,[x+.017,2.282,z],[x+.017,2.181,z+.013],.0036,6)
        bar(g,steel,[x+.017,2.181,z+.013],[x+.036,2.187,z+.013],.0038,5)
        bar(g,steel,[x+.036,2.187,z+.013],[x+.042,2.203,z+.013],.0038,5)
      }else{
        const shape=stem?
          [[.036,-.207],[.046,-.161],[.047,-.131],[.039,-.113],[.017,-.096],[.004,-.092],[.004,-.009],[.018,-.002],[.037,.006],[.038,.01],[0,.011]]:
          [[.027,-.176],[.028,-.134],[.031,-.108],[.033,-.069],[.021,-.042],[.005,-.023],[.009,-.004],[.032,.007],[.032,.01],[0,.011]]
        turned(c,crystal,0,0,0,shape,16)
        ring(frame,rim,0,shape[0][1],0,shape[0][0],.00106,14)
        ring(frame,steel,0,.008,0,stem?.037:.032,.0017,13)
        if(stem)bar(frame,rim,[0,-.092,0],[0,0,0],.0024,6)
      }
    }
  }
  clear.updateMatrixWorld(true)
  clear.traverse(o=>{if(o.isMesh)parts.push(o.geometry.clone().applyMatrix4(o.matrixWorld))})
  mesh(g,mergeGeometries(parts),crystal)
}
function adverts(g){
  for(let j=0;j<2;j++){
    const flyer=art('music'+j,179,248,(c,w,h)=>{
      c.fillStyle=j?'#dad4be':'#395261';c.fillRect(0,0,w,h)
      const fg=j?'#26161d':'#ecddbb'
      text(c,'THE FORUM',w/2,20,19,w-14,fg)
      const r=random(4533+j)
      for(let k=0;k<15;k++){
        c.fillStyle=r()>.6?'#88766c':'#231d22'
        c.beginPath();c.arc(r()*w,65+r()*41,9+r()*18,0,2*PI);c.fill()
      }
      text(c,j?'THE AMAZONS':'BOOGIE NIGHTS',w/2,157,23,w-14,fg,'Arial')
      text(c,'TUNBRIDGE WELLS',w/2,182,14,w-12,fg,'Arial')
      text(c,'THE FORUM BASEMENT',w/2,218,15,w-17,fg,'Arial')
    })
    label(g,flyer,.071+j*.341,1.737,-1.689,.304,.428).rotation.z=j?.018:-.019
  }
  const menu=art('keg-list',222,319,(c,w,h)=>{
    c.fillStyle='#222420';c.fillRect(0,0,w,h)
    text(c,'Guest Beers',w/2,23,32,w-8,'#f6edcc')
    for(let j=0;j<4;j++){
      c.fillStyle='#ab9277';c.fillRect(2,49+j*62,w-4,4)
      text(c,['Long Man','Fonthill','Meon Cider','Rhubarb'][j],w*.37,71+j*62,22,141,'#eee7d6')
      text(c,['Best Bitter','Good Morning Captain','Orchard apples','Craft cider'][j],80,93+j*62,16,139,'#e4c79d')
      text(c,['4.0%','4.2%','5.0%','4.0%'][j],192,77+j*62,17,44,'#efe8c9')
    }
  })
  const board=part(g,2.271,1.794,-.181,-.175)
  box(board,fumed,0,0,0,.441,.59,.03)
  label(board,menu,0,0,.018,.415,.569)
  const shelf=part(g,-2.184,1.774,-.164)
  const ad=art('hops',194,237,(c,w,h)=>{
    c.fillStyle='#c8a654';c.fillRect(0,0,w,h)
    text(c,'SUSSEX',w/2,26,27,w-18,'#201c1d')
    c.strokeStyle='#4e3311';c.lineWidth=4
    for(let j=0;j<6;j++){
      c.beginPath();c.ellipse(96,109,48,22,j*PI/6,0,2*PI);c.stroke()
    }
    text(c,'PALE ALE',w/2,196,31,w-11,'#211719','Arial')
  })
  label(shelf,ad,0,0,0,.221,.267)
}
function stock(g){
  const r=random(4631)
  const cooler=new T.MeshStandardMaterial({color:0x597684,roughness:.221,metalness:.53,emissive:0x6c98aa,emissiveIntensity:.61})
  const shelf=new T.MeshStandardMaterial({color:0xe0c79e,roughness:.37,emissive:0xe9c186,emissiveIntensity:.68})
  const mirror=paint(0x897669,.136,.689)
  const back=part(g,0,0,-1.765)
  box(back,fumed,0,.467,-.131,4.991,.937,.299)
  timber(back,mahogany,0,.962,-.014,5.246,.073,.591)
  for(const x of [-1.729,-.872,1.281,2.149]){
    box(back,cast,x,.517,.021,.837,.846,.103)
    box(back,cooler,x,.518,.081,.769,.697,.028)
    for(const y of [.176,.481]){
      for(let j=-4;j<=4;j++)bottle(back,x+j*.076,y,.143,Math.floor(r()*10),r,true)
      box(back,steel,x,y-.019,.126,.771,.026,.123)
    }
    box(back,steel,x+.312,.557,.215,.012,.389,.012)
  }
  // Central timber partition flanked by open shelves. The snug mirror,
  // curtains and wall pictures are visible between the two ends.
  for(let i=0;i<8;i++)timber(back,fumed,-.169+i*.123,1.71,-.021,.119,1.49,.148,0,i)
  for(const x of [-1.968,-.319,.804]){
    box(back,marine,x,1.791,-.036,.138,1.619,.257)
    box(back,edge,x,2.464,-.027,.197,.062,.332)
  }
  box(back,fumed,.235,1.719,-.067,1.035,1.498,.048)
  box(back,marine,-.438,2.47,-.07,3.654,.213,.261)
  box(back,mirror,-1.152,1.706,-.168,1.518,1.371,.047)
  for(const h of [1.195,1.571,1.989])box(back,shelf,-1.15,h,-.128,1.432,.294,.017)
  for(let j=0;j<3;j++){
    const y=1.021+j*.432
    timber(back,mahogany,-1.134,y,-.026,1.562,.046,.31)
    const n=j===2?12:16
    for(let i=0;i<n;i++)bottle(back,-1.861+i*1.419/(n-1),y+.027,.021+r()*.051,Math.floor(r()*10),r)
    if(j===1)for(const x of [-1.691,-1.18,-.764])light(back,x,1.806,.151,.743)
    for(let i=0;i<n-1;i+=2)bottle(back,-1.826+i*1.394/(n-1),y+.041,-.052,Math.floor(r()*10),r)
    box(back,shelf,-1.133,y+.315,-.103,1.527,.021,.049)
  }
  // Thin aluminium trim, old pump clips and a card reader on the till.
  for(let j=0;j<3;j++)badge(back,-1.951,1.338+j*.157,.131,[4,6,7][j])
  box(back,ink,-1.97,1.023,.193,.163,.056,.143)
  box(back,0x253a47,-1.97,1.072,.186,.147,.079,.092).rotation.x=-.188
  box(back,0x7099a3,-1.97,1.09,.228,.106,.048,.01).rotation.x=-.188
  for(const x of [1.861,2.023,2.149])bottle(back,x,1.013,.027,Math.floor(r()*10),r)
  for(const s of [-1,1]){
    const a=part(back,s*2.662,0,.689,-s*PI/2)
    // Open return shelves let light reach the glassware from both ends
    // of the counter. The old canopy is picked up by square timber posts.
    for(const v of [-1,1]){
      timber(a,mahogany,v*.563,1.788,-.119,.088,1.561,.118)
      box(a,marine,v*.563,1.116,-.121,.106,.137,.131)
      timber(a,fumed,v*.563,2.319,-.125,.105,.122,.138)
    }
    timber(a,fumed,0,2.262,-.054,1.212,.057,.261)
    const face=part(a,0,1.779,-.212,PI)
    if(s>0){
      const poster=art('forum-night',245,328,(c,w,h)=>{
        c.fillStyle='#2f312c';c.fillRect(0,0,w,h)
        c.strokeStyle='#ded6ae';c.lineWidth=1.6;c.strokeRect(7,7,w-14,h-14)
        text(c,'THE SUSSEX ARMS',w/2,42,21,w-24,'#f4f1df')
        text(c,'Vinyl Tap',w/2,93,43,w-31,'#e2bd71','Georgia','italic')
        c.fillStyle='#18181a';c.beginPath();c.arc(122,169,49,0,2*PI);c.fill()
        for(let r=23;r<=46;r+=6){
          c.strokeStyle='#5e5946';c.beginPath();c.arc(122,169,r,0,2*PI);c.stroke()
        }
        c.fillStyle='#bf5e37';c.beginPath();c.arc(122,169,16,0,2*PI);c.fill()
        text(c,'LAST SUNDAY',w/2,253,22,w-25,'#eee4be','Arial')
        text(c,'OF EACH MONTH',w/2,281,15,w-24,'#eee4be','Arial')
      })
      box(face,fumed,0,0,0,.397,.521,.034)
      label(face,poster,0,0,.018,.366,.484)
      for(const v of [-1,1])bar(face,brass,[v*.166,.251,0],[v*.218,.509,0],.0031)
    }else{
      const mark=art('ale-port',314,122,(c,w,h)=>{
        c.fillStyle='#34322b';c.fillRect(0,0,w,h)
        c.strokeStyle='#b99962';c.lineWidth=3;c.strokeRect(6,6,w-12,h-12)
        text(c,'FONTHILL',w/2,45,37,w-18,'#ebd5ac')
        text(c,'B R E W I N G    C O.',w/2,87,15,w-17,'#d1ab61')
      })
      box(face,fumed,0,.261,.001,.479,.187,.051)
      label(face,mark,0,.261,.028,.461,.175)
    }
    for(let i=0;i<3;i++){
      const y=1.11+i*.391
      timber(a,mahogany,0,y,-.002,1.141,.046,.277)
      for(let j=0;j<8;j++)bottle(a,-.476+.139*j,y+.027,.023-r()*.044,Math.floor(r()*10),r)
    }
    light(a,0,1.906,.263,.81)
  }
  // Brass last-orders bell, packets of crisps and straws.
  turned(back,brass,.943,1.974,.149,[[.093,0],[.088,.023],[.071,.039],[.049,.123],[.021,.137],[.014,.176],[0,.177]])
  box(back,brass,.847,2.153,.153,.234,.021,.028)
  bar(back,fumed,[.943,1.985,.149],[.953,1.788,.276],.006)
  for(let i=0;i<11;i++){
    const pack=part(back,.796,1.095+i*.092,.179+r()*.026,r()*.33)
    pack.rotation.x=-.146
    const color=[0xa83327,0x244579,0x40242a,0x85512b][i%4]
    box(pack,color,0,0,0,.119,.123,.042)
    for(const s of [-1,1])box(pack,0x8a7357,0,s*.054,.02,.131,.009,.015)
    const badge=art('snacks'+i%4,88,91,(c,w,h)=>{
      c.fillStyle=['#862929','#263b56','#391c22','#734127'][i%4]
      c.fillRect(0,0,w,h);c.fillStyle='#bc9451'
      c.beginPath();c.ellipse(44,43,33,25,-.262,0,PI*2);c.fill()
      text(c,['SALT','CHIPS','BEEF','CHILLI'][i%4],44,42,19,75,'#271e19')
      text(c,'K E N T',44,76,11,78,'#f4e7ca')
    })
    label(pack,badge,0,.004,.024,.105,.098)
  }
  for(let i=0;i<2;i++){
    const x=-1.89+i*.117
    cyl(g,brass,x,1.189,-.286,.042,.048,.144,12)
    for(let j=0;j<13;j++)bar(g,ink,[x,1.171,-.284],[x+r()*.093-.047,1.347+r()*.029,-.336+r()*.091],.0038,5)
  }
  box(g,ink,-2.768,1.184,-1.508,.216,.126,.439)
  box(g,cast,-2.767,1.374,-1.486,.053,.254,.358).rotation.z=.224
  box(g,0x527a80,-2.729,1.374,-1.486,.011,.206,.326).rotation.z=.224
}
export function servery(room){
  // Leave a seating bay in front of the short return, with the other
  // return meeting the wall at the head of the cellar stairs.
  const g=part(room,.341,0,-5.754,-PI/2)
  counter(g)
  canopy(g)
  glasses(g)
  engines(g)
  stock(g)
  adverts(g)
  serviceProps(g)
  for(const [i,x] of [-2.161,-.866,1.966].entries())stool(g,x,.381,.717,.21,i!==1,.147-i*.177)
}

function serviceProps(g){
  const q=part(g,1.344,1.002,-1.587)
  const metal=paint(0x737f82,.243,.795)
  const lemon=new T.SphereGeometry(.038,8,6)
  turned(q,crystal,0,.012,0,[[0,0],[.041,0],[.053,.053],[.142,.145],[.144,.158],
    [.137,.159],[.042,.069],[0,.056]],18)
  for(let j=0;j<6;j++){
    const a=j*PI/3
    const fruit=mesh(q,lemon,j%3?0xf5bd35:0x91ac38,.069*sin(a),.147,.073*cos(a))
    fruit.scale.x=1.19;fruit.rotation.y=a
  }
  ring(q,steel,0,.172,0,.143,.0017,17)
  // Polished kettle beside the fruit, below the service-bell cord.
  const kettle=part(q,.291,0,-.082)
  turned(kettle,steel,0,0,0,[[.097,0],[.096,.104],[.089,.179],[.069,.21],[.022,.222],[0,.224]],16)
  turned(kettle,ink,0,.218,0,[[.034,0],[.032,.022],[0,.024]],10)
  cyl(kettle,cast,0,.013,0,.109,.105,.027,14)
  const hoop=mesh(kettle,new T.TorusGeometry(.126,.014,6,12,PI),ink,0,.064,0)
  hoop.rotation.y=PI*.31
  bar(kettle,metal,[-.072,.099,.012],[-.14,.197,.014],.024)
  // Selection of spare pump clips and a glass for loose cards.
  const tray=part(g,-1.818,1.119,-.328,-.163)
  for(let i=0;i<3;i++){
    const set=part(tray,.17+i*.119,.004,0,(i-1)*.24)
    badge(set,0,.011,0,i+2)
    set.rotation.x=-PI/2
  }
  const small=part(g,-1.184,1.119,-.318)
  turned(small,crystal,0,.004,0,[[.031,0],[.038,.022],[.045,.15],[.04,.152],[.031,.015]],12)
  ring(small,steel,0,.156,0,.043,.0016)
  for(let j=0;j<4;j++){
    const card=part(small,0,.108,(j-2)*.007)
    card.rotation.z=(j-1.5)*.209
    box(card,[0x9e4729,0xa38864,0x5c6c66,0xf1deaf][j],0,.032,0,.049,.123,.004)
    box(card,ink,0,.068,.004,.039,.005,.002)
  }
}
