// Interior portals. Treat the entire glazed side of each building as open,
// including the jambs. These are used for primary visibility only. Shadows
// and reflection captures still use the whole scene.
import * as T from 'three'
import {raggedInterior,raggedPoint,raggedWidth,raggedDepth} from './raggedFloor.js'
import {wineInterior,winePoint,wineWidth,wineDepth} from './wineFloor.js'
import {framptonsInterior,bankPoint,bankHalf} from './framptonsFloor.js'
import {charlotteInterior,charlottePoint,charlotteWidth} from './charlotteFloor.js'
import {hattonsInterior,hattonsPoint,hattonsWidth} from './hattonsFloor.js'
import {cameraInterior,cameraPoint,shopWidth} from './camerasFloor.js'
import {mottramInterior,shopPoint,shopLeft,shopRight} from './mottramFloor.js'
import {dukeInterior,dukePoint,dukeHalf} from './dukeFloor.js'
import {loungeInterior,loungePoint} from './loungeFloor.js'
import {odeyInterior,odeyPoint,odeyWidth,odeyDepth} from './odeyFloor.js'
import {tapInterior} from './tapFloor.js'

function room(inside,corners,lo,hi,sides){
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
  return {inside,shell:shell.expandByScalar(.62),faces:sides.map(([a,b])=>aperture(a,b))}
}
function bay(inside,point,left,right,depth,lo,hi,sides=[[0,1]]){
  return room(inside,[point(left,0),point(right,0),point(right,-depth),point(left,-depth)],lo,hi,sides)
}
export const interiors=[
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
  // The standalone fish market is glazed on all four sides. Leave its
  // exterior view entirely to the main camera frustum.
  room(tapInterior,[[2.7,10.77],[2.7,14.8],[4.35,16.42],[13.84,16.42],[13.84,11.22]],-.62,2.19,[[0,1],[1,2]])
]
