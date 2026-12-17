// Project new detailing in metres onto the original UV islands. This keeps
// seams and lenses on the actual curved panels without extra draw calls.
import sharp from 'sharp'
import {vehicleDimensions} from '../src/vehicleDimensions.js'
const black='#101318',chrome='#b6c2ce'
function path(d,fill='none',stroke=black,width=.009){
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`
}
function mirror(d){return d+'<g transform="scale(-1,1)">'+d+'</g>'}
function rect(x,y,w,h,r,color){
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`
}
function repeat(n,make){return Array.from({length:n},(_,i)=>make(i)).join('')}
const lens='url(#lens)'
function rear(w,h,y,top,bottom){
  const end=y+h,edge=w-.123
  const glass=path(`M-${w} ${y} Q0 ${y-.044} ${w} ${y} L${edge} ${end} H-${edge}Z`,'#19222c',black,.021)
  return glass+repeat(8,i=>rect(-edge,y+h*(i+1)/10,2*edge,.004,.001,'#384147'))+
    rect(-.206,end-.041,.412,.024,.01,'#ac0812')+
    path(`M.06 ${y+.03}L-.404 ${y+.054} M.025 ${y+.026}L-.143 ${y+.05}`, 'none',black,.022)+
    mirror(path(`M${w} ${y}L${w-.031} ${top}L${w-.088} ${bottom+.07}Q${w-.102} ${bottom} ${w-.17} ${bottom}H0`))
}
const work={
  'burgundy-hatchback-car':{
    wheels:[-1.405,1.172,.319,.249],
    side:path('M-.237 1.02L-.215 .33Q-.13 .278 -.08 .278H.725L.766 .725L.742 1.016 M-.215 .278H-.942Q-.998 .278 -1 .354L-1.036 .567L-1.18 .712L-1.209 1.149L-1 1.395 M-.215 .28H-.048'),
    back:rear(.69,.336,1.019,.96,.582)+mirror(
      path('M.304 .987 L.815 1.011 .81 .898 .682 .842 .413 .882Z',lens,'#4c0c13',.014)+
      path('M.38 .959L.796 .981 .747 .948 .436 .923Z','#ff3940','#8b0a12',.007)+
      path('M.454 .899L.645 .873 .706 .884 .463 .921Z',chrome,'#551620',.006)+rect(.564,.415,.191,.029,.012,'#940615'))+
      path('M-.772 .333L-.62 .405H.62L.772 .333V.145H-.772Z','#22262a'),
    front:mirror(path('M.417 .728L.785 .798 .785 .756 .726 .672 .483 .642Z','#1f2d38',black,.008)+
      path('M.438 .712L.763 .772 .741 .746 .47 .692Z','#edf6ff',chrome,.006)+
      path('M.482 .667L.695 .695 .745 .732','none','#cfdce2',.014)+
      path('M.52 .42L.734 .452 .789 .349 .588 .358Z','#25313d')+
      path('M.59 .412L.708 .42','none','#bec6cd',.016))+
      repeat(5,i=>rect(-.308-i*.011,.612+i*.023,.616+i*.022,.009,.004,'#414951'))
  },
  'blue-hatchback-car':{
    wheels:[-1.3,1.138,.316,.212],
    side:path('M.691 1.015L.702 .381Q.703 .29 .62 .287H-.895L-.969 .539L-1.136 .719L-1.17 1.154 M-.337 1.021L-.301 .285'),
    back:rear(.636,.291,1.055,.94,.622)+mirror(
      path('M.392 1L.716 1.061 .739 .898 .576 .808 .46 .89Z',lens)+
      path('M.444 .983L.69 1.024 .672 .986 .463 .94Z','#ff3b41','#a70a12')+
      path('M.513 .908L.683 .927 .611 .879 .522 .88Z',chrome,'#662028')+rect(.54,.398,.153,.03,.014,'#98101a')),
    front:repeat(4,i=>rect(-.338,.313+i*.029,.676,.012,.004,'#282d33'))
  },
  'white-crossover-suv':{
    wheels:[-1.306,1.24,.36,.252],
    side:path('M.735 1.118L.777 .553Q.78 .493 .696 .494H-.862L-.936 .651L-1.163 .87L-1.189 1.27L-.968 1.475 M-.258 1.153L-.244 .497'),
    back:rear(.634,.276,1.181,1.02,.657)+mirror(
      path('M.26 1.082L.777 1.123 .743 1.013 .48 .976Z',lens,'#591220',.013)+
      path('M.395 1.06L.75 1.092 .72 1.054 .461 1.038Z','#fc2029','#83131e')+
      path('M.511 1.028L.716 1.04 .636 1.009 .508 1.003Z',chrome,'#51232a',.004)+rect(.537,.484,.186,.041,.012,'#960b18')),
    front:''
  },
  'white-delivery-van':{
    wheels:[-1.673,1.815,.373,.224],
    side:path('M.798 .377V2.094H1.252L1.741 1.291V.874L1.383 .563L1.336 .377Z M-1.345 .366V2.236H.715V.366Z','none','#454951',.012)+
      rect(-2.48,1.13,1.834,.049,.014,'#303033')+rect(-2.47,1.17,1.817,.012,.005,chrome),
    back:rect(-.008,.81,.016,1.545,.004,'#2b3036')+rect(-.205,2.273,.41,.054,.018,'#911426')+
      mirror(path('M0 2.243H.71Q.79 2.241 .79 2.18L.833 .823H0','none','#4e5157',.012)+
        rect(.783,.806,.137,.535,.023,'#520b14')+rect(.791,.938,.12,.361,.01,lens)+
        rect(.792,1.023,.12,.074,.004,chrome)+rect(.791,.818,.12,.094,.008,'#c4222b')+
        rect(.777,1.47,.067,.12,.008,'#45484e')+rect(.777,2.047,.067,.12,.008,'#45484e')),
    front:path('M-.811 1.398L.811 1.398 .724 2.024H-.724Z','#1b252d',black,.019)+
      mirror(path('M.508 .842L.539 1.014 .863 1.105 .82 .808Z','#5f6c7a','#252832',.016)+
        path('M.564 .973L.822 1.055 .783 .949 .596 .911Z',chrome,'#e5eff4',.012)+
        path('M.581 .889L.793 .912 .772 .866 .599 .872Z','#262931','#92949a',.01)+
        rect(.113,1.425,.565,.021,.009,black)+rect(.577,.50,.151,.061,.025,'#35383b'))
  }
}

