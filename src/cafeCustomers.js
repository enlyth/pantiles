import {PI} from './core.js'
import {charlottePoint,charlotteLevel,charlotteYaw,rise} from './charlotteFloor.js'
import {winePoint,wineLevel,wineYaw} from './wineFloor.js'
import {odeyPoint,odeyLevel,odeyYaw} from './odeyFloor.js'
import {tablePairs} from './customers.js'

export function cafeCustomers(parent,addPerson,pairs){
  const pair=tablePairs(parent,addPerson,pairs)
  const wine={drink:'wine'}
  pair('Charlotte’s dining room','charlotte',0,charlottePoint(3.338,-5.257),
    charlotteLevel,charlotteYaw,.476,.769,5.78,[
      [-.673,.021,1.534],[.624,0,-PI/2,-1,.485]
    ],wine)
  pair('Indigo Room','charlotte',2,charlottePoint(-1.838,-10.781),
    charlotteLevel+rise,charlotteYaw,.476,.769,18.18,[
      [.675,.048,-PI/2+.087],[-.641,0,PI/2,1,.47]
    ],wine)
  // The Wine Rooms has narrow banquettes. Rest each glass closer to
  // its owner, leaving the centre of the small table clear for hands.
  pair('Wine Rooms front booth','wine',0,winePoint(.576,-2.719),
    wineLevel,wineYaw,.466,.761,12.79,[
      [-.558,.028,1.728],[.482,0,-PI/2,-1,.49]
    ],{...wine,reach:.352,across:.105})
  pair('Wine Rooms rear booth','wine',2,winePoint(-.542,-11.458),
    wineLevel,wineYaw,.466,.761,22.06,[
      [.573,0,-PI/2,1],[-.5,0,PI/2,1,.49]
    ],{...wine,reach:.356,across:.103})
  pair('Odey’s café','odey',0,odeyPoint(-3.241,-2.459),
    odeyLevel,odeyYaw,.455,.748,8.34,[
      [.624,.027,-PI/2-.127],[-.601,0,PI/2,-1,.478]
    ],{drink:'coffee',reach:.411})
}
