// Back of the Corn Exchange, visible after turning the corner of the pub.
// The glazed rear doors terminate this spur. The lane continues to the west.
import * as T from 'three'
import {place,group,box,mesh,bar,cyl,paint,pbr,buffers,PI,cos,sin,lerp,random} from './core.js'
import {ground,disc,hit} from './ground.js'
import {shoppingSteps,serviceSteps} from './exchangeFloor.js'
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
// The original blanket blocker reached over the entire landing. Bring
  // it back to the closed handles, with room on the top step to turn.
  hit(-32.451,47.558,.758,4.221,0,false)
  const {start,run,count,top:landing}=shoppingSteps
  const stop=-32.127
  for(let i=0;i<count;i++){
    const a=start+i*run,b=i===count-1?stop:a+run
    const y=lerp(-.87,landing,(i+1)/count)
    for(let j=0;j<4;j++){
      const z=47.658+(j-1.5)*1.347
      masonry(g,blockStone,(a+b)/2,y-.601,z,b-a-.002,1.197,1.342)
      masonry(g,blockStone,a+.019,y-.024,z,.069,.054,1.345)
    }
  }
  for(const z of [44.948,50.367]){
    hit(-33.958,z,3.373,.214)
    disc(-34.841,z,.25)
    masonry(g,brick,-34.004,-.064,z,3.232,1.933,.213)
    masonry(g,blockStone,-34.004,.922,z,3.243,.102,.239)
    place(g,planter({seed:352}),-34.841,.979,z)
  }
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
      for(let j=i===4?.83:1;j<q.len-.6;j+=2.833){
        masonry(q,render,j,3.513,.022,1.525,2.841,.053)
        box(q,0xaa9380,j,2.002,.069,i===4?1.484:1.721,.137,.186)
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
  serviceEntry(g)
  return pts
}

// White service door in the chamfered Corn Exchange wall, just beyond
// the railings of the public glass patio. The approach turns on a landing.
function serviceEntry(g){
  const {x,z,X,Z,back,landing,run,count,top,depth}=serviceSteps
  const q=wallFrame(g,x,z,X,Z)
  q.name='Corn Exchange • private stair'
  const yaw=q.rotation.y,c=cos(yaw),s=sin(yaw)
  const guard=(u,v,w,d)=>hit(x+u*c+v*s,z-u*s+v*c,w,d,yaw,false)
  const mid=(back+landing)/2
  const door=place(q,group(),mid,top,0)
  // White-painted door and reveal inside the infilled arch.
  masonry(door,render,0,3.087,.021,1.283,2.017,.054)
  for(let j=-7;j<=7;j++){
    const t=j/7
    const segment=box(door,j%3?0x8b6345:0x79543e,t*.093,4.193+.083*(1-t*t),.052,.085,.197,.104)
    segment.rotation.z=-t*.181
  }
  masonry(door,blockStone,0,2.174,.087,1.366,.13,.201)
  box(door,dark,0,1.037,.097,1.135,2.097,.187)
  for(const t of [-1,1]){
    box(door,ivory,t*.518,1.039,.156,.091,2.078,.159)
    box(door,render,t*.574,1.039,.099,.027,2.095,.196)
  }
  box(door,ivory,0,2.063,.154,1.109,.098,.166)
  box(door,ivory,0,1.028,.151,.929,1.961,.087)
  for(const j of [-1,1])for(const [y,h] of [[.487,.609],[1.366,1.016]]){
    const u=.202*j
    box(door,0xcfcac0,u,y,.194,.354,h,.014)
    box(door,0xeeeae1,u,y,.202,.323,h-.036,.018)
  }
  box(door,lead,0,.037,.137,1.069,.061,.284)
  box(door,zinc,0,.107,.208,.911,.089,.011)
  for(const y of [.243,1.869])cyl(door,zinc,-.473,y,.237,.013,.013,.129,8)
  box(door,lead,.381,1.039,.223,.063,.193,.024)
  bar(door,zinc,[.381,1.078,.225],[.381,1.078,.311],.019)
  bar(door,zinc,[.381,1.078,.311],[.251,1.076,.311],.016)
  box(door,dark,.383,.996,.237,.011,.025,.005)
  box(door,brass,0,1.493,.22,.408,.119,.024)
  caption(door,'PRIVATE',0,1.493,.234,.398,.112,'#c3a05b','#221f1b',{size:.573,track:.094})
  guard(mid,.159,1.211,.316)

  // Four lower stone treads and a fifth rise to a full-depth landing.
  const foot=landing+run*(count-1),rise=(top-.196)/count
  const height=i=>top-i*rise
  for(let i=0;i<count;i++){
    const from=i===0?back:landing+run*(i-1)
    const to=landing+i*run,w=to-from,u=(to+from)/2,y=height(i)
    masonry(q,blockStone,u,(y-.058)/2,depth/2,w-.003,y-.062,depth-.033,1.927)
    masonry(q,blockStone,u+.006,y-.031,depth/2,w-.002,.062,depth,2.054)
    masonry(q,blockStone,to+.012,y-.029,depth/2,.023,.053,depth+.009,1.86)
    box(q,0x766655,to+.016,y-.062,depth/2,.012,.011,depth-.028)
  }
  // Only the door and the three exposed edges block movement. The gap
  // between rails at the lower end is aligned with the first tread.
  const left=back+.045,right=foot-.045,outer=depth-.047,inner=.208
  function post(u,v,y,Y,major){
    const r=major?.023:.012
    bar(q,iron,[u,y-.033,v],[u,Y,v],r,7)
    if(major){
      cyl(q,iron,u,y+.015,v,.048,.036,.03,9)
      cyl(q,iron,u,Y-.055,v,.031,.031,.038,9)
    }
  }
  const corner=landing-.043
  for(const v of [inner,outer]){
    const rail=(i,h)=>[lerp(corner,right,i/8),top+h-i*rise/2,v]
    for(let i=0;i<=8;i++){
      const [u,Y]=rail(i,.923)
      post(u,v,height(Math.ceil(i/2)),Y,i%4===0)
    }
    for(const h of [.104,.923])bar(q,iron,rail(0,h),rail(8,h),h>.5?.027:.015,9)
  }
  for(const h of [.104,.923]){
    const y=top+h
    bar(q,iron,[left,y,.032],[left,y,outer],h>.5?.027:.015,9)
    bar(q,iron,[left,y,outer],[corner,y,outer],h>.5?.027:.015,9)
  }
  for(let i=0;i<8;i++)post(lerp(left,corner,i/8),outer,top,top+.923,i===0)
  for(let i=0;i<10;i++)post(left,lerp(.082,outer,i/10),top,top+.923,i===0)
  guard(left,.731,.096,depth+.037)
  guard((back+foot)/2,outer,foot-back+.04,.111)
  guard((landing+foot)/2,.133,foot-landing+.13,.259)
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
