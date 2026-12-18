// Fast navigation check. Construct the actual world without a WebGL context.
// Red pixels in the plot indicate accessible cells with an abrupt height change.
import {chromium} from 'playwright'
import {createServer} from 'vite'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const server=await createServer({server:{host:'127.0.0.1',port:5245,hmr:false,open:false},logLevel:'error'})
const browser=await chromium.launch({channel:'chromium'})
try{
  await server.listen()
  const pg=await browser.newPage()
  pg.on('console',m=>console.log(m.text().slice(0,600)))
  await pg.route('**/measure.html',r=>r.fulfill({contentType:'text/html',body:'<html lang="en"></html>'}))
  await pg.goto(server.resolvedUrls.local[0]+'measure.html')
  const res=await pg.evaluate(async()=>{
    const {world}=await import('/src/world.js')
    const {navigation,ground}=await import('/src/ground.js')
    world()
    const start=performance.now()
    const route=navigation(),raster=performance.now()-start
    const origin=[68.95,2.87]
    const paths=[]
    function check(name,from,to){
      const [x,z]=from
      const p={x,z},target={x:to[0],z:to[1]}
      const t=performance.now(),path=route(p,target),ms=performance.now()-t
      let total=0,motion=0,maxRise=0,stuck=false,where=''
      for(const q of path){
        let last=Infinity
        for(let i=0;i<5000;i++){
          const dist=Math.hypot(q.x-p.x,q.z-p.z)
          if(dist<.00001)break
          if(dist>=last-.00001){stuck=true;where=[p.x,p.z].map(n=>n.toFixed(2)).join(',');break}
          last=dist
          const a=Math.min(.074/dist,1)
          const y=ground(p.x,p.z)
          const dx=(q.x-p.x)*a,dz=(q.z-p.z)*a,x=p.x+dx,z=p.z+dz
          route.move(p,dx,dz)
          motion+=Math.hypot(x-p.x,z-p.z)
          total+=dist*a
          const r=Math.abs(ground(p.x,p.z)-y)
          if(r>maxRise){maxRise=r;if(r>.13)where=[p.x,p.z].map(n=>n.toFixed(2)).join(',')}
        }
        if(stuck)break
      }
      const off=Math.hypot(p.x-target.x,p.z-target.z)
      paths.push({name,n:path.length,length:+total.toFixed(1),slide:+motion.toFixed(2),off:+off.toFixed(2),rise:+maxRise.toFixed(2),ms:+ms.toFixed(2),ok:!stuck&&off<.62&&maxRise<.16,where})
    }
    for(const [name,x,z] of [
      ['Bandstand',-26.43,.1],['West end',-82,3],['East end',99,17],['Lower Walk',-2.6,15.2],
      ['Taproom terrace',1.46,13.36],['Raised landing',6.14,17.42],['Coach and Horses',7.38,20.2],['Tunnel',7.87,33.19],['Market Hall',10.21,39.46],
      ['Frant House',8.84,54],['Sussex Mews',6.3,66.41],['Mews steps',7.89,74.27],
      ['Clock gable',-4.52,73.3],['Pub',-5.29,69.36],['Pub threshold',-16.5,66.8],
      ['Bar',-20.55,67.93],['Behind the bar return',-28.14,64.69],['Hearth',-27.31,68.62],['Parlour',-31.137,66.841],
      ['Garden steps',-31.206,69.8],['Workshop',-27.45,73.71],['Rear',-37.91,69.834],['Behind the Exchange',-41.56,58.71],
      ['Rear steps',-33.282,47.87],['Old court',-41.02,45],['Car park',-53,44.98],
      ['Linden Park',-78.1,43.31],['Westerly',-79.88,30.305],['West junction',-79.764,15.38],
      ['Frant Road',24.865,76.331],['Swan',-20.65,-12.86],['Flat House',73,-13.2],['Woods',87.2,-11.7],
      ['Duke of York',39.52,12.12],['Duke entrance',43.65,4.69],['Duke terrace',42.88,7.45],['Behind benches',42.76,10.41],
      ['Auction steps',-41.4,72.3],['Upper deck',-48.4,76.25],['Old Auction House',-57,76.2],['High car park',-78,70.1],['Stage',-32.5,6.5],['Spring',90,4],
      ['Corner',-7.02,67.56],['First bend',9.11,34.92],['Brewery',6.412,18.62],
      ['Beer garden aisle',-35.973,64.03],['Planter seating',-35.989,66.4],
      ['Garden bench',-34.963,69.51],['Mews gate',-36.79,72.717],['Kegs',-34.676,62.398],
      ['Bay tree',-33.347,70.48],['Rear tables',-36.235,65.38],['Auction door',-59.35,68.8],
    ])check(name,origin,[x,z])
    for(const [name,from,to] of [
      ['Bar to lane',[-16,66.8],[-31.206,69.8]],
      ['Lane to bar',[-31.206,69.8],[-16,66.8]]
    ]){
      check(name,from,to)
      const trip=paths.at(-1)
      // A blocked doorway would send the route around the exterior instead.
      trip.ok&&=trip.length>15.5&&trip.length<21
    }
    // The player can walk across the apron and up to the microphone,
    // but cannot walk through the kit, keys, bass, sax or mic stand.
    check('Bandstand apron',[-35.77,5.91],[-29.52,5.18])
    paths.at(-1).ok&&=paths.at(-1).length<7.5
    check('Bandstand microphone',[-29.52,5.18],[-32.5,6.5])
    for(const [x,z] of [[-32.52,8.345],[-30.06,7.513],[-34.89,7.008],[-31.54,6.122],[-33.43,6.237]]){
      if(route.clearance(x,z)>0)throw Error('Missing bandstand obstacle at '+[x,z])
    }
    if(route.clearance(90,10.8)<.7)throw Error('Blocked approach to Pink Alley')
    check('Direct aisle to garden',[-20.55,67.93],[-35.973,64.03])
    paths.at(-1).ok&&=paths.at(-1).length<26
    // Walk around the bar end, through the opening in the return and
    // down to the WC landing, without leaving through either pub door.
    const wc=[[-19.63,65.93],[-20.55,67.93],[-27.31,68.62],[-27.994,65.94],
      [-28.146,63.724],[-26.9,63.722],[-25.556,63.73],[-23.212,63.73]]
    for(let i=1;i<wc.length;i++){
      check('Sussex: to WC '+i,wc[i-1],wc[i])
      check('Sussex: from WC '+i,wc[i],wc[i-1])
      for(const row of paths.slice(-2))row.ok&&=row.length<10
    }
    if(Math.abs(ground(...wc.at(-1))+2.814)>.002)throw Error('WC landing height')
    const {cameraPoint:cp,cameraInterior}=await import('/src/camerasFloor.js')
    for(const [name,start,target] of [
      ['No22: entrance',origin,cp(0,-3.36)],
      ['No22: left cabinet',cp(0,-3.36),cp(-1.158,-5.095)],
      ['No22: right cabinet',cp(-1.158,-5.095),cp(1.153,-6.14)],
      ['No22: rear desk',cp(1.153,-6.14),cp(-1.724,-9.375)],
      ['No22: portrait',cp(-1.724,-9.375),cp(1.28,-10.341)],
      ['No22: door',cp(1.28,-10.341),cp(0,-11.316)],
      ['No22: return',cp(0,-11.316),cp(0,1.621)],
      ['No22: from Flat House',[73,-13.2],cp(0,-7.73)],
      ['No22: to Flat House',cp(0,-10.816),[73,-13.2]],
      ['No22: gallery',cp(0,-2.351),cp(2.744,-3.834)],
      ['No22: optics',cp(2.744,-3.834),cp(2.744,-8.927)],
      ['No22: negatives',cp(2.744,-8.927),cp(-2.744,-8.927)],
      ['No22: cameras',cp(-2.744,-8.927),cp(-2.744,-3.851)],
      ['No22: to arcade',cp(-2.744,-3.851),origin]
    ])check(name,start,target)
    const sweep=Array.from({length:29},(_,i)=>cameraInterior(...cp(0,-i*.1)))
    if(cameraInterior(73,-13.2)||sweep[0]!==0||sweep.at(-1)!==1||sweep.some((a,i)=>i&&a<sweep[i-1]))throw Error('Bad doorway sound transition')
    const {hattonsPoint:hp,hattonsInterior}=await import('/src/hattonsFloor.js')
    for(const [name,start,target] of [
      ['No38: from street',origin,hp(0,-1.58)],
      ['No38: from colonnade',[18,-8.5],hp(.094,-5.075)],
      ['No38: service counter',hp(.094,-5.075),hp(-.621,-7.365)],
      ['No38: pastries',hp(-.621,-7.365),hp(-2.226,-7.135)],
      ['No38: cakes and till',hp(-2.226,-7.135),hp(1.493,-7.311)],
      ['No38: pantry',hp(1.493,-7.311),hp(2.098,-6.873)],
      ['No38: coffee',hp(2.098,-6.873),hp(1.214,-5.068)],
      ['No38: lunch table',hp(1.214,-5.068),hp(-.643,-5.172)],
      ['No38: window',hp(-.643,-5.172),hp(.383,-2.245)],
      ['No38: gift shelves',hp(.383,-2.245),hp(1.647,-2.842)],
      ['No38: exit',hp(1.647,-2.842),hp(0,1.641)],
      ['No38: camera shop',hp(-.393,-6.895),cp(0,-4.21)]
    ])check(name,start,target)
    for(const u of [-2.5,-1,0,1,2.5]){
      for(const v of [-8.14,-8.95,-9.6,-10.4]){
        if(route.inside(...hp(u,v)))throw Error('Deli staff room reachable')
      }
    }
    const fade=Array.from({length:19},(_,i)=>hattonsInterior(...hp(0,-i*.1)))
    if(hattonsInterior(...hp(3.34,-4))||fade[0]!==0||fade.at(-1)!==1||fade.some((a,i)=>i&&a<fade[i-1]))throw Error('Bad No 38 doorway')
    const {odeyPoint:op,odeyInterior}=await import('/src/odeyFloor.js')
    const coffees=[[-.542,2.127],[-.542,-.714],[-.535,-1.312],[-.394,-2.013],
      [-.446,-2.814],[-.694,-3.563],[.981,-4.361],[1.972,-4.79],
      [-.364,-4.149],[-1.723,-3.333],[-2.036,-2.56],[-1.713,-1.59],[-.542,1.721]]
    check('No48: from street',origin,op(...coffees[0]))
    for(let i=1;i<coffees.length;i++)check('No48: walk '+i,op(...coffees[i-1]),op(...coffees[i]))
    const fade48=Array.from({length:25},(_,i)=>odeyInterior(...op(-.542,-i*.1)))
    if(fade48[0]!==0||fade48.at(-1)!==1||fade48.some((a,i)=>i&&a<fade48[i-1]))throw Error('No48 doorway')
    if(route.inside(...op(1.124,-1.512))||route.inside(...op(3.761,-3.548)))throw Error('Staff room or private entrance reachable')
    const {raggedPoint:rp,raggedInterior}=await import('/src/raggedFloor.js')
    const {winePoint:wp,wineInterior}=await import('/src/wineFloor.js')
    for(const [name,start,target] of [
      ['No44: from street',origin,rp(0,-1.252)],
      ['No44: dining',rp(0,-1.252),rp(-.143,-2.582)],
      ['No44: specials',rp(-.143,-2.582),rp(-.799,-3.644)],
      ['No44: stools',rp(-.799,-3.644),rp(-1.001,-4.99)],
      ['No44: bar',rp(-1.001,-4.99),rp(-.88,-6.132)],
      ['No44: taps',rp(-.88,-6.132),rp(-.37,-7.353)],
      ['No44: cask ales',rp(-.37,-7.353),rp(-.646,-8.116)],
      ['No44: service',rp(-.646,-8.116),rp(-.955,-9.183)],
      ['No44: patio table',rp(-.955,-9.183),rp(-.643,-10.979)],
      ['No44: London Road',rp(-.643,-10.979),rp(1.121,-13.032)],
      ['No44: to street',rp(.748,-12.811),rp(.044,1.96)],
      ['No40: from street',origin,wp(-.863,-1.37)],
      ['No40: front tables',wp(-.863,-1.37),wp(-.775,-2.822)],
      ['No40: chandelier',wp(-.775,-2.822),wp(-.623,-4.061)],
      ['No40: art',wp(-.623,-4.061),wp(.271,-4.947)],
      ['No40: bar',wp(.271,-4.947),wp(.919,-6.533)],
      ['No40: rack',wp(.919,-6.533),wp(.956,-7.416)],
      ['No40: tasting',wp(.956,-7.416),wp(.933,-8.417)],
      ['No40: end',wp(.933,-8.417),wp(.938,-9.422)],
      ['No40: rear',wp(.938,-9.422),wp(.716,-11.899)],
      ['No40: private rooms',wp(.716,-11.899),wp(.447,-13.791)],
      ['No40: to street',wp(.447,-13.791),wp(-.878,1.91)],
      ['No44 to No40',rp(-.853,-8.411),wp(.933,-8.417)],
      ['No40 to No38',wp(.971,-9.177),hp(.096,-5.075)]
    ])check(name,start,target)
    for(const [name,pt,interior,u] of [['No44',rp,raggedInterior,0],['No40',wp,wineInterior,-.88]]){
      const fade=Array.from({length:25},(_,i)=>interior(...pt(u,-i*.1)))
      if(interior(...pt(2.514,-2))||fade[0]!==0||fade.at(-1)!==1||fade.some((a,i)=>i&&a<fade[i-1]))throw Error(name+' doorway')
    }
    for(const v of [-5.94,-7.01,-8.89]){
      if(route.inside(...rp(1.16,v))||route.inside(...wp(-.781,v)))throw Error('Bar counter reachable')
    }
    const {loungePoint:lp,loungeInterior}=await import('/src/loungeFloor.js')
    const loungeWalk=[[2.565,1.37],[2.565,-.631],[2.56,-3.69],[2.55,-6.289],[2.55,-7.52],[1.218,-7.52],
      [.219,-6.31],[-.864,-8.594],[-.71,-9.77],[.96,-9.548],[.15,-7.146],[-.78,-5.277],[.429,-4.032],[.236,-2.538]]
    check('70–72: from street',origin,lp(...loungeWalk[0]))
    for(let i=1;i<loungeWalk.length;i++)check('70–72: walk '+i,lp(...loungeWalk[i-1]),lp(...loungeWalk[i]))
    check('70–72: down stairs',lp(...loungeWalk.at(-1)),lp(...loungeWalk[0]))
    const loungeFade=Array.from({length:25},(_,i)=>loungeInterior(...lp(2.565,-i*.1)))
    if(loungeFade[0]!==0||loungeFade.at(-1)!==1||loungeFade.some((a,i)=>i&&a<loungeFade[i-1]))throw Error('70–72 doorway')
    if(route.inside(...lp(-.866,-11.5))||route.inside(...lp(-2.644,-6.381)))throw Error('Stage or bar reachable')
    const {charlotteFloor,charlotteInterior,charlottePoint}=await import('/src/charlotteFloor.js')
    const cc=[[0,3],[0,-1.94],[1.18,-3.82],[-.442,-4.268],[.334,-4.57],[.15,-9.12],[.344,-8.11],[1.752,-4.463],[2.408,-9.374],[2.917,-9.369],[.27,-10.675],[.344,-6.694]]
    for(const [i,[u,v]] of cc.entries()){
      const a=charlottePoint(u,v),b=charlottePoint(...cc[(i+3)%cc.length])
      check('Cadena in '+i,[57.82,-2.26],a)
      check('Cadena out '+i,a,[57.82,-2.26])
      check('Cadena span '+i,b,a)
    }
    const cadenaFade=Array.from({length:38},(_,i)=>charlotteInterior(...charlottePoint(0,.8-i*.083)))
    if(cadenaFade[0]!==0||cadenaFade.at(-1)!==1||cadenaFade.some((a,i)=>i&&a<cadenaFade[i-1])||charlotteInterior(63,-7.1)||charlotteFloor(63,-7.1)!==null)throw Error('Cadena boundaries')
    const {framptonsInterior,bankDoor}=await import('/src/framptonsFloor.js')
    const bank=[[99,17],[105.5,19.667],[108.829,19.348],bankDoor(0,-1.2),[108.74,15.73],
      [110.785,13.615],[106.23459,13.87298],[103.197,12.706],[104.093,10.153]]
    for(let i=1;i<bank.length;i++){
      check('Framptons in '+i,bank[i-1],bank[i])
      check('Framptons out '+i,bank[i],bank[i-1])
    }
    const bankFade=Array.from({length:23},(_,i)=>framptonsInterior(...bankDoor(0,.82-i*.1)))
    if(bankFade[0]!==0||bankFade.at(-1)!==1||bankFade.some((a,i)=>i&&a<bankFade[i-1]))throw Error('Bank entrance')
    const pink=[[40.12,21.14],[49,21.366],[53.81,22.03],[64,23.725],[71.47,24.65],
      [78.375,26.853],[82.1,28.33],[84.112,23.91],[84.643,19.38],[85.49,15.344],[86,7.83]]
    for(let i=1;i<pink.length;i++){
      check('Pink Alley east '+i,pink[i-1],pink[i])
      check('Pink Alley west '+i,pink[i],pink[i-1])
    }
    check('Church from spring',[89,5.2],[105.41,20.547])
    check('Nevill return',[105.41,20.547],[84.112,23.91])
    check('Catherine Hills to Market Street',[47.45,21.882],[52.74,35.66])
    check('Market Street to Pink Alley',[52.74,35.66],[84.112,23.91])
    check('Bench aisle',[43.03,5.71],[41.63,12.456])
    const around=[origin,[8.3,19.81],[10.12,43.24],[8.458,60.06],[-16.57,66.8],[-27.174,72.253],
      [-41.41,60.41],[-41.1,44.5],[-78.475,43],[-79.32,13.12],[-46,16.6],[-28,17.3],[-9.69,4.2],[-32.5,6.5],origin]
    for(let i=1;i<around.length;i++)check('Circuit '+i,around[i-1],around[i])
    const terrace=[[-40.5,68.3],[-41.4,72.3],[-48.4,76.25],[-57,76.2],[-59.35,68.8],[-67.5,75.5],[-78,70.1],[-78.475,43]]
    for(let i=1;i<terrace.length;i++){
      check('Deck outward '+i,terrace[i-1],terrace[i])
      check('Deck return '+i,terrace[i],terrace[i-1])
    }
    // Walk all the way onto each landing and return through the foot
    // of the stair. Both doors should stop a sustained forward input.
    for(const [name,from,to,level,dx,dz] of [
      ['Private stair',[-10.295,66.815],[-10.287,62.835],.852,-.021,-.057],
      ['Corn Exchange landing',[-42.16,48.134],[-33.17,47.656],.23,.061,0]
    ]){
      if(!route.inside(...to)||Math.abs(ground(...to)-level)>.01)throw Error(name+' missing or blocked')
      check(name,from,to)
      check(name+' down',to,from)
      const p={x:to[0],z:to[1]}
      for(let j=0;j<22;j++)route.move(p,dx,dz)
      if(Math.hypot(p.x-to[0],p.z-to[1])>.263)throw Error(name+' door is open')
    }
    const canvas=document.createElement('canvas')
    canvas.width=1031;canvas.height=561
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#122932';ctx.fillRect(0,0,canvas.width,canvas.height)
    const jumps=new Map()
    for(let i=0;i<canvas.width;i++)for(let j=0;j<canvas.height;j++){
      const x=i/5-88,z=j/5-29
      if(!route.inside(x,z))continue
      const y=ground(x,z)
      const cliff=[[.2,0],[0,.2],[-.2,0],[0,-.2]].some(([a,b])=>route.inside(x+a,z+b)&&Math.abs(ground(x+a,z+b)-y)>.209)
      if(cliff)jumps.set(Math.round(x/2)*2+','+Math.round(z/2)*2,[+x.toFixed(1),+z.toFixed(1)])
      ctx.fillStyle=cliff?'#ff2020':'hsl('+Math.floor(161-y*46)+'deg 48% '+Math.floor(57+y*8)+'%)'
      ctx.fillRect(i,j,1,1)
    }
    const curve=route({x:origin[0],z:origin[1]},{x:-16.5,z:66.8})
    ctx.beginPath();ctx.strokeStyle='#fffef5';ctx.lineWidth=1.9
    ctx.moveTo((origin[0]+88)*5,(origin[1]+29)*5)
    for(const {x,z} of curve)ctx.lineTo((x+88)*5,(z+29)*5)
    ctx.stroke()
    return {area:route.area,raster,jumps:[...jumps.values()],paths,map:canvas.toDataURL(),curve}
  })
  mkdirSync('screenshots',{recursive:true})
  writeFileSync('screenshots/access.png',Buffer.from(res.map.split(',')[1],'base64'))
  console.log('Grid',res.area+'m² in '+res.raster+'ms','discontinuities',res.jumps)
  console.table(res.paths)
  console.log('Pub route',res.curve.map(p=>[+p.x.toFixed(2),+p.z.toFixed(2)]))
  assert(res.paths.every(p=>p.ok))
  assert.equal(res.jumps.length,0)
}finally{await browser.close();await server.close()}
