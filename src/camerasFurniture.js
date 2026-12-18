// Distinct stock for each department. Local +Z faces the customer.
import * as T from 'three'
import {box,bar,cyl,buffers,group,mesh,place,paint,random,PI} from './core.js'
import {dark,iron,ivory,zinc,lead} from './masonry.js'
import {steel,timber,mahogany,elm,light} from './pubJoinery.js'
import {carton,price,label,photograph} from './camerasGraphics.js'
import {padded,binocular,camera,bag,memory,lens,tripod} from './camerasStock.js'
import {printStation} from './cameraPrints.js'
import {cameraPoint,shopYaw} from './camerasFloor.js'
import {exhibit} from './shopExhibits.js'

const gold=paint(0xdcc494,.34,.68),paper=paint(0xf3eee1,.63)
const midnight=paint(0x202c44,.349),beryl=paint(0x698a84,.31,.336),felt=paint(0x2c3035,.86)
const enamel=paint(0xe0dcd2,.442),cream=paint(0xf2eee2,.459)
const metal=paint(0x9f9889,.375,.518),black=paint(0x16191e,.39,.23)
const vitrine=new T.MeshStandardMaterial({color:0x668588,metalness:.627,envMapIntensity:1.59,
  roughness:.109,transparent:true,opacity:.152,depthWrite:false,side:T.DoubleSide})
