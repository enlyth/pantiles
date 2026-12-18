// Looking down Market Street from the old market place. Dimensions are in
// the site grid. See data/geo/pink.md for the survey and photographs.
import * as T from 'three'
import {textureFile,group,place,paint,pbr,box,cyl,mesh,bar,buffers,profile,random,PI,cos,sin,lerp,ramp} from './core.js'
import {ground,hit,disc} from './ground.js'
import {pavement} from './paving.js'
import {iron,ivory,brass,lead,dark,zinc,brick,honey,render,roofTile,blockStone,
  wallFrame,elevation,masonry,pipe,cornice,plate,artwork,caption,stack} from './masonry.js'
import {plank} from './timber.js'
import {deliveryVan} from './delivery.js'
import {vanHorn} from './streetActions.js'
import {hedgeBuilder,leafLitter} from './west.js'

const chalk=0xeeeada,black=0x201f22,navy=0x253140,wood=0x9f6035
const sage=0xb5b79b,sash=0xf3efe5,deep=0x263d37
const lime=render.clone(),cellar=render.clone(),wash=render.clone(),greenBrick=render.clone()
lime.color.setRGB(1.28,1.255,1.18)
cellar.color.set(sage).multiplyScalar(1.43)
for(const [coating,tint] of [[wash,chalk],[greenBrick,0xa1a487]]){
  coating.normalMap=brick.normalMap
  coating.normalScale.set(.93,.94)
  coating.color.set(tint).multiplyScalar(1.44)
}
function frame(g,a,b,name,guard=false){
  const q=wallFrame(g,...a,...b,guard)
  q.name=name
  return q
}
const point=(q,u,v=0)=>[q.position.x+u*cos(q.rotation.y)+v*sin(q.rotation.y),
  q.position.z-u*sin(q.rotation.y)+v*cos(q.rotation.y)]
const level=(q,u,v)=>ground(...point(q,u,v))
const band=(q,m,y,h,d,z=0)=>box(q,m,q.len/2,y,z,q.len,h,d)
const bead=new T.SphereGeometry(1,9,6)
function oval(g,m,x,y,z,r,h=r,d=r){
  const o=mesh(g,bead,m,x,y,z)
  o.scale.set(r,h,d)
  return o
}
function lantern(g,x,y,z=0){
  const q=place(g,group(),x,y,z)
  const glass=paint(0xe1cfab,.36).clone()
  glass.emissive.setHex(0x805329);glass.userData.light='lantern'
  box(q,iron,0,0,.024,.125,.244,.057)
  cyl(q,glass,0,0,.118,.088,.106,.262,6)
  for(const t of [-1,1]){
    cyl(q,iron,0,t*.148,.118,.116,.115,.043,6)
    cyl(q,iron,0,t*.198,.118,t>0?.126:.044,t>0?.041:.12,.064,6)
    oval(q,iron,0,t*.241,.118,.029,.045,.029)
  }
  for(let j=0;j<6;j++){
    const a=PI*j/3
    bar(q,iron,[sin(a)*.093,-.132,.118+cos(a)*.093],[sin(a)*.109,.132,.118+cos(a)*.109],.009,5)
  }
}

// The brick footway bends round the cellar door. The tarmac surface, granite
// kerbs and street markings share their longitudinal stations and crossfall.
const westEdge=[[24.9,51.67],[27.9,51.47],[33.86,51.193],[37.18,51.59],
  [42.35,51.966],[46.17,53.23],[48.31,53.17],[50.16,54.2],[54.1,55.33]]
const eastEdge=[[24.9,56.36],[29.16,55.64],[36.95,55.394],[39.7,55.26],
  [42.72,54.795],[48.79,56.84],[54.1,58.78]]
const west=z=>profile(z,westEdge),east=z=>profile(z,eastEdge)
const roadY=(x,z)=>ground(x,z)+.016
const footY=(x,z)=>ground(x,z)+.082-.013*ramp(z,38,45)
function pavementStrip(g,mat,z0,z1,left,right,y,tile,cols=6,shade=false){
  const n=Math.ceil((z1-z0)/.29),p=[],uv=[],idx=[],c=[]
  for(let j=0;j<=n;j++){
    const z=lerp(z0,z1,j/n)
    for(let i=0;i<=cols;i++){
      const f=i/cols,x=lerp(left(z),right(z),f),k=p.length/3
      p.push(x,y(x,z),z)
      uv.push(z/tile,x/tile)
      const v=1+.049*cos(3*x+.76*z)+.067*sin(1.53*x-.4*z)-(shade?.22*(f-.5)**2*4:0)
      c.push(v,v,v*.982)
      if(i&&j)idx.push(k-1,k,k-cols-2,k,k-cols-1,k-cols-2)
    }
  }
  mesh(g,buffers(p,idx,uv,null,c),mat)
}
function paintedLines(g,side,start,end,seed){
  const rand=random(seed),marks=[],uv=[],ix=[],colors=[]
  // Smaller sections have flaked off nearer the kerb and around the gratings.
  for(let line=0;line<2;line++){
    const n=Math.ceil((end-start)/.054),s=side===west?1:-1
    let broken=0
    for(let i=0;i<=n;i++){
      const z=lerp(start,end,i/n),middle=side(z)+s*(.165+.153*line)
      const half=.036-.012*rand()**4
      for(const edge of [-1,1]){
        const x=middle+edge*(half+.004*rand()),v=.71+.26*rand()
        marks.push(x,roadY(x,z)+.008,z)
        uv.push(line,i/n)
        colors.push(v,.87*v,.62*v)
      }
      const k=marks.length/3-1
      if(rand()>.972)broken=rand()>.77?3:1
      if(i&&broken<=0)ix.push(k-3,k-1,k-2,k-2,k-1,k)
      broken--
    }
    // A T-bar caps each end of a double yellow line.
    if(line===0)for(const z of [start,end]){
      const x=side(z)+s*.243
      box(g,0xc59847,x,roadY(x,z)+.009,z,.337,.006,.045)
    }
  }
  mesh(g,buffers(marks,ix,uv,marks.map((_,i)=>i%3===1?1:0),colors),0xe2ba6a)
}
function grating(g,x,z,rot,width=.325,depth=.437){
  const q=place(g,group(),x,roadY(x,z)+.008,z,rot)
  q.rotation.order='YXZ'
  q.rotation.x=-Math.atan((level(q,0,.24)-level(q,0,-.24))/.48)
  q.rotation.z=Math.atan((level(q,.18,0)-level(q,-.18,0))/.36)
  box(q,0x211f1e,0,0,0,width,.012,depth)
  for(const s of [-1,1]){
    box(q,iron,s*(width-.024)/2,.009,0,.025,.019,depth)
    box(q,iron,0,.009,s*(depth-.026)/2,width,.019,.026)
  }
  for(let i=1;i<8;i++)box(q,lead,0,.008,depth*(i/8-.5),width-.022,.02,.022)
  box(q,iron,0,.011,0,.031,.02,depth)
}
function street(g){
  const q=group();g.add(q);q.name='Market Street • service lane'
  const asphalt=pavement(pbr('asphalt_04',0xc1bdba,.64),'asphalt_04')
  const foot=pavement(pbr('brick_pavement_04',0xffffff,.73),'brick_pavement_04')
  foot.color.setRGB(1.95,1.53,1.37)
  const kerb=pavement(pbr('stone_pavers',0xffffff,.46),'stone_pavers',.72)
  kerb.color.setRGB(1.36,1.39,1.42)
  const start=24.9,end=54.1
  pavementStrip(q,asphalt,start,end,west,east,roadY,3.94,13,true)
  pavementStrip(q,foot,start,end,z=>west(z)-1.68,z=>west(z)-.074,
    (x,z)=>ground(x,z)+lerp(.013,footY(x,z)-ground(x,z),ramp(z,start,26.12)),2.08,5)
  // One irregular granite sett at a time. Sink the outer faces down past
  // the asphalt to leave no slivers of daylight at the edge of the lane.
  const rand=random(3104)
  for(let a=start;a<end;){
    const b=Math.min(end,a+.228+.176*rand()),geo=new T.BoxGeometry()
    const p=geo.attributes.position,tex=geo.attributes.uv
    const bump=.002+.005*rand()
    for(let i=0;i<p.count;i++){
      const z=lerp(a,b-.003,p.getZ(i)+.5),x=west(z)+(p.getX(i)-.492)*.149
      const y=p.getY(i)>0?ground(x,z)+lerp(.017,footY(x,z)-ground(x,z)+bump,ramp(z,start,26.12)):ground(x,z)-.132
      p.setXYZ(i,x,y,z)
      tex.setXY(i,z/2.31,i<8?y/2.31:x/2.31)
    }
    geo.computeVertexNormals()
    mesh(q,geo,kerb)
    a=b
  }
  paintedLines(q,west,26.316,32.817,691)
  paintedLines(q,west,33.32,37.932,872)
  paintedLines(q,west,40.11,43.13,911)
  paintedLines(q,west,44.14,49.61,541)
  paintedLines(q,east,29.73,38.12,462)
  paintedLines(q,east,38.65,42.45,239)
  for(const z of [32.98,43.41])grating(q,west(z)+.22,z,-.022)
  grating(q,east(38.39)-.19,38.39,-.05)
  grating(q,54.91,26.17,-.17,.407,.42)
  // Slotted manhole cover where the pavement meets the access road.
  const cap=place(q,group(),52.886,roadY(52.886,30.83)+.011,30.83,-.092)
  cap.rotation.order='YXZ';cap.rotation.x=.051
  const steel=paint(0x564f44,.65,.4)
  cyl(cap,iron,0,0,0,.341,.341,.012,24)
  cyl(cap,steel,0,.008,0,.311,.311,.012,24)
  for(let i=-5;i<=5;i++){
    const a=Math.sqrt(.299**2-(i*.051)**2)
    for(const s of [-1,1])box(cap,iron,0,.015,i*.051,a*1.97,.005,.009,s*.036)
  }
  for(const t of [-1,1])box(cap,dark,t*.19,.017,0,.036,.013,.089)
}

