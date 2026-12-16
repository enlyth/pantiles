// Red tile-hung Eridge, Dowding and Frant Houses and the cobbled yard.
// Heights follow the EA surface points. The two bands of scalloped tile
// hanging are separate geometry and cast fine shadows across the brick.
import * as T from 'three'
import {place,group,box,mesh,bar,cyl,paint,pbr,buffers,PI,cos,sin,lerp,random} from './core.js'
import {ground,disc,hit} from './ground.js'
import {railing,planter,bollard} from './furniture.js'
import {ivory,dark,iron,lead,brass,zinc,brick,render,honey,wallTile,roofTile,blockStone,masonry,
        wallFrame,elevation,slabRoof,pitched,pipe,stack,cornice,caption,plate,artwork} from './masonry.js'
import {channel,streetName,pubBoard,lampBracket,lampPost,downlight,accessCover,drain,litterBin} from './mewsDetails.js'
import {plots} from './passage.js'

const fish=paint(0xffffff,.88)
const palette=[0xc36642,0xb85831,0xb56242,0xbd6040,0xba5838,0xb9613e,0xaf5b3a].map(c=>new T.Color(c))
function scallops(q,w,y,z,h=.132,rows=3){
  const pos=[],idx=[],uv=[],colors=[]
  const n=Math.round(w/.179),a=w/n
  for(let j=0;j<rows;j++)for(let k=0;k<n+j%2;k++){
    const x=(k+.5-.5*(j%2))*a,top=y+h*(j+1)
    const col=palette[(k*37+j*41)%palette.length]
    const first=pos.length/3
    const pt=(u,v,s)=>{
      pos.push(Math.max(.002,Math.min(w-.002,u)),v,z+(top-v)*.233+.006*j)
      colors.push(col.r*s,col.g*s,col.b*s);uv.push(u,v)
    }
    pt(x+a*.488,top+.025,.682)
    pt(x-a*.488,top+.025,.67)
    for(let i=0;i<=6;i++){
      const t=i*PI/6
      pt(x-a*.484*cos(t),top-h*.418-a*.487*sin(t),.79+.26*sin(t))
      idx.push(first,first+i+1,first+i+2)
    }
  }
  mesh(q,buffers(pos,idx,uv,null,colors),fish)
}
function office(g,x,z,X,Z,wins,doors,groundWindows=[],opts={}){
  const q=wallFrame(g,x,z,X,Z,true)
  const w=q.len,b=opts.base??.249,s=opts.sill??3.415,h=opts.top??9.735
  const windows=[]
  for(const a of wins){
    const W=opts.width??1.31
    windows.push([a,s+.883,W,1.813,'office'],[a,h-2.105,W,1.789,'office'])
  }
  const zf=opts.z??.337
  elevation(q,wallTile,s,h,windows,{z:zf,scale:3.965,weather:.12})
  masonry(q,render,w*.5,s+.005,zf*.5,w,.081,zf+.083)
  scallops(q,w,s-.028,zf+.011)
  scallops(q,w,s+3.091,zf+.011)
  box(q,ivory,w/2,h-.071,zf+.011,w+.183,.114,.384)
  bar(q,iron,[-.093,h,zf+.192],[w+.093,h,zf+.192],.098,12)
  const openings=[]
  for(const a of doors)openings.push([a,b,1.043,2.458,'service'])
  for(const a of groundWindows)openings.push([a,b+.73,1.27,1.744,'office'])
  elevation(q,honey,-.178,s,openings,{soldiers:true})
  if(!opts.noPosts){
    for(const a of [0,w*.5,w-.11])
      masonry(q,honey,a+.055,s/2,.138,.324,s,.462)
  }
  for(const a of doors){
    box(q,0x375156,a,b+1.691,.058,.818,1.124,.054)
    caption(q,'FIRE EXIT',a,b+1.356,.091,.464,.117,'#355e52','#f0f3ed',{border:false,style:'bold',font:'Arial'})
    box(q,ivory,a,b+1.103,.099,.574,.053,.066)
    masonry(q,blockStone,a,b+.019,.186,1.171,.08,.394)
  }
  return q
}
function tower(g,x,z,X,Z,angled=false){
  const q=wallFrame(g,x,z,X,Z,true),w=q.len
  elevation(q,honey,-.31,8.87,[[w*.5,6.53,w-.449,1.696,'office']])
  for(const s of [-1,1])box(q,ivory,w*.5+s*(w-.44)/6,7.37,-.041,.06,1.67,.068)
  const d=paint(0x783c2e,.8)
  for(let i=0;i<53;i++){
    for(const a of [w*.13,w*.87])box(q,d,a,.77+i*.104,.008,.128,.092,.022)
  }
  const rows=17
  for(let i=0;i<=rows;i++){
    for(const a of [-1,1])for(const s of [-1,1]){
      box(q,d,w*.5+a*i*w*.36/rows,3.465+s*(rows-i)*.088,.013,.118,.078,.027)
    }
  }
  for(let n=0;n<4;n++){
    const m=masonry(q,roofTile,w*.5,8.385+n*.162,-.022,w+.305-.302*n,.194,.561)
    m.rotation.x=.565
  }
  box(q,lead,w*.5,8.38,.201,w+.384,.122,.215)
  const light=new T.MeshStandardMaterial({color:0xbdbbb0,emissive:0xffb45c,emissiveIntensity:.019})
  light.userData.light='sconce'
  cyl(q,light,w/2,5.574,.071,.142,.133,.126,16).rotation.x=PI/2
  caption(q,angled?'ERIDGE HOUSE':'FRANT HOUSE',w/2,3.22,.035,.654,.225,'#e6e1d3','#373a36',{size:.45,font:'Arial'})
  return q
}
function houses(g){
  const front=office(g,-8.8,61.6,6.5,61.5,[1.023,3.148,6.455,8.574,12.339,14.46],[1.06,5.161,10.262,13.41],[],{noPosts:true})
  // Rear brick return at the joint with the Corn Exchange.
  masonry(g,honey,-8.79,3.93,61.36,.372,8.21,.418)
  for(const a of [2.91,12.052])lampBracket(front,a,3.879,.398)
  pipe(front,.152,.106,9.841,.532);pipe(front,15.217,.167,9.823,.561)
  hit(-8.645,61.9,.213,.505,0,false)
  box(front,lead,7.36,9.81,.51,15.976,.139,.184)
  for(const x of [4.093,7.855,11.68]){
    masonry(front,brick,x,1.795,.102,.321,3.229,.412)
    hit(x-8.8,61.7-x*.1/15.3,.321,.412,front.rotation.y,false)
  }
  const shoulder=office(g,11.1,65,11.2,74.3,[1.364,4.623,7.681],[.866],[3.744,7.834],{width:1.335})
  hit(10.973,69.57,.234,9.43,.011,false)
  for(const a of [.15,5.865])masonry(shoulder,honey,a,1.792,.148,.388,3.28,.441)
  lampBracket(shoulder,8.981,3.59,.369)
  pipe(shoulder,9.23,.295,9.842,.458)
  const east=office(g,11.2,74.3,19.5,74.4,[1.294,3.38,5.473,7.381],[],[1.331,4.723,6.932],{z:.091,noPosts:true,base:1.258,width:1.201})
  streetName(east,2.64,2.351,.017)
  pipe(east,.133,.806,9.84,.166)
  const side=wallFrame(g,19.5,74.4,21.6,71.8,true)
  elevation(side,render,.091,9.77,[[1.66,2.226,1.912,2.054,'office'],[1.66,4.814,1.91,1.803,'office'],[1.66,7.388,1.919,1.841,'office']])
  lampBracket(side,2.862,4.538)
  const back=wallFrame(g,21.6,71.8,21.5,47.4)
  const windows=[]
  for(const t of [1.87,4.56,7.88,11.45,14.37,17.83,21.53])for(const y of [2.02,4.74,7.43])
    windows.push([t,y,1.382,1.673,'office'])
  elevation(back,brick,-1.04,9.81,windows)
  cornice(back,9.74)
  tower(g,10.2,62,11.1,65,true)
  tower(g,6.456,61.502,6.837,64.197)
  elevation(wallFrame(g,6.837,64.197,5.238,64.12,true),honey,.028,8.58,[[.792,6.476,1.111,1.832,'office']])
  elevation(wallFrame(g,5.238,64.12,5.198,61.531,true),honey,.028,8.58)
  slabRoof(g,roofTile,[[5.226,61.48],[6.582,61.51],[6.841,64.252],[5.211,64.145]],8.489,.171)
  // Service cabinet just out from the tower.
  masonry(g,brick,5.37,1.095,63.734,1.731,1.729,1.475)
  box(g,lead,5.37,1.963,63.734,1.929,.087,1.574)
  cyl(g,roofTile,5.37,2.281,63.734,1.32,.033,.609,4).rotation.y=PI/4
  for(const s of [-1,1]){
    box(g,0x999a97,5.37+s*.39,1.094,64.488,.759,1.573,.046)
    box(g,zinc,5.37+s*.072,1.074,64.528,.047,.106,.049)
  }
  hit(5.364,63.735,1.76,1.523)
  for(const [x,z] of [[6.722,62.16],[10.415,62.18]])channel(g,x,z,x+.367,z+1.78,.216,false)
  pitched(g,-8.791,61.98,10.63,61.86,9.791,13.635,2.281)
  pitched(g,10.725,48.115,10.795,74.51,9.825,10.93,2.952)
  slabRoof(g,roofTile,plots.eridge,9.727)
  slabRoof(g,roofTile,plots.dowding,9.743)
}
function east(g,plant){
  const low=wallFrame(g,26.75,77.411,12.65,77.34,true)
  elevation(low,brick,.062,2.914)
  for(let i=0;i<14;i++){
    const x=i+.5,y=ground(26.75-x,77.52)+.825
    masonry(low,blockStone,x,y,0,1.016,.129,.534)
    box(low,0x785143,x,(y+2.8)/2,.162,1.019,Math.abs(y-2.8)+.024,.068)
  }
  for(const [x,z,sc] of [[13,84,1.01],[19,85,.96],[24,90,1.23],[33,95,1.36],[55,88,1.36],[63,83,1.25]])plant(x,z,sc,true)
  for(let i=0;i<4;i++){
    const x=24.8+.28*i,z=74.726+.955*i
    place(g,bollard(),x,ground(x,z),z);disc(x,z,.121)
  }
  lampPost(g,17.79,76.789,false,PI/2)
  const strip=wallFrame(g,10.418,72.01,10.433,74.599)
  hit(10.425,73.306,2.677,.574,strip.rotation.y)
  masonry(strip,brick,1.296,.41,0,2.612,.861,.5)
  masonry(strip,blockStone,1.296,.84,0,2.677,.086,.574)
  for(const x of [.116,2.458])cyl(strip,iron,x,1.293,0,.053,.053,1.029)
  for(const y of [1.234,1.721])bar(strip,zinc,[.07,y,0],[2.453,y,0],.032)
}
export function courtyard(g,plant){
  houses(g);east(g,plant)
  for(const [x,z,r] of [[.43,65.479,-PI/2],[9.139,66.928,.069],[-8.794,68.87,.03]]){
    lampPost(g,x,z,true,r)
  }
  for(const [x,z] of [[.101,65.914],[7.99,71.708],[-6.227,68.846],[-16.612,72.382],[-24.717,73.275]])drain(g,x,z)
  for(const [x,z] of [[.917,63.221],[6.172,67.704],[8.364,71.054],[-5.008,65.245],[-20.624,72.112],[-27.138,73.26]])accessCover(g,x,z,-.063)
  litterBin(g,9.71,71.433);litterBin(g,-8.346,62.521)
  for(const [x,z] of [[-29.61,72.794],[-21.226,72.85],[-13.2,72.716]]) {
    place(g,bollard(),x,ground(x,z),z);disc(x,z,.108)
  }
}