async function projection(svg,w,h){
  const scale=400,width=Math.ceil(w*scale),height=Math.ceil(h*scale)
  const source=`<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="lens" x1="0" y1="0" x2="0" y2="1">
    <stop stop-color="#580612"/><stop offset=".68" stop-color="#d91421"/><stop offset="1" stop-color="#741025"/>
    </linearGradient></defs><g transform="translate(${width/2} ${height}) scale(400 -400)">${svg}</g></svg>`
  const rgba=await sharp(Buffer.from(source)).ensureAlpha().raw().toBuffer()
  return (x,y,data,k)=>{
    const j=4*(Math.floor(height-y*scale)*width+Math.floor(x*scale+width/2))
    const a=rgba[j+3]/255
    if(a)for(let c=0;c<3;c++)data[k+c]=data[k+c]*(1-a)+rgba[j+c]*a
  }
}

// Interpolate object space at each covered texel, including a small bleed
// outside island edges so the new paint survives bilinear filtering.
export async function finish(name,source,orm,pos,uv,indices){
  const [l,h,w]=vehicleDimensions[name]
  const {wheels:[back,front,hub,rim],...art}=work[name]
  const [side,tail,nose]=await Promise.all([projection(art.side,l+.02,h+.02),
    projection(art.back,w+.02,h+.02),projection(art.front,w+.02,h+.02)])
  const {data,info}=await sharp(source).removeAlpha().raw().toBuffer({resolveWithObject:true})
  const props=await sharp(orm).removeAlpha().raw().toBuffer()
  const n=info.width,valid=new Uint8Array(n*n)
  const van=name==='white-delivery-van',burgundy=name==='burgundy-hatchback-car'
  function draw(x,y,z,p){
    const k=p*3,a=Math.abs(z),r=data[k],g=data[k+1],b=data[k+2]
    const dx=x-(x<0?back:front),dy=y-hub,dist=Math.hypot(dx,dy)
    if(a>.31*w&&dist<rim){
      // Turn bright, featureless wheel centres into machined alloy faces.
      const angle=Math.atan2(dy,dx),f=dist/rim
      const bolt=Math.hypot(Math.sin(angle*2.5)*.18,f-.244)<.048
      const gray=(r+g+b)/3
      let m=14+.66*gray
      if(f<.314)m=bolt?25:f<.135?48:f<.157?194:108
      else if(f>.89)m=f>.93?37:148
      else if(van)m=f>.69?134:46
      else if(burgundy){
        const s=Math.abs(Math.sin(angle*5+.18*f))
        m=s<.26/f**.56?149+42*Math.cos(angle):s<.345/f**.56?66:32+14*Math.sin(f*134)
      }
      data[k]=m*.94;data[k+1]=m*.97;data[k+2]=m
      props[k+1]=101;props[k+2]=166
    }else{
      if(burgundy&&r>g+8&&r>b+4){
        data[k]=Math.min(230,r*1.19);data[k+1]=g*.69;data[k+2]=b*.78
      }
      if(a>.35*w)side(x,y,data,k)
      if(x<(van?-2.542:-.389*l))tail(z,y,data,k)
      const noseStart=van?(y>1.35?1.07:2.24):.388*l
      if(x>noseStart)nose(z,y,data,k)
      if(van&&x< -2.54&&a>.83&&y>.807&&y<1.35){
        const light=y>1.025&&y<1.091
        data[k]=light?207:167;data[k+1]=light?204:22;data[k+2]=light?198:33
      }
      if(van&&x< -2.54&&a>.8&&y>1.98&&y<2.17&&r>175){
        data[k]=r;data[k+1]=g;data[k+2]=b
      }
      // Darken the bright neutral sky baked into the source glazing.
      if(burgundy&&x>.84-1.8*(y-1.04)&&x<1.27&&y>1.008&&y<1.43){
        // Follow the rake of the pillars. A colour key alone confuses
        // reflected sky with highlights on the red paint.
        const edge=.741-.297*(y-1.02)-a
        const border=Math.min(edge,2*(1.425-y-.013*a*a),2*(y-1.009-.012*a*a))
        if(border>0){
          const blade=a>.047&&a<.616&&Math.abs(y-1.053-.018*a)<.005
          const seal=border<.014||y<1.04||blade
          data[k]=seal?12:27;data[k+1]=seal?14:36;data[k+2]=seal?16:44
          props[k+1]=seal?124:77;props[k+2]=58
        }
      }else if(y>1 && !van && !burgundy && x>0 && x<1.28 && a<.722 && r-b<10 && g<186){
        data[k]=r*.46;data[k+1]=g*.52;data[k+2]=b*.56
      }
      if(van&&x>1&&a<.815&&y>1.4&&y<2.025){
        props[k+1]=65;props[k+2]=66
      }
      if(y>hub*2){
        // Keep glazing dark under the HDR sky. Preserve the original metal
        // and paint variation while limiting the brightest specular patches.
        props[k+1]=Math.max(62,props[k+1]*.88)
        props[k+2]=Math.min(150,props[k+2])
      }
    }
    valid[p]=1
  }
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2]
    const u=uv[a*2]*n-.5,v=uv[a*2+1]*n-.5
    const s=uv[b*2]*n-.5,t=uv[b*2+1]*n-.5
    const m=uv[c*2]*n-.5,q=uv[c*2+1]*n-.5
    const det=(s-u)*(q-v)-(t-v)*(m-u)
    if(!det)continue
    const left=Math.ceil(Math.min(u,s,m)),right=Math.floor(Math.max(u,s,m))
    const bottom=Math.floor(Math.max(v,t,q))
    for(let j=Math.ceil(Math.min(v,t,q));j<=bottom;j++)for(let k=left;k<=right;k++){
      const B=((k-u)*(q-v)-(j-v)*(m-u))/det,C=((j-v)*(s-u)-(k-u)*(t-v))/det,A=1-B-C
      if(A<0||B<0||C<0)continue
      const axis=d=>(pos[a*3+d]*A+pos[b*3+d]*B+pos[c*3+d]*C)/65535
      draw((axis(2)-.5)*l,axis(1)*h,(.5-axis(0))*w,j*n+k)
    }
  }
  for(let i=1;i<=4;i++)for(let p=n+1;p<n*n-n-1;p++){
    if(valid[p])continue
    for(const a of [p-1,p+1,p-n,p+n])if(valid[a]===i){
      for(let c=0;c<3;c++){
        data[p*3+c]=data[a*3+c]
        props[p*3+c]=props[a*3+c]
      }
      valid[p]=i+1
      break
    }
  }
  const raw={width:n,height:n,channels:3}
  return {diffuse:sharp(data,{raw}),orm:sharp(props,{raw})}
}
