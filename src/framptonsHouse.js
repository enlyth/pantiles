// The former bank frontage and Nevill Street return. Set out from the
// right-angle corner. The dark panels and round pilasters continue into
// the clipped entry, whose doors fold in toward the side lights.
import * as T from 'three'
import {box,bar,cyl,mesh,paint,pbr,PI,sin,cos} from './core.js'
import {part,art,label,text,face,timber,turned,light,brass,fumed,lamp} from './pubJoinery.js'
import {ash,oak} from './dukeRoomsFit.js'
import {soft} from './dukeFinish.js'
import {stop,clearPane} from './dukeEntry.js'
import {masonry,render} from './masonry.js'
import {bankHalf as half,bankCut as clip} from './framptonsFloor.js'

const blue=paint(0x2b2f37,.426,.138),coal=paint(0x1c2127,.49,.114)
const high=paint(0x33373c,.448,.121)
const doorOak=oak.clone()
doorOak.color.setRGB(1.68,1.252,.949)
const grain=ash.clone()
grain.color.setRGB(.98,.828,.753)
const stipple=pbr('white_plaster_02',0xc5a87e,.72)
export const pale=render.clone()
pale.color.setRGB(.62,.656,.613)
export const grey=render.clone()
grey.color.setRGB(.282,.367,.429)
export const linen=ash.clone()
linen.color.setRGB(3.14,3.75,4.51)
linen.normalScale.setScalar(.177)
export const die=paint(0x272524,.297,.61)
const dull=paint(0xb8a58e,.346,.464)
const neon=new T.MeshStandardMaterial({color:0xe4faf4,emissive:0x97bebf,emissiveIntensity:1.07})
neon.userData.indoorLamp=true
const cornice=[[3.118,.082,.307],[3.17,.042,.339],[3.368,.378,.216],[3.587,.094,.389],[3.672,.094,.476],[3.733,.052,.521]]

function print(g,copy,x,y,z,w,h,dark=false){
  const W=Math.min(524,Math.round(w*320)),H=Math.max(40,Math.round(W*h/w))
  const tile=art('bank/mark/'+copy,W,H,(c,W,H)=>{
    c.fillStyle=dark?'#222730':'#2c3038';c.fillRect(0,0,W,H)
    const words=copy.split('/')
    for(let i=0;i<words.length;i++)text(c,words[i],W/2,(i+.544)*H/words.length,
      H*.803/words.length,W*.904,'#efcb8d','Arial Narrow, Arial',words.length===1?'bold':'normal')
  })
  label(g,tile,x,y,z,w,h)
}
function pilaster(g,x){
  const p=part(g,x,0,.082)
  box(p,blue,0,1.478,-.081,.271,3.287,.238)
  box(p,high,0,.363,.036,.288,1.059,.243)
  const shape=[[.152,.846],[.152,.912],[.131,.923],[.136,.964],
    [.123,.981],[.119,1.02],[.108,2.971],[.124,2.994],[.124,3.033],[.154,3.061],[.154,3.104]]
  turned(p,high,0,0,.055,shape,12)
  for(const [y,h,w] of [[.076,.116,.313],[.846,.051,.305],[3.086,.074,.314]]){
    box(p,blue,0,y,.064,w,h,w*.873)
  }
}
function blank(g,x,w,panel=false){
  const f=part(g,x,0,0)
  box(f,coal,0,1.404,-.036,w,3.392,.231)
  box(f,blue,0,1.587,.085,w-.098,2.676,.063)
  box(f,high,0,1.592,.118,w-.225,2.595,.034)
  box(f,blue,0,1.59,.141,w-.281,2.528,.034)
  box(f,grey,0,1.522,-.193,w,3.082,.089)
  if(panel)print(f,'COFFEE/WINE/BEER/COCKTAILS/FOOD/BOOKINGS',0,1.659,.161,
    Math.min(w-.316,.579),.476)
}
function glass(g,x,w,bays){
  const sill=.87,head=3.072,y=(head+sill)/2
  const row=part(g,x,0,0)
  box(row,blue,0,.234,-.043,w,1.219,.323)
  box(row,high,0,.735,-.062,w,.133,.392)
  timber(row,fumed,0,.842,-.063,w+.016,.062,.484)
  face(row,clearPane,0,y,-.052,w,head-sill)
  for(let k=0;k<=bays;k++){
    const u=w*(k/bays-.5)
    box(row,k===0||k===bays?blue:coal,u,y,-.037,.044,head-sill,.113)
  }
  for(let k=0;k<=4;k++){
    const v=sill+k*(head-sill)/4
    box(row,blue,0,v,-.032,w,k===4||k===0?.093:.06,.168)
  }
  for(const u of [-1,1])box(row,high,u*(w-.066)/2,.39,.139,.087,.531,.061)
  box(row,high,0,.153,.128,w,.079,.084)
  box(row,fumed,0,.088,-.199,w,.172,.099)
}
function band(g,a,b){
  const w=b-a
  box(g,coal,(a+b)/2,3.51,-.057,w,.844,.296)
  for(const [y,h,d] of cornice)box(g,y===3.368?blue:high,(a+b)/2,y,.04,w+.002,h,d)
  box(g,coal,(a+b)/2,.03,.023,w,.179,.249)
  box(g,coal,(a+b)/2,3.833,-.039,w,.183,.378)
  stop(g,(a+b)/2,.006,w+.056,.475)
}