// A pair of hipped roofs with shallow lead ridges. The rear edges of the two
// wings follow the survey, including the kink beside the Juliet balcony.
function roof(g,points,ridge,eave,rise){
  const a=eave+.047,b=a+rise,p=[],ix=[],uv=[]
  for(let j=0;j<4;j++){
    const verts=[points[j],points[(j+1)%4],ridge[j<2?1:0]]
    if(j%2===0)verts.push(ridge[j/2])
    const k=p.length/3
    for(const [i,[x,z]] of verts.entries()){
      p.push(x,i<2?a:b,z)
      uv.push(x/3.85,z/3.85)
    }
    ix.push(k,k+1,k+2)
    if(verts.length===4)ix.push(k,k+2,k+3)
    const [x,z]=points[j],[X,Z]=points[(j+1)%4]
    const q=wallFrame(g,x,z,X,Z)
    band(q,ivory,eave-.088,.177,.174,.041)
    band(q,lead,eave+.018,.041,.248,.061)
    bar(q,iron,[-.092,eave-.011,.154],[q.len+.092,eave-.011,.154],.057)
    const [u,v]=ridge[j>>1]
    bar(g,lead,[x,a,z],[u,b,v],.038,5)
  }
  mesh(g,buffers(p,ix,uv),roofTile)
  bar(g,lead,[ridge[0][0],b,ridge[0][1]],[ridge[1][0],b,ridge[1][1]],.056)
}
const cellarPanes=[]
function windowPane(g,[x,y,w,h],id,count=3){
  const k=id%4
  if(!cellarPanes[k]){
    const mat=artwork(96,144,(c,w,h)=>{
      const sky=c.createLinearGradient(0,0,w*.3,h)
      sky.addColorStop(0,'#4d5353');sky.addColorStop(.71,'#252723');sky.addColorStop(1,'#151a1c')
      c.fillStyle=sky;c.fillRect(0,0,w,h)
      for(const s of [0,1])for(let i=0;i<(k===0?3:k===1?22:11);i++){
        c.fillStyle='rgba(222,211,188,'+(.32+.18*cos(i*.74))+')'
        c.fillRect(s?w-i-1:i,0,1,h)
      }
      for(let i=0;i<[0,4,39,16][k];i++){
        c.fillStyle='rgba(231,227,215,.42)';c.fillRect(0,i*3,w,2.55)
      }
      c.strokeStyle='#111419';c.lineWidth=5;c.strokeRect(0,0,w,h)
    })
    mat.roughness=.114;mat.metalness=.235;mat.userData.light='pane'+k
    cellarPanes[k]=mat
  }
  const q=place(g,group(),x,y,-.131)
  plate(q,cellarPanes[k],0,h/2,0,w,h)
  for(const s of [-1,1]){
    box(q,sash,s*(w-.061)/2,h/2,.018,.062,h,.101)
    box(q,sash,0,h/2+s*(h-.064)/2,.024,w-.086,.065,.095)
  }
  box(q,sash,0,h*.543,.045,w-.082,.051,.094)
  for(let j=1;j<count;j++)box(q,sash,w*(j/count-.5),h/2,.017,.023,h-.089,.045)
  box(q,ivory,0,-.03,.088,w+.1,.062,.224)
}
function mailSlot(g,x,y,z,m=brass){
  box(g,m,x,y,z,.238,.068,.034)
  box(g,0x634329,x,y,z+.018,.215,.039,.018)
  box(g,m,x,y+.009,z+.03,.209,.021,.017)
}
function paneled(g,m,x,y,z,w,h){
  box(g,0x45483d,x,y,z,w,h,.028)
  box(g,m,x,y,z+.015,w-.033,h-.036,.032)
  for(const s of [-1,1]){
    box(g,m,x+s*w/2,y,z+.011,.024,h+.038,.054)
    box(g,m,x,y+s*h/2,z+.009,w,.023,.05)
  }
}
function cellars(g,footprints){
  const A=[51.34,42.35],B=[50.81,37.18],C=[46.72,37.03],D=[46.76,42.47]
  const E=[52.65,46.17],F=[48,42.44],G=[49.21,47.11]
  footprints.push([A,B,C,D],[E,A,F,G])
  const q=frame(g,A,B,'Market Cellars',true),mid=q.len/2
  const windows=[[.919,.248,1.098,1.267],[q.len-.919,.248,1.098,1.267],
    [.916,2.689,.935,1.051],[mid,2.689,.928,1.051],[q.len-.916,2.689,.935,1.051]]
  elevation(q,cellar,-1.23,3.99,[...windows,[mid,-.548,1.535,2.067]].map(r=>[...r,'void']),{recess:.208})
  windows.forEach((win,i)=>windowPane(q,win,i))
  for(const s of [-1,1]){
    const u=mid+s*.378
    box(q,0x323733,u,.482,-.204,.763,2.077,.04)
    box(q,sage,u,.479,-.161,.742,2.045,.064)
    paneled(q,sage,u,.874,-.133,.519,1.054)
    paneled(q,sage,u,-.078,-.133,.519,.557)
    box(q,black,mid+s*1.676,-.687,.025,1.845,.701,.158)
    box(q,ivory,u,-.537,-.129,.736,.046,.079)
    box(q,sage,mid+s*.746,.505,-.118,.044,2.068,.197)
  }
  mailSlot(q,mid+.376,.279,-.112)
  oval(q,brass,mid-.362,.881,-.079,.041)
  oval(q,brass,mid-.026,.304,-.09,.018)
  box(q,brass,mid-.043,.278,-.097,.049,.123,.053)
  masonry(q,blockStone,mid,-.593,.014,1.526,.084,.427)
  masonry(q,blockStone,mid,-.69,.153,1.528,.111,.469)
  for(const u of [.104,mid-.929,mid+.929,q.len-.104]){
    box(q,sage,u,.635,.021,.212,1.958,.089)
    for(const [y,h,w,d] of [[1.529,.042,.238,.118],[1.601,.105,.283,.162],
      [1.686,.062,.335,.187],[1.739,.036,.386,.219]])box(q,sage,u,y,.028,w,h,d)
  }
  band(q,sage,2.018,.584,.096,.018)
  cornice(q,2.438,.072,sage)
  box(q,0x777861,mid,2.007,.068,1.742,.359,.016)
  caption(q,'MARKET CELLARS',mid,2.005,.082,1.718,.333,'#b5b79b','#3c392c',{border:false,style:'bold',size:.615,track:.051})
  const side=frame(g,B,C,'Side return to the yard of 21b',true)
  elevation(side,cellar,-1.25,4)
  band(side,black,-.68,.68,.108,.021)
  band(side,sage,2.018,.581,.069,.001)
  cornice(side,2.441,.03,sage)
  for(const [x,y] of [[.466,1.359],[.639,3.703]]){
    box(side,0xc2ae92,x,y,.023,.234,.196,.052)
    box(side,0x625544,x,y,.051,.202,.153,.013)
    for(let i=-2;i<=2;i++)box(side,0xaf9378,x,y+i*.029,.066,.188,.012,.012)
  }
  for(const [v,w] of [[C,D],[D,A]])elevation(wallFrame(g,...v,...w),greenBrick,-1.341,4)
  roof(g,[A,B,C,D],[[49.11,40.697],[48.88,38.92]],3.97,.904)
  const wing=frame(g,E,A,'Market Cellars • rear wing',true)
  const openings=[[.952,.222,.809,1.008],[2.795,.234,.864,1.004],
    [.894,2.542,.795,1.063],[2.791,1.987,.877,1.703]]
  elevation(wing,greenBrick,-1.307,3.982,openings.map(r=>[...r,'void']),{scale:2.22})
  openings.forEach((win,i)=>windowPane(wing,win,3+i,2))
  for(let i=-2;i<=2;i++)bar(wing,iron,[2.803+i*.144,.194,.013],[2.803+i*.144,1.235,.013],.013,5)
  band(wing,black,-.717,.516,.061)
  pipe(wing,.236,-.843,3.971,.12)
  box(wing,lead,2.791,1.959,.131,1.179,.097,.487)
  for(const y of [2.067,2.884])box(wing,iron,2.791,y,.354,1.12,.041,.04)
  for(let j=-5;j<=5;j++)bar(wing,iron,[2.791+j*.111,1.955,.354],[2.791+j*.111,2.899,.354],.013,6)
  for(const s of [-1,1]){
    bar(wing,iron,[2.791+s*.55,2.888,.373],[2.791+s*.55,2.888,0],.025)
    oval(wing,brass,2.791+s*.55,2.936,.357,.03)
  }
  for(const [v,w] of [[F,G],[G,E]])elevation(wallFrame(g,...v,...w),greenBrick,-1.29,3.994)
  roof(g,[E,A,F,G],[[50.322,45.025],[49.986,43.986]],3.995,.821)
}