vitrine.forceSinglePass=true
// Join all glass in a case into one draw, including the polished top and
// side returns. Small green edge strips remain opaque at glancing angles.
function glass(g,w,b,t,d,shelves=[]){
  const p=[],i=[],uv=[]
  function panel(x,y,z,a,b,c,A,B,C){
    const n=p.length/3
    p.push(x,y,z,x+a,y+b,z+c,x+a+A,y+b+B,z+c+C,x+A,y+B,z+C)
    i.push(n,n+1,n+2,n,n+2,n+3)
    uv.push(0,0,1,0,1,1,0,1)
  }
  panel(-w/2,b,d/2,w,0,0,0,t-b,0)
  for(const s of [-1,1])panel(s*w/2,b,s*d/2,0,0,-s*d,0,t-b,0)
  for(const y of [...shelves,t]){
    panel(-w/2,y,d/2,w,0,0,0,0,-d)
    box(g,beryl,0,y-.003,d/2,w,.007,.008)
  }
  mesh(g,buffers(p,i,uv),vitrine)
}
function handles(g,x,y,z){
  for(const s of [-1,1])box(g,gold,x+s*.061,y,z+.017,.019,.016,.033)
  box(g,gold,x,y,z+.033,.164,.013,.014)
}
function drawers(g,w,d,h,n){
  box(g,black,0,h/2,0,w-.073,h,d-.071)
  timber(g,elm,0,h*.5+.023,0,w-.012,h-.114,d-.011)
  timber(g,mahogany,0,h-.027,0,w,.049,d+.015)
  for(let k=0;k<n;k++){
    const x=w*((k+.5)/n-.5)
    timber(g,mahogany,x,h/2+.022,d/2,w/n-.019,h-.172,.039,0,k)
    timber(g,elm,x,h/2+.022,d/2+.017,w/n-.066,h-.222,.015,0,k+1)
    handles(g,x,h*.563,d/2+.023)
  }
}
function strip(g,m,x,y,z,w,power=.146){
  box(g,metal,x,y+.013,z,w+.024,.027,.046)
  box(g,m,x,y,z,w,.011,.028)
  light(g,x,y-.073,z,power)
}
function counter(g,solid,m,s){
  const w=4.974,d=.712,h=1.084,direction=-s*PI/2
  const q=place(g,group(),s*1.808,0,-5.901,direction)
  solid(s*1.808,-5.901,w+.034,d+.114,direction)
  drawers(q,w,d,.476,6)
  glass(q,w-.016,.476,h,d,[.746])
  box(q,0xaba599,0,.774,-d/2,w,.595,.044)
  box(q,0xeae7dc,0,.772,-d/2+.023,w-.024,.567,.012)
  // Polished brass edge, corner protectors and the two round locks.
  for(const a of [-1,1]){
    box(q,gold,0,h-.003,a*(d/2-.006),w,.011,.011)
    box(q,gold,a*(w/2-.005),h-.002,0,.011,.012,d)
    for(const b of [-1,1]){
      box(q,metal,(w/2-.016)*a,1.066,(d/2-.014)*b,.049,.04,.049)
      box(q,metal,(w/2-.016)*a,.474,(d/2-.014)*b,.05,.053,.051)
    }
  }
  for(const y of [.471,.747,h-.033])for(const sign of [-1,1]){
    const z=(d/2-.016)*sign
    box(q,y===.747?metal:gold,0,y,z,w,.019,.022)
    if(y!==.747)box(q,black,0,y-.021,z,w-.013,.024,.016)
  }
  const unit=w/4
  for(let j=0;j<=4;j++){
    const x=(j-2)*(unit-.009)
    for(const a of [-1,1])box(q,gold,x,.778,a*(d/2-.015),.026,.601,.032)
    box(q,gold,x,h-.019,0,.024,.029,d)
    box(q,iron,x,.747,0,.022,.012,d)
    for(const z of [-.216,.219])box(q,steel,x,.744,z,.034,.028,.064)
    if(j===4)continue
    const u=(j-1.5)*unit
    strip(q,m,u,1.026,.308,unit-.052,.192)
    strip(q,m,u,.719,.311,unit-.061,.124)
    box(q,felt,u,.484,.023,unit-.028,.014,d-.109)
    box(q,paper,u,.75,-.061,unit-.023,.009,d-.244)
    // Separate tiers show colour-matched packaging, used equipment and
    // display bodies. Open space above lets the gear read through glass.
    for(let k=0;k<3;k++){
      const x=u+(k-1)*.371
      const code=(j+(s<0?0:2))%4
      const id=s<0?code:j===0?8+k%2:4+(j+k)%4
      const product=id<4?id:id<8?id-4:id
      carton(q,x,.491,-.126,product,id>=8?.891:.986)
      if(id<4&&k!==1){
        box(q,0xccccbe,x,.788,-.033,.219,.066,.212)
        camera(q,x,.821,-.039,code+(j+k)*4,(1-k)*.22)
      }else if(id<=7){
        const model=id<4?4+code:id
        lens(q,x-.052,.755,-.016,model,true)
        if(k!==2)lens(q,x+.056,.755,-.029,model+1,true)
      }else binocular(q,x,.755,-.016,id,.074*(k-1))
      price(q,x,.755,.125,id<4&&k===1?id+4:id)
    }
    price(q,u,.491,.239,j%2?11:s>0?6:0,1.08)
    if(s<0){
      const model=j%4
      camera(q,u-.354,.491,.12,model,.084)
      lens(q,u+.319,.491,.103,model,true)
    }else{
      binocular(q,u-.34,.491,.116,8+j)
      lens(q,u+.308,.491,.106,j,true)
    }
    // Sliding access panels and locks on the staff side.
    const back=place(q,group(),u,0,-d/2-.014,PI)
    box(back,enamel,0,.748,0,unit-.02,.615,.025)
    box(back,metal,0,.752,.013,.026,.617,.009)
    cyl(back,gold,.182,.937,.03,.019,.021,.021,9).rotation.x=PI/2
    box(back,iron,.182,.937,.042,.004,.018,.003)
    box(back,metal,0,1.048,.019,unit-.008,.019,.016)
    for(const a of [-1,1])box(back,iron,.073*a,.749,.024,.026,.135,.018)
    timber(back,mahogany,0,.26,.001,unit-.012,.344,.025,0,j+2)
    handles(back,0,.272,.02)
  }
  // Unboxed demonstration equipment stays on a separate rubber mat.
  if(s<0){
    box(q,0x1f2731,-.787,h+.006,.078,.646,.012,.391)
    camera(q,-.867,h+.012,.142,2,-.328)
    lens(q,-.636,h+.012,.027,5,true)
    price(q,-.611,h+.012,.179,2,1.12)
    for(const dx of [.11,.34])carton(q,dx+.16,h,-.126,4+(dx>.2?1:0))
    const c=place(q,group(),1.961,h,.014,-.326)
    tabletop(c,'PART EXCHANGE','Ask us about used cameras',4)
    box(c,felt,.211,.008,.028,.28,.016,.27)
    camera(c,.212,.016,.034,1,-.228)
    price(c,.29,.016,.142,11)
  }else{
    box(q,felt,-.428,h+.008,.035,.67,.015,.401)
    binocular(q,-.579,h+.015,.084,8,.227)
    binocular(q,-.357,h+.015,.019,9,-.18)
    price(q,-.241,h+.015,.128,9)
    carton(q,1.242,h,-.071,8)
    price(q,1.408,h,.028,8)
    tabletop(place(q,group(),-1.72,h,-.146,.196),'BINOCULARS','Compare our demonstration pairs',3)
    const flyer=place(q,group(),-1.406,h,.018,.121)
    for(let i=0;i<3;i++)box(flyer,i===1?midnight:paper,0,.004+.008*i,0,.213,.007,.148)
    photograph(flyer,0,.024,0,.189,.13,5,false).rotation.x=-PI/2
  }
}
function tabletop(g,title,caption,photo){
  box(g,metal,0,.007,0,.289,.014,.157)
  const ad=place(g,group(),0,.194,.009)
  ad.rotation.x=-.134
  box(ad,midnight,0,0,0,.283,.371,.021)
  photograph(ad,0,.018,.012,.262,.199,photo,false)
  label(ad,title,0,.148,.012,.263,.037,null,'#fff4df','bold','Georgia')
  label(ad,caption,0,-.124,.012,.243,.036,null,'#fff4df','normal')
}
function frontCases(g,m){
  const q=place(g,group(),2.084,.54,-.704)
  drawers(q,1.322,.574,.324,3)
  glass(q,1.314,.325,1.338,.541,[.662,.973])
  for(const sign of [-1,1]){
    for(const x of [-.634,0,.634])box(q,gold,x,.845,sign*.269,.043,1.068,.039)
    for(const y of [.326,.663,.974,1.321])box(q,gold,0,y,sign*.269,1.33,.022,.028)
  }
  box(q,gold,0,1.355,0,1.353,.043,.594)
  box(q,0x5a5549,0,.862,-.265,1.315,.951,.029)
  for(const [j,y] of [.324,.662,.973].entries()){
    strip(q,m,0,y+.286,.195,1.211,.203)
    for(let k=0;k<4;k++){
      const x=(k-1.5)*.308,id=8+(j+k)%2
      if(j===0)carton(q,x,y+.004,.023,id,.861)
      else if(j===1){
        camera(q,x,y+.006,.008,k,k%2?.23:-.185)
        price(q,x,y+.006,.151,k)
      }else{
        box(q,felt,x,y+.058,-.021,.204,.112,.164)
        binocular(q,x,y+.117,-.03,id,.18*(k-1.4))
        price(q,x,y+.017,.112,id)
      }
    }
  }
  for(const s of [-1,1])for(let i=0;i<3;i++){
    // The two left-hand print samples share a working display printer.
    if(s<0&&i>0)continue
    const p=place(g,group(),s*(2.391+.346*i),.543,-.18,-.05*s)
    box(p,black,0,.173,.001,.323,.349,.024)
    photograph(p,0,.223,.015,.289,.186,s<0?4:3*i,false)
    label(p,s<0?'Digital prints':['Binoculars','Field optics','Bird watching'][i],0,.081,.016,.269,.063,null,'#dad9d1','normal','Georgia')
    p.rotation.x=-.183
  }
  for(const sign of [-1,1]){
    // Compact spots under the window head illuminate the displays.
    for(const dx of [1.672,2.862]){
      const lamp=place(g,group(),sign*dx,2.936,-.688)
      cyl(lamp,ivory,0,.142,0,.054,.054,.205,12)
      cyl(lamp,zinc,0,.023,0,.072,.057,.132,14)
      cyl(lamp,m,0,-.048,0,.057,.057,.013,14)
      light(lamp,0,-.13,0,.382)
    }
  }
  const test=tripod(g,-2.62,.539,-.714,1,.914,.384,.24)
  camera(test,0,.914,0,3)
  mesh(test,new T.TorusGeometry(.228,.027,8,40),ivory,0,.976,.127)
  mesh(test,new T.TorusGeometry(.229,.018,6,40),m,0,.976,.146)
  box(test,black,0,.744,.11,.08,.063,.077)
  bar(test,iron,[0,.746,.112],[0,.872,0],.014)
  light(test,0,.981,.229,.149)
  printStation(g,test)
  const stage=place(g,group(),-1.881,.539,-.657,.156)
  for(let k=0;k<2;k++){
    box(stage,k===0?enamel:midnight,0,.095+k*.181,-.263*k,.691,.179,.261)
    for(const a of [-1,1]){
      if(k===0)camera(stage,.177*a,.185,.026,a===1?0:2,.13*a)
      else carton(stage,.174*a,.367,-.241,a===1?2:0)
    }
  }
  price(stage,0,.185,.106,0)
  // A row of framed print samples is visible from the arcade.
  for(let i=0;i<3;i++)carton(g,3.041,.539+.231*i,-.857,8+i%2,.919)
  for(const s of [-1,1]){
    const wing=place(g,group(),s*3.493,0,-.766,-s*PI/2)
    for(let k=0;k<2;k++)for(let j=0;j<3;j++){
      const x=(k-.5)*.528,y=.94+j*.54
      photograph(wing,x,y,0,.486,.357,(k*3+j+(s<0?0:2))%8)
      if(s>0){
        // The window hanger reads from the passage too.
        photograph(wing,x,y,-.018,.446,.318,(k*3+j+1)%8,false).rotation.y=PI
        for(const a of [-1,1])bar(wing,metal,[x+a*.17,y+.164,0],[x+a*.17,j===2?2.854:y+.373,0],.005)
      }
    }
  }
}
export function installStock(g,solid,m){
  frontCases(g,m)
  service(g,solid,m)
  studio(g,solid,m)
  for(const s of [-1,1]){counter(g,solid,m,s);stockWall(g,solid,m,s)}
}

