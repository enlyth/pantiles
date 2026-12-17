// Visual reconstruction of Polar Dance from the Lower Walk view.
// Each section is [x, height, z, radius in profile, optional half-depth].
import * as T from 'three'
import {tex,buffers,group,mesh,place,random,cos,sin,PI} from './core.js'
import {slabRoof} from './masonry.js'
import {upper,hit} from './ground.js'

export function polarDance(parent){
  const x=-45.55,z=9.34,g=place(parent,group(),x,upper(x),z)
  g.name='Polar Dance'
  const stone=new T.MeshStandardMaterial({color:0x616966,roughness:.83})
  slabRoof(g,stone,[[-1.34,-.32],[-.9,-.54],[.9,-.54],[1.34,-.32],[1.34,.32],[.9,.54],[-.9,.54],[-1.34,.32]],-.04,.794)
  hit(x,z,2.68,1.08)
  const statue=place(g,group(),0,.746,0)
  const patina=new T.MeshStandardMaterial({color:0x707b7a,roughness:.71,metalness:.29})
  const bronze=new T.MeshStandardMaterial({color:0x515550,roughness:.56,metalness:.36})
  for(const m of [bronze,patina]){
    m.normalMap=tex('gravelly_sand_nor_gl.webp',false)
    m.normalScale.setScalar(m===patina?1.18:.64)
  }
  const rand=random(785)
  // Keep each ring normal to the silhouette, with small variations for the
  // irregular surface and the ridges left by the sculptor's modelling tool.
  function cast(m,sections,n=10){
    const pos=[],idx=[],uv=[],colors=[]
    const path=new T.CatmullRomCurve3(sections.map(([x,y,z])=>new T.Vector3(x,y,z)))
    const count=(sections.length-1)*3
    for(let i=0;i<=count;i++){
      const t=i/count,p=path.getPoint(t),d=path.getTangent(t)
      const a=new T.Vector3(-d.y,d.x,0).normalize(),b=new T.Vector3().crossVectors(d,a)
      const k=Math.min(sections.length-2,Math.floor(i/3)),u=i/3-k
      const [,,,r,w=r]=sections[k],[,,,R,W=R]=sections[k+1]
      for(let j=0;j<n;j++){
        const angle=(j+.17*sin(i+j))*2*PI/n,rough=1+(rand()-.5)*(m===patina?.123:.056)
        const v=p.clone().addScaledVector(a,cos(angle)*(r+(R-r)*u)*rough)
          .addScaledVector(b,sin(angle)*(w+(W-w)*u)*rough)
        pos.push(v.x,v.y,v.z);uv.push((v.x+.6*v.z)*.57,(v.y-.49*v.z)*.57)
        const shade=.79+.34*rand()+.11*sin(i+j)
        colors.push(shade*.96,shade,shade*.99)
        if(i){
          const l=i*n+j,h=i*n+(j+1)%n
          idx.push(l-n,h-n,l,l,h-n,h)
        }
      }
    }
    mesh(statue,buffers(pos,idx,uv,null,colors),m)
  }
  const bear=(s,n)=>cast(patina,s,n)
  bear([[-1.11,.876,0,0],[-.991,.862,0,.318],[-.77,.891,0,.461,.385],[-.54,.948,0,.476,.393],
    [-.217,.91,0,.424,.339],[.063,.91,0,.439,.412],[.387,.996,0,.456,.429],[.591,1.121,0,.371,.355],
    [.745,1.287,0,.301,.281],[.843,1.49,0,.259,.253],[.957,1.692,0,.244,.24],
    [1.034,1.83,0,.165,.173],[1.083,2.037,0,.105,.114],[1.105,2.085,0,0]],26)
  for(const s of [-1,1]){
    const f=s*.235,near=s<0
    const foot=near?-.449:-1.234
    bear([[-.604,1.249,f*.66,0],[-.604,1.021,f,.301,.192],[-.631,.814,f,.321,.209],
      [near?-.512:-.904,.594,f,.228,.169],[foot,.251,f,.128,.119],[foot,.092,f,.105,.123],
      [foot+.131,.062,f,.07,.123],[foot+.306,.032,f,0]],14)
    bear([[.394,1.332,f*.73,0],[.468,1.064,f,.244,.197],[.483,.803,f,.226,.173],
      [near?.765:.434,.514,f,.181,.144],[near?1.071:.445,near?.311:.101,f,.12,.127],
      [near?1.172:.575,near?.194:.063,f,.081,.13],[near?1.227:.791,near?.092:.029,f,0]],14)
    bear([[.796,1.486,.145*s,0],[.759,1.542,.22*s,.067],[.706,1.592,.225*s,0]])
    cast(bronze,[[.998,1.766,.184*s,0],[1.021,1.786,.174*s,.022],[1.038,1.811,.162*s,0]],6)
  }
  bear([[1.044,1.986,0,0],[1.102,2.036,0,.076,.109],[1.113,2.1,0,0]])
  // The raised knee supports the wrist. The other leg folds round the
  // shoulder, with its shin almost entirely hidden from the Upper Walk.
  const dancer=s=>cast(bronze,s,14)
  dancer([[.212,1.288,0,0],[.196,1.468,0,.205,.155],[.214,1.675,0,.166,.137],
    [.217,1.886,0,.218,.161],[.224,2.013,0,.236,.135],[.225,2.072,0,.107,.097],
    [.216,2.16,0,.069],[.212,2.227,0,0]])
  dancer([[.173,2.123,0,0],[.176,2.189,0,.114,.112],[.195,2.296,0,.136,.123],[.186,2.374,0,.089,.092],[.176,2.407,0,0]])
  dancer([[.261,2.151,-.071,0],[.272,2.196,-.077,.061],[.261,2.273,-.073,.087],[.24,2.347,-.056,0]])
  dancer([[.311,2.24,-.127,0],[.321,2.258,-.128,.022],[.312,2.301,-.126,0]])
  dancer([[.327,2.291,-.072,0],[.307,2.295,-.106,.014],[.278,2.304,-.141,0]])
  dancer([[.305,2.217,-.082,0],[.301,2.22,-.117,.012],[.274,2.215,-.14,0]])
  dancer([[.155,2.192,-.099,0],[.158,2.238,-.12,.026],[.17,2.26,-.112,0]])
  dancer([[.217,1.481,-.031,.127],[.401,1.509,-.168,.125],[.604,1.579,-.268,.093],
    [.6,1.531,-.151,.078],[.593,1.41,.02,.072],[.454,1.377,.12,0]])
  dancer([[.215,1.464,.028,.132],[.014,1.532,.046,.144],[-.139,1.659,.049,.114],[-.337,1.834,.025,.077],
    [-.392,1.695,.042,.089],[-.498,1.461,.066,.048],[-.571,1.403,.061,.052],[-.601,1.361,.052,0]])
  dancer([[.304,1.958,0,.106],[.451,2.052,.002,.079],[.662,2.175,.011,.056],
    [.791,2.287,.024,.058],[.859,2.39,.048,.033],[.872,2.465,.045,.046,.019],[.861,2.57,.017,.021],[.854,2.593,.017,0]])
  dancer([[.132,1.987,-.018,.091],[-.038,1.968,-.037,.071],[-.238,1.924,-.021,.051],
    [-.382,1.899,.005,.048],[-.533,1.887,.003,.031],[-.592,1.904,.002,.044,.022],[-.682,2.003,-.017,.023],[-.698,2.029,-.017,0]])
}