// The older terrace stops at No. 21. The side wall stands just proud of
// the original shell so the sashes project into properly shaded reveals.
function number21(g){
  const q=frame(g,[50.211,33.898],[50.4,23.9],'21 The Pantiles • Market Street')
  const d=.185,door=1.666
  hit(...point(q,q.len/2,.101),q.len+.015,.253,q.rotation.y)
  const cuts=[[door,-.07,1.063,2.38,'solid'],[4.296,1.131,1.163,1.596,'blind'],
    [7.54,1.131,1.163,1.596,'sash']]
  for(const x of [1.69,4.317,7.581])cuts.push([x,4.86,1.194,1.793],[x,7.843,1.164,1.504])
  elevation(q,lime,-1.21,9.943,cuts,{z:d,recess:.169,weather:.48})
  for(const x of [.022,q.len-.022])masonry(q,lime,x,4.377,.084,.064,11.13,.211)
  for(const [x,y,w,h,type] of cuts){
    if(type==='solid')continue
    box(q,ivory,x,y+h+.08,d+.017,w+.279,.147,.103)
    box(q,0xbab6a7,x,y+h+.161,d+.037,w+.329,.039,.153)
    box(q,0xc9c5ba,x,y-.082,d+.034,w+.193,.073,.172)
    if(y<2&&x<6){
      for(let j=-3;j<=3;j++)bar(q,iron,[x+j*.139,y,d+.067],[x+j*.139,y+h,d+.067],.011,6)
      for(const k of [.309,h-.214])box(q,iron,x,y+k,d+.07,w+.12,.029,.029)
    }
  }
  for(const [a,b] of [[0,door-.536],[door+.536,q.len]]){
    const x=(a+b)/2
    masonry(q,0x393731,x,-.408,d+.016,b-a,1.493,.068)
    box(q,0x454239,x,.356,d+.035,b-a,.061,.081)
  }
  cornice(q,9.946,.151)
  band(q,ivory,4.166,.13,.156,d+.025)
  band(q,0xbcb9ae,4.27,.067,.216,d+.038)
  band(q,0x918d81,9.835,.039,.331,d-.028)
  for(const u of [.252,9.836])pipe(q,u,-.848,9.88,d+.083)
  for(const u of [2.767,6.083]){
    box(q,0x16191a,u,.563,.198,.312,.177,.048)
    for(let i=-2;i<=2;i++)box(q,lead,u,.563+.031*i,.23,.308,.013,.019)
  }
  // Return the shop's dark corner trim. A small street-name board sits
  // high enough to be read from the foot of Pink Alley.
  const sign=0x212724
  box(q,sign,q.len-.011,2.071,.049,.169,3.539,.305)
  box(q,ivory,8.542,3.401,d+.036,1.733,.414,.066)
  caption(q,'MARKET STREET',8.542,3.401,d+.083,1.667,.354,'#242829','#f6f0df',{style:'bold',track:.048,size:.701})
  caption(q,'21a',2.464,1.419,d+.069,.238,.146,'#272821','#fff0d8',{style:'bold'})
  lantern(q,2.48,2.026,d)
  box(q,ivory,door,2.424,d+.09,1.491,.159,.294)
  box(q,lead,door,2.531,d+.123,1.582,.061,.433)
  for(const s of [-1,1])box(q,ivory,door+s*.607,1.12,d+.049,.131,2.423,.159)
  for(let j=0;j<3;j++)masonry(q,blockStone,door,-.17-.154*j,.317+.247*j,1.38,.19,.312)
  masonry(q,blockStone,door,-.544,.432,1.335,.657,.578)
  hit(...point(q,door,.565),1.411,.868,q.rotation.y)
  // The back of the return is visible above 21b's boundary.
  const rear=frame(g,[43.62,33.783],[50.211,33.898],'Rear elevation of No. 21')
  const rearCuts=[]
  for(const x of [1.39,4.193])for(const y of [1.446,4.976,7.99])rearCuts.push([x,y,1.158,1.354])
  elevation(rear,wash,-1.05,9.969,rearCuts,{z:.19})
  pipe(rear,5.22,-.801,9.938,.245)
  cornice(rear,9.932,.17)
  band(rear,0x353535,.101,.461,.256,.092)
  box(rear,ivory,6.638,4.524,.081,.202,10.92,.228)
}
function pickets(g,length,y0,y1,spikes=true){
  const n=Math.max(4,Math.round(length/.133))
  for(const y of [y0,y0+(y1-y0)*.54,y1])box(g,iron,length/2,y,0,length,.034,.035)
  for(let j=0;j<=n;j++){
    const u=length*j/n
    box(g,iron,u,(y0+y1)/2,0,j%n?.021:.04,y1-y0+.086,.026)
    if(spikes){
      cyl(g,iron,u,y1+.072,0,.016,.049,.069,4)
      cyl(g,iron,u,y1+.145,0,.05,.002,.077,4)
    }
  }
}
function gardenGate(g){
  const A=[50.214,33.877],B=[50.548,35.513],C=[50.836,37.214]
  const q=frame(g,B,A,'21b • limewashed wall',true)
  masonry(q,lime,q.len/2,.303,.036,q.len,2.859,.304)
  band(q,ivory,1.724,.121,.409,.047)
  for(let i=0;i<14;i++)masonry(q,honey,(i+.5)*q.len/14,1.815,.035,q.len/14-.005,.063,.327)
  caption(q,['21b','The Pantiles'],.385,1.429,.204,.548,.205,'#24201e','#f0ede0',{style:'bold',size:.86})
  masonry(q,0x373432,q.len/2,-.613,.064,q.len,.652,.314)
  hit(...point(q,q.len/2,.11),q.len+.025,.227,q.rotation.y)
  const gate=frame(g,C,B,'21b • spearhead gate',true)
  masonry(gate,honey,gate.len/2,-.705,0,gate.len,.588,.281,1.43)
  band(gate,blockStone,-.41,.054,.297)
  pickets(gate,gate.len,-.333,1.336)
  for(const s of [-1,1])box(gate,iron,gate.len/2+s*.025,.512,0,.038,1.734,.047)
  box(gate,iron,.761,.653,.017,.226,.125,.057)
  oval(gate,brass,.758,.645,.058,.023)
  for(const t of [0,gate.len])for(const h of [-.189,1.26])cyl(gate,iron,t,h,0,.036,.036,.089,8)
  const wall=frame(g,[46.733,37.182],[46.682,33.864],'Rear garden enclosure')
  masonry(wall,lime,wall.len/2,.49,0,wall.len,3.508,.289)
  band(wall,ivory,2.26,.078,.337)
  const rear=frame(g,[47.078,34.001],[50.204,34.048],'21b • side entrance')
  masonry(rear,0xb8ae95,rear.len/2,-.283,1.473,rear.len,.588,2.969)
  masonry(rear,blockStone,rear.len/2,.016,1.47,rear.len,.044,2.965)
  box(rear,ivory,2.01,1.206,.144,1.071,2.361,.123)
  box(rear,navy,2.01,1.174,.198,.924,2.268,.045)
  for(const s of [-1,1])for(const t of [.536,1.622])paneled(rear,navy,2.01+s*.191,t,.213,.298,.825)
  mailSlot(rear,2.01,1.093,.227)
  lantern(rear,1.217,1.909,.102)
  for(let j=0;j<3;j++)masonry(rear,blockStone,3.153+j*.212,-.351,2.108,.253,.683-j*.227,1.366)
}

