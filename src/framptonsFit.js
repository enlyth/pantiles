// Furnishings on the public side of the counter. The two runs of stools
// use the same iron frame with dark leather or a bare turned seat.
import * as T from 'three'
import {box,bar,cyl,paint,PI} from './core.js'
import {part,art,label,text,timber,turned,ring,light,brass,ink,
  elm,oxblood,fumed} from './pubJoinery.js'
import {bottle,flowers,oak,ash,chrome,salt} from './dukeRoomsFit.js'
import {soft} from './dukeFinish.js'
import {stop} from './dukeEntry.js'
import {die} from './framptonsHouse.js'
import {cup} from './framptonsBar.js'

const olive=oxblood.clone(),seat=oxblood.clone()
olive.color.setRGB(.181,.286,.176)
olive.roughness=.376
seat.color.setRGB(.672,.171,.128)
seat.roughness=.304
const zinc=paint(0x575351,.279,.663)
const brassCap=paint(0xd4af79,.239,.612)
const slate=paint(0x22282d,.546)
const plum=paint(0x581c2e,.321)
const paleAle=paint(0xe68d36,.166,.161)
const rim=paint(0xfffbe9,.229,.444)
const flame=new T.MeshStandardMaterial({color:0xffebb1,roughness:.41,emissive:0xffbd60,emissiveIntensity:2.416})
flame.userData.indoorLamp=true

function stool(g,x,z,a,leather=true,h=.739){
  const q=part(g,x,0,z,a)
  stop(q,0,0,.216)
  for(let i=0;i<4;i++){
    const p=part(q,0,0,0,i*PI/2)
    const r=leather?.194:.176
    bar(p,die,[r,.021,0],[r-.019,h*.503,0],.017,6)
    bar(p,die,[r-.019,h*.503,0],[.113,h*.761,0],.017,6)
    bar(p,die,[.113,h*.761,0],[.112,h-.086,0],.017,6)
    bar(p,die,[.112,h-.103,0],[-.001,h-.103,0],.019,6)
    cyl(p,ink,r,.017,0,.026,.022,.031,7)
    cyl(p,brassCap,r-.017,h*.494,0,.021,.021,.014,7)
  }
  ring(q,zinc,0,.259,0,leather?.181:.163,.009,16)
  cyl(q,chrome,0,h-.091,0,.019,.019,.155,8)
  cyl(q,die,0,h-.047,0,.085,.095,.061,8)
  if(leather){
    turned(q,seat,0,h,0,[[.023,-.037],[.149,-.046],[.169,-.033],[.173,-.001],
      [.168,.02],[.154,.029],[0,.039]],14)
    ring(q,elm,0,h-.033,0,.156,.008,14)
  }else{
    cyl(q,ash,0,h,0,.159,.166,.043,16)
    ring(q,oak,0,h-.013,0,.164,.004,16)
  }
}

function chair(g,x,z,a){
  const q=part(g,x,0,z,a)
  stop(q,0,.009,.466,.489)
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      bar(q,elm,[s*.207,.009,t*.224],[s*.147,.462,t*.149],.022,6)
      cyl(q,die,s*.207,.019,t*.224,.02,.022,.038,7)
    }
    bar(q,die,[s*.183,.389,.171],[s*.174,.692,.223],.018,6)
  }
  soft(q,olive,0,.452,0,.466,.14,.454,.058)
  soft(q,olive,0,.711,.213,.476,.333,.108,.046).rotation.x=.179
  for(const s of [-1,1]){
    soft(q,olive,s*.211,.59,.126,.062,.186,.21,.031).rotation.x=-.397
    for(const dy of [-.067,0,.067])cyl(q,brass,s*.171,.726+dy,.271+dy*.163,.006,.005,.014,7).rotation.x=PI/2
  }
}