function stockWall(g,solid,m,s){
  const length=7.128,w=length/3
  const q=place(g,group(),3.503*s,0,-5.856,-s*PI/2)
  solid(3.331*s,-5.856,.468,length)
  // The display by the passage windows has open-backed rails so the
  // customer side and the passage share the same stock and lighting.
  if(s<0){
    box(q,0xaaa395,0,1.363,-.007,length,2.429,.087)
    for(let k=0;k<19;k++)box(q,cream,0,.594+.107*k,.041,length-.013,.098,.024)
  }else{
    box(q,0xaaa395,0,.307,-.007,length,.463,.087)
    for(const h of [.543,1.112,2.216])box(q,metal,0,h,.031,length,.026,.041)
    for(const y of [1.226,1.975])box(q,metal,-w,y,.04,w-.079,.034,.032)
  }
  for(let k=0;k<=3;k++){
    const x=(k-1.5)*w
    box(q,metal,x,1.41,.06,.035,2.256,.048)
    box(q,metal,x,2.571,.112,.082,.032,.221)
  }
  for(let i=0;i<3;i++){
    const id=s<0?i:5-i
    const bay=place(q,group(),w*(i-1),0,0)
    const base=place(bay,group(),0,0,.183)
    drawers(base,w-.018,.303,.486,4)
    const rand=random(1991+id)
    const title=['Digital cameras','Lenses','Film & instant','Binoculars','Bags & cases','Memory & storage'][id]
    box(bay,midnight,0,2.389,.118,w-.047,.237,.15)
    label(bay,title.toUpperCase(),0,2.389,.197,1.816,.139,null,'#f1ecdf','bold','Georgia',67)
    box(bay,gold,0,2.289,.193,w-.077,.009,.011)
    timber(bay,elm,0,2.531,.19,w-.014,.086,.391)
    for(const u of [-.549,.549])strip(bay,m,u,2.469,.329,1.081,.181)
    function shelf(y){
      box(bay,enamel,0,y-.019,.184,w-.044,.038,.289)
      box(bay,metal,0,y-.021,.332,w-.036,.03,.009)
      box(bay,dark,0,y-.014,.338,w-.039,.012,.004)
      for(const k of [-.971,0,.971]){
        box(bay,zinc,k,y-.052,.189,.018,.036,.251)
        box(bay,zinc,k,y-.087,.062,.022,.145,.026)
      }
    }
    if(id===5){
      for(const [j,v] of [[0,.562],[1,.893]]){
        shelf(v)
        for(let k=0;k<6;k++)carton(bay,(k-2.5)*.335,v,.164,j===0?k%4:(k+1)%4+4)
      }
      for(const j of [0,3])for(let k=0;k<9;k++){
        memory(bay,(k-4)*.225,1.336+j*.249,.15,Math.floor(k/2)+j)
      }
      continue
    }
    if(id===4){
      for(const j of [0,1,3]){
        const y=.565+.421*j;shelf(y)
        for(let k=0;k<5;k++)bag(bay,(k-2)*.437,y,.168,Math.floor((j*3+k)/2))
      }
      continue
    }
    if(id===2){
      for(let j=0;j<2;j++){
        const y=.565+.389*j;shelf(y)
        for(let k=0;k<6;k++){
          if(!j)carton(bay,(k-2.5)*.351,y,.171,k%2===0?0:2)
          else bag(bay,(k-2.5)*.363,y,.178,k%3)
        }
      }
      for(let j=0;j<4;j++){
        const y=1.306+j*.229;shelf(y)
        for(let k=0;k<12;k++){
          const id=10+Math.floor((j+k/5)%4)
          if(k===9&&j===1)continue
          for(let a=0;a<(k%5===2?1:2);a++)carton(bay,(k-5.5)*.174,y+a*.087,.259,id,1.38)
        }
      }
      continue
    }
    for(let j=0;j<4;j++){
      if(s>0&&j===2)continue
      const y=.557+j*.417;shelf(y)
      for(let k=0;k<7;k++){
        const code=(Math.floor(k/3)+j+(id===1?1:0))%4,x=(k-3)*.313
        const stagger=rand()*.039-.013
        if(k===1&&j===3&&id!==1||k===5&&j===2&&id===1)continue
        if(id===0){
          carton(bay,x,y,.159+stagger,code)
          if(j===1||j===2){
            if(k%3===1)camera(bay,x,y+.159,.147,code+4*k,k%2?.23:-.18)
            else carton(bay,x,y+.159,.159+stagger,code)
          }
        }else if(id===1){
          carton(bay,x-.037,y,.155+stagger,4+code,1.055)
          if(k%3===0)lens(bay,x+.092,y,.244,code,true)
        }else{
          carton(bay,x,y,.156+stagger,8+code%2,1.056)
          const back=place(bay,group(),x,y+.157,.069+stagger,PI)
          label(back,code%2?'ZEISS':'HAWKE',0,0,0,.157,.059,null,code%2?'#eee':'#23332b')
          if((k+j)%2===0)binocular(bay,x,y+.267,.146,8+code%2,.185)
        }
      }
    }
  }
  // The retail side of the display bases carries a second set of prints.
  const wing=place(g,group(),s*2.46,0,-1.629,PI)
  timber(wing,elm,0,.46,-.103,1.969,.923,.195)
  box(wing,paper,0,.573,.001,1.913,.653,.029)
  label(wing,s<0?'PRINTS & ENLARGEMENTS':'BIRD WATCHING',0,.636,.018,1.667,.137,null,'#162643','bold','Georgia')
  label(wing,s<0?'Film and digital':'Binoculars and spotting scopes',0,.459,.018,1.468,.088,null,'#262521','normal','Georgia')
  timber(wing,elm,0,.916,-.053,1.953,.043,.194)
  for(let i=0;i<3;i++)photograph(wing,(i-1)*.608,1.148,-.049,.529,.429,i+(s<0?5:2))
  solid(s*2.458,-1.531,2.049,.237)
}