function delivery(g){
  const x=53.752,z=40.984,turn=.063
  const h=(a,b)=>roadY(x+a*cos(turn)+b*sin(turn),z-a*sin(turn)+b*cos(turn))
  const l=h(-.757,1.29),r=h(.757,1.29),L=h(-.757,-1.42),R=h(.757,-1.42)
  const dz=(l+r-L-R)/5.42,dx=(r+R-l-L)/3.028
  const y=(l+r+L+R)/4+.065*dz-Math.abs(l-r-L+R)/4-.002
  const van=place(g,deliveryVan(),x,y,z)
  van.rotation.set(-Math.atan(dz),turn,Math.atan(dx),'YXZ')
  vanHorn(van)
  hit(x,z,1.793,4.33,turn)
}
// Behind the corner buildings the gables face back towards Market Street.
// These faces close the north side of the Regency terrace in frant.js.
function terraceBack(g){
  const q=frame(g,[52.37,48.3],[30.24,53.86],'Regency Terrace • back of the service court')
  const openings=[]
  for(let i=0;i<4;i++){
    const w=q.len/4,u=(i+.5)*w
    for(const x of [u-w*.226,u+w*.226]){
      openings.push([x,1.439,1.313,1.762],[x,4.826,1.177,2.054],[x,8.289,1.092,1.458])
    }
    pipe(q,i*w+.356,-.46,10.604)
  }
  elevation(q,wash,-1.532,10.597,openings)
  cornice(q,10.533,.066);band(q,0xb6b3aa,.22,.783,.108,.004)
  for(const [u,h] of [[.86,2.11],[4.79,3.154],[11.53,1.76]]){
    box(q,lead,u,h,.078,.455,.512,.121)
    for(let j=-4;j<5;j++)box(q,iron,u,h+.05*j,.146,.441,.013,.038)
  }
  const side=frame(g,[56.266,49.612],[52.493,50.712],'No. 4 • gallery return')
  elevation(side,lime,-1.237,7.394,[[1.316,.594,1.407,2.173,'service'],[1.346,4.468,1.38,1.64]])
  cornice(side,7.311);pipe(side,.292,-.634,7.363)
  band(side,0x393934,.153,.663,.085)
  // A short hipped projection returns from the taller main block.
  const turn=frame(g,[53.026,50.639],[52.365,48.255],'Party wall beside No. 4')
  elevation(turn,greenBrick,-1.071,7.346,[[1.266,4.722,.768,1.317]])
  cornice(turn,7.274)
  pipe(turn,turn.len-.162,-.964,7.293,.159)
  masonry(turn,lime,turn.len-.085,3.87,.007,.31,8.439,.323)
}

