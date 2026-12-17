import {PI} from './core.js'
import {dukePoint,dukeLevel,dukeAngle} from './dukeFloor.js'
import {raggedPoint,raggedLevel,raggedYaw} from './raggedFloor.js'
import {tapLevel} from './tapFloor.js'
import {tablePairs} from './customers.js'

export function barCustomers(parent,addPerson,pairs){
  const pair=tablePairs(parent,addPerson,pairs)
  pair('Sussex Arms front table','sussex',0,[-18.4-3.163,66.8+2.762],-.318,PI/2,.474,.762,13.02,[
    [.142,.609,PI+.168,1],[-.096,-.618,.227,1]
  ])
  // The Duke's spindle chairs face local -Z. The finished floor is
  // 43 mm above the building datum used to set the furniture heights.
  pair('Duke of York front table','duke',0,dukePoint(-1.097,-1.931),dukeLevel,dukeAngle,.506,.778,3.9,[
    [-.048,-.62,.12],[-.02,.602,PI+.08]
  ])
  pair('Duke of York public bar','duke',2,dukePoint(2.162,-6.721),dukeLevel,dukeAngle,.506,.778,19.65,[
    [-.03,.589,PI-.049],[-.027,-.604,-.085,1]
  ])
  pair('Duke of York counter','ale',0,dukePoint(-.367,-7.93),dukeLevel,dukeAngle,.756,1.1135,11.21,[
    [0,.544,-PI/2-.409,1],[0,-.544,-PI/2+.373]
  ],{footrest:.247,reach:.447})
  pair('Ragged Trousers window table','ragged',0,raggedPoint(-1.536,-1.267),raggedLevel,raggedYaw,.453,.765,10.13,[
    [.047,.635,PI+.102],[.054,-.615,-.052]
  ])
  pair('Ragged Trousers counter','taps',0,raggedPoint(-.318,-7.51),raggedLevel,raggedYaw,.74,1.064,3.34,[
    [0,-.551,PI/2-.388,1],[0,.551,PI/2+.37]
  ],{footrest:.247,reach:.443,across:.128})
  pair('Mad Dog entrance bench','taproom',0,[5.674,15.451],tapLevel,0,.453,.746,1.46,[
    [-.128,-.588,-.059],[-.182,.588,PI-.028]
  ])
  pair('Mad Dog hearth bench','taproom',2,[10.944,15.378],tapLevel,0,.453,.746,16.87,[
    [.365,.588,PI+.042,1],[.316,-.588,.082,1]
  ])
}
