import {part} from './pubJoinery.js'
import {footShade,glassware} from './dukeFinish.js'
import {bankRise} from './framptonsFloor.js'
import {frontage,deck,flagstaff} from './framptonsHouse.js'
import {shell,stair} from './framptonsStair.js'
import {wiring} from './framptonsLight.js'
import {wallArt} from './framptonsPrints.js'
import {seating} from './framptonsFit.js'
import {bankBar} from './framptonsBar.js'

export function framptons(parent){
  const g=part(parent,0,bankRise,0)
  g.name='Framptons main bar'
  const plane=deck(g)
  shell(g)
  frontage(g)
  stair(g)
  bankBar(g)
  wiring(g)
  seating(g)
  wallArt(g)
  flagstaff(g)
  glassware(g)
  footShade(g,plane)
}