function banquette(g,x,z,w){
  const p=part(g,x,0,z,PI)
  stop(p,0,.298,w+.019,.582)
  timber(p,fumed,0,.223,.321,w-.08,.445,.449)
  timber(p,elm,0,.197,.522,w-.061,.186,.091)
  const n=Math.round(w/.596)
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    soft(p,olive,u,.457,.321,w/n-.006,.142,.521,.044)
    soft(p,olive,u,.721,.098,w/n-.005,.489,.144,.041).rotation.x=-.164
    cyl(p,0x405540,u,.728,.171,.016,.016,.017,7).rotation.x=PI/2
  }
  for(const s of [-1,1])timber(p,oak,s*(w-.013)/2,.349,.301,.028,.712,.534)
}

function evening(g,x,y,z){
  const p=part(g,x,y,z)
  turned(p,brass,0,0,0,[[.042,0],[.049,.004],[.049,.085],[.043,.092]],10)
  cyl(p,salt,0,.09,0,.038,.038,.016,8)
  turned(p,flame,0,.091,0,[[0,0],[.012,.009],[.013,.024],[.007,.041],[0,.058]],7)
  light(p,0,.158,0,.112)
}
function drinks(g,x,y,z,amber=true){
  const p=part(g,x,y,z,.096)
  box(p,slate,0,.003,0,.114,.007,.117)
  const logo=art('bank/coaster',62,62,(c,W,H)=>{
    c.fillStyle='#23232d';c.fillRect(0,0,W,H)
    c.strokeStyle='#d7b586';c.lineWidth=2;c.strokeRect(4,4,W-8,H-8)
    text(c,'F',W/2,30,38,44,'#dfc69c','Georgia')
  })
  label(p,logo,0,.007,0,.112,.116).rotation.x=-PI/2
  if(amber){
    turned(p,paleAle,0,.013,0,[[.032,0],[.036,.019],[.041,.124],[.044,.151],[.041,.162]],12)
    cyl(p,0xffe6c4,0,.176,0,.041,.042,.015,12)
    ring(p,rim,0,.181,0,.042,.003,12)
  }else{
    turned(p,rim,0,.011,0,[[.036,.001],[.037,.006],[.006,.009],[.004,.098],[.026,.118],[.043,.132]],10)
    turned(p,plum,0,.113,0,[[.017,0],[.053,.034],[.049,.046],[0,.047]],12)
    ring(p,rim,0,.163,0,.052,.002,12)
    cyl(p,0xffd272,.037,.172,-.027,.019,.02,.007,8).rotation.z=-.093
  }
}
function bill(g,x,y,z,a,id){
  const p=part(g,x,y,z,a)
  const menus=[
    ['C A F É','Croissant','Morning bun','Coffee','Tea','Hot chocolate'],
    ['B A R','Cask ale','Pale ale','Negroni','Clover Club','Espresso Martini'],
    ['K I T C H E N','House burger','Roasts','Fries','Salt cod croquettes','Cheeseboard']
  ]
  const tile=art('bank/menu/'+id,131,173,(c,W,H)=>{
    c.fillStyle='#ede4cf';c.fillRect(0,0,W,H)
    c.strokeStyle='#89684a';c.lineWidth=1;c.strokeRect(7,7,W-14,H-14)
    text(c,'FRAMPTONS',W/2,25,14,W-28,'#2e2624','Arial')
    menus[id].forEach((t,i)=>text(c,t,W/2,53+i*18,i?10:12,W-22,i?'#453738':'#936441','Georgia','normal'))
  })
  timber(p,elm,0,.008,0,.195,.014,.258)
  label(p,tile,0,.017,0,.183,.244).rotation.x=-PI/2
  box(p,zinc,0,.022,-.118,.09,.009,.026)
}
function table(g,x,z,w,d,h,a=0){
  const p=part(g,x,0,z,a)
  stop(p,0,0,w+.014,d+.014)
  for(const s of w>1.26?[-1,1]:[0]){
    const u=s*w*.36
    box(p,die,u,.027,0,.418,.047,.461)
    cyl(p,die,u,h*.51,0,.056,.044,h-.052,8)
    cyl(p,zinc,u,.072,0,.089,.067,.089,9)
    box(p,die,u,h-.079,0,.426,.043,.461)
  }
  timber(p,oak,0,h-.029,0,w,.059,d,0,1)
  timber(p,ash,0,h-.067,0,w-.074,.023,d-.092,0,3)
  const top=part(p,0,h+.001,0)
  return top
}
function radiator(g,x,z,a,w){
  const p=part(g,x,.206,z,a)
  box(p,slate,0,.241,.087,w,.466,.142)
  const n=Math.floor(w/.083)
  for(let i=0;i<n;i++){
    const u=(i+.5-n/2)*w/n
    cyl(p,zinc,u,.223,.132,.031,.031,.449,6)
  }
  for(const s of [0,.438])bar(p,zinc,[-w*.527,s,.16],[w*.527,s,.16],.034,8)
  cyl(p,brass,w*.554,.026,.145,.023,.021,.082,7)
  stop(p,0,.073,w+.146,.298)
}
export function seating(g){
  // Three worn seats at the short end and two pale ones by the handpulls.
  for(const [i,z] of [-4.026,-4.751,-5.372].entries())stool(g,-2.541-i*.03,z,.231+i*.393,true)
  stool(g,-1.694,-3.316,.181,false)
  stool(g,-.966,-3.334,-.341,false,.727)
  // Folded menus remain out of the work area, on the customer edge.
  bill(g,-.187,1.144,-3.877,.07,1)
  bill(g,-1.953,1.144,-4.266,.26,0)
  drinks(g,.342,1.146,-3.848)
  cup(g,2.241,1.143,-3.923,true)

  banquette(g,1.029,-.232,4.061)
  for(const [k,x] of [[0,-.064],[1,1.98]]){
    const q=table(g,x,-1.212,1.249,.726,.758,k?-.016:.011)
    chair(g,x-.354,-1.797,PI+.115)
    chair(g,x+.322,-1.786,PI-.082)
    evening(q,.021,0,.189)
    if(!k){
      cup(q,.373,0,-.156)
      cup(q,-.287,0,.136,true)
      bill(q,-.315,.001,-.174,.154,2)
      flowers(q,.15,0,.019)
    }else{
      drinks(q,.369,0,.046,false)
      drinks(q,-.294,0,-.113)
      bottle(q,-.149,0,.143,7,.887)
      bill(q,.176,0,-.088,-.204,1)
    }
  }

  // The end table and its chairs leave a clear path past the counter
  // to the stair. A low radiator sits below the framed prints.
  const l=table(g,-4.237,-1.429,1.672,.931,.753,.039)
  for(const s of [-1,1]){
    chair(g,-4.251+s*.403,-.733,.098*s)
    chair(g,-4.261+s*.453,-2.145,PI-.11*s)
  }
  bill(l,-.367,0,.178,.058,2)
  bill(l,.423,0,-.125,PI+.167,0)
  cup(l,-.526,0,-.211)
  cup(l,.513,0,.205,true)
  flowers(l,.035,0,.031,6,0)
  evening(l,-.112,0,-.204)
  // The tall table and slim stools in the window at the far end of
  // the bar appear in the 2018 photograph.
  const h=table(g,5.131,-4.629,.66,1.61,1.051)
  for(const s of [-1,1])stool(g,5.122,-4.629+s*1.063,.213*s,false)
  drinks(h,-.054,0,.31)
  bill(h,.034,0,-.406,-PI/2,1)
  evening(h,-.091,0,-.062)
  flowers(h,.134,0,.106,1,4)
  const ledge=part(g,5.661,0,-7.722,-PI/2)
  timber(ledge,oak,0,.994,.021,1.702,.065,.335)
  stop(ledge,0,.012,1.698,.363)
  for(const s of [-1,1]){
    timber(ledge,elm,s*.718,.764,.04,.055,.381,.074)
    bar(ledge,die,[s*.718,.739,.024],[s*.718,.962,.171],.014,6)
  }
  cup(ledge,.34,1.032,.011,true)
  radiator(g,-5.66,-3.429,PI/2,1.553)
}
