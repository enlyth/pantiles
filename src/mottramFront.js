// Ground-floor joinery and the shop windows. The two shallow returns at
// No. 37 let the displays wrap around either side of the open double doors.
import {box,bar,paint,PI,group,sin} from './core.js'
import {shopLeft,shopRight,shopPoint,mottramAngle} from './mottramFloor.js'
import {exhibit} from './shopExhibits.js'
import {part,face,timber,ash,oak,label,graphic,print,text,obstacle,green,dark,cream,white,
  brass,iron,edge,glass} from './mottramFit.js'
import {pan,drink,bowls,plates,saucer,ware,cartons,price,toolboard,glazes} from './mottramStock.js'

const chalk=paint(0xf4ede0,.73),stone=paint(0x938571,.829)
const signGreen='#142c2a',gilt='#e1b958'
function post(g,x,z,H,width=.214,pale=true){
  const m=pale?chalk:green
  const p=part(g,x,0,z)
  box(p,m,0,H*.5,0,width,H,.166)
  for(const [y,h,s] of [[.082,.197,1.135],[.223,.086,1.046],[.353,.049,1.12],
    [H-.451,.041,1.193],[H-.371,.105,1.048],[H-.145,.339,.94],[H-.045,.095,1.211]])
    box(p,m,0,y,.01,width*s,h,.172*s)
  box(p,pale?white:edge,0,H*.466,.086,width*.796,H*.716,.037)
}
function sign(g,a,b,z,no,y=3.101,kind='wing'){
  const w=b-a,H=no===33?.268:.472
  const p=part(g,(a+b)*.5,0,z)
  box(p,green,0,y,.067,w-.006,H,.198)
  const t=graphic('fascia'+kind,kind==='name'?1334:no===33?664:568,kind==='name'?132:87,(c,W,h)=>{
    c.fillStyle=signGreen;c.fillRect(0,0,W,h)
    const num=(str,x)=>text(c,str,x,h*.515,h*.493,h*.87,'#f8efdc','Georgia')
    if(kind==='name'){
      const fg='#ded6c3'
      num('37',69);num('37',W-69)
      for(const x of [186,W-186]){
        text(c,'M',x,h*.416,56,65,fg,'Georgia','normal')
        c.fillStyle=fg;c.beginPath();c.arc(x+24,h*.467,9,0,2*PI);c.fill()
        c.fillRect(x+23,h*.234,2,h*.21)
      }
      const letters='TREVOR MOTTRAM'
      for(let i=0;i<letters.length;i++)text(c,letters[i],280+(W-560)*i/(letters.length-1),h*.432,57,52,fg,'Arial','normal')
      text(c,'TEL: 01892 538915      /TrevorMottramTW      @TrevorMottram      WWW.TREVORMOTTRAM.CO.UK',
        W/2,h*.81,18,W*.666,fg,'Arial','normal')
    }else if(no===33){
      text(c,'T R E V O R    M O T T R A M    L T D',W/2,h*.55,h*.386,W*.637,'#e9d297','Georgia','normal')
    }else{
      num(String(no),35)
      num(String(no),W-35)
      if(kind==='wing'){
        for(const s of [-1,1]){
          c.save();c.translate(W/2,h*.55);c.scale(s,1)
          c.lineWidth=2;c.strokeStyle=gilt
          c.beginPath();c.moveTo(-8,2);c.bezierCurveTo(49,-41,49,28,25,8);c.bezierCurveTo(3,-20,81,-4,96,7);c.stroke()
          c.restore()
        }
      }
    }
  })
  label(p,t,0,y,.1678,w-.024,H-.029)
  for(const [h,t,d,m] of [[-H/2,.045,.247,edge],[H/2,.061,.252,green],[H/2+.043,.045,.314,dark],[H/2+.092,.063,.353,edge]])
    box(p,m,0,y+h,.071,w-.072+d*.169,t,d)
  const rise=no===35?3.516:3.986
  box(p,green,0,y+(rise-y)*.5,-.032,w,rise-y,.17)
  if(no===35){
    box(p,cream,0,3.532,-.047,w-.006,.492,.266)
    box(p,white,0,3.334,.046,w,.062,.209)
    box(p,edge,0,3.247,.058,w,.078,.233)
  }
}
function vent(p,x,width){
  box(p,iron,x,.203,.119,width,.324,.043)
  const n=Math.floor(width/.139)
  for(let i=0;i<n;i++)for(const s of [-1,1]){
    const u=x+((i+.5)/n-.5)*width
    const col=paint((i===0||i===n-1)&&s===1?0x322e25:i%2?0x606567:0x505550,.31,.284)
    box(p,col,u,.203+s*.075,.144,width/n-.012,.139,.018)
    box(p,iron,u,.203+s*.075,.156,width/n-.011,.008,.006)
  }
}
function sash(p,w,sill,top,fan,panes=1,grille=false){
  face(p,glass,0,(sill+top)/2,.028,w,top-sill)
  box(p,cream,0,(sill-.734)/2,-.028,w-.011,sill+.734,.233)
  for(const [y,h,z,d] of [[sill,.081,.051,.239],[sill-.057,.043,.037,.161],[fan,.083,.038,.167],
    [fan+.051,.026,.061,.158],[top,.076,.031,.186]])box(p,green,0,y,z,w-.026,h,d)
  for(const s of [-1,1])box(p,green,s*(w/2-.026),(sill+top)/2,.034,.066,top-sill,.146)
  const n=Math.round(w/.318)
  for(let i=1;i<n;i++)box(p,green,w*(i/n-.5),(fan+top)/2,.04,.027,top-fan,.086)
  for(let i=1;i<panes;i++)box(p,green,w*(i/panes-.5),(sill+fan)/2,.032,.036,fan-sill,.072)
  if(grille)for(let i=1;i<3;i++)box(p,green,0,sill+(fan-sill)*i/3,.041,w,.029,.066)
}
function door(g,x,z,w,h,open){
  const p=part(g,x,0,z)
  const leaf=(d,s=1)=>{
    const m=green
    const u=-s*d/2
    const door=part(p,open?s*w/2:w/2,0,0,open?-s*(PI/2+.087):0)
    box(door,m,u,.196,0,d,.392,.075)
    for(const side of [-1,1]){
      box(door,edge,u,.183,side*.042,d-.111,.222,.018)
      box(door,m,u,.183,side*.048,d-.139,.189,.014)
      box(door,m,u+side*(d-.069)/2,h/2,0,.069,h,.087)
      box(door,edge,u+side*(d-.131)/2,h*.555,.026,.022,h-.447,.051)
      for(const y of [.432,h-.047])box(door,m,u,y,0,d,.099,.099)
      box(door,iron,u-s*(d/2-.109),1.041,side*.058,.084,.286,.036)
      bar(door,brass,[u-s*(d/2-.109),.997,side*.076],[u-s*(d/2-.109),.997,side*.117],.014,8)
      bar(door,brass,[u-s*(d/2-.109),.983,side*.117],[u-s*(d/2-.109),1.172,side*.117],.015,8)
      bar(door,brass,[u-s*(d/2-.109),1.164,side*.076],[u-s*(d/2-.109),1.164,side*.117],.014,8)
    }
    face(door,glass,u,.484+(h-.577)/2,0,d-.108,h-.577)
    if(s<0){
      box(door,iron,u,.219,.069,.247,.094,.045)
      box(door,brass,u,.218,.093,.222,.057,.018)
      box(door,dark,u,.226,.103,.191,.019,.011)
    }
    if(open){
      obstacle(door,u,0,d,.187)
      const t=graphic('leaf'+s,178,s===1?97:197,(c,W,H)=>{
        c.fillStyle=s===1?'#255b76':'#dfd6b7';c.fillRect(0,0,W,H)
        const col=s===1?'#fffbe8':'#162a24'
        c.lineWidth=3;c.strokeStyle=col;c.strokeRect(6,6,W-12,H-12)
        if(s===1)text(c,'OPEN',W/2,H*.527,41,W*.84,col,'Helvetica')
        else{
          text(c,'TREVOR MOTTRAM',W/2,27,15,W-23,col)
          text(c,'Established 1975',W/2,55,13,W-23,col,'Georgia','normal')
          text(c,'OPENING HOURS',W/2,92,14,W-23,col,'Helvetica')
          text(c,'Monday to Saturday',W/2,118,14,W-23,col,'Helvetica','normal')
          text(c,'9.30   to   5.30',W/2,142,18,W-23,col)
          text(c,'•   THE PANTILES   •',W/2,173,11,W-23,col,'Helvetica')
        }
      })
      const tile=label(door,t,u,1.753,.018,.271,s===1?.144:.298)
      tile.rotation.z=-.073
      box(door,cream,u,1.753,.014,.273,s===1?.145:.299,.005).rotation.z=-.073
      for(const k of [-1,1])bar(door,dark,[u+k*.106,1.821,.011],[u,2.13,.024],.002,4)
    }
  }
  if(open)for(const s of [-1,1])leaf(w/2-.005,s)
  else leaf(w)
}
function shopDoor(g){
  const w=1.52,top=2.885,fan=2.27
  for(const s of [-1,1])post(g,s*.778,.048,top,.106,false)
  door(g,0,.011,w,fan,true)
  const p=part(g,0,0,0)
  face(p,glass,0,(top+fan)/2,.043,w,top-fan)
  box(p,green,0,fan,.052,w,.097,.137)
  for(let i=-1;i<=1;i++)box(p,green,i*.364,(fan+top)/2,.05,.031,top-fan,.064)
  box(g,stone,0,-.072,.092,w,.14,.221)
  box(g,brass,0,.003,.039,w,.009,.027)
  box(g,0x372e21,0,.008,-.531,1.389,.017,1.024)
  const mat=graphic('doormat',316,229,(c,w,h)=>{
    c.fillStyle='#72553c';c.fillRect(0,0,w,h)
    c.lineWidth=3;c.strokeStyle='#271e18';c.strokeRect(8,8,w-16,h-16)
    text(c,'TREVOR MOTTRAM',w/2,h*.487,22,w-32,'#261f18')
    text(c,'•   THE PANTILES   •',w/2,h*.604,13,w-43,'#261f18')
    for(let i=0;i<w;i+=3){c.fillStyle=i%2?'#21150f38':'#fff2a626';c.fillRect(i,0,1,h)}
  })
  label(g,mat,0,.018,-.531,1.384,1.02).rotation.x=-PI/2
}
function nameboard(p,y,w,left){
  const tile=graphic('gilt'+left,542,61,(c,W,H)=>{
    c.fillStyle='#242d2c';c.fillRect(0,0,W,H)
    c.strokeStyle='#b58940';c.lineWidth=2
    c.strokeRect(6,6,W-12,H-12)
    text(c,left?'TINWARE   ·   IRONWARE':'HOLLOWWARE   ·   EARTHENWARE',W/2,H*.541,29,W-28,'#c6a152')
  })
  box(p,green,0,y,-.146,w,.165,.043)
  label(p,tile,0,y,-.123,w-.015,.156)
}
function pots(p,span,y,n){
  const lids=group(),beat=.138,last=2*(n-1)
  for(let i=0;i<n;i++){
    const x=span*((i+.5)/n-.5)
    pan(p,x,y,-.278,.146,2,i%6,part(lids,x,y,-.278))
  }
  exhibit(p,lids,{
    map:['Rattle the lids',...shopPoint(-3.987,1.678),mottramAngle+PI/2,-.32,'Trevor Mottram'],
    point:[0,y+.149,-.25],radius:.827,duration:last*beat+.34,
    sound({tone}){
      for(let j=0;j<=last;j++){
        const i=Math.min(j,last-j),hz=387+55*i
        tone(.247+j*beat,hz,hz,.244,.063)
        tone(.247+j*beat,2.18*hz,2.18*hz,.175,.037)
      }
    },
    move(t,reverse,reduce){
      lids.children.forEach((lid,i)=>{
        let hop=0
        for(const j of [i,last-i]){
          const u=(t-j*beat)/.247
          if(u>=0&&u<1)hop=Math.max(hop,4*u*(1-u))
        }
        lid.position.y=y+hop*(reduce?.023:.132)
        lid.rotation.z=sin(14*t)*hop*(reduce?.025:.18)
      })
    }
  })
}
function windowGoods(p,w,floor,kind){
  const h=floor+.042
  const count=kind===2?3:4
  box(p,green,0,(h-.277)/2,-.326,w-.035,h+.163,.574)
  const span=w-.135
  for(let j=0;j<count;j++){
    const y=h+.419*j
    timber(p,j===0||kind>1?oak:ash,0,y-.021,-.317,w-.023,.042,.483,0,j)
    if(kind===0){
      if(j===0){
        const n=Math.floor(span/.32)
        for(let i=0;i<n;i++)pan(p,span*((i+.5)/n-.5),y,-.317,.139,4,i)
      }else if(j===1)cartons(p,0,y,-.177,span,176)
      else if(j===2){
        for(let i=0;i<6;i++)ware(p,span*((i+.5)/6-.5),y,-.278,'pot',i)
      }else toolboard(p,0,y+.353,-.179,span,Math.floor(span/.096),19)
    }else if(kind===1){
      const n=Math.floor(span/.134)
      for(let i=0;i<n;i++){
        const x=span*((i+.5)/n-.5)
        drink(p,x,y,-.192,.192+.034*((i+5*j)%3),i+3*j)
        if(i%2===1)drink(p,x,y,-.411,.243+(j%2)*.038,i+2*j+1)
      }
    }else if(kind===2){
      const n=Math.floor(span/.395)
      for(let i=0;i<n;i++){
        const x=span*((i+.5)/n-.5)
        if(j===2)saucer(p,x,y+.173,-.206,i+1,.177,true)
        else if(j===1)saucer(p,x,y+.155,-.206,7-i,.16,true)
        else plates(p,x,y,-.27,.129,4+i%3,i)
      }
    }else{
      const n=Math.floor(span/.392)
      if(j===1)pots(p,span,y,n)
      else for(let i=0;i<n;i++){
        const x=span*((i+.5)/n-.5)
        if(j===2)ware(p,x,y,-.278,'pot',i+2)
        else if(j===0)bowls(p,x,y,-.25,.136,.119,glazes[i%6],2)
        else ware(p,x,y,-.3,'coffee',i+3)
      }
    }
    for(let i=0;i<2;i++)price(p,(i-.5)*span*.477,y-.022,-.072,i+3*j)
  }
  for(const s of [-1,1])box(p,iron,s*(w/2-.052),h+.84,-.424,.038,1.68,.054)
  const q=part(p,0,0,-.598,PI)
  for(let i=0;i<3;i++)cartons(q,0,.126+.252*i,.037,span,91+i+kind*3,.736)
  for(const y of [.119,.36,.61])box(q,oak,0,y-.017,.032,w,.034,.225)
  if(kind<=1)nameboard(p,h+.143,span*.941,kind===0)
  if(kind===2){
    const sign=print(p,'•    C H I N A    &    C O O K W A R E    •',0,h+.133,-.126,span*.943,.114,'#283027','#dfc686')
    box(p,green,0,sign.position.y,-.153,span*.95,.134,.047)
  }
  obstacle(p,0,-.266,w+.064,1.02)
}
function mainWindows(g){
  const a=-5.342,b=shopRight,r=2.632,z=.414,base=.51
  shopDoor(g)
  sign(g,-r,r,0,37,3.103,'name')
  for(const s of [-1,1]){
    const w=r-.824
    const p=part(g,s*(r-w/2),0,0)
    sash(p,w,base,2.895,2.271)
    vent(p,0,w*.595)
    windowGoods(p,w,base,s===-1?0:1)
    post(g,s*r,.043,2.907,.136)
    const side=part(g,s*r,0,z/2,-s*PI/2)
    sash(side,z,base,2.895,2.271)
    box(side,green,0,.53,0,z+.013,.121,.092)
    box(side,green,0,3.436,.034,z,1.134,.135)
    const l=s===1?r:a,R=s===1?b:-r
    const q=part(g,(l+R)/2,0,z)
    sign(q,-(R-l)*.5,(R-l)*.5,0,37)
    sash(q,R-l,base,2.895,2.271,Math.ceil((R-l)/1.9))
    post(g,l+.063,z+.041,2.917,.168)
    post(g,R-.061,z+.041,2.917,.168)
    vent(q,0,(R-l)*.535)
    windowGoods(q,R-l-.183,base,s===1?2:3)
    // The balcony caps the glazed returns on the old corner window.
    box(q,green,0,3.502,-z*.486,R-l,.083,z*1.347)
  }
}
function chinaWindow(g){
  const a=-9.161,b=-5.342,L=-8.154,R=-6.296
  sign(g,a,b,0,35,2.865,'china')
  for(const [x,w] of [[-8.644,.837],[-5.842,.791]]){
    box(g,green,x,1.22,-.028,w+.135,2.944,.194)
    if(x===-5.842){
      door(g,x,.093,w,2.125,false)
      const p=part(g,x,0,.141)
      textilesCard(p)
    }else{
      for(let i=0;i<3;i++){
        box(g,edge,x,.317+.659*i,.078,.617,.541,.028)
        box(g,green,x,.317+.659*i,.096,.553,.491,.02)
      }
      box(g,dark,x,.866,.122,.296,.069,.03)
      box(g,brass,x,.873,.144,.277,.04,.017)
      box(g,brass,x+.337,1.032,.136,.045,.154,.031)
      bar(g,brass,[x+.337,1.063,.137],[x+.337,1.063,.191],.019)
      bar(g,brass,[x+.337,1.063,.191],[x+.207,1.063,.191],.017)
    }
    box(g,stone,x,-.377,.227,w+.18,.399,.52)
    box(g,stone,x,-.091,.114,w+.135,.166,.273)
    obstacle(g,x,.138,w+.266,.805)
  }
  const p=part(g,(L+R)/2,0,.012)
  sash(p,R-L,.391,2.616,2.074)
  windowGoods(p,R-L-.063,.391,2)
  for(const x of [a+.053,L,R,b-.081])post(g,x,.086,2.643,.103,x===R||x===b-.081)
}
function textilesCard(g){
  const t=graphic('lace',111,244,(c,w,h)=>{
    c.fillStyle='#dedcc8';c.fillRect(0,0,w,h)
    for(let i=0;i<6;i++)for(let j=0;j<14;j++){
      c.strokeStyle='#f6f1e1';c.lineWidth=3;c.beginPath()
      c.arc(10+19*i,10+18*j,6,0,PI*2);c.stroke()
    }
  })
  label(g,t,0,1.29,.024,.636,1.562)
}
function bowWindow(g){
  const a=shopLeft,b=-9.16,x=(a+b)/2,w=b-a,r=.532,z=.443
  sign(g,a,b,z,33,3.048,'bow')
  for(const s of [-1,1]){
    const X=x+s*(w/2-.089)
    box(g,cream,X,1.512,.202,.193,3.053,.506)
    box(g,cream,X+s*.066,1.516,.18,.047,3.086,.423)
    box(g,cream,X,-.241,.281,.228,.541,.473)
  }
  box(g,cream,x,3.423,.513,w-.054,.107,.976)
  for(const s of [-1,1]){
    box(g,iron,x+s*2.275,3.333,.727,.075,.12,.676)
    bar(g,dark,[x+s*2.275,3.04,.588],[x+s*2.275,3.377,1.055],.041,7)
  }
  box(g,green,x,3.163,z/2,w-.045,.152,z+.086)
  door(g,x,-.091,1.064,2.477,false)
  print(g,'SHOP ENTRANCE AT No 37',x,1.463,-.023,.438,.101,'#f3eed5','#182622','Helvetica')
  box(g,cream,x,1.463,-.03,.455,.116,.011)
  box(g,green,x,2.745,-.074,1.084,.559,.15)
  box(g,stone,x,-.214,.201,1.16,.173,.58)
  box(g,dark,x,-.073,.086,1.154,.139,.36)
  obstacle(g,x,.104,1.4,.838)
  for(const s of [-1,1]){
    const mid=x+s*(r+w/2)*.5
    const p=part(g,mid,0,z)
    const span=w/2-r
    sash(p,span,.576,2.965,2.939,3,true)
    const side=part(g,x+s*r,0,z/2,-s*PI/2)
    sash(side,z+.131,.576,2.965,2.939,1,true)
    for(const u of [-1,1])post(g,mid+u*(span/2-.087),z+.067,3.018,.158)
    box(p,green,0,.278,-.231,span,.56,.528)
    timber(p,ash,0,.596,-.268,span-.087,.051,.416)
    for(let i=0;i<5;i++){
      const u=span*((i+.5)/5-.5)
      if(s<0)bowls(p,u,.624,-.233,.16,.114,glazes[i],2,true)
      else ware(p,u,.624,-.219,i%2?'pot':'jug',i)
    }
    box(p,iron,0,.283,.112,.473,.424,.055)
    box(p,green,0,.283,.143,.417,.38,.047)
    obstacle(p,0,-.155,span+.03,.869)
  }
}
export function shopfront(main,middle,bow){
  mainWindows(main)
  chinaWindow(middle)
  bowWindow(bow)
}
