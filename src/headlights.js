import {Vector4} from 'three'

// The two closest passing vehicles. The beam shares the material's
// existing world position and normal, without another shadow pass.
export const beamUniforms={
  dipOrigin:{value:[new Vector4(0,0,0,0),new Vector4(0,0,0,0)]},
  dipAxis:{value:[new Vector4(),new Vector4()]}
}
export const beamDeclarations=`
uniform vec4 dipOrigin[2],dipAxis[2];
`
export const beamShader=`
  if(dipOrigin[0].w>0.){
    for(int i=0;i<2;++i){
      vec3 delta=wp-dipOrigin[i].xyz;
      vec3 axis=dipAxis[i].xyz;
      float along=dot(delta.xz,axis.xz);
      if(dipOrigin[i].w>0. && along>0. && along<22.){
        float side=abs(dot(delta.xz,vec2(-axis.z,axis.x)));
        float height=delta.y-axis.y*along;
        float beam=1.-smoothstep(.16+.14*along,.58+.55*along,abs(side-.67));
        float dipped=1.-smoothstep(-.045*along,.31+.103*along,height);
        float reach=smoothstep(0.,1.6,along)*(1.-smoothstep(10.,22.,along));
        float facing=max(0.,-dot(wn,delta)*inversesqrt(dot(delta,delta)+.02));
        practical+=vec3(1.,.9,.7)*dipOrigin[i].w*beam*dipped*reach*
          (.28+facing)/(1.+.034*along*along);
      }
    }
  }
`
