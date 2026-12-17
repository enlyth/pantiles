import * as T from 'three'
import {PI,cos,sin,random,box,cyl,bar,mesh,paint,pbr} from './core.js'
import {part,timber,face,obstacle,light,art,label,text,ink,cast,brass,ring,elm,
  mahogany,fumed,turned,bulb,string,sconce} from './pubJoinery.js'
import {stack,printFrame} from './pubFurniture.js'
import {placeMirror} from './pubMirror.js'

// All embers share a clock. A still frame is also used for the room
// reflection captures and whenever reduced motion has been selected.
export const hearthTime={value:1.614}
export function tickHearth(seconds){if(!window.pantilesCapture)hearthTime.value=seconds}
const coal=new T.MeshStandardMaterial({color:0x342219,emissive:0xb92e05,emissiveIntensity:.54,roughness:.88})
const coals=new T.IcosahedronGeometry(.031,0)
const bark=pbr('weathered_planks',0x6a422c,.83)
const bricks=pbr('brick_wall_07',0x744b38,.45)
const soot=paint(0x191817)
const mirror=paint(0xebe9db,.037,.95)

// Several narrow gas plumes follow slightly different currents and die
// away in the throat. Logs occlude the front and back layers separately.
function fire(g,z,phase){
  const m=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
    uniforms:{time:hearthTime,offset:{value:phase}},
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <logdepthbuf_pars_fragment>
      uniform float time,offset;
      varying vec2 st;
      float hash(vec2 p){
        vec3 k=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
        k+=dot(k,k.yzx+33.33);
        return fract((k.x+k.y)*k.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p),t=fract(p);t=t*t*(3.-2.*t);
        return mix(mix(hash(i),hash(i+vec2(1,0)),t.x),mix(hash(i+vec2(0,1)),hash(i+1.),t.x),t.y);
      }
      void main(){
        #include <logdepthbuf_fragment>
        float x=st.x-.5,y=st.y,t=time*1.67+offset;
        float roll=noise(vec2(7.*x+t*.14,4.7*y-t*2.4));
        float fray=noise(vec2(14.*x+roll*1.2,7.7*y-t*3.1));
        float flare=noise(vec2(32.*x+2.*fray,15.*y-4.7*t));
        float plume=0.;
        for(int i=-2;i<=2;i++){
          float k=float(i);
          float h=.23+.59*noise(vec2(k+3.,t*.81))-.016*k*k;
          float r=(1.-y/h)*(.092+.031*fray)+.033*(flare-.5);
          float u=x-k*.104*(1.-.62*y)+y*((roll-.53)*.36+(fray-.5)*.18+.042*sin(t*3.+k*3.-y*13.));
          float inside=1.-smoothstep(.0,.029,abs(u)-r);
          inside*=1.-smoothstep(h-.126,h+.067,y);
          plume+=inside*(.59+.22*fray+.31*flare);
        }
        float heat=smoothstep(.05,1.25,plume+fray*.29-.15)*(1.-y*.42);
        vec3 c=vec3(4.8,.53,.047)*heat+vec3(1.7,2.02,.31)*heat*heat;
        c+=vec3(1.5,.12,.015)*exp(-14.*x*x-5.*y);
        float fade=(1.-smoothstep(.39,.5,abs(x)))*smoothstep(.0,.066,y)*(1.-smoothstep(.78,.988,y));
        gl_FragColor=vec4(c,fade);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  m.forceSinglePass=true
  const q=face(g,m,0,.46,z,.656,.613)
  q.rotation.y=phase>1?.57:-.34
}
function firebasket(g){
  const a=part(g,0,0,.508),r=random(127)
  for(const s of [-1,1]){
    for(const v of [-1,1])box(a,cast,s*.259,.129,v*.128,.034,.226,.036)
    box(a,cast,0,.154,s*.152,.569,.028,.032)
  }
  for(let i=-4;i<=4;i++){
    box(a,cast,i*.064,.143,0,.018,.022,.323)
    const prong=part(a,i*.064,.207,.158)
    prong.rotation.x=.19
    box(prong,cast,0,0,0,.016,.181,.018)
    box(prong,cast,0,.081,0,.029,.029,.021).rotation.z=PI/4
  }
  for(let i=0;i<52;i++){
    const c=mesh(a,coals,r()<.41?coal:soot,r()*.49-.244,.167+r()*.04,r()*.237-.12)
    c.scale.set(.83+r(),.6+r()*.53,.52+r())
  }
  for(let i=0;i<6;i++){
    const log=part(a,r()*.11-.055,.273+r()*.066,r()*.188-.084)
    const h=.263+r()*.091
    log.rotation.set((r()-.5)*.84,r()*.338,(i%2?1:-1)*(.594+r()*.473))
    cyl(log,i%3?bark:fumed,0,0,0,.042,.053,h,7)
    cyl(log,0x99643d,0,h/2,0,.043,.041,.006,7)
  }
  fire(a,-.019,.21)
  fire(a,.114,2.15)
  light(a,0,.393,.151,1.8)
  light(a,0,.253,.515,.789)
  const meshScreen=part(a,0,0,.368)
  for(const s of [-1,1]){
    bar(meshScreen,brass,[s*.41,.101,0],[s*.461,.752,-.057],.008)
    turned(meshScreen,brass,s*.462,.721,-.056,[[.009,0],[.023,.024],[.013,.047],[.019,.068],[.008,.086],[0,.092]],10)
    box(meshScreen,cast,s*.277,.224,.006,.013,.291,.014)
    box(meshScreen,brass,0,.226+s*.139,0,.86,.014,.013)
  }
  // The wire guard is one translucent sheet. A fine painted weave avoids
  // sending hundreds of sub-pixel wires through the MSAA pass.
  const cvs=document.createElement('canvas')
  cvs.width=cvs.height=64
  const c=cvs.getContext('2d')
  c.fillStyle='#312e2c';c.fillRect(0,0,19,64);c.fillRect(0,0,64,12)
  const grid=new T.CanvasTexture(cvs)
  grid.colorSpace=T.SRGBColorSpace
  grid.wrapS=grid.wrapT=T.RepeatWrapping;grid.repeat.set(87,29)
  const guard=new T.MeshStandardMaterial({map:grid,color:0xa49b87,roughness:.51,metalness:.51,transparent:true,
    depthWrite:false,opacity:.84,side:T.DoubleSide})
  guard.forceSinglePass=true
  face(meshScreen,guard,0,.222,0,.837,.272)
}
const colors=[0x704132,0x8d543a,0x4a302a,0x62382e,0x6e342d,0x49251b,0x8a574a,0x523124]
const clay=[]
for(const shade of colors){
  const m=bricks.clone()
  m.color.set(shade).multiplyScalar(2.85)
  m.normalScale.set(.243,.243)
  clay.push(m)
}
function hearth(g,x,z,w,a,lit=false){
  const p=part(g,x,0,z,a)
  obstacle(p,0,.352,w,.711)
  obstacle(p,0,.828,w-.37,.388)
  const top=lit?1.191:1.435
  const breast=lit?1.04:.95
  const r=random(6112)
  const stone=pbr('stone_pavers',0x86817a,.415)
  box(p,stone,0,.037,.473,w+.165,.077,1.049)
  box(p,soot,0,.531,.221,w-.35,1.063,.198)
  box(p,mainPlaster,0,1.941,.134,w-.026,1.937,.269)
  for(const s of [-1,1])box(p,0x8b735c,s*(w+breast)*.25,.532,.267,(w-breast)*.5-.009,1.043,.524)
  box(p,0x504336,0,top-.148,.266,w-.009,.283,.524)
  const n=Math.round(top/.083),row=top/n
  const pick=()=>clay[Math.floor(r()*clay.length)]
  for(let j=0;j<n;j++){
    const y=(j+.5)*row
    if(j===n-3||j===n-4)continue
    const edges=y<top-.31?[[-w/2,-breast/2],[breast/2,w/2]]:[[-w/2,w/2]]
    for(const [l,h] of edges){
      let pos=l
      while(pos<h-.01){
        let d=Math.min(h-pos,pos===l&&j%2?.107:.211)
        if(h-pos-d<.067)d=h-pos
        box(p,pick(),pos+d/2,y,.539+r()*.009,d-.008,row-.009,.042)
        pos+=d
      }
    }
    for(const s of [-1,1]){
      for(let i=0;i<3;i++)box(p,pick(),s*w/2,y,.092+.177*i,.028,row-.008,.167)
      if(y<top-.316)box(p,soot,s*breast/2,y,.317,.048,row-.006,.432)
    }
  }
  const count=19
  for(let j=0;j<count;j++){
    const u=(j+.5)/count-.5
    box(p,Math.abs(u)<.381?colorSoot:pick(),u*w,top-3*row+.044*(1-u*u*4),.555,w/count-.004,row*2.1,.073).rotation.z=-u*.227
  }
  // A blackened timber lintel, pair of brass vases and broad wall mirror.
  timber(p,lit?fumed:elm,0,top+.031,.288,w+.152,.089,.65)
  const width=lit?1.309:.907,height=lit?.889:.743
  const frame=part(p,0,top+.192+height/2,.294)
  if(lit)placeMirror(part(frame,0,0,.0375))
  else box(frame,mirror,0,0,.022,width-.032,height-.042,.029)
  for(const s of [-1,1]){
    timber(frame,elm,s*width*.5,0,.034,.062,height+.069,.056)
    timber(frame,elm,0,s*height*.5,.033,width,.063,.054)
    box(frame,brass,s*(width/2-.028),0,.058,.016,height-.048,.019)
    box(frame,brass,0,s*(height/2-.028),.058,width-.038,.014,.018)
  }
  for(const s of [-1,1])turned(p,brass,s*(w/2-.106),top+.075,.439,[[.047,0],[.041,.061],[.021,.074],[.022,.096],[.035,.11]])
  if(lit){
    firebasket(p)
    string(frame,[-.691,-.451,.084],[-.691,.462,.084],0)
    string(frame,[-.691,.462,.084],[.692,.462,.084])
    string(frame,[.692,.462,.084],[.692,-.451,.084],0)
    light(p,0,1.83,.821,.32)
  }else{
    box(p,cast,0,.592,.463,.902,1.025,.121)
    box(p,ink,0,.418,.541,.712,.603,.066)
    for(const s of [-1,1])box(p,pewter,s*.341,.428,.593,.028,.602,.039)
    for(let i=-3;i<=3;i++)bar(p,cast,[-.354,.44+i*.065,.589],[.354,.44+i*.065,.589],.014)
    for(let i=-2;i<=2;i++)cyl(p,bark,i*.124,.158,.621,.057,.058,.266,8).rotation.x=PI/2
  }
}
const mainPlaster=0x394144,pewter=paint(0x4b4743,.42,.71),colorSoot=0x433129

function wallClock(g,x,y){
  const p=part(g,x,y,.059)
  const face=art('clock',312,312,(c,w,h)=>{
    c.fillStyle='#eadcc0';c.fillRect(0,0,w,h)
    c.translate(156,156)
    c.fillStyle='#2d271e'
    for(let i=0;i<60;i++){
      c.fillRect(i%5?-1:-2,-144,i%5?2:4,i%5?7:13)
      c.rotate(PI/30)
    }
    for(const [i,v] of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].entries()){
      const a=i*PI/6
      text(c,v,111*sin(a),-111*cos(a),28,57,'#2b2520','Georgia','normal')
    }
    text(c,'J. SMITH',0,-59,14,96,'#433726')
    text(c,'TUNBRIDGE WELLS',0,-39,9,105,'#453726')
    for(const [a,h,r] of [[1.176,69,7],[.89,118,4]]){
      c.save();c.rotate(a);c.fillRect(-r*.5,-h,r,h+14)
      c.beginPath();c.ellipse(0,-h*.774,r*.835,11,0,0,2*PI);c.fill()
      c.restore()
    }
    c.beginPath();c.arc(0,0,7,0,PI*2);c.fill()
  })
  cyl(p,fumed,0,0,.035,.277,.288,.082,28).rotation.x=PI/2
  const disc=new T.CircleGeometry(.252,36)
  const uv=disc.attributes.uv,ref=face.geo.attributes.uv
  for(let i=0;i<uv.count;i++){
    uv.setXY(i,ref.getX(0)+(ref.getX(1)-ref.getX(0))*uv.getX(i),
      ref.getY(2)+(ref.getY(0)-ref.getY(2))*uv.getY(i))
  }
  mesh(p,disc,face.m,0,0,.077)
  ring(p,brass,0,0,.078,.256,.009,31).rotation.x=PI/2
  ring(p,fumed,0,0,.058,.283,.019,31).rotation.x=PI/2
}
function vinyl(g){
  const p=part(g,-3.211,0,-11.469)
  obstacle(p,0,0,.744,.493)
  box(p,fumed,0,1.23,-.206,.752,2.436,.055)
  for(const s of [-1,1])timber(p,mahogany,s*.374,1.219,0,.029,2.438,.447)
  const colors=[0x504846,0x173939,0x261f20,0x3e2924,0x141517,0xc9b998,0x533e36]
  const r=random(1927)
  for(let i=0;i<7;i++){
    const y=.081+i*.391
    timber(p,mahogany,0,y,0,.784,.037,.454)
    if(i===6)break
    const count=i===2?10:i===4?15:34
    for(let j=0;j<count;j++){
      const h=.303+r()*.034
      const o=box(p,colors[Math.floor(r()*colors.length)],j*.018-.339,y+.017+h/2,.053+r()*.032,.016,h,.305)
      if(j>count-5)o.rotation.z=-.078-(4+j-count)*.024
    }
    if(i===2){
      const sleeve=art('tripwire',170,170,(c,w,h)=>{
        c.fillStyle='#211e21';c.fillRect(0,0,w,h)
        c.strokeStyle='#ff733e';c.lineWidth=1.5
        for(let j=0;j<19;j++){
          c.beginPath();c.moveTo(0,27+j*5)
          c.bezierCurveTo(55,105-j*5,133,39+j*7,170,140-j*6);c.stroke()
        }
        text(c,'A Q U A L I N E',85,17,18,146,'#fff3d9','Arial')
        text(c,'TRIPWIRE',84,152,24,149,'#ff7539','Courier')
      })
      cyl(p,ink,.169,y+.177,.151,.149,.149,.008,36).rotation.x=PI/2
      cyl(p,0xea713c,.169,y+.177,.156,.048,.048,.004,22).rotation.x=PI/2
      box(p,ink,.004,y+.178,.173,.312,.311,.017)
      label(p,sleeve,.004,y+.178,.183,.31,.31)
    }
    if(i===4){
      const cover=art('lp',166,166,(c,w,h)=>{
        c.fillStyle='#191811';c.fillRect(0,0,w,h)
        c.fillStyle='#c8734b';c.beginPath();c.arc(84,83,53,0,2*PI);c.fill()
        text(c,'THE',80,68,13,100,'#271d11')
        text(c,'FORUM',80,91,26,108,'#302111','Arial')
        text(c,'RECORDINGS',82,149,12,130,'#dac589')
      })
      label(p,cover,.187,1.832,.216,.309,.309).rotation.x=-.108
    }
  }
}
export function fireside(g,rear,side){
  vinyl(g)
  wallClock(rear,-.581,1.892)
  string(rear,[-.925,1.347,.113],[-.246,1.347,.113])
  string(rear,[-.266,1.347,.113],[-.266,2.509,.113],0)
  hearth(g,-1.877,-11.777,1.696,0,true)
  hearth(g,3.084,-11.206,1.351,-PI/4)
  // The arched mirror and TV can be seen behind the taps through the
  // open right-hand bay. The chimney stack touches the party wall.
  returnFire(side)
  const tv=part(side,3.939,1.982,.119)
  box(tv,ink,0,0,0,1.142,.689,.082)
  box(tv,paint(0x11161c,.239,.496),0,0,.047,1.108,.658,.021)
  // Individual reading lights beside the old rolled leather arms.
  for(const x of [-2.874,-.639]){
    const v=part(rear,x,0,.079)
    box(v,cast,0,1.154,.018,.093,.094,.056)
    bar(v,brass,[0,1.14,.044],[.081,1.303,.316],.012)
    const shade=part(v,.122,1.203,.338)
    shade.rotation.x=-.397
    cyl(shade,cast,0,.047,0,.087,.021,.101,16)
    ring(shade,brass,0,-.004,0,.085,.005)
    bulb(shade,0,.001,0,.024)
    light(shade,0,-.057,.063,.493)
  }
  const shelf=part(g,-.962,0,-9.336)
  obstacle(shelf,0,.009,.92,.318)
  timber(shelf,fumed,0,.463,-.111,.89,.927,.036)
  for(const s of [-1,1])timber(shelf,fumed,.423*s,.459,0,.052,.921,.276)
  for(const y of [.069,.349,.635,.933])timber(shelf,elm,0,y,0,.947,.052,.321)
  for(let i=0;i<3;i++)stack(shelf,-.287+i*.29,.665,.012,3+i%2*2)
  stack(shelf,.181,.383,.01,3)
  games(shelf,-.09,.965,.01)
  printFrame(rear,1.691,1.491,.696,.483,8)
  sconce(rear,1.675,2.083,.016)
  const sideTable=part(g,-.645,0,-11.394)
  obstacle(sideTable,0,0,.45,.413)
  turned(sideTable,fumed,0,0,0,[[.179,.017],[.178,.048],[.049,.144],[.027,.352],[.033,.568],[.144,.732]],10)
  timber(sideTable,elm,0,.737,0,.457,.053,.426)
  stack(sideTable,0,.77,-.004,4)
}

