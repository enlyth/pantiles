// The Wine Rooms, 40 The Pantiles. The left-hand glazed porch opens to
// tables on the right, a long counter on the left and a private stair door.
import {box,bar,paint,PI} from './core.js'
import {masonry,brick} from './masonry.js'
import {part,timber,fumed,brass,cast,steel,ink,light,lamp} from './pubJoinery.js'
import {pin} from './hattonsMaterials.js'
import {print,type,label} from './camerasGraphics.js'
import {premises,envelope,windowGlass,doorHandle,exitPanel,mat,sconce} from './raggedFit.js'
import {wineX,wineZ,wineLevel,wineWidth,wineDepth,winePoint,wineYaw} from './wineFloor.js'
import {wineCounter} from './wineCounter.js'
import {wineSeats} from './wineSeats.js'
import {chandelier,wineGallery} from './wineLights.js'

const blue=paint(0x29333b,.414),bronze=paint(0x675243,.278,.581),ebony=paint(0x161c22,.323,.377)
const frost=paint(0xaba99d,.511),glass=paint(0x33454b,.146,.814)
const ceiling=paint(0xe8dfd1,.711)
function motif(g,x,y,z,w,h,sub=false){
  print(g,'wine rooms monogram '+sub,x,y,z,w,h,268,sub?219:164,(c,W,H)=>{
    type(c,'W',91,87,159,'#f8f0e0',169,'Georgia')
    type(c,'R',182,88,159,'#f8f0e0',152,'Georgia')
    if(sub)type(c,'The Wine Rooms',W/2,188,31,'#fff5e8',257,'Georgia')
  })
}
function leaf(g){
  for(const s of [-1,1]){
    box(g,ink,s*.426,1.154,0,.066,2.309,.062)
    box(g,cast,s*.398,1.201,.023,.014,2.004,.024)
  }
  for(const [y,h] of [[.156,.318],[.962,.048],[2.227,.161]])box(g,ebony,0,y,0,.814,h,.06)
  box(g,bronze,0,.097,.039,.78,.086,.018)
  for(const [y,h] of [[.625,.654],[1.567,1.171]])windowGlass(g,0,y,0,.781,h)
  motif(g,0,1.572,.015,.52,.412,true)
  doorHandle(g,-.391,1.074,.03)
  box(g,brass,.247,2.207,.058,.277,.084,.064)
  for(const y of [.238,1.179,2.162])pin(g,steel,.459,y,-.031,.011,.112)
}
function porch(room){
  const {g,width:w,solid}=room
  // The transom follows the full-width window. Dark iron mullions and a
  // central white stripe leave the view of the chandeliers unobstructed.
  const glazing=part(g,.529,0,0)
  box(glazing,blue,0,.143,-.038,1.939,.789,.155)
  solid(.537,-.05,1.908,.273)
  for(const [x,d] of [[-1.465,.189],[-.412,.124],[.509,.041],[1.451,.211]]){
    box(g,ebony,x,1.487,-.007,d,3.296,.187)
    box(g,cast,x,1.578,.091,d*.671,2.968,.031)
    box(g,bronze,x,3,.09,d+.014,.034,.051)
  }
  for(const y of [.484,2.534,3.064]){
    const d=y<1?1.858:w
    box(g,ink,y<1?.505:0,y,.011,d,.093,.211)
    box(g,ebony,y<1?.505:0,y+.048,.102,d,.012,.044)
  }
  windowGlass(g,.503,1.504,-.013,1.825,2.028)
  windowGlass(g,.503,2.801,-.021,1.819,.52)
  windowGlass(g,-.889,2.819,-.015,.963,.524)
  box(g,frost,.508,.98,-.017,1.771,.203,.029)
  box(g,ink,.51,1.578,.018,.036,2.984,.091)
  for(const x of [.058,.949]){
    motif(g,x,1.63,.035,.529,.339)
    const lettering=part(g,x,0,-.053,PI)
    print(lettering,'wine reverse monogram',0,1.63,0,.529,.339,268,164,(c,W)=>{
      c.scale(-1,1)
      type(c,'W',-W+91,87,159,'#f8f0e0',169,'Georgia')
      type(c,'R',-W+182,87,159,'#f8f0e0',152,'Georgia')
    })
    print(lettering,'wine reverse stripe',0,.983,0,.759,.126,263,51,(c,W)=>{
      c.scale(-1,1);type(c,'The Wine Rooms',-W/2,25,38,'#23212c',249,'Georgia')
    })
    label(g,'The Wine Rooms',x,.983,.002,.759,.126,null,'#23212c','normal','Georgia',50)
  }
  box(g,ebony,0,3.106,.094,w,.107,.136)
  box(g,ink,-1.481,1.298,-.456,.171,2.556,.794)
  box(g,ink,-.404,.281,-.46,.101,.603,.796)
  for(const y of [.557,2.516])box(g,ebony,-.417,y,-.44,.116,.091,.773)
  box(g,ink,-.411,1.544,-.846,.096,3.193,.117)
  box(g,blue,-.923,2.871,-.842,1.082,.623,.131)
  box(g,ebony,-.92,2.402,-.846,1.072,.213,.169)
  box(g,ink,-.921,2.641,-.409,1.066,.169,.919)
  const side=part(g,-.417,0,-.448,PI/2)
  windowGlass(side,0,1.586,0,.759,2.045)
  box(side,frost,0,.986,0,.741,.188,.018)
  box(g,ebony,-1.403,1.236,-.854,.084,2.532,.121)
  solid(-1.451,-.454,.184,.948)
  solid(-.393,-.488,.149,.937)
  const open=part(g,-1.329,0,-1.379,-PI/2)
  leaf(open)
  solid(-1.329,-1.372,.977,.181,-PI/2)
  bar(g,brass,[-1.301,2.239,-1.134],[-1.137,2.27,-1.174],.011)
  bar(g,brass,[-1.137,2.27,-1.174],[-1.029,2.314,-.913],.011)
  mat(room,-.866,.795,.651,-1.271)
  label(g,'40',-.903,2.796,.012,.248,.189,'#152225','#f6ebd9','normal','Georgia',64)
  exitPanel(part(g,-.908,0,-.932,PI),0,2.491,0)
  // Small light box and by-the-glass list on the porch return.
  const notice=part(g,-.339,1.462,-.635,PI/2)
  box(notice,ink,0,0,.014,.339,.583,.037)
  box(notice,lamp,0,0,.037,.298,.555,.016)
  print(notice,'wine porch',0,0,.046,.276,.529,186,337,(c,W,H)=>{
    c.fillStyle='#ece2cc';c.fillRect(0,0,W,H)
    type(c,'WR',93,47,51,'#25323b',153,'Georgia')
    type(c,'THE WINE ROOMS',93,84,15,'#47342c',153,'Georgia')
    for(const [i,t] of ['SPARKLING','WHITE','ROSÉ','RED'].entries()){
      type(c,t,93,119+i*52,13,'#25323b',145,'Georgia','bold')
      for(const v of [0,1,2]){c.fillStyle='#544738';c.fillRect(27,136+i*52+7*v,132-v*11,2)}
    }
  })
  light(notice,0,.003,.092,.115)
}
function rear(room){
  const {g,width:w,depth:d,solid}=room
  const end=part(g,0,0,-d+.691)
  solid(0,-d+.457,w,.942)
  box(end,blue,0,1.612,0,w,4.247,.174)
  for(let i=-3;i<4;i++)box(end,ink,.456*i,1.478,.085,.025,3.378,.019)
  box(end,ink,0,.083,.096,w,.171,.068)
  box(end,ink,0,3.127,.093,w,.19,.069)
  const q=part(end,.612,0,.111)
  box(q,ebony,0,1.208,0,1.153,2.438,.125)
  box(q,blue,0,1.169,.057,.948,2.286,.043)
  for(const [y,h] of [[.568,.879],[1.645,1.125]]){
    box(q,ebony,0,y,.082,.787,h,.024)
    box(q,blue,0,y,.097,.702,h-.075,.022)
  }
  box(q,glass,0,1.654,.119,.472,.551,.014)
  label(q,'PRIVATE',0,1.696,.13,.393,.074,null,'#f4e5bd','bold','Georgia',52)
  label(q,'Wine Cellar',0,1.571,.13,.387,.082,null,'#e9cca2','italic','Georgia',49)
  box(q,bronze,-.374,1.014,.124,.069,.221,.018)
  bar(q,brass,[-.38,1.049,.141],[-.221,1.049,.154],.014,8)
  sconce(end,-1.139,2.178,.119,0,true)
  const panel=part(end,-.537,1.787,.105)
  box(panel,cast,0,0,0,.544,.807,.059)
  box(panel,blue,0,0,.027,.489,.755,.025)
  motif(panel,0,.053,.042,.362,.333,true)
  label(panel,'TASTING ROOM',0,-.218,.042,.417,.063,null,'#d9bd8e','normal','Georgia',46)
}
function masonryPanel(room){
  const {g,solid}=room
  // The central run of exposed brick carries the lightbox, artwork
  // and a steel wine rack, as in the early photograph of the lounge.
  const worn=brick.clone()
  worn.color.setRGB(.657,.714,.759)
  masonry(g,worn,-1.378,1.626,-6.092,.174,3.205,8.344,1.639)
  solid(-1.373,-6.102,.183,8.41)
  for(const v of [-1.938,-10.218]){
    box(g,cast,-1.317,1.589,v,.102,3.218,.047)
    box(g,bronze,-1.258,1.611,v,.015,3.203,.015)
  }
  timber(g,fumed,-1.276,.087,-6.103,.053,.173,8.332)
  for(const v of [-4.97,-10.437])box(g,blue,0,3.176,v,2.867,.138,.088)
}
export function wineRooms(g){
  const room=premises(g,wineX,wineZ,wineWidth,wineDepth,wineLevel,wineYaw,winePoint,true)
  envelope(room,blue,0x8c8d89,ceiling)
  masonryPanel(room)
  porch(room)
  rear(room)
  wineSeats(room)
  wineCounter(room)
  wineGallery(room)
  for(const [x,z,r] of [[0,-1.693,.355],[.009,-4.221,.414],[-.023,-7.674,.349],[.094,-12.416,.366]]){
    chandelier(room.g,x,z,r)
  }
  room.finish()
  return room.g
}
