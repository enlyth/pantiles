import {charlottePoint,charlotteLevel,charlotteYaw} from './charlotteFloor.js'
import {winePoint,wineLevel,wineYaw} from './wineFloor.js'
import {charlotteStools} from './charlotteBar.js'
import {wineStools} from './wineCounter.js'
import {tablePairs} from './customers.js'
import {PI} from './core.js'

export function counterGuests(parent,addPerson,pairs){
  const pair=tablePairs(parent,addPerson,pairs)
  pair('Sussex Arms counter','regular',0,[-18.4-5.754,66.8-.341],-.318,0,.722,1.115,2.8,[
    [-2.161,.381,PI-.226,1],[-.866,.381,PI+.202,-1]
  ],{footrest:.225,footDepth:.136,reach:.463})
  pair('Charlotte’s cocktail bar','eden',0,charlottePoint(0,0),
    charlotteLevel,charlotteYaw,.791,1.116,10.45,charlotteStools,
    {drink:'wine',footrest:.286,reach:.49,across:.144})
  pair('Wine Rooms counter','cellar',0,winePoint(0,0),
    wineLevel,wineYaw,.764,1.082,3.55,wineStools,
    {drink:'wine',footrest:.267,reach:.407,across:.14})
}
