// Back of the Corn Exchange, visible after turning the corner of the pub.
// The glazed rear doors terminate this spur. The lane continues to the west.
import * as T from 'three'
import {place,group,box,mesh,bar,cyl,paint,pbr,buffers,PI,cos,sin,lerp,random} from './core.js'
import {ground,disc,hit} from './ground.js'
import {railing,planter,bench,bollard,lamp} from './furniture.js'
import {ivory,dark,iron,lead,brass,zinc,brick,render,honey,wallTile,roofTile,blockStone,masonry,
        wallFrame,elevation,slabRoof,pitched,pipe,stack,cornice,caption,plate,artwork} from './masonry.js'
import {streetName,lampBracket,downlight,accessCover,drain,litterBin} from './mewsDetails.js'

const pane=paint(0x324049,.142,.38)
const chalk=0xe5dfd2
function glazedBay(f,x,b,w,h,n){
  const q=place(f,group(),x,b,0)
  box(q,0xf2efdf,0,h/2,.012,w,h,.193)
  for(let i=0;i<n;i++){
    const u=(i+.5-n/2)*w/n
    plate(q,pane,u,h/2,.113,w/n-.081,h-.138)
    box(q,ivory,u,h-.51,.121,w/n-.025,.056,.043)
    if(h>1.8)box(q,ivory,u,.468,.116,w/n-.027,.044,.039)
  }
  return q
}
function rearEntry(g){
  const q=wallFrame(g,-32.079,36.116,-32.079,50.587,true)
  const n=q.len,front=11.426
  elevation(q,brick,-1,6.239,[[1.584,.82,1.383,2.037],[4.34,.877,1.411,2.07],
    [6.975,.77,1.4,2.092],[1.439,3.832,1.348,1.693],[4.213,3.832,1.348,1.693],[6.892,3.832,1.36,1.693]],{soldiers:true})
  for(const a of [.283,8.23,14.25])pipe(q,a,-.51,6.426)
  box(q,lead,7.29,6.202,.162,n+.13,.145,.267)
  masonry(q,roofTile,n/2,7.153,-1.007,n+.079,.15,3.078).rotation.x=.669
  const bay=place(q,group(),4.33,.194,.907)
  masonry(bay,render,0,1.489,-.43,4.655,2.942,1.53)
  for(const [a,ang] of [[-1.73,-.336],[0,0],[1.73,.336]]){
    const r=place(bay,group(),a,0,a===0?.457:.281,ang)
    box(r,ivory,0,1.575,0,1.783,2.783,.614)
    glazedBay(r,0,.689,1.488,1.867,3).position.z=.348
    box(r,ivory,0,2.924,0,1.84,.267,1.025)
    box(r,lead,0,3.077,0,1.834,.055,1.09)
  }
  masonry(q,render,front,3.642,.067,4.32,6.954,.64)
  box(q,0x534e4b,front,1.632,.399,3.403,2.819,.223)
  const door=glazedBay(q,front,.273,3.033,2.647,4)
  door.position.z=.56
  for(const s of [-1,1]){
    bar(door,brass,[s*.141,.909,.171],[s*.141,1.427,.171],.026)
    box(q,ivory,front+s*1.958,1.69,.432,.176,2.927,.509)
    lampBracket(q,front+s*2.453,3.411,.064)
    box(q,ivory,front+s*1.911,5.038,.422,.166,3.987,.121)
  }
  box(q,ivory,front,3.294,.517,4.13,.559,.494)
  caption(q,'SHOPPING CENTRE',front,3.31,.77,3.882,.485,'#e7ddcc','#553233',{font:'Arial',track:.049,border:false,size:.53})
  box(q,0x713331,front,4.122,.507,4.22,.994,.538)
  caption(q,'The Corn Exchange',front,4.127,.779,4.147,.959,'#7b343a','#f4ead5',{size:.486})
  glazedBay(q,front,4.703,3.66,2.234,3).position.z=.423
  // Semicircular plaster pediment with the wheel of recessed rosettes.
  const top=place(q,group(),front,6.859,.446)
  mesh(top,new T.CircleGeometry(2.034,36,0,PI),chalk)
  for(const r of [2.021,1.895,.763])mesh(top,new T.TorusGeometry(r,.054,6,32,PI),ivory,0,0,.048)
  for(let i=0;i<5;i++){
    const a=PI*(i+.5)/5,x=1.343*cos(a),h=1.343*sin(a)
    mesh(top,new T.CircleGeometry(.302,16),0xcfc1b6,x,h,.02)
    mesh(top,new T.TorusGeometry(.347,.026,5,13),ivory,x,h,.037)
  }
  bar(q,iron,[front,8.871,.43],[front,9.317,.43],.019,8)
  mesh(q,new T.SphereGeometry(.093,10,7),lead,front,9.092,.433)
  hit(-32.451,47.558,1.388,4.221)
  // Survey height rises about a metre over six stone treads.
  for(let i=0;i<6;i++){
    const x=-35.5+(i+.5)*2.44/6,z=47.658
    const y=-.87+1.1*(i+1)/6
    for(let j=0;j<4;j++){
      masonry(g,blockStone,x,y-.58,z+(j-1.5)*1.347,.412,1.16,1.342)
      masonry(g,blockStone,x-.181,y-.024,z+(j-1.5)*1.347,.068,.048,1.345)
    }
  }
  for(const z of [44.948,50.367]){
    hit(-34.177,z,2.977,.158)
    disc(-34.841,z,.25)
    masonry(g,brick,-34.004,-.064,z,3.232,1.933,.213)
    masonry(g,blockStone,-34.004,.922,z,3.243,.102,.239)
    place(g,planter({seed:352}),-34.841,.979,z)
  }
  masonry(g,blockStone,-32.761,-.334,47.66,.629,1.128,5.328)
  masonry(g,brick,-33.446,-.113,40.412,2.419,1.699,9.095)
  masonry(g,blockStone,-33.487,.754,40.414,2.459,.117,9.098)
  hit(-33.463,40.423,2.442,9.215)
  for(let j=0;j<6;j++)place(g,planter({seed:123+j}),-34.22,.79,37.014+j*1.327)
  const terrace=wallFrame(g,-30.93,35.394,-30.93,49.086)
  elevation(terrace,honey,-.12,9.675,[[1.69,6.975,1.178,1.71],[4.91,6.975,1.178,1.71],[8.19,6.975,1.178,1.71]])
  pitched(g,-31.03,35.383,-31.03,49.44,9.622,16.62,2.723)
  stack(g,-25.72,10.913,36.846,1.55,2.334,4)
  const end=wallFrame(g,-14.456,49.165,-14.427,34.753)
  elevation(end,honey,-.1,9.59)
  for(const [x,z] of [[-37.57,47.64],[-38.86,55.771]]) {
    place(g,bollard(),x,ground(x,z),z);disc(x,z,.14)
  }
}
function hall(g){
  const pts=[[-35.5,53.3],[-31.4,49],[-14.5,48.6],[-8.8,49],[-8.8,61.6],[-12.6,63],[-30.8,62.8],[-35.5,59.4]]
  for(let i=0;i<pts.length;i++){
    const front=i>=6||i===0
    const q=wallFrame(g,...pts[(i+1)%pts.length],...pts[i],i>=3||i===0)
    const mat=front?render:honey
    const openings=[]
    if(front){
      // The rendered facade wraps around the corner behind the beer garden.
      // Two tall blind panels and shallow recessed vents face the rear tables.
      const returns=i===6
      const centres=returns?[1.436,3.984]:[1.1,q.len/2,q.len-1.1]
      for(const x of centres){
        const width=returns?1.532:1.117
        const glazed=!returns||x===centres[0]
        openings.push([x,.525,width,2.986,glazed?'sash':'void'],[x,3.961,width,.576,'void'])
        masonry(q,render,x,4.249,-.194,width+.032,.609,.062)
        box(q,0x726e64,x,4.431,-.141,.253,.055,.053)
        for(let n=-3;n<=3;n++)box(q,0x332d29,x+n*.03,4.432,-.11,.012,.036,.014)
        if(!glazed)masonry(q,render,x,2.019,-.194,width+.032,3.017,.062)
      }
    }
    elevation(q,mat,-1.391,8.091,openings)
    if(front){
      for(const y of [.421,4.873,6.665,8.035])cornice(q,y,.046)
      for(const a of [.095,q.len-.095])masonry(q,render,a,3.112,.031,.177,7.839,.178)
    }else{
      for(let j=.187;j<q.len;j+=7.44)pipe(q,j,-.71,8.15)
      box(q,lead,q.len/2,8.118,.011,q.len+.033,.168,.249)
    }
    if(i===4||i===5){
      // Infilled arched windows, air bricks and weather-darkened sills on
      // the formerly open exchange hall side above the pub terrace.
      for(let j=1;j<q.len-.6;j+=2.833){
        masonry(q,render,j,3.513,.022,1.525,2.841,.053)
        box(q,0xaa9380,j,2.002,.069,1.721,.137,.186)
        for(let k=0;k<=16;k++){
          const t=(k-8)/8
          const o=box(q,k%2?0x906d53:0x765744,j+t*.79,5.048+.093*(1-t*t),.061,.088,.216,.113)
          o.rotation.z=-t*.138
        }
      }
    }
  }
  slabRoof(g,roofTile,pts,8.061)
  pitched(g,-30.8,62.8,-12.6,63,8.167,13.951,2.795)
  stack(g,-28.35,7.752,62.425,.952,1.818,2)
  stack(g,-30.327,7.36,62.222,.74,1.987,2)
  stack(g,-22.511,6.184,62.718,.925,3.227,2)
  // Low brick rail and a service door facing the corner of the courtyard.
  const door=wallFrame(g,-12.61,63.014,-8.77,61.604)
  masonry(door,render,1.634,1.866,.118,1.48,2.226,.188)
  box(door,ivory,1.642,1.903,.242,1.248,2.112,.063)
  box(door,lead,2.032,1.897,.327,.143,.069,.094)
  caption(door,'PRIVATE',1.637,2.29,.286,.508,.142,'#c5a656','#232321')
  const stair=wallFrame(g,-9.94,62.221,-9.794,65.574,true)
  for(let i=0;i<6;i++){
    const h=.199+(6-i)*.12
    masonry(stair,blockStone,.24+.339*i,h/2,0,.342,h,1.232)
  }
  for(const s of [-1,1]){
    for(let i=0;i<7;i++)bar(stair,iron,[.072+.336*i,.1,s*.593],[.072+.336*i,1.776-.123*i,s*.593],.019,6)
    bar(stair,iron,[.049,1.785,s*.593],[2.126,1.031,s*.593],.029)
  }
  hit(-9.895,63.226,1.289,2.292)
  return pts
}
function rearTerrace(g){
  const w=wallFrame(g,-47.56,34.225,-33.276,35.622,true)
  const windows=[]
  for(let i=0;i<5;i++)for(let j=0;j<4;j++)windows.push([1.39+i*2.859,.095+3.117*j,1.32,1.872])
  elevation(w,brick,-1.137,12.66,windows,{soldiers:true,z:.073})
  pipe(w,8.599,-.47,12.759,.164)
  cornice(w,12.69)
  const flat=wallFrame(g,-42.18,35.156,-42.18,39.784,true)
  elevation(flat,brick,-1.025,3.923,[[2.27,.014,1.074,1.765]])
  const head=wallFrame(g,-42.18,39.784,-37.883,40.07,true)
  elevation(head,honey,-1.066,4.017,[[1.917,-.586,1.469,2.664,'service']])
  elevation(wallFrame(g,-37.883,40.07,-37.883,35.228,true),brick,-1.016,4.066)
  pitched(g,-42.279,35.147,-42.279,40,4.061,4.446,1.042)
  const old=wallFrame(g,-68.889,28.846,-47.443,34.295,true)
  const sash=[]
  for(let i=0;i<8;i++)for(let j=0;j<3;j++)sash.push([1.476+i*2.676,.171+3.07*j,1.278,1.776,'sash'])
  elevation(old,honey,-1.325,9.44,sash,{soldiers:true})
  for(const x of [.135,7.078,17.563])pipe(old,x,-.451,9.544)
  box(old,lead,old.len/2,9.468,.149,old.len,.137,.291)
}
export function exchange(g,footprints){
  footprints.push(hall(g),[[-31,36],[-14.52,35],[-14.5,49],[-32,50]],
    [[-42.18,35],[-37.88,35],[-37.88,40.07],[-42.18,39.78]])
  rearEntry(g);rearTerrace(g)
}