function outsidePew(g){
  // The varnished pew stands a little clear of the moulded sill. Its feet
  // cut to different lengths on the fall toward Nevill Street.
  const q=part(g,.626,-.111,.537)
  const w=3.748
  for(const x of [-1.823,-.566,.566,1.823]){
    const drop=.033+x*.017
    timber(q,doorOak,x,.178-drop*.5,-.216,.103,.49+drop,.151)
    timber(q,doorOak,x,.184-drop*.5,.174,.108,.491+drop,.141)
    timber(q,doorOak,x,.334,-.024,.129,.126,.546)
    timber(q,grain,x,.095-drop,-.019,.084,.05,.522)
  }
  for(const s of [-1,1]){
    const p=part(q,s*(w-.089)*.5,0,.014)
    timber(p,doorOak,0,.583,-.063,.054,.353,.388)
    timber(p,grain,0,.657,-.193,.063,.453,.181)
    timber(p,grain,0,.507,.18,.076,.284,.116)
    soft(p,0xa05b2d,0,.689,.006,.092,.069,.526,.026).rotation.x=.223
    turned(p,doorOak,0,.868,-.236,[[.04,0],[.036,.046],[.052,.061],[.037,.078],[.012,.115]],8)
  }
  timber(q,doorOak,0,.402,-.017,w,.073,.512)
  timber(q,grain,0,.529,-.256,w-.072,.292,.061)
  timber(q,doorOak,0,.697,-.26,w-.094,.376,.059)
  for(let i=0;i<=7;i++)timber(q,grain,(i-3.5)*(w-.133)/7,.699,-.229,.046,.299,.027)
  for(const y of [.527,.856,.899])timber(q,doorOak,0,y,-.237,w,.049,.117)
  for(let k=0;k<11;k++)cyl(q,brass,(k-5)*.315,.368,.227,.006,.006,.022,5).rotation.x=PI/2
  stop(q,0,0,w+.046,.571)
}

