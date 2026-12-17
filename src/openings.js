// Interior portals. Treat the entire glazed side of each building as open,
// including the jambs. These are used for primary visibility only. Shadows
// and reflection captures still use the whole scene.
import * as T from 'three'
import {raggedInterior,raggedPoint,raggedWidth,raggedDepth} from './raggedFloor.js'
import {wineInterior,winePoint,wineWidth,wineDepth} from './wineFloor.js'
import {framptonsInterior,bankPoint,bankHalf,bankStairs,bankReturn,bankTurn} from './framptonsFloor.js'
import {charlotteInterior,charlottePoint,charlotteWidth} from './charlotteFloor.js'
import {hattonsInterior,hattonsPoint,hattonsWidth} from './hattonsFloor.js'
import {cameraInterior,cameraPoint,shopWidth} from './camerasFloor.js'
import {mottramInterior,shopPoint,shopLeft,shopRight} from './mottramFloor.js'
import {dukeInterior,dukePoint,dukeHalf} from './dukeFloor.js'
import {loungeInterior,loungePoint} from './loungeFloor.js'
import {odeyInterior,odeyPoint,odeyWidth,odeyDepth} from './odeyFloor.js'
import {pubInterior,belowReturn,wcFlight} from './pubFloor.js'
import {tapInterior} from './tapFloor.js'

function room(inside,corners,lo,hi,sides,convex=true){
  const shell=new T.Box3()
  function aperture(a,b){
    const [x,z]=corners[a],[X,Z]=corners[b]
    const size=new T.Box3().setFromPoints([new T.Vector3(x,lo,z),new T.Vector3(X,hi,Z)])
    return {points:[x,z,X,Z,lo,hi],size:size.expandByScalar(.12)}
  }
  for(const [x,z] of corners){
    shell.expandByPoint(new T.Vector3(x,lo,z))
    shell.expandByPoint(new T.Vector3(x,hi,z))
  }
  // Clockwise edges in plan. For views looking in, reject a batch only
  // if the complete box sits on the room side of every wall. A shopfront
  // frame, an awning or the masonry over the room stays in the street.
  const edges=corners.map(([x,z],i)=>{
    const [X,Z]=corners[(i+1)%corners.length],d=Math.hypot(X-x,Z-z)
    return {x,z,a:(z-Z)/d,b:(X-x)/d}
  })
  function encloses({min:l,max:h}){
    if(!convex||l.y<=lo||h.y>=hi)return false
    for(const {x,z,a,b} of edges){
      if(a*((a>0?h.x:l.x)-x)+b*((b>0?h.z:l.z)-z)>-.036)return false
    }
    return true
  }
  // Project the opaque party walls as well. Stop well short of the
  // corner posts, thresholds and ceiling where the neighbouring grades
  // and shopfront depths differ. The open sides are never occluders.
  const solid=[]
  if(convex&&corners.length===4)for(const [i,{a,b,x,z}] of edges.entries()){
    if(!i||sides.some(([side])=>side===i))continue
    const [X,Z]=corners[(i+1)%corners.length]
    const trim=.32
    solid.push([x+b*trim,z-a*trim,X-b*trim,Z+a*trim,lo+.34,hi-.37])
  }
  return {inside,encloses,shell:shell.expandByScalar(.62),faces:sides.map(([a,b])=>aperture(a,b)),solid}
}
function bay(inside,point,left,right,depth,lo,hi,sides=[[0,1]]){
  return room(inside,[point(left,0),point(right,0),point(right,-depth),point(left,-depth)],lo,hi,sides)
}
// From an enclosed stair, only the end of the flight opens to the
// building. Test these before their larger rooms. They do not hide
// anything when viewed from outside the stairs.
const {left,rear,spine}=bankStairs
const top=wcFlight.top-18.4,bottom=wcFlight.bottom-18.4
const low=66.8-wcFlight.right,high=66.8-wcFlight.left
export const interiors=[
  room(bankReturn,[bankPoint(left,spine+.24),bankPoint(bankTurn,spine+.24),
    bankPoint(bankTurn,rear-.16),bankPoint(left,rear-.16)],1.18,6.32,[[1,2]],false),
  // From below the eleventh tread, even the widest ray through the head
  // of the flight hits the hearth wall before reaching the parlour
  // doorway (z 65.72). Only the stair and bar can be seen from here.
  room((x,z)=>x>top+2.72&&belowReturn(x,z),
    [[-30.5,70.72],[-18.4,70.72],[-18.4,62.8],[-30.5,62.8]],-3.11,2.89,[],false),
  room(belowReturn,[[top,high+.13],[bottom,high+.13],
    [bottom,low-.13],[top,low-.13]],-3.11,2.89,[[3,0]],false),
  bay(odeyInterior,odeyPoint,-odeyWidth/2,odeyWidth/2,odeyDepth,1.96,5.58),
  bay(loungeInterior,loungePoint,-3.5,3.5,13,1.9,8.94),
  bay(wineInterior,winePoint,-wineWidth/2,wineWidth/2,wineDepth,1.94,5.5),
  bay(hattonsInterior,hattonsPoint,-hattonsWidth/2,hattonsWidth/2,12,1.92,5.48),
  bay(charlotteInterior,charlottePoint,-charlotteWidth/2,charlotteWidth/2,12.86,1.35,5.55),
  // Four windows beside the printing bench overlook Flat House Passage.
  bay(cameraInterior,cameraPoint,-shopWidth/2,shopWidth/2,13,1.24,4.89,[[0,1],[1,2]]),
  bay(mottramInterior,shopPoint,shopLeft,shopRight,7.12,1.02,4.59),
  // The rear sashes at No. 44 look onto the small patio and its steps.
  bay(raggedInterior,raggedPoint,-raggedWidth/2,raggedWidth/2,raggedDepth,1.94,5.52,[[0,1],[2,3]]),
  bay(framptonsInterior,bankPoint,-bankHalf,bankHalf,9,-.68,6.24,[[0,1],[1,2]]),
  bay(dukeInterior,dukePoint,-dukeHalf,dukeHalf,13.1,.79,4.24,[[0,1],[1,2]]),
  // The annexe steps back at the edge of the garden. Its windows and
  // garden door have separate sight lines from the main bar's windows.
  room(pubInterior,[[-18.32,70.82],[-18.32,62.74],[-33.82,61.9],[-33.82,68.43],
    [-30.31,68.43],[-30.31,70.82]],-3.12,3.41,[[0,1],[2,3],[3,4],[4,5],[5,0]],false),
  // The standalone fish market is glazed on all four sides. Leave its
  // exterior view entirely to the main camera frustum.
  // The snug turns behind No. 39 and shares the terrace windows and door.
  room(tapInterior,[[2.7,10.4],[2.7,14.8],[4.35,16.42],[13.84,16.42],[13.84,11.22],
    [4.49,11.22],[4.49,6.85],[.35,6.85],[.35,10.4]],-.62,2.19,[[0,1],[1,2]],false)
]