const fan=new T.CircleGeometry(.322,18,0,PI),rim=new T.TorusGeometry(.325,.022,5,19,PI)
function landingDoor(g,x,y,label){
  const q=place(g,group(),x,y,0)
  box(q,ivory,0,1.135,-.046,1.074,2.26,.117)
  box(q,navy,0,1.092,.017,.926,2.144,.092)
  for(const s of [-1,1])for(const h of [.472,1.293])paneled(q,navy,s*.198,h,.057,.308,.663)
  mesh(q,fan,0xb3b4ac,0,1.683,.075)
  mesh(q,rim,navy,0,1.684,.088)
  for(let i=1;i<4;i++)bar(q,navy,[0,1.683,.085],[.316*cos(i*PI/4),1.683+.316*sin(i*PI/4),.087],.013,6)
  mailSlot(q,0,.905,.084,zinc)
  caption(q,label,0,1.425,.104,.191,.107,'#253140','#ecdcb5',{border:false,style:'bold',font:'Arial'})
  mesh(q,new T.TorusGeometry(.052,.011,5,12),zinc,0,1.558,.115)
  box(q,zinc,label==='4A'?-.432:.431,1.066,.092,.045,.154,.044)
}
function ironStair(q){
  const t=.232,r=.185,u=4.854,h=2.084,z=1.184
  for(const [a,b,y] of [[2.61,3.484,h-.37],[3.484,3.69,h-.185],[3.69,u,h]]){
    box(q,lead,(a+b)/2,y-.095,.854,b-a,.189,1.694)
    box(q,iron,(a+b)/2,y-.19,1.642,b-a,.141,.089)
  }
  for(const x of [2.851,4.661]){
    cyl(q,iron,x,.513,1.564,.049,.044,2.712,9)
    bar(q,iron,[x,.972,1.563],[x,1.791,.487],.036,5)
  }
  for(const [a,b,y] of [[2.698,3.681,h+.551],[3.687,u,h+.897]]){
    const rail=place(q,group(),a,0,1.699)
    pickets(rail,b-a,y-.84,y,false)
    bar(q,iron,[a,y+.036,1.698],[b,y+.036,1.698],.027)
  }
  for(let i=0;i<15;i++){
    const x=u+(i+.5)*t,y=h-r*(i+1)
    box(q,lead,x,y-.023,z,t+.036,.046,.983)
    box(q,0x333637,x-t*.446,y+.067,z,.037,.146,.972)
    if(i%4===0||i===14)box(q,iron,x,y-.084,z,.083,.143,1.13)
  }
  for(const s of [-1,1]){
    const v=z+s*.519
    for(let j=0;j<=15;j++){
      const x=u+t*j,y=h-r*j
      box(q,iron,x,y+.404,v,.023,.985,.026)
    }
    box(q,iron,u+7.5*t,h-7.5*r-.199,v,15*Math.hypot(t,r),.18,.038).rotation.z=-Math.atan2(r,t)
    for(const y of [.061,.929])bar(q,iron,[u,h+y,v],[u+15*t,h+y-15*r,v],.025)
  }
}
function rearStair(g,footprints){
  const A=[62.96,39.98],B=[54.88,42.72],C=[56.95,48.79],D=[66.37,46.93]
  const q=frame(g,A,B,'4a and 4b • back stairs',true)
  footprints.push([A,B,C,D])
  const cuts=[[1.284,-.582,1.084,2.029,'service'],[3.84,-.207,1.293,1.303,'blind'],
    [6.935,.159,1.236,1.424,'blind'],[4.252,2.083,1.057,2.271,'void'],[6.882,2.696,1.201,1.502,'sash']]
  elevation(q,wash,-1.366,4.941,cuts)
  band(q,0x393534,-.641,.584,.091)
  pipe(q,8.14,-.781,4.924)
  landingDoor(q,4.252,2.093,'4A')
  lantern(q,3.353,3.83)
  const l=wallFrame(q,0,1.792,2.694,1.792)
  elevation(l,lime,-1.199,4.751,[[1.417,.19,1.202,1.235,'office'],[1.416,2.72,1.217,1.416]])
  pipe(l,.231,-.736,4.858)
  const small=wallFrame(q,2.694,1.792,2.694,-.01)
  elevation(small,lime,-1.196,4.739,[[1.083,1.719,1.044,2.245,'void']])
  landingDoor(small,1.084,1.718,'4B')
  lantern(small,.21,3.747)
  for(let j=0;j<15;j++){
    const y=1.862+j*.194,w=y>4.033?1.789:.533
    box(small,ivory,w*.5,y,.021,w,.192,.043).rotation.x=-.081
  }
  masonry(q,roofTile,1.293,4.827,.946,2.981,.136,2.034).rotation.x=.142
  box(q,ivory,1.382,4.686,1.886,2.861,.122,.127)
  bar(q,iron,[-.05,4.713,1.978],[2.793,4.713,1.978],.057)
  const outer=wallFrame(q,0,-.074,0,1.81)
  elevation(outer,wash,-1.289,4.774)
  ironStair(q)
  const side=wallFrame(g,...B,...C)
  elevation(side,brick,-1.197,4.92,[[1.447,.098,.827,1.369,'blind'],[3.217,.07,.831,1.38,'blind'],
    [4.972,-.154,.938,1.558,'service'],[1.478,2.598,.985,1.624],[3.24,2.599,.983,1.611],[4.931,2.611,.949,1.611]])
  pipe(side,.19,-.802,4.96)
  for(const [v,w] of [[C,D],[D,A]])elevation(wallFrame(g,...v,...w),wash,-1.505,4.916)
  roof(g,[A,B,C,D],[[61.866,43.318],[58.716,44.411]],4.909,1.218)
  stack(q,7.282,4.907,-2.376,.91,1.836,2)
}

// A series of asphalt repairs, with narrow fissures radiating towards the
// wheel tracks. Colour and grooves are independent of the lighting preset.
function repairs(g){
  const rand=random(7661),overlay=pavement(pbr('asphalt_04',0x908d85,.7),'asphalt_04')
  const p=[],uv=[],ix=[],c=[]
  function crack(x,z,a,n,branch){
    let last
    for(let i=0;i<=n;i++){
      const half=(.003+.009*rand())*(branch?.61:1),u=p.length/3
      for(const s of [-1,1]){
        const X=x+s*sin(a)*half,Z=z-s*cos(a)*half,b=.54+.34*rand()
        p.push(X,roadY(X,Z)+.008,Z)
        c.push(b,b,b);uv.push(X,Z)
      }
      if(i)ix.push(last,u,last+1,u,u+1,last+1)
      last=u
      if(!branch&&i===Math.round(n*.46))crack(x,z,a+1.01,4,true)
      a+=(rand()-.5)*1.161
      x+=.064*cos(a);z+=.067*sin(a)
    }
  }
  for(const [x,z,w,d] of [[52.34,27.855,.606,.889],[54.191,33.05,.713,.892],[52.534,36.45,.811,.408],
    [54.63,27.87,.364,1.06],[53.41,31.53,.347,.486],[52.191,33.37,.519,.552],[53.731,26.04,.415,.201]]){
    pavementStrip(g,overlay,z,z+d,()=>x-w*.5+rand()*.043,()=>x+w*.5-rand()*.051,
      (x,z)=>roadY(x,z)+.004,2.364,3)
    for(let j=0;j<3;j++)crack(x+(rand()-.5)*w,z+rand()*d,PI*1.9*rand(),7+Math.floor(8*rand()),false)
  }
  const tar=paint(0x403831,.875)
  tar.side=T.DoubleSide
  mesh(g,buffers(p,ix,uv,null,c),tar)
}
function plantingWall(g,pts,high=false){
  const stone=0xaca795
  for(let j=1;j<pts.length;j++){
    const q=frame(g,pts[j-1],pts[j],high?'Boundary of the rear yard':'Low wall of the loading court')
    const y=level(q,q.len/2),h=y+(high?2.21:.529)
    hit(...point(q,q.len/2),q.len+.118,.32,q.rotation.y)
    masonry(q,honey,q.len/2,(h+y-.441)/2,0,q.len,h-y+.441,.276,1.381)
    masonry(q,blockStone,q.len/2,h+.027,0,q.len+.026,.088,.313)
    const n=Math.ceil(q.len/2.779)
    for(let k=0;k<=n;k++){
      const u=k*q.len/n
      if(k||j===1){
        const cap=level(q,u)+(high?2.38:1.024)
        masonry(q,brick,u,(cap+y-.323)/2,0,.354,cap-y+.323,.345)
        box(q,stone,u,cap,0,.413,.078,.409)
        box(q,ivory,u,cap+.047,0,.375,.039,.377)
        disc(...point(q,u),.214)
      }
      if(k===n||high)continue
      const w=q.len/n,X=u+w,v=level(q,u)+1.016,V=level(q,X)+1.016
      for(const lift of [0,.258])bar(q,iron,[u,v-lift,0],[X,V-lift,0],lift?.021:.028)
      const rail=plank(q,u+w*.5,(v+V)*.5+.064,0,.112,.068,Math.hypot(w,V-v)-.301,j+k,PI/2)
      rail.rotation.order='YXZ';rail.rotation.x=-Math.atan2(V-v,w)
      const posts=Math.max(1,Math.round(w/.331))
      for(let i=1;i<posts;i++){
        const top=lerp(v,V,i/posts)
        box(q,iron,u+w*i/posts,(h+top)/2,0,.022,top-h,.022)
      }
    }
  }
}
const crossing=[55.692,36.923]
function yard(g){
  plantingWall(g,[crossing,[55.88,30.171],[56.721,29.282],[60.806,30.144],[64.607,31.316],[68.224,32.787]])
  plantingWall(g,[[62.831,39.896],[65.683,38.18],[67.973,36.981],[68.19,33.084]],true)
  // A row of parking bays leaves the pink brick alley clear.
  const court=frame(g,[67.959,27.997],[57.238,25.418],'Shop parking bays')
  const asphalt=pavement(pbr('asphalt_04',0xb8b1a6,.693),'asphalt_04')
  const grid=(l,r,a,b,amount,m,n=1)=>{
    const p=[],uv=[],idx=[],c=[]
    for(let j=0;j<=14;j++)for(let i=0;i<=n;i++){
      const u=lerp(l,r,i/n),v=lerp(a,b,j/14),[x,z]=point(court,u,v),k=p.length/3
      p.push(x,ground(x,z)+amount,z)
      uv.push(u*.244,v*.244)
      const f=.859+.103*sin(u*12)*cos(v*8)+.056*cos(u+v*.67)
      c.push(f,f,f*.968)
      if(i&&j)idx.push(k-1,k,k-n-2,k,k-n-1,k-n-2)
    }
    mesh(g,buffers(p,idx,uv,null,c),m)
  }
  grid(0,court.len,-4.289,0,.014,asphalt,36)
  for(let i=1;i<=3;i++){
    const a=court.len*i/4
    grid(a-.034,a+.034,-3.83,-.261,.022,0xbbaf94)
  }
  // A short apron beyond the van connect the road to the next row.
  pavementStrip(g,asphalt,48.86,54.13,z=>east(z)-.04,z=>east(z)+3.144,
    (x,z)=>ground(x,z)+.009,4.55,5)
}

