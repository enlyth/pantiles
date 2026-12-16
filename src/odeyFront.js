// The window seat and the service counter both face directly onto the arcade.
import {PI,box,cyl} from './core.js'
import {upper} from './ground.js'
import {ink,brass,part,timber,fumed} from './pubJoinery.js'
import {windowGlass,doorHandle,exitPanel} from './raggedFit.js'
import {label,print,type} from './camerasGraphics.js'
import {odeyLevel,odeyPoint} from './odeyFloor.js'
import {pine,broadBoard,wax,black,trim,plant,pendant} from './odeyFit.js'
import {roundel,logo,script} from './odeyPrint.js'

function grille(q,x,y,z){
  box(q,0x999a96,x,y,z,.279,.083,.018)
  for(let j=0;j<4;j++)box(q,ink,x,y-.027+j*.018,z+.01,.242,.009,.005)
}
function bay(room,a,b,left){
  const {g,solid}=room
  const x=(a+b)/2,w=b-a
  const p=part(g,x,0,0)
  // The plinth has a deep timber sill and small air grilles.
  box(p,black,0,.048,-.143,w,.362,.332)
  for(const [y,h,d] of [[.036,.082,.06],[.174,.049,.054],[.229,.031,.071],[.261,.018,.045]]){
    box(p,black,0,y,.036,w+.041,h,d)
  }
  grille(p,-w*.212,.122,.043);grille(p,w*.241,.122,.043)
  timber(p,pine,0,.252,-.29,w,.032,.559)
  windowGlass(p,0,1.493,-.009,w-.061,2.452)
  for(const s of [-1,1]){
    box(p,black,s*w/2,1.568,.006,.056,3.154,.071)
    box(p,black,s*(w/2-.049),1.484,-.014,.026,2.457,.052)
  }
  box(p,black,0,2.734,.011,w,.081,.092)
  box(p,trim,0,2.706,-.29,w,.102,.554)
  const s=left?1:-1,X=s*w/2
  const returnWall=part(p,X,0,-.339,s*PI/2)
  windowGlass(returnWall,0,1.468,0,.628,2.44)
  box(returnWall,black,0,.119,-.01,.669,.258,.064)
  box(returnWall,black,0,.237,.012,.688,.037,.069)
  box(returnWall,black,0,2.734,.01,.687,.093,.076)
  box(returnWall,black,s*.303,1.458,.007,.053,2.896,.072)
  solid(x,-.116,w+.086,.297)
  solid(x+X,-.362,.094,.711)
  if(left){
    broadBoard(p,0,.825,-.311,w-.138,.477,.056,3)
    timber(p,wax,0,1.082,-.566,w-.101,.046,.526)
    for(const j of [-1,0,1]){
      timber(p,pine,j*(w*.409),.54,-.348,.069,1.047,.093)
      timber(p,pine,j*(w*.409),.93,-.547,.087,.053,.411)
    }
    solid(x,-.557,w-.073,.551)
    plant(g,b-.206,.279,-.203,.683,3)
  }else{
    for(let j=0;j<12;j++)broadBoard(p,(j-5.5)*w/12,.664,-.157,w/12-.003,.828,.061,j)
    for(let j=1;j<12;j++)box(p,wax,w*(j/12-.5),.662,-.125,.005,.811,.006)
    timber(p,wax,0,1.087,-.345,w-.071,.058,.475)
  }
  roundel(p,left?.036:-.062,.812,.005,.336)
  for(let i=-1;i<=1;i++)pendant(p,i*w*.289,-.523,2.356,2.659)
}
function upperDoor(room){
  // A separate door at the east end of the facade is not part of the café.
  const {g,solid}=room,q=part(g,3.806,-.045,-.071)
  box(q,trim,0,1.562,-.127,1.457,3.984,.229)
  box(q,black,0,1.333,.024,1.163,2.928,.093)
  for(const s of [-1,1]){
    box(q,black,.607*s,1.346,.077,.139,2.935,.151)
    box(q,trim,s*.539,1.395,.119,.017,2.768,.022)
    for(const [y,h] of [[.526,.616],[1.521,1.037]]){
      timber(q,fumed,s*.244,y,.093,.42,h,.047)
      box(q,black,s*.244,y,.114,.373,h-.052,.038)
    }
  }
  box(q,black,0,2.202,.093,1.117,.112,.121)
  box(q,0x595c51,0,2.511,.083,1.051,.489,.025)
  box(q,black,0,2.793,.079,1.244,.086,.116)
  windowGlass(q,0,2.516,.103,1.008,.457)
  box(q,brass,0,.976,.114,.293,.069,.058)
  box(q,ink,0,.973,.146,.251,.023,.016)
  doorHandle(q,-.429,1.116,.114)
  box(q,brass,.618,1.261,.166,.077,.183,.023)
  cyl(q,black,.618,1.277,.183,.019,.019,.016,9).rotation.x=PI/2
  box(q,0x776a59,0,-.012,.079,1.266,.109,.272)
  solid(3.821,-2.92,1.438,6.046)
}
function porch(room){
  const {g,solid}=room,p=part(g,-.542,0,-.635)
  // Open glazed leaves folded to each side of the short tiled inset.
  for(const s of [-1,1]){
    const q=part(p,.741*s,0,-.341,-s*PI/2)
    windowGlass(q,0,1.298,0,.597,2.195)
    for(const j of [-1,1])box(q,black,.336*j,1.306,.005,.054,2.623,.058)
    for(const [y,h] of [[.092,.171],[1.061,.073],[2.463,.117]])box(q,black,0,y,0,.667,h,.057)
    box(q,brass,0,.07,.031,.631,.105,.009)
    doorHandle(q,-s*.274,1.196,.031)
    for(const h of [.298,1.107,2.101])cyl(q,brass,s*.342,h,.037,.014,.014,.103,8)
    solid(-.542+s*.749,-.999,.118,.75)
    box(p,trim,s*.778,1.52,-.166,.067,3.081,.087)
  }
  box(p,black,0,2.789,-.048,1.602,.529,.099)
  box(p,trim,0,2.537,-.02,1.645,.042,.121)
  logo(p,0,2.725,.011,.685,.269,true)
  box(p,black,0,2.938,.346,1.636,.09,.691)
  exitPanel(part(p,0,2.733,-.1,PI),0,0,0)
  // Match the colonnade's crossfall at the threshold.
  const mid=upper(odeyPoint(-.542,0)[0])-odeyLevel
  const tile=part(p,0,mid/2+.009,.315)
  tile.rotation.x=-Math.atan(mid/.642);tile.rotation.z=-.0074
  box(tile,0xb59376,0,-.009,0,1.463,.021,.613)
  print(tile,'odey doorway tiles',0,.004,0,1.45,.592,496,205,(c,w,h)=>{
    c.fillStyle='#302e2c';c.fillRect(0,0,w,h)
    for(let j=0;j<6;j++)for(let i=0;i<14;i++){
      const x=(i+.5)*w/14,y=(j+.5)*h/6
      c.fillStyle=(i+j)%2?'#ddd1b6':'#aa684e';c.fillRect(x-17,y-16,34,32)
      c.fillStyle='#303c42';c.beginPath();c.moveTo(x-10,y);c.lineTo(x,y-10)
      c.lineTo(x+10,y);c.lineTo(x,y+10);c.closePath();c.fill()
    }
  }).rotation.x=-PI/2
  const plate=box(p,brass,0,mid+.013,.632,1.473,.019,.038)
  plate.rotation.z=-.01494
}
export function frontage(room){
  const {g}=room
  for(const x of [-4.404,3.094,4.416]){
    box(g,black,x,1.55,-.119,.193,3.596,.369)
    box(g,black,x,.213,.09,.235,.51,.047)
    box(g,trim,x,2.767,.063,.249,.078,.109)
  }
  box(g,trim,0,3.357,-.093,9.004,1.243,.264)
  box(g,black,-.646,2.79,.041,7.628,.096,.117)
  for(const [y,h,d] of [[2.862,.063,.104],[3.141,.057,.092],[3.194,.058,.137],[3.252,.054,.189]]){
    box(g,trim,0,y,.014,9.02,h,d*2)
  }
  bay(room,-4.307,-1.341,true)
  bay(room,.257,3.039,false)
  upperDoor(room)
  porch(room)
  label(g,'48',-.553,3.003,.051,.167,.13,null,'#263f32','bold','Georgia')
  // The canopy belongs to the whole run, on its own level.
  const h=upper(-5.575)+3.765-odeyLevel
  print(g,'Odey arcade sign',-.562,h,3.555,1.943,.203,616,66,(c,w,H)=>{
    c.fillStyle='#eee9de';c.fillRect(0,0,w,H)
    script(c,115,29,133)
    type(c,'C O F F E E   S H O P    &    B A R',382,34,18,'#184334',362,'Arial','bold')
  })
}
