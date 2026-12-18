// The house kit, stands, backline and portable keyboard. Local axes on the
// platform point into the rear cloth (−z) and towards the audience (+z).
import * as T from 'three'
import {PI,sin,cos,box,bar,cyl,paint,random} from './core.js'
import {part,ink,elm,brass,ring,turned} from './pubJoinery.js'
import {pin,wire,padded,oval} from './hattonsMaterials.js'
import {label,print,type} from './camerasGraphics.js'
import {crash,houseKeys} from './loungePlay.js'

const nickel=paint(0xc1c3c4,.241,.827),jet=paint(0x15151b,.32,.21)
const skin=paint(0xede9dc,.53),gold=paint(0xdbab5e,.339,.809)
const honey=elm.clone()
honey.color.setRGB(2.436,5.338,1.448);honey.roughness=.243
const maroon=paint(0x951f31,.342,.218)
const key=paint(0xf1ecdb,.278,.096)

export function stand(g,x,z,h,r,m=nickel){
  const q=part(g,x,0,z)
  pin(q,m,0,h*.34,0,.013,h*.673)
  pin(q,m,0,h*.817,0,.009,h*.379)
  for(const y of [.055,.185,h*.65]){
    pin(q,jet,0,y,0,.019,.033)
    box(q,m,.021,y,0,.021,.011,.019)
  }
  for(let i=0;i<3;i++){
    const a=part(q,0,0,0,2*i*PI/3+.22)
    bar(a,m,[0,.179,0],[0,.011,r],.011,6)
    bar(a,m,[0,.068,0],[0,.092,r*.51],.006,5)
    bar(a,jet,[0,.033,r-.029],[0,.011,r],.014,8)
  }
  return q
}
function shell(g,r,d,kick=false){
  cyl(g,honey,0,0,0,r,r,d,24)
  for(const s of [-1,1]){
    cyl(g,kick&&s>0?skin:jet,0,s*(d*.5+.009),0,r-.004,r-.004,.014,24)
    ring(g,kick?honey:nickel,0,s*(d*.5+.011),0,r,.015,24)
    ring(g,nickel,0,s*(d*.5+.021),0,r+.002,.0037,24)
    for(let i=0;i<8;i++){
      const q=part(g,0,0,0,PI*i/4+.156)
      const t=d*.5,base=t*.531
      box(q,nickel,0,s*base,r+.008,.029,.039,.026)
      box(q,jet,0,s*base,r+.023,.016,.024,.005)
      bar(q,nickel,[0,s*base,r+.016],[0,s*(t+.019),r+.016],.0043,5)
      box(q,nickel,0,s*(t+.011),r+.012,.017,.036,.019)
    }
  }
  if(!kick)box(g,jet,0,.009,r+.006,.057,.035,.008)
}
function cymbal(g,x,z,h,r,lean,hat=false,snare){
  const q=stand(g,x,z,h,.209)
  const c=part(q,0,h-.018,0)
  c.rotation.z=lean;c.rotation.x=.087
  for(const i of hat?[0,1]:[0]){
    const a=part(c,0,-i*.019,0)
    if(i)a.rotation.z=PI
    const surface=turned(a,gold,0,0,0,[[r,-.002],[r,.002],[r*.82,.006],[r*.37,.018],[r*.24,.021],[r*.16,.039],[.012,.044]],24)
    surface.material.side=T.DoubleSide
    for(const ratio of [.72,.78])ring(a,brass,0,.009,0,r*ratio,.0012,24)
  }
  pin(c,jet,0,.051,0,.016,.019)
  pin(c,nickel,0,.081,0,.006,.052)
  box(c,nickel,0,.086,0,.029,.009,.013)
  if(snare)crash(q,c,snare,honey)
}
export function drumKit(g,x,z,yaw,playing=false){
  const q=part(g,x,.003,z,yaw)
  // Wool stage mat, white line work, radial motifs and a brass border.
  print(q,'lounge drum mat',0,.007,0,1.853,1.711,509,471,(c,w,h)=>{
    c.fillStyle='#312726';c.fillRect(0,0,w,h)
    c.lineWidth=2
    for(let i=0;i<9;i++){
      c.strokeStyle=i%2?'#716258':'#d4af7b'
      c.strokeRect(2+i*2,2+i*2,w-4-i*4,h-4-i*4)
    }
    for(let row=0;row<5;row++)for(let col=0;col<5;col++){
      c.save();c.translate(58+98*col,54+90*row)
      for(let i=0;i<10;i++){
        c.rotate(PI/5);c.beginPath();c.ellipse(16,0,17,6,0,0,PI*2)
        c.strokeStyle=(col+row)%2?'#a99573':'#d2ae80';c.stroke()
      }
      c.restore()
    }
    const rand=random(790)
    for(let i=0;i<17000;i++){
      c.fillStyle=rand()<.55?'#1809185b':'#fff2cc23'
      c.fillRect(rand()*w,rand()*h,1+rand()*3,1)
    }
  }).rotation.x=-PI/2
  const kick=part(q,0,.316,.232)
  kick.rotation.x=PI/2
  shell(kick,.285,.434,true)
  pin(q,jet,.103,.253,.471,.078,.008,true)
  ring(q,nickel,.103,.253,.473,.079,.002,18).rotation.x=PI/2
  label(q,'Gretsch',-.039,.469,.471,.157,.059,'#ede9dc','#201c20','bold italic','Georgia')
  for(const s of [-1,1]){
    bar(q,nickel,[s*.244,.28,.333],[s*.329,.033,.431],.011)
    pin(q,jet,s*.329,.025,.431,.019,.032)
  }
  // Floor tom, hanging tom, snare and drum throne.
  const tom=part(q,-.437,.453,-.11)
  shell(tom,.202,.301)
  for(const s of [-1,0,1]){
    const a=s*PI*2/3+.137
    bar(tom,nickel,[.211*sin(a),-.043,.211*cos(a)],[.255*sin(a),-.443,.255*cos(a)],.008)
  }
  pin(q,nickel,.014,.679,.143,.022,.184)
  bar(q,nickel,[.014,.712,.143],[.144,.772,.071],.019)
  const rack=part(q,.179,.792,.143)
  rack.rotation.x=-.199;rack.rotation.z=-.077
  shell(rack,.164,.213)
  const snare=stand(q,.397,-.079,.557,.167)
  const drum=part(snare,0,.626,0);drum.rotation.z=.09
  shell(drum,.169,.124)
  const seat=stand(q,playing?.205:-.039,playing?-.617:-.531,.437,.195)
  pin(seat,jet,0,.478,0,.143,.071)
  if(playing){
    // The drummer straddles the snare, feet set towards the two pedals.
    for(const pedal of [part(q,0,0,-.132),part(q,.571,0,-.343,.67)]){
      box(pedal,jet,0,.022,0,.074,.024,.233)
      box(pedal,nickel,0,.047,0,.057,.011,.198).rotation.x=-.112
    }
    bar(q,nickel,[0,.064,-.024],[0,.28,-.053],.004)
    oval(q,skin,0,.28,-.049,.026,.03,.023)
  }
  cymbal(q,-.438,.339,.984,.236,-.168)
  cymbal(q,.547,.263,1.167,.251,.159,false,!playing&&drum)
  cymbal(q,.666,-.23,.908,.166,-.031,true)
  cymbal(q,-.713,-.086,1.177,.199,-.164)
}
export function microphone(g,x,z,h,angle){
  const q=stand(g,x,z,h,.291,jet)
  q.rotation.y=angle
  bar(q,nickel,[0,h-.082,.198],[0,h+.173,-.411],.01)
  bar(q,jet,[0,h-.082,.198],[0,h-.062,.151],.018)
  bar(q,jet,[0,h+.159,-.363],[0,h+.169,-.59],.019)
  box(q,jet,0,h+.149,-.411,.048,.069,.033)
  oval(q,nickel,0,h+.17,-.589,.033,.033,.042)
  wire(q,jet,[[0,h+.16,-.359],[.022,h+.084,-.292],[.037,h-.073,.013],
    [.016,.114,.006],[.041,.012,.097],[.231,.007,.131],[.311,.009,-.056],[.251,.006,-.267]],.0048,19)
}
export function keyboard(g,x,z,yaw,playing=false){
  const p=part(g,x,0,z,yaw)
  // X frame, split sustain pedal, 88 notes and a two-page score.
  for(const z of [-.132,.132]){
    for(const s of [-1,1]){
      bar(p,jet,[s*.411,.029,z],[-s*.364,.749,z],.019)
    }
    pin(p,nickel,0,.41,z,.042,.059,true)
  }
  for(const s of [-1,1])bar(p,jet,[s*.409,.024,-.217],[s*.409,.024,.217],.022)
  // The bench and pedal are at -z. Turn the keybed and score towards
  // the player, keeping the rear nameplate on the audience side.
  const q=part(p,0,.798,0,PI)
  padded(q,jet,0,0,0,1.376,.125,.383)
  box(q,maroon,0,.05,.058,1.271,.026,.031)
  if(!playing)for(let i=0;i<51;i++){
    const x=(i-25.5)*.02323
    if(![1,4].includes(i%7))box(q,jet,x+.0116,.078,.093,.014,.028,.086)
  }
  for(let i=0;i<24;i++)box(q,i%3?nickel:maroon,-.536+i*.013,.064,-.073,.008,.007,.014)
  for(let i=0;i<9;i++)pin(q,nickel,.215+i*.041,.069,-.041,.009,.018)
  box(q,ink,0,.066,-.043,.212,.019,.078)
  box(q,0x7dd8e3,0,.076,-.038,.113,.003,.047)
  label(p,'STAGE  •  88',.457,.802,.192,.193,.032,'#18191e','#eee6cf','italic')
  bar(q,jet,[-.178,.037,-.117],[-.178,.325,-.178],.009)
  bar(q,jet,[.179,.037,-.117],[.179,.325,-.178],.009)
  const book=part(q,0,.226,-.132)
  book.rotation.x=-.296
  for(const s of [-1,1]){
    const leaf=part(book,s*.101,0,.009,s*.144)
    box(leaf,ink,0,0,0,.21,.297,.011)
    const score=print(leaf,'score '+s,0,0,.007,.204,.291,174,248,(c,w,h)=>{
      const r=random(7423+s)
      c.fillStyle='#f5f0df';c.fillRect(0,0,w,h)
      type(c,s<0?'NOCTURNE':'CODA',w/2,11,9,'#231f1e',105,'Georgia','bold')
      c.fillStyle='#29221f'
      for(let j=0;j<9;j++){
        const y=28+j*25
        for(let k=0;k<5;k++)c.fillRect(8,y+k*2.6,w-16,.58)
        for(let k=0;k<15;k++){
          const x=15+k*9.42,Y=y+Math.floor(9*r())*1.24
          c.fillRect(x+1,Y-7,.74,7)
          c.beginPath();c.ellipse(x,Y,1.73,1.17,-.42,0,PI*2);c.fill()
        }
      }
    })
    if(!playing&&s>0)houseKeys(q,key,book,score)
  }
  for(const s of [-1,1])for(const d of [-.15,.15]){
    bar(p,ink,[.186*s,.013,-.651+d],[.186*s,.453,-.651-d],.019)
  }
  padded(p,jet,0,.484,-.651,.514,.086,.336)
  box(p,jet,.015,.023,-.331,.058,.035,.16)
  box(p,nickel,.015,.042,-.349,.039,.016,.103)
  wire(p,jet,[[.019,.021,-.26],[.174,.009,-.173],[.363,.018,-.236],[.44,.137,-.173],
    [.52,.528,.13],[.504,.777,.221],[.416,.784,.14]],.006,14)
}
