import * as T from 'three'
import {group,place,box,mesh,paint} from './core.js'
import {padded} from './camerasStock.js'
import {label,photoPaper} from './camerasGraphics.js'
import {registerAction} from './actions.js'
import {rememberPostcard} from './postcard.js'

// A sample printer on the sill, underneath the tripod's ring light.
// Feed the whole sheet through a real slot so the picture never stretches.
export function printStation(shop,tripod){
  const x=-2.91,y=.539,z=-.23
  const base=place(shop,group(),x,y,z)
  const navy=paint(0x192337,.41),silver=paint(0xc3bca7,.34,.53)
  padded(base,navy,0,.18,0,.605,.35,.216)
  padded(base,silver,0,.187,.094,.586,.316,.034)
  padded(base,navy,0,.189,.113,.563,.294,.017)
  label(base,'POSTCARDS',0,.249,.123,.479,.067,null,'#ffefc2','bold','Georgia')
  label(base,'Pantiles Cameras',0,.185,.123,.382,.041,null,'#eee6de','italic','Georgia')
  for(const side of [-1,1]){
    box(base,silver,side*.144,.102,.124,.191,.004,.004)
    box(base,navy,side*.215,.013,0,.082,.026,.166)
    box(base,silver,0,.357,side*.018,.51,.015,.015)
  }
  box(base,0x121419,0,.355,0,.501,.009,.018)

  const model=group(),sheet=place(model,group(),x,y,z)
  const led=new T.MeshBasicMaterial({color:0x68efa6})
  box(model,led,x,y+.102,z+.124,.042,.014,.006)
  box(sheet,0xfffae8,0,.166,0,.449,.354,.004)
  const picture=mesh(sheet,new T.PlaneGeometry(.421,.287),photoPaper(0).clone(),0,.185,.0025)
  label(sheet,'The Pantiles   ·   Royal Tunbridge Wells',0,.019,.003,.397,.03,null,'#39302d','italic','Georgia')
  const ring=place(model,group(),...tripod.position.toArray(),tripod.rotation.y)
  const pulse=new T.MeshBasicMaterial({color:0xfff8da,transparent:true,opacity:0,
    blending:T.AdditiveBlending,depthWrite:false})
  mesh(ring,new T.TorusGeometry(.229,.024,8,40),pulse,0,.976,.15)

  const smooth=T.MathUtils.smoothstep
  let index=0,clock=0,feeding=false
  sheet.position.y=y+.354
  registerAction(shop,{
    map:['Print a postcard',64.234,-6.548,1.44478,-.245,'Pantiles Cameras'],
    // Keep the prompt under the lens, clear of the finished photograph.
    point:[-2.58,1.42,-.32],front:[0,0,1],radius:.74,reach:3.2,
    label:'Print a postcard',model,
    use({play}){
      clock=0;feeding=false
      led.color.set(0xffaf32)
      play('shutter')
    },
    update(dt,{reduce,play,notice}){
      clock=reduce?2:clock+dt
      pulse.opacity=2.8*smooth(clock,0,.12)*(1-smooth(clock,.12,.45))
      // Retrieve the display copy before feeding the next view of the town.
      if(clock<.48)sheet.position.y=y+.354*(1-smooth(clock,.06,.48))
      else{
        if(!feeding){
          feeding=true
          picture.material.map=photoPaper(++index).map
          play('print')
        }
        sheet.position.y=y+.354*smooth(clock,.54,1.68)
      }
      if(clock<1.68)return true
      led.color.set(0x68efa6)
      rememberPostcard(picture.material.map)
      notice('Postcard ready · Map → Activities')
      return false
    }
  })
}
