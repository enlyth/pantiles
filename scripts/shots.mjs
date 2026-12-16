import { chromium } from 'playwright'
import {cameraPoint,shopYaw} from '../src/camerasFloor.js'
import {shopPoint} from '../src/mottramFloor.js'
import {mkdirSync} from 'node:fs'
mkdirSync('screenshots',{recursive:true})
const browser=await chromium.launch({channel:'chromium',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const pg=await browser.newPage({viewport:{width:+process.env.W||1280,height:+process.env.H||760}})
pg.on('console',msg=>console.log(msg.type(),msg.text().slice(0,400)))
pg.on('pageerror',err=>console.log('ERR',err))
pg.on('response',res=>{if(res.status()>=400)console.log(res.url(),res.status())})
const start=Date.now()
await pg.goto(process.env.URL||'http://localhost:5190/')
await pg.waitForFunction(()=>window.pantiles!=null,{},{timeout:65000})
console.log('startup',Date.now()-start)
await pg.waitForTimeout(650)
console.log(await pg.evaluate(()=>{const {renderer}=pantiles,g=renderer.getContext();return [g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),renderer.info.render,renderer.info.memory]}))
function cookshop(u,v,a,b,pitch){
  const [x,z]=shopPoint(u,v),[X,Z]=shopPoint(a,b)
  return [x,z,Math.atan2(z-Z,X-x),pitch]
}
const photoShop=(u,v,a,pitch)=>[...cameraPoint(u,v),a+shopYaw,pitch]
const views={
  lookout:[68.95,2.87,2.83,.145],moon:[46.26,.882,3.005,.28],mewsnight:[4.398,66.68,3.094,.096],
  marketlight:[27.31,1.754,-.67,.098],nightwalk:[19.31,.621,3.054,.17],
  treg:[9.93,-7.25,1.584,.056],pantilescafe:[14.6,-7.81,1.615,.027],
  wine:[18.36,-7.67,1.604,.054],winewalk:[14.97,-1.24,1.119,.07],
  deli:[22.984,-7.91,1.533,.054],hattonswide:[19.482,1.667,1.128,.104],
  screens:[26.924,-1.943,2.551,.063],arcadewest:[28.835,-8.72,3.122,-.056],
  arcadewine:[11.59,-8.761,.155,-.012],hattonsfront:[24.71,-1.67,1.93,.108],
  hattonsin:[23.2,-15.46,1.705,-.1],hattonsexit:[23.14,-13.69,-1.616,-.08],
  bride:[34.32,-7.57,1.534,-.037],cakeshed:[38.82,-7.85,1.558,-.068],
  tchar:[56.97,-6.134,1.244,.048],tspa:[51.054,-7.065,1.535,.068],
  ragged:[10.16,-7.92,1.571,.058],baker:[36.088,-8.482,.468,.073],
  n22:photoShop(.15,2.695,1.631,.049),photoentry:photoShop(-.027,-1.779,1.558,-.053),
  cameras:photoShop(-.077,-3.525,1.571,-.06),lenses:photoShop(-.934,-4.653,2.543,-.704),
  photoexit:photoShop(-.08,-3.813,-1.549,-.108),photos:photoShop(-.033,-7.033,1.64,-.016),
  n37:cookshop(-1.5,3.24,.388,-.138,.018),n33:cookshop(-13.22,4.797,-12.402,0,.092),
  mottram:cookshop(.055,-1.17,.339,-4.457,-.069),pans:cookshop(.113,-1.464,-1.182,-2.812,-.139),
  checkout:cookshop(-1.876,-4.678,.339,-5.516,-.105),cooksteps:cookshop(-3.391,-3.781,-6.869,-3.14,-.16),
  mugs:cookshop(-6.77,-3.31,-7.625,-6.023,-.128),cookware:cookshop(-9.793,-3.474,-14.777,-2.898,-.044),
  copper:cookshop(-13.57,-4.748,-11.442,-1.223,-.035),motexit:cookshop(.199,-2.21,-.197,0,-.079),
  frantsills:[24.485,76.844,.607,.237],motfascia:[28.948,3.222,3.026,-.064],
  manordoor:[8.855,56.128,2.586,.229],collared:[79.781,4.241,4.819,.044],
  mortar:[11.425,40.326,-.384,.11],brickgraze:[11.917,41.292,-1.219,.11],
  hallwall:[11.47,46.524,.633,.115],gablebrick:[36.314,16.95,2.87,.123],
  sidemews:[-4.13,68.66,-.891,.139],pinkbrick:[63.312,23.329,1.358,.153],
  brickstep:[5.156,69.04,-1.702,.204],fern:[-3.13,69.79,-1.116,.043],
  pubentry:[-15.7,66.826,3.144,-.084],vestibule:[-17.715,66.828,3.124,-.032],
  bar:[-20.55,67.93,2.85,-.085],pumps:[-23.708,68.795,1.426,-.042],
  snug:[-27.68,64.68,-2.66,-.081],hearth:[-27.31,68.62,3.177,-.189],
  fire:[-28.124,68.823,2.906,-.459],parlour:[-31.012,66.553,3.032,-.112],
  gardenout:[-31.18,67.03,-1.52,-.174],gardenin:[-31.184,70.147,1.557,.044],
  lounge:[-27.204,66.048,2.471,-.104],barback:[-28.515,66.175,-.228,-.166],
  beergarden:[-35.973,64.03,-.92,.06],nevillemap:[99,17,-.72,.14],
  garden:[-40.47,66.21,.132,.112],annexe:[-38.77,69.92,.68,.108],gardenseat:[-37.48,62.855,-.713,.024],
  gardenlane:[-32.05,71.49,3.14,.041],gardendoor:[-35.96,71.75,.825,.092],
  auction:[-57,76.2,1.85,.106],auctionsteps:[-41.5,66.1,-1.56,.104],auctionramp:[-78,70.1,-.326,.078],
  dukehead:[48.07,-.04,-1.92,.175],table:[39.58,8.32,-.35,-.17],endseat:[40.03,16.31,.38,-.14],
  shelf:[43.25,3.12,-1.4,.01],dukeview:[39.51,1.83,-.86,.231],
  ruins:[-47.19,17.03,-1.422,.03],gap:[-18.45,19.35,-1.37,.068],slit:[50.23,21.79,1.41,.014],
  vintry:[83.97,23.97,2.452,.06],pink:[86.758,11.381,-1.834,.087],
  pinkup:[82.901,27.886,1.313,.196],nameplate:[86.616,13.896,2.757,-.558],
  office:[72.042,24.226,-.698,.25],cellars:[53.072,36.714,-2.025,.049],
  dukeBack:[49.032,22.271,2.574,.188],laneBack:[61.34,24.987,.636,.105],
  pinkbend:[80.608,26.787,2.919,.114],doorstep:[84.656,21.492,-3.095,-.17],
  entrance5:[86.296,14.133,-1.49,.274],alleyEnd:[76.375,25.55,-1.684,.086],
  no21:[47.55,19.862,-1.754,.176],jewels:[47.041,22.324,-1.855,-.146],sign21:[51.55,21.775,-2.547,.328],
  hills:[50.442,22.363,-1.094,.077],marketlane:[53.328,26.334,-1.586,.078],
  stalls:[58.741,23.19,-.988,.093],turnout:[52.931,32.482,1.174,.067],
  bouquet:[59.302,27.455,-1.998,-.139],van:[52.74,35.66,-1.424,.046],marketrun:[52.96,28.273,-1.602,.019],
  flowercart:[51.53,35.233,-1.01,-.348],side21:[53.7,32.41,2.36,.26],pottery:[-80.978576,37.392248,2.25846,-.305015],
  hedge:[-41.58,75.57,-1.39,-.34],marketcourt:[65.9,29.727,-2.483,-.006],
  vintryRear:[76.445,26.351,1.456,.139],backdoor:[68.463,25.424,1.724,.026],
  back13:[59.944,24.904,1.94,.236],rear15:[53.584,23.4,1.808,.107],
  westPink:[51.154,22.31,2.701,.096],eastPink:[42.61,21.448,.098,.074],
  forecourt:[59.32,24.67,-1.35,.055],yard:[82.57,26.23,-.134,.073],porch:[86.91,15.22,-2.768,.133],
  close:[107.16,18.92,-1.05,.01],pavement:[104.67,21.77,-.471,-.271],endroad:[25.9,76.31,.03,-.063],
  approach:[20.22,75.93,.197,.117],frantwall:[24.59,75.51,1.057,.07],
  nevill:[103.67,20.57,-.705,.242],
  carpets:[11.211,20.501,-1.583,.042],gallery:[16.79,20.368,-1.545,.037],rugdoor:[13.594,20.93,-1.712,.163],
  fwall:[17.95,3.15,.88,.12],wall:[32.32,2.68,1.17,-.14],linden:[-78.95,1.12,-2.87,-.3],
  drain:[25,2.7,.21,-.66],root:[42,-2.98,-.9,-.45],railing:[-20.41,13.12,2.76,.09],
  stairdeck:[-39.41,5.22,-.245,.01],doors:[-37.54,48.97,.26,.12],rug:[10.02,20.46,-1.16,.089],
  cellar:[-3.68,18.91,.606,.065],tap:[.62,13.85,-.654,.043],pool:[1.51,21.23,1.065,.062],
  terrace:[5.22,22.027,1.079,.107],landing:[8.734,17.75,-1.636,.084],lower12:[7.15,20.59,-.117,.12],
  arrived:[-4.566,66.96,3.126,.14],gable:[-2.388,64.481,-1.739,.266],frant:[11.56,75.01,-.047,.153],
  coach:[8.861,64.231,-2.398,.098],eridgeside:[-2.58,71.546,.41,.191],sidestreet:[-13.911,72.823,3.187,.168],
  rear:[-42.33,47.06,-.11,.162],drive:[-43.719,52.667,1.425,.086],sussexside:[-37.23,70.882,.124,.163],
  back:[-9,71.36,.244,.014],meadow:[-12.852,71.993,-.054,.091],passagetop:[9.981,46.528,1.634,.189],
  arch:[7.3,19.233,-1.54,.079],tunnel:[7.11,22.7,-1.464,.062],bend:[7.78,31.6,-1.27,.074],
  court:[10.19,39.19,-1.504,.183],under:[8.746,51.33,-1.711,.036],gate:[8.344,59.2,-1.924,.099],
  sussex:[-3.5,67.41,3.176,.108],inn:[-8.7,71.63,2.727,.16],patio:[-12.49,66.74,3.16,.108],
  mews:[6.01,65.47,-2.886,.136],stables:[-25.1,73.04,-.214,.101],eridge:[-3.6,71.75,.431,.227],
  return:[-39.39,59.55,1.307,.087],lanehead:[-57.3,43.13,.021,.096],gentle:[-81.8,5.4,-1.207,.13],
  market:[1.73,18.68,-1.293,.24],reverse:[8.31,31.47,1.616,.009],
  entrance:[68.95,2.87,2.83,.145],bandstand:[-26.43,.1,4.02,.15],lane:[-2.6,15.2,3.78,.21],
  arcade:[18,-8.5,-.19,.06],fish:[28.3,2.6,-.92,.13],clock:[61.24,-2.32,2.72,.25],
  bath:[83.85,4.02,-.015,.2],stage:[-32.5,6.4,1.5,.07],west:[-74,3,3.0,.12],
  spring:[89,3.5,-.3,.18],alley:[52,23.5,.03,.13],post:[17,1.9,3.1,.18],
  road:[-64,14,.09,.16],church:[94,12,-.72,.14],stair:[-9,7,1.45,.2],
  corner:[6,-2.85,.11,.16],passage:[-20.19,-6.45,1.642,.09],flat:[71.45,-5.48,1.423,.063],
  woods:[85.525,-6.839,1.274,.019],stairs:[-20.87,-14.906,1.77,-.055],bathsteps:[72.05,4.08,1.3,.237],
  duke:[38.4,4.1,-.771,.19],pubside:[38.79,10.72,-.15,.04],dukeend:[39.52,19.84,1.11,.12],duquet:[49,1.42,-2.84,.05],hotel:[-23,1.8,2.23,.31]
}
if(process.env.LIGHT)await pg.evaluate(t=>pantiles.setTime(t),process.env.LIGHT)
if(process.env.CLEAN)await pg.keyboard.press('u')
for(let key of (process.argv.length>2?process.argv.slice(2):Object.keys(views))){
  let a=views[key]
  if(a)await pg.evaluate(v=>{pantiles.view(...v);pantiles.draw()},a)
  await pg.waitForTimeout(process.env.CLEAN?420:135)
  await pg.screenshot({path:'screenshots/'+(process.env.PREFIX||'')+key+'.jpg',quality:94,timeout:25000})
  console.log(key,Date.now()-start)
}
}finally{await browser.close()}
