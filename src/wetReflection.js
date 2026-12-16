// A short view-space trace supplements the district panorama. Only pixels on
// exposed wet paving carry a mask. Rejected rays keep the off-screen lighting.
export const wetReflection=`
uniform float rain;
uniform vec3 vertical;
vec2 projectPoint(vec3 p){
  return vec2(.5)-.5*p.xy/(p.z*cone);
}
vec3 dampReflection(vec3 base,float mask,float z){
  vec3 p=vec3((v*2.-1.)*cone,-1.)*z;
  vec3 normal=vertical;
  // Resolve the crossfall from the nearer neighbouring depths. A vertical
  // edge, chair leg or riser must not change the slope of a puddle.
  vec2 dx=vec2(pixel.x*2.,0.),dy=vec2(0.,pixel.y*2.);
  vec3 a=p-eye(v-dx),b=eye(v+dx)-p,c=p-eye(v-dy),d=eye(v+dy)-p;
  vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
  float alignment=dot(n,vertical);
  if(alignment>.976)normal=normalize(mix(vertical,n,.78));
  vec3 ref=reflect(normalize(p),normal);
  float facing=dot(ref,normal);
  if(facing<.069)return base;
  // Exponentially increasing steps for the distant façades followed by a
  // bracketed search down to a few centimetres for nearby feet and posts.
  vec3 q=p+normal*.019;
  float lo=0.,hi=.132;
  for(int i=0;i<22;i++){
    vec3 x=q+ref*hi;
    if(x.z>-.11)break;
    vec2 uv=projectPoint(x);
    float edge=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
    if(edge<.001)break;
    float behind=-x.z-depth(uv);
    if(behind>0.){
      for(int k=0;k<5;k++){
        float m=.5*(lo+hi);
        vec3 y=q+ref*m;
        if(-y.z>depth(projectPoint(y)))hi=m;
        else lo=m;
      }
      x=q+ref*hi;uv=projectPoint(x);
      float error=-x.z-depth(uv);
      float weight=(1.-smoothstep(.12,.35+hi*.072,error))*smoothstep(.01,.115,edge);
      weight*=smoothstep(.01,.21,hi)*(1.-smoothstep(15.,28.,hi));
      vec4 hit=texture2D(sceneMap,uv);
      weight*=smoothstep(.66,.99,hit.a);
      if(weight<.01)return base;
      float f=.034+.76*pow(1.-min(facing,1.),5.);
      vec2 blur=pixel*(1.+(1.-mask)*5.)*(.65+min(1.,.14*hi));
      vec3 reflected=hit.rgb*.24+.19*(texture2D(sceneMap,uv+blur).rgb+texture2D(sceneMap,uv-blur).rgb+
                       texture2D(sceneMap,uv+vec2(blur.x,-blur.y)).rgb+texture2D(sceneMap,uv-vec2(blur.x,-blur.y)).rgb);
      return mix(base,min(vec3(3.),reflected),weight*min(.82,mask*f*1.65));
    }
    lo=hi;hi=hi*1.24+.079;
    if(hi>32.)break;
  }
  return base;
}
`
