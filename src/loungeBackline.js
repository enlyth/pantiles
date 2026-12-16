// The cloth is redrawn lettering, stitched eyelets and a handful of motifs,
// rather than a photograph. Speaker grilles use a shared repeating mesh.
import * as T from 'three'
import {PI,sin,cos,box,bar,paint,random} from './core.js'
import {artwork} from './masonry.js'
import {part,ink,brass,steel,face} from './pubJoinery.js'
import {pin,padded,wire} from './hattonsMaterials.js'
import {label,print,type} from './camerasGraphics.js'
import {stand} from './loungeKit.js'

const vinyl=paint(0x222126,.443,.082)
const nickel=paint(0xb6b8ba,.279,.623)
const scarlet=paint(0xae2431,.389,.175)
const diode=new T.MeshStandardMaterial({color:0x9dceff,emissive:0x207bff,emissiveIntensity:3.96})
diode.userData.indoorLamp=true
const grille=artwork(384,576,(c,w,h)=>{
  c.fillStyle='#24262b';c.fillRect(0,0,w,h)
  const r=random(446)
  for(let j=0;j<=81;j++){
    for(let i=0;i<49;i++){
      const x=8*i+(j%2)*4,y=j*7.2,k=56+Math.round(26*r())
      c.fillStyle='rgb('+k+','+(k+1)+','+(k+5)+')'
      c.beginPath();c.arc(x,y+1,3.55,0,2*PI);c.fill()
      c.fillStyle='#111116';c.beginPath();c.arc(x,y,3.02,0,2*PI);c.fill()
    }
  }
})
grille.metalness=.423;grille.roughness=.381
function crest(c,x,y,w,h,fg){
  c.save();c.translate(x,y);c.scale(w/133,h/180)
  c.fillStyle=fg;c.strokeStyle=fg;c.lineWidth=6;c.lineJoin='round';c.lineCap='round'
  for(const s of [-1,1]){
    c.beginPath();c.moveTo(0,2);c.lineTo(s*33,-14);c.lineTo(s*57,-42);c.lineTo(s*47,-68);c.stroke()
    c.beginPath();c.moveTo(s*34,-18);c.lineTo(s*27,-54);c.stroke()
    c.beginPath();c.moveTo(s*51,-36);c.lineTo(s*65,-51);c.stroke()
    c.beginPath();c.ellipse(s*18,27,9,19,s*.88,0,PI*2);c.fill()
  }
  c.beginPath();c.moveTo(-17,1);c.lineTo(17,1);c.lineTo(5,74);c.lineTo(-5,74);c.closePath();c.fill()
  c.restore()
}
function sponsors(c,w,h){
  const chalk='#f1ede5',night='#1d1e23',orange='#df7134'
  c.fillStyle=night;c.fillRect(0,0,w,h)
  c.fillStyle=chalk;c.fillRect(42,23,227,121)
  type(c,'THE FORUM',156,67,45,night,205,'Arial','900')
  type(c,'TUNBRIDGE WELLS',156,111,13,night,187,'Georgia','bold')
  c.fillStyle='#c5db76';c.fillRect(311,24,134,146)
  type(c,'M',378,63,84,night,111,'Arial','900')
  type(c,'Madison',378,115,21,night,113,'Georgia','bold')
  type(c,'Guitar Lessons',378,144,14,night,123)
  c.fillStyle=chalk;c.fillRect(492,29,247,49)
  type(c,'C O U N T Y',615,54,23,night,217,'Georgia','italic')
  type(c,'POPE & LAWN',616,125,29,chalk,198,'Georgia','bold')
  type(c,'K I T C H E N   &   B A R',615,151,11,chalk,161)
  type(c,'the grey lady',881,83,43,chalk,226,'Georgia','italic')
  type(c,'M U S I C   L O U N G E',882,131,14,'#caaa68',199)
  type(c,'BLACK',124,243,51,chalk,151,'Arial','900')
  type(c,'DEER',124,294,51,chalk,151,'Arial','900')
  type(c,'F E S T I V A L',122,335,14,orange,153)
  crest(c,246,268,84,157,'#d99253')
  c.strokeStyle=chalk;c.lineWidth=3;c.strokeRect(336,215,128,127)
  type(c,'DOQ',400,266,49,chalk,109,'Georgia','italic')
  type(c,'W E   A R E',400,315,14,chalk,116)
  c.fillStyle='#2498c9';c.beginPath();c.arc(607,272,79,0,PI*2);c.fill()
  type(c,'D | D',607,271,53,night,129,'Georgia')
  c.strokeStyle=orange;c.lineWidth=5;c.beginPath();c.moveTo(741,274);c.lineTo(863,193)
  c.lineTo(989,274);c.lineTo(863,359);c.closePath();c.stroke()
  type(c,'ROTOSOUND',863,274,35,orange,186,'Arial','900')
  const r=random(519)
  for(let i=0;i<42000;i++){
    c.fillStyle=r()<.55?'#0b0a100e':'#e8ddc20c'
    c.fillRect(r()*w,r()*h,r()*3,1)
  }
}
export function backdrop(q){
  const z=-2.147
  const sign=print(q,'lounge stage cloth',0,1.336,z,4.138,1.609,1024,398,sponsors)
  // Let the stretched fabric bow slightly between the ties.
  const geom=new T.PlaneGeometry(1,1,67,16),old=sign.geometry.attributes.uv
  const {position:p,uv}=geom.attributes
  for(let i=0;i<p.count;i++){
    const u=uv.getX(i),v=uv.getY(i)
    uv.setXY(i,old.getX(0)+(old.getX(1)-old.getX(0))*u,old.getY(2)+(old.getY(0)-old.getY(2))*v)
    p.setZ(i,.021*sin(PI*v)+.009*sin(61*u+v*2)+.006*cos(68*u-v))
    p.setY(i,v-.5-.01*Math.abs(sin(PI*14*u)))
  }
  geom.computeVertexNormals();sign.geometry=geom
  for(const y of [.481,2.181]){
    bar(q,ink,[-2.192,y,z],[2.192,y,z],.022)
    for(let i=0;i<15;i++){
      const x=.291*(i-7)
      bar(q,steel,[x,y,z],[x,y<1?.55:2.114,z+.017],.005,5)
      pin(q,nickel,x,y<1?.556:2.111,z+.019,.011,.009,true)
    }
  }
}
export function speaker(g,x,z,r){
  const p=stand(g,x,z,1.242,.327,ink)
  p.rotation.y=r
  const q=part(p,0,1.575,0)
  padded(q,vinyl,0,0,0,.447,.731,.359)
  face(q,grille,0,0,.181,.394,.676)
  for(const s of [-1,1]){
    box(q,ink,s*.205,0,.173,.021,.692,.027)
    box(q,ink,s*.224,.056,0,.009,.219,.092)
    box(q,nickel,s*.231,.056,.034,.009,.197,.012)
    for(const t of [-1,1])pin(q,nickel,s*.177,t*.315,.184,.005,.005,true)
  }
  label(q,'dB',0,-.259,.185,.053,.045,'#19181b','#a2a2a3','italic bold')
  pin(q,diode,0,-.31,.184,.007,.004,true)
  wire(p,ink,[[.012,1.367,-.133],[.044,1.216,-.283],[.037,.765,-.127],[.037,.052,.008],
    [.131,.007,-.139],[.116,.006,-.407]],.006,18)
}
function amp(g,x,y,z,width,r,tall){
  const p=part(g,x,y,z,r)
  const h=tall?.643:.446
  box(p,vinyl,0,h*.5,0,width,h,.343)
  if(tall){
    box(p,nickel,0,.281,.174,width-.032,.491,.014)
    face(p,grille,0,.281,.183,width-.05,.471)
    padded(p,scarlet,0,.723,.013,.663,.137,.302)
    box(p,ink,0,.795,.004,.156,.022,.063)
    label(p,'Marshall',0,.457,.186,.17,.052,'#242527','#eee8d8','italic bold','Georgia')
  }else{
    face(p,grille,0,.179,.173,width-.041,.298)
    box(p,ink,0,h+.012,0,.142,.028,.092)
    label(p,'Fender',-.115,.263,.177,.113,.033,'#292a2c','#eee8d8','italic','Georgia')
  }
  for(const s of [-1,1]){
    for(const t of [-1,1])box(p,nickel,s*(width/2-.011),h/2+t*(h/2-.011),.171,.029,.029,.023)
  }
  for(const Y of tall?[.581,.716]:[.384]){
    box(p,tall&&Y>.61?scarlet:brass,0,Y,.175,width-.072,.084,.011)
    box(p,ink,0,Y,.183,width-.086,.068,.008)
    for(let i=0;i<9;i++){
      const u=(i-4)*(width-.161)/9
      pin(p,Y>.61?brass:nickel,u,Y,.189,.013,.019,true)
      box(p,ink,u,Y+.005,.199,.002,.009,.002)
    }
  }
}
export function backline(q){
  amp(q,.047,.015,-1.858,.738,.047,true)
  amp(q,-.619,.013,-1.826,.545,.126,false)
  const pedal=part(q,-.265,.013,-.384,.136)
  box(pedal,ink,0,.019,0,.5,.032,.234)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.113
    box(pedal,[scarlet,brass,nickel,0x31646b][i],x,.053,0,.087,.048,.166)
    pin(pedal,nickel,x,.082,.049,.009,.018)
    for(const t of [-1,1])pin(pedal,ink,x+t*.02,.085,-.053,.012,.018)
    wire(pedal,ink,[[x+.043,.055,-.048],[x+.07,.05,-.102],[x+.087,.027,-.176],[x+.104,.008,-.28]],.004,8)
  }
  for(const s of [-1,1])wire(q,ink,[[s*1.993,.007,-.298],[s*1.66,.007,-.727],[s*1.429,.008,-.329],
    [s*1.227,.008,-.18],[s*.827,.009,-.139],[s*.471,.007,-.352],[s*.613,.008,-1.11],[s*.427,.009,-1.721]],.006,29)
}