// Cut flowers use real stems, open cups, overlapping petals and seed heads.
// A batch per arrangement avoids a mesh and a draw call for every petal.
const leafMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.71})
const leafTints=[0x41582b,0x658241,0x819643,0x304228,0x597443,0x738961]
const petals=[[0xf4d8b4,0xfff0d9,0xfffaf4],[0xc74449,0xac2d43,0xdf6476],
  [0xe39445,0xde7835,0xf3b456],[0x8563a1,0xad87b6,0xa390ba],[0xd56b96,0xe998ac,0xffc1bc]]
function foliage(g,seed){
  const p=[],c=[],uv=[],idx=[],rand=random(seed)
  const twigs=[],cards=[],st=[],tint=[]
  const vertex=(x,y,z,tint,k)=>{
    p.push(x,y,z);uv.push(x,z)
    c.push(tint.r*k,tint.g*k,tint.b*k)
  }
  function leaf(x,y,z,a,len,w,h,hex,scale=1){
    const tint=new T.Color(hex),k=p.length/3
    const dx=len*cos(a),dz=len*sin(a),u=w*sin(a),v=w*cos(a)
    vertex(x,y,z,tint,scale*.48)
    vertex(x+dx*.46-u,y+h*.64+w*.21,z+dz*.46+v,tint,scale*.88)
    vertex(x+dx,y+h,z+dz,tint,scale*1.31)
    vertex(x+dx*.46+u,y+h*.64-w*.17,z+dz*.46-v,tint,scale*.73)
    idx.push(k,k+1,k+2,k,k+2,k+3)
  }
  function bush(x,y,z,w,h,d,n,muted=false){
    const shade=muted?[0x57613d,0x748259,0x576f4a,0x989a6b]:leafTints
    const core=mesh(g,shrubGeo,leafLitter(),x,y,z)
    core.scale.set(w*.661,h*.66,d*.672)
    for(let i=0;i<n;i++){
      const a=rand()*PI*2,t=rand()*2-1,spread=(.79+.259*rand())*Math.sqrt(1-t*t)
      const X=x+cos(a)*w*spread,Y=y+h*t*.933,Z=z+sin(a)*d*spread
      // Tapered sprays from the same leafy bough atlas as the street trees.
      const sprig=.21+.158*rand(),yaw=a+(rand()-.5)*1.825
      const v0=rand()<.5?.5:.75,u0=Math.floor(rand()*4)*.25
      const k=twigs.length/3
      for(const row of [0,1])for(const sign of [-1,1]){
        const width=sign*sprig*.487,along=(row-.484)*sprig
        twigs.push(X-width*sin(yaw)+along*cos(yaw)*.78,Y+along*.72+width*.24,Z+width*cos(yaw)+along*sin(yaw)*.78)
        st.push(u0+(sign===1?.249:.001),v0+row*.248+.001)
        const light=(.72+rand()*.291)*(.91+.26*t)*(row?.994:.637)
        tint.push(light*.981,light,light*(muted?1.213:.81))
      }
      cards.push(k,k+1,k+2,k+1,k+3,k+2)
      for(let j=0;j<2;j++){
        const l=.041+.093*rand()
        leaf(X,Y,Z,a+j*2.29,l,l*(.148+.143*rand()),l*(1.19*rand()-.46),shade[(i+j)%shade.length],.883+.412*t)
      }
    }
  }
  function flower(x,y,z,a,r,kind){
    const rose=kind===1||kind===4
    const tint=new T.Color(petals[kind][Math.floor(rand()*3)])
    const tilt=rand()*.773+.139,cs=cos(a),sn=sin(a)
    for(let row=0;row<(rose?3:1);row++){
      const count=(rose?8:kind===3?6:11)-row
      for(let j=0;j<count;j++){
        const t=j/count*PI*2+row*.817+rand()*.085,C=cos(t),S=sin(t)
        const l=r*(1-row*.231)*(.85+.239*rand()),w=l*(rose?.438:.255)
        const h=l*((rose?.37+row*.565:.189)+rand()*.283)
        const k=p.length/3
        const pt=(u,v,b,f)=>{
          const X=C*u-S*v,Z=S*u+C*v,Y=b*cos(tilt)-X*sin(tilt)
          const outward=X*cos(tilt)+b*sin(tilt)
          vertex(x+cs*outward-sn*Z,y+Y,z+sn*outward+cs*Z,tint,f)
        }
        pt(0,0,0,.46)
        pt(.659*l,w,h*.615,.809)
        pt(l,w*.47,h*1.031,1.23)
        pt(l,-w*.54,h,1.09)
        pt(.719*l,-w,h*.454,.91)
        idx.push(k,k+1,k+4,k+1,k+2,k+4,k+4,k+2,k+3)
      }
    }
    if(!rose)oval(g,kind===2?0x723e22:0xce903d,x+.24*r*cs*sin(tilt),y+.124*r,z+.24*r*sn*sin(tilt),r*.273,r*.202,r*.271)
  }
  function sprays(x,y,z,kind=0,size=1,n=13){
    for(let i=0;i<n;i++){
      const a=i*2.398+seed,d=Math.sqrt(i/n)*(.167+rand()*.043)*size
      const X=x+d*cos(a),Z=z+d*sin(a),Y=y+(.347+rand()*.138-.119*i/n)*size
      bar(g,i%2?0x465e2e:0x698042,[x+d*cos(a)*.359,y-.095,z+d*sin(a)*.359],[X,Y,Z],.0041*size,4)
      for(let j=0;j<6;j++){
        const f=.22+.124*j,L=(.065+rand()*.071)*size
        leaf(lerp(x,X,f),lerp(y,Y,f),lerp(z,Z,f),a+2.39*j,L,L*.237,L*(.37+rand()*.6),leafTints[(i+j)%6])
      }
      if(kind===3){
        for(let k=0;k<4;k++){
          const t=a+k*2.39
          flower(X+cos(t)*.02,Y-.096+k*.033,Z+sin(t)*.02,t,.03*size,kind)
        }
      }else flower(X,Y,Z,a,(kind===0?.042:kind===2?.052:.058)*size*(.858+.238*rand()),kind)
    }
  }
  function finish(){
    mesh(g,buffers(p,idx,uv,null,c),leafMat)
    if(cards.length)mesh(g,buffers(twigs,cards,st,null,tint),sprigMat)
  }
  return {bush,sprays,finish}
}
const sprigMat=new T.MeshStandardMaterial({map:textureFile('trees/foliage.webp'),
  alphaTest:.45,side:T.DoubleSide,roughness:.94,vertexColors:true})