function opening(g){
  for(const [y,h,d] of cornice)box(g,high,0,y,.041,clip*Math.SQRT2+.104,h,d)
  // A deep transom, internal lintel and the little octagonal canopy at
  // the corner below the original bank's square first floor.
  box(g,blue,0,3.791,0,clip*Math.SQRT2+.036,.213,.34)
  box(g,coal,0,3.483,-.019,clip*Math.SQRT2+.085,.641,.213)
  box(g,high,0,2.938,-.094,2.19,.416,.249)
  box(g,blue,0,2.691,-.031,2.171,.125,.311)
  face(g,clearPane,0,2.871,.046,1.667,.243)
  timber(g,doorOak,0,2.872,.031,1.673,.239,.02)
  print(g,'C A F É   •   B A R',0,2.864,.062,1.255,.129,true)
  for(const s of [-1,1]){
    pilaster(g,s*1.027)
    box(g,coal,s*.945,1.336,-.063,.241,2.84,.341)
    box(g,high,s*.863,1.351,-.091,.069,2.682,.417)
    stop(g,s*.976,-.008,.327,.39)
    const p=part(g,s*.811,.013,-.011,-s*1.661)
    const u=-s*.396
    timber(p,blue,u,1.303,0,.789,2.561,.081)
    for(const side of [-1,1]){
      for(let k=0;k<4;k++){
        const y=.399+k*.597
        box(p,coal,u,y,side*.043,.617,.499,.039)
        box(p,high,u,y,side*.069,.541,.439,.032)
        box(p,blue,u,y,side*.084,.451,.349,.022)
      }
      const x=u-s*.289
      box(p,brass,x,1.098,side*.073,.051,.456,.021)
      for(const y of [.923,1.272])bar(p,brass,[x,y,.069*side],[x,y,.156*side],.014,7)
      cyl(p,dull,x,1.098,side*.153,.017,.017,.357,8)
      box(p,brass,u,.094,side*.049,.763,.133,.016)
    }
    for(const y of [.244,1.603,2.398])cyl(p,brass,0,y,.028,.022,.022,.144,8)
    stop(p,u,0,.831,.288)
  }
  // The brass weather strip runs the clear width of the opening.
  box(g,dull,0,.004,.051,1.709,.022,.164)
  masonry(g,stipple,0,-.081,.099,1.986,.148,.322,1.97)
  masonry(g,stipple,0,-.193,.397,1.981,.236,.286,1.97)
  box(g,die,0,.007,-.477,1.324,.014,.739)
  const tile=art('bank/mat',339,176,(c,W,H)=>{
    c.fillStyle='#30322f';c.fillRect(0,0,W,H)
    c.strokeStyle='#786949';c.lineWidth=2;c.strokeRect(10,10,W-20,H-20)
    text(c,'F',W/2,69,77,80,'#d6ad71','Georgia','normal')
    text(c,'F R A M P T O N S',W/2,127,24,239,'#cca976','Arial')
    for(let k=0;k<56;k++){c.fillStyle='#12151e58';c.fillRect(0,3*k,W,1)}
  })
  label(g,tile,0,.017,-.477,1.299,.722).rotation.x=-PI/2
  const rear=part(g,0,2.809,-.236,PI)
  box(rear,die,0,0,0,.422,.211,.131)
  box(rear,neon,0,0,.067,.384,.175,.024)
  box(rear,0x068756,0,0,.082,.356,.159,.015)
  for(const x of [-.081,.081])bar(rear,lamp,[x,.048,.093],[x+Math.sign(x)*-.049,-.045,.093],.007,5)
  light(g,0,2.676,-.449,.102)
  // A recessed light inside the corner canopy picks out the two nosings
  // and the brass door furniture from the direction of Nevill Street.
  cyl(g,brass,0,2.613,.036,.098,.102,.036,18)
  cyl(g,lamp,0,2.592,.036,.076,.076,.012,18)
  light(g,0,2.483,.236,1.68)
}
export function frontage(g){
  const end=half-clip
  // Long front under the balcony.
  band(g,-half,end)
  blank(g,-5.682,.54)
  glass(g,-4.024,2.777,5)
  blank(g,-1.991,1.29,true)
  glass(g,1.083,4.878,8)
  blank(g,3.945,.893)
  for(const x of [-5.384,-2.725,-1.259,3.495,4.238])pilaster(g,x)
  for(const x of [-4.03,1.07])print(g,'FRAMPTONS',x,3.375,.153,1.534,.256)
  // The return faces the iron railings. Three steel lights line up
  // with the old bank's sash windows.
  const side=part(g,half,0,-clip,PI/2)
  band(side,0,9-clip)
  for(const [x,w] of [[.111,.229],[2.38,.997],[4.932,.993],[7.213,.453]])blank(side,x,w,w>.665)
  for(const [x,w] of [[1.065,1.683],[3.664,1.574],[6.207,1.584]])glass(side,x,w,4)
  for(const x of [.222,1.804,2.915,4.398,5.469,6.971])pilaster(side,x)
  for(const x of [2.378,4.932])print(side,'FRAMPTONS',x,3.375,.153,1.105,.225)
  // The square cornice wraps the corner above the splayed entrance.
  // Carry each course out to both faces to conceal the ceiling slab.
  for(const [y,h,d] of [...cornice,[3.833,.183,.22]]){
    const over=.04+d/2,span=clip+over
    const mat=y===3.368?blue:y===3.833?coal:high
    box(g,mat,end+span/2,y,-clip+span/2,span,h,span)
  }
  opening(part(g,half-clip/2,0,-clip/2,PI/4))
  outsidePew(g)
}

