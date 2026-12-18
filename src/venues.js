// A destination is also the reference for the location label, acoustics
// and floor sounds. The doorway functions return a continuous mix (0..1).
import {odeyInterior} from './odeyFloor.js'
import {framptonsInterior,framptonsFloor,bankStairs,bankLevel} from './framptonsFloor.js'
import {charlotteInterior,charlotteLabel,charlotteTiles} from './charlotteFloor.js'
import {raggedInterior} from './raggedFloor.js'
import {wineInterior} from './wineFloor.js'
import {dukeInterior,fishInterior} from './dukeFloor.js'
import {tapInterior} from './tapFloor.js'
import {hattonsInterior} from './hattonsFloor.js'
import {cameraInterior,cameraPoint} from './camerasFloor.js'
import {mottramInterior,shopPoint} from './mottramFloor.js'
import {loungeInterior,loungeFloor,loungePoint,loungeLevel,threshold} from './loungeFloor.js'
import {ramp} from './core.js'
import {pubInterior,onWcStair} from './pubFloor.js'

export const venues=[
  {group:'shop',inside:cameraInterior,mat:(x,z)=>z> -9.62,place:['Pantiles Cameras',...cameraPoint(0,-5.74),1.445,-.095]},
  {group:'shop',inside:mottramInterior,place:['Trevor Mottram',...shopPoint(.055,-1.17),-1.707,-.069]},
  {group:'shop',inside:hattonsInterior,place:['Hattons',23.20,-15.46,1.705,-.1]},
  {group:'pub',inside:framptonsInterior,place:['Framptons',103.19666,12.7064,.25883,-.051],
    music:[107.52,11.36,.36],
    transmission:(x,z)=>1-.79*ramp((framptonsFloor(x,z)??bankLevel)-bankLevel,0,2*bankStairs.rise*bankStairs.count)},
  {group:'pub',inside:charlotteInterior,place:['Charlotte’s',58.644,-10.321,2.161,-.13],
    label:charlotteLabel,floor:(x,z)=>charlotteTiles(x,z)?0:3,music:[57.38,-12.861,.3]},
  {group:'pub',inside:dukeInterior,place:['Inside Duke of York',45.3992,13.55754,.69,-.123],
    label:()=> 'Duke of York bar',music:[48.43,11.16,.47]},
  {group:'pub',inside:fishInterior,place:['Sankey’s',33.99642,10.46836,5.44818,-.177],
    floor:0,music:[36.4,12.27,.25]},
  {group:'pub',inside:wineInterior,place:['The Wine Rooms',19.29304,-18.77054,-2.26,-.124],
    music:[17.54,-20.53,.32]},
  {group:'pub',inside:raggedInterior,place:['The Ragged Trousers',9.07045,-16.39444,.86,-.073],
    music:[11.19,-15.37,.39]},
  {group:'pub',inside:odeyInterior,place:['Odey’s',2.27975,-13.47324,-.615,-.126],
    floor:0,music:[3.93,-14.67,.24]},
  {group:'pub',inside:tapInterior,place:['Mad Dog Taproom',4.78,14.8,.375,-.12],
    floor:0,music:[12.86,15.3,.33]},
  {group:'pub',inside:loungeInterior,place:['The Grey Lady',...loungePoint(.219,-6.31),1.76,-.086],
    music:[...loungePoint(-.81,-10.99),.61],
    transmission:(x,z)=>.28+.72*ramp(loungeFloor(x,z),threshold,loungeLevel)},
  {group:'pub',inside:pubInterior,mat:(x,z)=>x> -19,place:['Inside Sussex Arms',-20.55,67.93,2.85,-.085],
    label:(x,z)=>onWcStair(x,z)?'Sussex Arms · WC stairs':x< -30.3?'The parlour':x< -25.6&&z<66?'The snug':'Sussex Arms bar'}
]

export function venueAt(x,z,threshold=.48){
  for(const place of venues)if(place.inside(x,z)>threshold)return place
}
export function enclosure(x,z){
  let amount=0
  for(const place of venues)amount=Math.max(amount,place.inside(x,z))
  return amount
}
