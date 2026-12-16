import { chromium } from 'playwright'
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
const views={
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
  corner:[6,-2.85,.11,.16],passage:[-16.1,-8,1.57,.25],hotel:[-23,1.8,2.23,.31]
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