const shrubGeo=new T.IcosahedronGeometry(1,1)
const bucket=paint(0x888d85,.429,.486)
function flowers(g,f,x,y,z,kind,scale=1,n=13){
  const r=.135*scale,h=.298*scale
  cyl(g,bucket,x,y+h/2,z,r*.714,r,h,13)
  for(const v of [.049,.138,.878,.987]){
    const R=r*(.748+.283*v)
    cyl(g,zinc,x,y+h*v,z,R,R,.012,13)
  }
  cyl(g,0x292d22,x,y+h+.006,z,r*.949,r*.949,.004,13)
  f.sprays(x,y+h,z,kind,scale,n)
}
function crate(g,x,y,z,seed=0,rot=0){
  const q=place(g,group(),x,y,z,rot)
  for(const s of [-1,1]){
    for(const t of [-1,1])box(q,wood,s*.288,.151,t*.176,.043,.298,.047)
    for(let i=0;i<3;i++){
      const y=i*.097+.068
      plank(q,0,y,s*.201,.021,.076,.649,seed+i,PI/2)
      plank(q,s*.315,y,0,.021,.076,.398,seed+3+i)
      for(const t of [-1,1])box(q,iron,.285*t,y,s*.213,.011,.012,.005)
    }
    plank(q,0,.017,s*.089,.178,.034,.596,seed+5,PI/2)
  }
  return q
}
function potTree(g,x,y,z,w,seed){
  const q=place(g,group(),x,y,z),f=foliage(q,seed)
  q.scale.setScalar(w)
  box(q,0x57382b,0,.254,0,.492,.49,.492)
  for(const s of [-1,1])for(let j=0;j<9;j++){
    const v=.043+j*.056
    plank(q,s*.248,v,0,.035,.047,.503,seed+j)
    plank(q,0,v,s*.256,.035,.047,.518,seed+j+3,PI/2)
  }
  bar(q,wood,[0,.482,0],[.044,1.584,.083],.031)
  for(let i=0;i<5;i++){
    const a=i*2.391,b=1.465+.075*i,X=.262*cos(a),Z=.24*sin(a)
    bar(q,wood,[.018,1.141,.035],[X,b,Z],.016,5)
    f.bush(X,b,Z,.209,.25,.215,43,true)
  }
  f.finish()
}
function herbPlanter(g){
  // An oak trough against the face of the wall, with salvias and rosemary.
  const x=64.266,z=30.593,a=PI-.293
  const q=place(g,group(),x,ground(x,z)+.026,z,a),f=foliage(q,834)
  q.name='Herb trough'
  hit(x,z,2.069,.901,a)
  box(q,0x42332a,0,.326,0,1.867,.598,.604)
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      box(q,iron,.889*t,.321,.311*s,.06,.693,.064)
      for(const y of [.18,.525])oval(q,lead,.889*t,y,.347*s,.012)
    }
    for(let j=0;j<5;j++){
      const y=.123+j*.119
      plank(q,0,y,.31*s,.035,.109,1.875,j+57,PI/2)
      plank(q,.938*s,y,0,.034,.106,.649,j+67)
    }
    plank(q,0,.683,.316*s,.066,.057,1.981,7,PI/2)
    plank(q,.941*s,.676,0,.061,.042,.625,9)
  }
  for(let k=-2;k<=2;k++){
    f.bush(k*.353,.786,-.027,.25,.19,.179,31,true)
    f.sprays(k*.357,.784,k%2?.057:-.044,k%2?3:0,.931,k%2?6:8)
  }
  f.finish()
}
function planting(g){
  potTree(g,51.861,footY(51.861,42.015),42.015,1,35)
  potTree(g,48.166,.042,35.711,1.155,19)
  const f=foliage(g,621)
  // Holly and ivy screen the stepped property boundary at the back of the yard.
  const hedge=hedgeBuilder(g,random(8247),sprigMat,leafLitter())
  hedge(63.4,38.832,65.429,37.676,1.013,2.221,-.029)
  hedge(65.378,37.774,67.433,36.629,1.124,2.4,-.031)
  hedge(67.432,36.692,67.558,33.391,.991,1.916,-.018)
  hedge(65.964,32.608,67.235,33.021,.811,1.314,-.097)
  hedge(56.485,30.857,56.32,32.571,.963,1.492,-.006)
  herbPlanter(g)
  for(const [x,z,a] of [[63,33,1.138],[57,38,.934],[65,40,1.003]]){
    const y=ground(x,z)
    cyl(g,0x514136,x,y+.01,z,a,a,.091,15)
    for(let i=0;i<7;i++){
      const t=i*.898+x
      f.bush(x+.667*a*cos(t),y+.299+.094*sin(t),z+.667*a*sin(t),.351,.327,.344,35)
    }
  }
  for(const [x,y,z,w,h,d] of [[50.053,1.036,34.896,.398,.92,.842],[49.863,1.67,34.286,.39,.491,.643],
    [50.083,.44,35.4,.259,.803,.383],[49.264,.711,36.623,.896,.586,.315],
    [48.267,.633,35.685,.281,.434,.323]]){
    f.bush(x,y,z,w,h,d,91,true)
  }
  f.finish()
}

