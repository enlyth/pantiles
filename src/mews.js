import {place,group,PI} from './core.js'
import {disc,hit} from './ground.js'
import {exchange} from './exchange.js'
import {coachHouse} from './coachHouse.js'
import {courtyard} from './courtyard.js'
import {sussexArms} from './sussex.js'
import {pubGarden,picnicTable} from './pubGarden.js'

function pub(g,footprints){
  place(g,sussexArms(),-18.4,-.26,66.8,PI/2)
  const pub=[[-30.4,62.9],[-18.4,62.9],[-18.4,70.7],[-30.4,70.7]]
  const rear=[[-33.7,62.07],[-30.4,62.07],[-30.4,68.28],[-33.7,68.28]]
  footprints.push(pub,rear)
  hit(-24.4,66.8,12.02,7.866)
  hit(-32.05,65.175,3.35,6.258)
  hit(-31.7,69.01,2.592,1.468)
  hit(-17.75,66.8,1.523,2.331)
  hit(-33.53,68.559,.217,.64)
  disc(-33.137,69.818,.323)
  hit(-34.35,60.735,1.521,.513,-.632)
  pubGarden(g)
  for(const s of [-1,1]){
    hit(-14.649,66.8+s*3.72,7.57,.136)
    hit(-11.485,66.8+s*2.317,1.19,2.776)
    hit(-15.571,66.8+s*3.32,5.806,.836)
    for(const x of [-18.086,-16.142,-14.198,-12.253])disc(x,66.78+2.917*s,.115)
    disc(-12.253,66.78+s*.879,.115)
    for(const [i,k] of [[1,2.527],[2,5.206]])picnicTable(g,-18.4+k,66.8+s*2.018,s*i)
  }
}
export function mews(g,footprints,plant){
  const p=group();p.name='Sussex Mews';g.add(p)
  pub(p,footprints)
  exchange(p,footprints)
  coachHouse(p,footprints)
  courtyard(p,plant)
}