export function deck(g){
  const w=half*2-.118,d=8.945
  const floor=new T.PlaneGeometry(w,d,99,76)
  const {position:p,uv}=floor.attributes
  for(let i=0;i<p.count;i++){
    const u=p.getX(i),v=p.getY(i),t=(v-d/2)*-1/d
    const y=v+Math.max(0,u-half+clip)*t
    p.setY(i,y)
    uv.setXY(i,(u+2.48)/2.37,y/2.37)
  }
  const plane=mesh(g,floor,grain,0,0,-d/2)
  plane.rotation.x=-PI/2
  plane.receiveShadow=true
  return plane
}
// Small balcony flag seen above the entrance in the street photograph.
// A stitched, folded Union flag hangs down from a projecting staff.
export function flagstaff(g){
  const p=part(g,4.326,4.192,.774,-.093)
  bar(p,dull,[0,0,0],[.453,.974,1.007],.017,8)
  bar(p,die,[0,0,0],[0,-.363,-.069],.027,8)
  cyl(p,brass,.451,.976,1.007,.038,.028,.056,9)
  const {m,geo}=art('bank/pennant',242,137,(c,W,H)=>{
    const white='#e9e4d7',red='#a82028'
    c.fillStyle='#16305b';c.fillRect(0,0,W,H)
    function stroke(a,b,d,e,w,color){
      c.strokeStyle=color;c.lineWidth=w
      c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()
    }
    for(const s of [-1,1]){
      const y=s<0?0:H
      stroke(-8,y-5*s,W+8,H-y+5*s,27,white)
    }
    for(const s of [-1,1])for(const t of [-1,1]){
      stroke(W*.5,H*.5+4.31*s,W*(.5+s*.539),H*(.5+t*.535)+4.37*s,8,red)
    }
    for(const [width,color] of [[47,white],[28,red]]){
      stroke(W/2,0,W/2,H,width,color)
      stroke(0,H/2,W,H/2,width,color)
    }
  })
  const shape=new T.PlaneGeometry(1,1,19,15)
  const {position,uv}=shape.attributes,source=geo.attributes.uv
  for(let i=0;i<position.count;i++){
    const u=uv.getX(i),v=uv.getY(i)
    const bend=sin(PI*(v*4.2+u*.628))
    position.setXYZ(i,.169+v*.265+u*.171+bend*.089,.351+v*.568-u*1.205+u*.051*cos(PI*v*4),
      .373+v*.597+u*.324-.046*bend)
    uv.setXY(i,source.getX(0)+(source.getX(1)-source.getX(0))*u,source.getY(2)+(source.getY(0)-source.getY(2))*v)
  }
  shape.computeVertexNormals()
  mesh(p,shape,m)
  const reverse=shape.clone()
  for(let j=0;j<reverse.index.count;j+=3){
    const a=reverse.index.getX(j)
    reverse.index.setX(j,reverse.index.getX(j+2))
    reverse.index.setX(j+2,a)
  }
  reverse.computeVertexNormals()
  mesh(p,reverse,m)
}