function returnFire(wall){
  const p=part(wall,2.713,0,.012)
  obstacle(p,0,.16,1.328,.401)
  box(p,mainPlaster,0,1.959,.141,1.249,1.572,.223)
  box(p,soot,0,.683,.236,1.154,1.177,.189)
  for(let i=0;i<12;i++){
    for(let j=0;j<6;j++)box(p,clay[(j*5+i*3)%clay.length],(j-2.5)*.198,.113+i*.093,.324,.192,.087,.053)
  }
  box(p,cast,0,.482,.357,.812,.916,.041)
  for(let i=-5;i<=5;i++)box(p,soot,i*.074,.942-.065*(i/5)**2,.366,.073,.137,.037).rotation.z=-i*.079
  timber(p,elm,0,1.219,.198,1.349,.069,.41)
  const q=part(p,0,1.324,.261)
  box(q,mirror,0,.347,.027,.857,.697,.041)
  for(const s of [-1,1]){
    timber(q,elm,s*.443,.361,.048,.044,.737,.055)
    box(q,brass,s*.425,.361,.069,.009,.709,.033)
    string(q,[s*.484,-.047,.062],[s*.489,.711,.063],.007)
  }
  timber(q,elm,0,.007,.053,.907,.056,.06)
  for(let i=-7;i<=7;i++){
    const x=i*.061,y=.811-.117*Math.sin(Math.abs(i/7)*PI*.5)
    box(q,mirror,x,.693+(y-.693)/2,.023,.061,.017+Math.max(0,y-.693),.041)
    const top=y+.036
    timber(q,elm,x,top,.056,.068,.058,.072).rotation.z=-Math.sign(i)*.327*Math.cos(i/7*PI*.5)
    if(i%3===0)bulb(q,x,top+.009,.087,.0079)
  }
  light(q,0,.778,.323,.414)
}
function games(g,x,y,z){
  const names=['WORD GAME','TILES','THE QUIZ','CHESS','DOMINOES']
  const colors=['#304841','#9a4124','#24334c','#862d25','#16181c']
  let h=0
  for(let j=0;j<names.length;j++){
    const width=.355-j*.028,height=[.069,.059,.035,.082,.043][j]
    const p=part(g,x+j*.011,y+h+height/2,z,.156-.101*j)
    const tile=art('game'+j,233,46,(c,w,h)=>{
      c.fillStyle=colors[j];c.fillRect(0,0,w,h)
      c.strokeStyle='#b09c73';c.lineWidth=2;c.strokeRect(3,3,w-6,h-6)
      text(c,names[j],w/2,h/2+1,29,w-27,'#efe1bd',j%2?'Georgia':'Arial')
    })
    box(p,new T.Color(colors[j]).getHex(),0,0,0,width,height-.001,.213)
    label(p,tile,0,0,.1072,width-.004,height-.005)
    h+=height
  }
}