// Portable florist's barrow. A shallow canvas awning shades the flowers.
// Its frame and wheels are separate so the struts and spokes read in profile.
const awning=paint(0x295146,.914),edgeCloth=paint(0xe8dab8,.908)
const tyre=new T.TorusGeometry(.302,.028,6,28)
function wheel(q,x,y,z){
  mesh(q,tyre,black,x,y,z)
  cyl(q,iron,x,y,z,.066,.066,.131,12).rotation.x=PI/2
  cyl(q,brass,x,y,z,.047,.047,.145,12).rotation.x=PI/2
  for(let j=0;j<12;j++){
    const a=PI*j/6
    bar(q,iron,[x,y,z],[x+.296*cos(a),y+.296*sin(a),z],.011,5)
  }
}
function canvasTop(q){
  for(const s of [-1,1]){
    const panel=box(q,awning,0,2.402,s*.444,2.983,.044,.944)
    panel.rotation.x=s*.327
    for(const u of [-1.341,1.341]){
      const v=box(q,edgeCloth,u,2.425,s*.444,.065,.012,.946)
      v.rotation.x=s*.327
    }
    box(q,awning,0,2.169,s*.894,2.987,.21,.046)
    box(q,edgeCloth,0,2.08,s*.901,2.986,.019,.055)
    for(const u of [-1.238,1.238]){
      cyl(q,deep,u,1.469,s*.457,.026,.026,1.846,8)
      bar(q,iron,[u,1.927,s*.457],[u,2.419,s*.031],.014)
      bar(q,deep,[u,2.204,s*.875],[u,2.492,0],.023)
      box(q,brass,u,1.131,s*.457,.058,.073,.058)
    }
  }
  const side=buffers([0,2.239,-.894,0,2.239,.894,0,2.538,0],[0,1,2],[0,0,1,0,.5,1])
  for(const t of [-1,1])mesh(q,side,awning,-t*1.471,0,0,t<0?PI:0)
  box(q,deep,0,2.487,0,2.839,.064,.078)
  caption(q,'FINE   FLOWERS',0,2.172,.921,1.432,.194,'#295146','#f0dec3',{track:.147,size:.827,border:false})
}
function label(g,x,y,z,words){
  const q=place(g,group(),x,y,z)
  q.rotation.x=-.137
  box(q,wood,0,-.128,0,.024,.294,.021)
  box(q,wood,0,0,0,.279,.207,.036)
  caption(q,words,0,0,.023,.253,.179,'#272d2a','#eee9d9',{border:false,style:'italic',size:.91})
}
function florist(g){
  const x=58.941,z=29.018,a=PI-.211
  const y=ground(x,z)+.036
  const q=place(g,group(),x,y,z,a),f=foliage(q,1126)
  q.name='Fine Flowers • handcart'
  hit(x,z,2.772,1.462,a)
  for(const s of [-1,1]){
    wheel(q,-.842,.307,s*.536)
    for(const u of [-1.132,1.122]){
      bar(q,deep,[u,.187,0],[u,.657,s*.453],.027)
      const h=ground(...point(q,u,s*.435))-y
      box(q,deep,u,(.68+h)/2,s*.435,.061,.687-h,.061)
      box(q,iron,u,h+.02,s*.435,.094,.05,.091)
    }
    for(let j=0;j<4;j++)plank(q,0,.384+j*.094,s*.448,.04,.088,2.527,33+j,PI/2)
    for(const u of [-1.226,1.234])box(q,deep,u,.511,s*.437,.072,.409,.101)
    box(q,deep,0,.291,s*.424,2.562,.076,.091)
    bar(q,deep,[1.261,.655,s*.37],[1.574,.705,s*.37],.032)
  }
  for(let j=0;j<4;j++)plank(q,0,.755,(j-1.5)*.264,.259,.063,2.693,j+7,PI/2)
  box(q,deep,0,.503,0,2.451,.373,.851)
  box(q,deep,0,.477,.485,1.106,.353,.034)
  caption(q,'The Pantiles',0,.479,.506,1.082,.325,'#243932','#eddcc2',{style:'italic',size:.809})
  box(q,deep,0,.922,-.265,2.328,.253,.383)
  for(let j=0;j<5;j++){
    flowers(q,f,(j-2)*.453,1.056,-.268,[2,0,4,3,0][j],.987+.079*cos(j*2.91),11)
    flowers(q,f,(j-2)*.454,.799,.184,[1,4,0,2,1][j],.91-.079*sin(j*4.43),13)
  }
  label(q,-.566,1.135,.489,['Roses','~£8 a bunch'])
  label(q,.702,1.113,.481,['Dahlias','~£6 a bunch'])
  f.finish()
  canvasTop(q)
  const X=60.86,Z=29.253,Y=ground(X,Z)+.018
  const stack=place(g,group(),X,Y,Z,a+.041)
  hit(X,Z,1.016,.874,a+.041)
  crate(stack,0,0,0,15)
  crate(stack,-.046,.301,.029,18,.117)
  const blooms=foliage(stack,1084)
  flowers(stack,blooms,-.183,.372,0,0,.821,10)
  flowers(stack,blooms,.103,.378,.069,3,.843,8)
  blooms.finish()
}

// A delivery in progress closes the lane beside the gate. The passage through
// the market stays open, while a low removable line leaves the cellar visible.
function loading(g){
  const q=group();g.add(q);q.name='Market Street • unloading flowers'
  const X=51.321,Z=36.882,Y=footY(X,Z)
  const left=place(q,group(),X,Y,Z,-.061)
  hit(X,Z,.916,.715,-.061)
  crate(left,0,0,0,24)
  crate(left,.044,.309,-.016,18,-.223)
  const a=foliage(left,432)
  flowers(left,a,.175,.364,-.031,4,.758,10)
  flowers(left,a,-.089,.381,-.026,0,.834,11)
  a.finish()
  const cart=place(q,group(),54.939,roadY(54.939,36.782),36.782,PI-.072)
  hit(54.939,36.782,1.696,1.023,PI-.072)
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const u=s*.566,v=t*.271
      cyl(cart,iron,u,.089,v,.077,.077,.039,12).rotation.x=PI/2
      box(cart,zinc,u,.144,v,.033,.096,.041)
    }
    box(cart,deep,s*.662,.197,0,.071,.057,.689)
    bar(cart,iron,[s*.655,.194,-.289],[s*.655,1.194,-.359],.022)
    bar(cart,iron,[s*.655,.19,.311],[s*.655,.584,.311],.021)
    for(const y of [.297,.546])box(cart,deep,0,y,s*.331,1.346,.043,.042)
  }
  for(let j=0;j<5;j++)plank(cart,0,.234,(j-2)*.128,.127,.038,1.388,74+j,PI/2)
  bar(cart,iron,[-.655,1.194,-.359],[.655,1.194,-.359],.027)
  const bunches=foliage(cart,893)
  for(let j=-1;j<=1;j++){
    box(cart,deep,j*.399,.415,-.086,.372,.331,.417)
    flowers(cart,bunches,j*.399,.537,-.075,[0,2,1][j+1],1.061,14)
  }
  caption(cart,'FINE FLOWERS',0,.432,.354,.94,.239,'#263d37','#f2e2bf',{track:.074,size:.7})
  bunches.finish()
  // Weighted cast iron posts and green rope. The collision follows the rope.
  const ends=[[51.816,36.889],[52.983,37.071],[54.026,36.887]]
  for(let j=0;j<ends.length;j++){
    const [x,z]=ends[j],y=roadY(x,z)
    disc(x,z,.198)
    cyl(q,iron,x,y+.051,z,.193,.166,.104)
    cyl(q,deep,x,y+.091,z,.141,.053,.101)
    cyl(q,deep,x,y+.494,z,.043,.031,.811)
    for(const h of [.213,.827,.881])cyl(q,brass,x,y+h,z,.049,.049,.021)
    oval(q,deep,x,y+.944,z,.066)
    if(!j)continue
    const [u,v]=ends[j-1],h=roadY(u,v)
    hit((x+u)/2,(z+v)/2,Math.hypot(x-u,z-v),.074,-Math.atan2(z-v,x-u))
    const pt=t=>[lerp(u,x,t),lerp(h,y,t)+.849-.163*4*t*(1-t),lerp(v,z,t)]
    for(let n=0;n<11;n++)bar(q,n===0||n===10?brass:0x284940,pt(n/11),pt((n+1)/11),.018)
  }
}

export function marketStreet(g,footprints,plant){
  street(g)
  repairs(g)
  number21(g)
  gardenGate(g)
  cellars(g,footprints)
  terraceBack(g)
  rearStair(g,footprints)
  yard(g)
  delivery(g)
  planting(g)
  florist(g)
  loading(g)
}
