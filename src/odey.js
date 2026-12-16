// No. 48 has a public room across the shallow front of the parcel, with
// the counter returning along the right-hand window. See the site notes in
// data/architecture/odey.md for sources and limits of the reconstruction.
import {PI,box} from './core.js'
import {part,brass,elm,fumed,timber} from './pubJoinery.js'
import {masonry,brick} from './masonry.js'
import {premises,doorHandle} from './raggedFit.js'
import {pin} from './hattonsMaterials.js'
import {label} from './camerasGraphics.js'
import {odeyX,odeyZ,odeyYaw,odeyPoint,odeyDepth,odeyLevel,odeyWidth} from './odeyFloor.js'
import {trim,black,spruce,stone,spot,plant,pine} from './odeyFit.js'
import {frontage} from './odeyFront.js'
export {odeyBoard} from './odeyPrint.js'
import {counter} from './odeyCounter.js'
import {seating} from './odeySeats.js'

function backDoor(g){
  const q=part(g,2.117,0,-5.679)
  box(q,black,0,1.064,.026,.949,2.128,.055)
  for(const s of [-1,1]){
    box(q,trim,s*.509,1.117,.066,.087,2.251,.143)
    box(q,trim,s*.568,1.109,.033,.026,2.258,.061)
    for(const y of [.594,1.586])timber(q,fumed,s*.211,y,.051,.338,.816,.024)
    box(q,spruce,s*.211,.597,.064,.29,.753,.012)
    box(q,spruce,s*.211,1.587,.064,.29,.753,.012)
  }
  box(q,trim,0,2.183,.066,1.114,.134,.146)
  box(q,trim,0,2.26,.053,1.186,.028,.144)
  box(q,brass,0,1.577,.079,.216,.11,.014)
  label(q,'WC',0,1.577,.087,.196,.089,'#30342d','#f2ebcd','bold','Georgia')
  doorHandle(q,-.35,1.174,.086)
  // A slim split unit over the door, following the counter view.
  box(q,trim,0,2.72,.127,1.214,.292,.246)
  box(q,black,0,2.615,.251,1.101,.056,.019)
  for(let k=0;k<3;k++)box(q,trim,0,2.59+.022*k,.265,1.093,.008,.033).rotation.x=-.36
  pin(q,spruce,.433,2.705,.253,.009,.007,true)
}
function shell(room){
  const {g,solid}=room
  // The rooms and offices deeper towards London Road do not connect to
  // the public walk. Close the ground storey below the existing elevation.
  masonry(g,brick,0,1.659,-11.391,9.003,4.594,11.101)
  solid(0,-11.395,9.004,11.109)
  masonry(g,stone,-.669,1.724,-5.758,7.701,4.514,.16)
  solid(-.678,-5.745,7.78,.213)
  masonry(g,stone,0,3.58,-2.92,9.004,.846,5.839)
  const side=[[-4.413,.207],[3.149,.204]]
  for(const [x,w] of side){
    const s=x<0?-1:1
    masonry(g,stone,x,1.713,-2.905,w,4.548,5.817)
    solid(x,-2.905,w+.024,5.847)
    const q=part(g,x-s*w/2,0,-2.941,-s*PI/2)
    for(const [h,H,d] of [[.081,.163,.033],[.169,.021,.041],[.194,.031,.018],
      [2.99,.083,.044],[3.052,.056,.072],[3.123,.077,.104]]){
      box(q,h>.3?trim:spruce,0,h,d/2,5.713,H,d)
    }
  }
  for(const z of [-.811,-3.293]){
    box(g,trim,-.656,3.087,z,7.449,.172,.161)
    box(g,trim,-.656,3.008,z,7.461,.019,.186)
  }
  box(g,trim,-.663,2.961,-5.629,7.444,.415,.116)
  for(const x of [-2.998,-.873,1.462]){
    for(const z of [-1.863,-4.437])spot(g,x,z,3.16,.983)
  }
  // Painted end caps, panelling and picture rail around the seating area.
  for(const [x,z,w,r] of [[-4.309,-2.985,5.419,PI/2],[-1.446,-5.678,5.731,0]]){
    const q=part(g,x,0,z,r)
    box(q,spruce,0,.576,.012,w,1.161,.033)
    for(const h of [.103,.225,1.078,1.159])timber(q,elm,0,h,.048,w,.048,.053)
    for(let i=0;i<8;i++)box(q,spruce,(i-3.5)*w/8,.631,.042,.056,.815,.056)
    timber(q,pine,0,1.185,.071,w,.023,.079)
    timber(q,pine,0,2.669,.029,w,.042,.061)
  }
  backDoor(g)
  plant(g,1.112,0,-5.331,1.027,47)
  solid(1.112,-5.331,.518,.506)
}
export function odey(parent){
  const room=premises(parent,odeyX,odeyZ,odeyWidth,odeyDepth,odeyLevel,odeyYaw,odeyPoint)
  room.g.name='Odey’s Coffee Shop & Bar'
  shell(room)
  frontage(room)
  counter(room)
  seating(room)
  room.finish()
  return room.g
}