// Local printing service. Customer-facing proof screen, card reader,
// receipt printer, negative envelopes, drying rack and a dye-sub printer.
function service(g,solid,m){
  const w=2.368,d=.772,h=.979
  const q=place(g,group(),-2.123,0,-10.38)
  solid(-2.123,-10.38,w+.063,d+.104)
  drawers(q,w,d,h,4)
  timber(q,elm,0,h-.031,0,w+.06,.068,d+.081)
  box(q,midnight,0,.558,.401,w-.137,.608,.073)
  box(q,gold,0,.56,.439,w-.21,.557,.014)
  box(q,midnight,0,.56,.448,w-.225,.539,.013)
  label(q,'PANTILES CAMERAS',0,.609,.457,1.884,.151,null,'#fff4d9','bold','Georgia',63)
  label(q,'FILM   •   PRINTS   •   REPAIRS',0,.451,.457,1.469,.092,null,'#fff4d9','normal')
  box(q,black,.487,1.005,-.074,.389,.044,.249)
  box(q,lead,.487,1.152,-.079,.111,.292,.086)
  const screen=place(q,group(),.487,1.398,.003,-.28)
  screen.rotation.x=-.14
  padded(screen,black,0,0,0,.739,.468,.064)
  box(screen,black,0,0,.025,.724,.447,.017)
  photograph(screen,0,.001,.035,.692,.416,1,false)
  box(screen,0x4fbd5a,.319,-.219,.035,.019,.005,.006)
  box(screen,lead,0,-.047,-.053,.323,.168,.054)
  for(let k=0;k<9;k++)box(screen,black,(k-4)*.047,.081,-.034,.017,.049,.008)
  const keypad=place(q,group(),.437,1.009,-.259,-.056)
  box(keypad,iron,0,0,0,.454,.033,.146)
  for(let k=0;k<5;k++)box(keypad,lead,0,.018,(k-2)*.027,.434,.009,.022)
  padded(q,iron,.752,1.013,-.258,.061,.053,.094)
  const card=place(q,group(),.124,1.04,.272,-.211)
  card.rotation.x=-.857
  padded(card,black,0,0,0,.109,.174,.074)
  box(card,0x7cb2c1,0,.039,.038,.084,.064,.005)
  for(let j=-1;j<=1;j++)for(let k=0;k<4;k++){
    box(card,k===3?[0xd9443a,0xd9a43d,0x639e61][j+1]:0xc5c4c5,j*.026,-.009-k*.016,.039,.023,.013,.009)
  }
  padded(q,0xe2e0d6,.996,1.074,-.083,.186,.188,.26)
  box(q,iron,.996,1.144,.047,.163,.021,.01)
  box(q,paper,.996,1.12,.066,.096,.066,.008).rotation.x=-.386
  for(let k=0;k<4;k++){
    const slip=place(q,group(),-.853,.986+k*.011,-.078,(k%2?.069:-.105)+.068*k)
    box(slip,0xe1be81,0,0,0,.396,.009,.246)
    box(slip,0xf7efdc,0,.006,0,.372,.003,.224)
    box(slip,midnight,0,.009,-.079,.302,.003,.021)
  }
  const tray=place(q,group(),-.421,.983,.073,-.125)
  box(tray,black,0,.038,0,.377,.077,.298)
  for(let k=0;k<4;k++)for(let j=0;j<3;j++){
    const x=(k-1.5)*.079,v=(j-1)*.083
    carton(tray,x,.075,v,10+(k+j)%4,.838)
  }
  price(tray,.019,.077,.149,10,1.072)
  const holder=place(q,group(),-.902,1.03,.153,.335)
  photograph(holder,0,.168,0,.401,.306,6)
  // Equipment along the back wall.
  const back=place(g,group(),-2.126,0,-11.824)
  solid(-2.126,-11.819,2.641,.659)
  drawers(back,2.565,.555,.856,5)
  const machine=place(back,group(),-.438,.861,.007)
  padded(machine,0xcdc9c1,0,.414,0,1.199,.824,.478)
  padded(machine,black,0,.593,.205,1.124,.382,.145)
  box(machine,0x635f58,0,.563,.281,1.022,.232,.011)
  box(machine,black,0,.523,.29,.949,.052,.014)
  box(machine,iron,0,.363,.312,.973,.028,.299)
  photograph(machine,.03,.458,.399,.419,.258,0,false).rotation.x=-1.121
  box(machine,0x222426,-.315,.153,.248,.395,.201,.025)
  box(machine,0x628587,-.318,.154,.263,.337,.143,.012)
  label(machine,'Print station',-.323,.151,.271,.296,.054,null,'#fff','normal')
  for(let j=0;j<2;j++)for(let k=0;k<3;k++)box(machine,k===2?0x87a79a:0x948f85,
    .197+k*.071,.103+j*.066,.246,.047,.034,.022)
  const rack=place(back,group(),.687,.86,.014)
  for(const s of [-1,1])timber(rack,elm,s*.488,.47,0,.034,.941,.405)
  for(let k=0;k<5;k++){
    const y=k*.226
    timber(rack,elm,0,y,0,1.001,.038,.406)
    if(k===4)continue
    for(const s of [-1,1]){
      const n=(s<0?k:3-k)+2
      for(let a=0;a<n;a++)box(rack,a%3===0?0xdeaf69:paper,s*.237,y+.036+.026*a,.028,
        .388,.024,.306,.065*a-.136)
    }
  }
  for(let k=0;k<3;k++)photograph(back,(k-1)*.839,2.175,-.188,.766,.538,k+2)
  box(back,midnight,0,2.714,-.183,2.562,.263,.104)
  label(back,'PHOTOGRAPHIC SERVICES',0,2.714,-.129,2.218,.144,null,'#fff3dd','bold','Georgia',68)
  strip(back,m,0,2.559,-.031,2.124,.21)
  const wall=place(g,group(),-3.496,0,-10.726,PI/2)
  timber(wall,mahogany,0,1.916,0,1.986,1.176,.057)
  box(wall,paper,0,1.917,.03,1.932,1.127,.019)
  label(wall,'PRINT SIZES',0,2.328,.041,1.068,.143,null,'#2b3242','bold','Georgia')
  for(const [i,name] of ['6 × 4','7 × 5','10 × 8','12 × 10'].entries()){
    const u=[-.733,-.355,.09,.627][i],W=.306+.068*i,H=.2+.071*i
    photograph(wall,u,1.691,.042,W,H,7-i,false)
    label(wall,name,u,2.042,.042,.266,.093,null,'#242324','normal','Georgia')
  }
}
function studio(g,solid,m){
  // A small passport-photo bay with retractable background and studio stool.
  const q=place(g,group(),2.143,0,-11.857)
  box(q,midnight,0,2.664,-.113,2.193,.237,.124)
  label(q,'PASSPORT PHOTOS',0,2.662,-.047,1.889,.148,null,'#fff3dd','bold','Georgia',74)
  const roller=cyl(q,0xe2e4df,0,2.32,-.022,.083,.083,2.118,16)
  roller.rotation.z=PI/2
  // The plain passport roll conceals a scenic portrait background.
  box(q,midnight,0,1.277,.006,1.984,2.045,.019)
  photograph(q,0,1.43,.018,1.942,1.321,4,false)
  const roll=group(),blind=box(roll,0xc3d0d6,0,1.277,.047,1.984,2.045,.019)
  const hem=box(roll,zinc,0,.256,.047,2.03,.023,.023)
  exhibit(q,roll,{
    map:['Roll the backdrop',...cameraPoint(1.03,-9.954),shopYaw+1.029,-.08,'Pantiles Cameras'],
    point:[0,1.48,.06],radius:.87,reach:3.15,duration:1.57,
    sound({tone,noise},reverse){
      for(let i=0;i<15;i++){
        tone(.094*i,reverse?226:278,reverse?194:359,.137,.027)
        noise(.094*i,950,.12,.046)
      }
      tone(1.47,204,92,.179,.084)
    },
    move(t,reverse,reduce){
      const u=reduce?1:T.MathUtils.smoothstep(t,0,1.47),lift=1.879*(reverse?1-u:u)
      blind.scale.y=2.045-lift
      blind.position.y=1.277+lift/2
      hem.position.y=.256+lift
    }
  })
  for(const s of [-1,1]){
    box(q,lead,s*1.083,2.319,-.075,.057,.162,.226)
    box(q,zinc,s*1.071,2.319,-.205,.101,.271,.057)
  }
  solid(2.143,-11.907,2.26,.418)
  const x=.007,z=.837
  cyl(q,steel,x,.029,z,.242,.234,.053,24)
  cyl(q,iron,x,.298,z,.033,.032,.51,14)
  cyl(q,steel,x,.143,z,.051,.048,.206,14)
  cyl(q,iron,x,.496,z,.067,.161,.061,18)
  cyl(q,felt,x,.557,z,.198,.198,.088,24)
  cyl(q,black,x,.604,z,.193,.177,.014,24)
  solid(2.143+x,-11.857+z,.492,.492)
  bar(q,zinc,[x,.439,z],[x+.19,.426,z-.074],.01)
  padded(q,iron,x+.199,.425,z-.076,.064,.026,.055)
  const p=tripod(g,2.244,0,-9.818,1,1.262,.294,PI+.072)
  camera(p,0,1.262,0,1)
  solid(2.244,-9.818,.583,.569)
  const b=tripod(g,3.109,0,-10.488,0,1.512,.308,-2.37)
  const lamp=place(b,group(),0,1.633,.057)
  lamp.rotation.x=.234
  padded(lamp,black,0,0,0,.252,.24,.295)
  const shade=cyl(lamp,rubberTone,0,0,.2,.134,.343,.297,8)
  shade.rotation.x=PI/2
  const silk=cyl(lamp,paper,0,0,.354,.319,.319,.016,8)
  silk.rotation.x=PI/2
  bar(b,black,[0,1.497,0],[0,1.556,.062],.035)
  const cord=[[3.14,1.583,-10.379],[3.288,1.405,-10.294],[3.358,1.111,-10.318],
    [3.357,.744,-10.369],[3.411,.395,-10.352],[3.486,.324,-10.357],[3.499,.362,-10.374]]
  for(let k=1;k<cord.length;k++)bar(g,black,cord[k-1],cord[k],.006,6)
  box(g,enamel,3.524,.37,-10.369,.046,.119,.156)
  box(g,black,3.5,.371,-10.373,.044,.063,.059)
  solid(3.077,-10.554,.682,.784)
  for(let j=0;j<2;j++){
    const wall=place(g,group(),3.478,0,-10.805, -PI/2)
    photograph(wall,j===0?-.426:.426,2.211,0,.769,.551,j+6)
  }
}
const rubberTone=paint(0x262729,.784)
