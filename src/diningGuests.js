import {PI,sin} from './core.js'
import {loungePoint,loungeLevel,loungeYaw} from './loungeFloor.js'
import {bankPoint,bankLevel,bankYaw} from './framptonsFloor.js'
import {fishPoint,fishLevel,fishAngle} from './dukeFloor.js'
import {tablePairs} from './customers.js'

export function diningGuests(parent,addPerson,pairs){
  const pair=tablePairs(parent,addPerson,pairs)
  // The Grey Lady's bentwood chairs face +Z. At the front table one
  // guest sits a little higher on the upholstered banquette opposite.
  pair('The Grey Lady banquette','grey',0,loungePoint(-1.985,-1.343),loungeLevel,loungeYaw,.478,.768,5.19,[
    [.213,-.621,-.069],[.203,.588,PI+.043,-1,.493]
  ],{drink:'wine'})
  pair('The Grey Lady stage table','grey',2,loungePoint(-2.326,-9.447),loungeLevel,loungeYaw,.478,.768,21.83,[
    [.201,.646,PI+.036,1],[.178,-.611,.026,1]
  ])

  // At Framptons the chairs face local -Z. Leave room for the padding
  // behind the diner on the long bench and for the deep table apron.
  pair('Framptons window seats','bank',0,bankPoint(1.98,-1.212),bankLevel,bankYaw,.522,.759,11.51,[
    [-.325,.58,PI-.04,-1,.532],[-.354,-.585,.115]
  ])
  pair('Framptons table for four','bank',2,bankPoint(-4.237,-1.429),bankLevel,bankYaw,.522,.754,16.46,[
    [-.477,-.716,.11],[-.417,.696,PI-.098]
  ],{drink:'coffee',reach:.427})

  // The mosaic is 41 mm above the datum used for the chairs, tabletop
  // and brass foot rails. Each pair takes the middle two places.
  for(const [i,[x,z]] of [[1.951,-1.936],[1.958,-5.337]].entries()){
    const chairs=[-1,1].map(s=>[0,s*.699,(s>0?PI:0)+.048*sin(s+i+1),-1,i&&s<0?.735:.698])
    pair('Sankey’s seafood table '+(i+1),'fish',i*2,fishPoint(x,z),fishLevel,fishAngle+PI/2,
      .698,1.008,i?8.13:18.13,chairs,{footrest:.241,drink:'wine'})
  }

  // Turn in towards the other stool. At Framptons the feet sit back
  // on the stool rings, at the open kitchen they reach the long rail.
  pair('Framptons handpulls','vault',0,bankPoint(-1.33,-3.252),bankLevel,bankYaw,.78,1.141,3.06,[
    [-.364,0,PI-.227,1],[.364,0,PI+.239,-1,.766]
  ],{footrest:.268,reach:.452})
  pair('Sankey’s oyster bar','oyster',0,fishPoint(-1.097,-4.165),fishLevel,fishAngle+PI/2,.78,1.0745,13.87,[
    [-1.43,.939,PI-.264,1],[-.715,.939,PI+.248]
  ],{footrest:.23,footDepth:.31,drink:'wine',reach:.423})
}
