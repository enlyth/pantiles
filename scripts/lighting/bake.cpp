// c++ -O3 -std=c++17 scripts/lighting/bake.cpp -lembree4 -o bake
// Arguments: scene.bin light.raw [paths per sample] [pub|mottram|cameras|hattons]. The street
// field uses a 50cm lattice. Each interior pass samples
// every 12.5cm, with a second slab for light direction and local occlusion.
// For a new room, pass grid W H D X0 Y0 Z0 in place of the room name.
#include <embree4/rtcore.h>
#include <algorithm>
#include <atomic>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <fstream>
#include <thread>
#include <vector>
#include <chrono>
#include <cstdint>
#include <cstring>

struct V {
  float x,y,z;
  V operator*(float s) const {return {x*s,y*s,z*s};}
  V operator+(V a) const {return {x+a.x,y+a.y,z+a.z};}
  V operator-(V a) const {return {x-a.x,y-a.y,z-a.z};}
  float dot(V a) const {return a.x*x+a.y*y+a.z*z;}
  V unit() const {return *this*(1.f/sqrtf(std::max(1e-20f,dot(*this))));}
};
struct Tri { V a,b,c; float albedo; };
struct Lamp { V p; float intensity; };
struct Sample { float sky,day,evening,lamp; V direction; float access; };
struct Pixel { uint8_t sky,day,evening,lamp; };
int W=416,H=36,D=228;
bool interior=false;
V origin{};
constexpr float tau=6.28318530718f;
const V day=V{.51f,.765f,.43f}.unit(),evening=V{-.86f,.445f,-.247f}.unit();
RTCScene scene;
std::vector<Tri> faces;
std::vector<Lamp> lamps;
int spp=96;

inline RTCRay ray(V p,V dir,float dist){
  return {p.x,p.y,p.z,.009f,dir.x,dir.y,dir.z,0,dist,~0u,0,0};
}
bool visible(V p,V dir,float dist=70.f){
  RTCRay a=ray(p,dir,dist);
  rtcOccluded1(scene,&a);
  return a.tfar>=0;
}
struct Random {
  uint32_t state;
  float step(){
    state^=state<<13; state^=state>>17; state^=state<<5;
    return float(state)*2.32830643654e-10f;
  }
};
V sphere(float y,float phi){
  float r=sqrtf(std::max(0.f,1.f-y*y));
  return {r*cosf(phi),y,r*sinf(phi)};
}
Sample samplePoint(V origin,uint32_t index){
  Sample s{};
  Random r{(index+317u)*1140671485u};
  float shift=r.step(),angle=r.step()*tau;
  // Sun and sky are separate for the two solar positions. Evaluate up to two
  // diffuse interactions, including the reflected sun from paving and walls.
  for(int i=0;i<spp;i++){
    V p=origin,d=sphere(-1.f+2.f*(i+shift)/spp,angle+i*2.39996323f);
    float throughput=2.f/spp;
    for(int bounce=0;bounce<=2;bounce++){
      RTCRayHit h{};
      h.ray=ray(p,d,65.f);
      h.hit.geomID=RTC_INVALID_GEOMETRY_ID;
      rtcIntersect1(scene,&h);
      if(interior&&bounce==0)s.access+=std::min(1.f,h.ray.tfar/.9f)/spp;
      if(h.hit.geomID==RTC_INVALID_GEOMETRY_ID){
        if(d.y>=0)s.sky+=throughput*(.75f+.50f*d.y);
        break;
      }
      if(bounce==2)break;
      V n=V{h.hit.Ng_x,h.hit.Ng_y,h.hit.Ng_z}.unit();
      if(n.dot(d)>0)n=n*(-1.f);
      p=p+d*h.ray.tfar+n*.012f;
      throughput*=faces[h.hit.primID].albedo;
      if(n.dot(day)>0&&visible(p,day))s.day+=throughput*n.dot(day);
      if(n.dot(evening)>0&&visible(p,evening))s.evening+=throughput*n.dot(evening);
      // A uniform sphere offset by the normal gives cosine-weighted samples.
      d=(n+sphere(2.f*r.step()-1.f,r.step()*tau)).unit();
    }
  }
  // Warm luminaires. Shadow rays terminate just outside the lamp housing.
  for(const auto &l:lamps){
    V v=l.p-origin;
    float d2=v.dot(v);
    if(d2>54||d2>l.intensity*115)continue;
    float f=std::max(0.f,1.f-d2/54);
    float k=l.intensity/(.30f+d2)*f*f;
    // Nearby furniture should interrupt the cone from a small pendant.
    const float trim=interior?.196f:.41f;
    if(d2>trim*trim+.008f&&!visible(origin,v.unit(),sqrtf(d2)-trim))k*=interior?.045f:.065f;
    s.lamp+=k;
    if(interior)s.direction=s.direction+v.unit()*k;
  }
  return s;
}
int at(int x,int y,int z){return x+W*(y+H*z);}
V location(int x,int y,int z){
  if(interior)return V{x*.125f,y*.125f,z*.125f}+origin;
  return {x*.5f-92.f,y*.5f-1.8f,z*.5f-28.f};
}
int main(int argc,char **argv){
  if(argc<3)return 1;
  if(argc>3)spp=std::max(4,atoi(argv[3]));
  if(argc>4){
    interior=true;
    if(!strcmp(argv[4],"grid")&&argc==11){
      W=atoi(argv[5]);H=atoi(argv[6]);D=atoi(argv[7]);
      if(W<1||W>400||H<1||H>120||D<1||D>400)return 1;
      origin={(float)atof(argv[8]),(float)atof(argv[9]),(float)atof(argv[10])};
    }else if(!strcmp(argv[4],"pub")){
      W=152;H=44;D=96;origin={-34.5f,-1.25f,61.f};
    }else if(!strcmp(argv[4],"mottram")){
      W=184;H=48;D=96;origin={3.f,.5f,2.f};
    }else if(!strcmp(argv[4],"cameras")){
      W=104;H=44;D=128;origin={61.f,.5f,-21.625f};
    }else if(!strcmp(argv[4],"hattons")){
      W=64;H=40;D=112;origin={19.f,1.5f,-23.25f};
    }else return 1;
  }
  const int COUNT=W*H*D;
  const auto start=std::chrono::steady_clock::now();
  std::ifstream input(argv[1],std::ios::binary);
  float nl=0,nt=0;
  input.read((char*)&nl,4);input.read((char*)&nt,4);
  if(!input||nl<0||nt<1||nl>10000||nt>5e6)return 2;
  lamps.resize((int)nl);faces.resize((int)nt);
  input.read((char*)lamps.data(),lamps.size()*sizeof(Lamp));
  input.read((char*)faces.data(),faces.size()*sizeof(Tri));
  if(!input)return 3;
  RTCDevice device=rtcNewDevice(nullptr);
  if(!device)return 4;
  scene=rtcNewScene(device);
  RTCGeometry mesh=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
  V *vertices=(V*)rtcSetNewGeometryBuffer(mesh,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,faces.size()*3);
  uint32_t *ix=(uint32_t*)rtcSetNewGeometryBuffer(mesh,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,faces.size());
  for(size_t i=0;i<faces.size();i++){
    const auto &t=faces[i]; vertices[3*i]=t.a;vertices[3*i+1]=t.b;vertices[3*i+2]=t.c;
    for(int k=0;k<3;k++)ix[3*i+k]=3*i+k;
  }
  rtcCommitGeometry(mesh);rtcAttachGeometry(scene,mesh);rtcReleaseGeometry(mesh);
  rtcCommitScene(scene);
  printf("%zu faces, %zu lamps, %d probes, %d samples each\n",faces.size(),lamps.size(),COUNT,spp);
  fflush(stdout);
  std::vector<Sample> volume(COUNT);
  std::atomic<int> row{0};
  auto work=[&](){
    for(;;){
      int i=row++;
      if(i>=D*H)return;
      const int z=i/H,y=i%H;
      for(int x=0;x<W;x++){
        V p=location(x,y,z);
        int j=at(x,y,z);
        volume[j]=samplePoint(p,j);
      }
      if(i%1296==1295){
        double seconds=std::chrono::duration<double>(std::chrono::steady_clock::now()-start).count();
        printf("%.0f%% in %.1f s\n",100.f*i/(H*D),seconds);fflush(stdout);
      }
    }
  };
  unsigned workers=std::max(1u,std::min(6u,std::thread::hardware_concurrency()));
  std::vector<std::thread> threads;
  for(unsigned i=1;i<workers;i++)threads.emplace_back(work);
  work();
  for(auto &t:threads)t.join();
  rtcReleaseScene(scene);rtcReleaseDevice(device);
  std::vector<Pixel> packed(COUNT*(interior?2:1));
  auto linear=[](float f){return (uint8_t)std::clamp(roundf(255.f*f),0.f,255.f);};
  auto encode=[](float f){return (uint8_t)std::min(255.f,roundf(255.f*sqrtf(f)));};
  for(int z=0;z<D;z++)for(int y=0;y<H;y++)for(int x=0;x<W;x++){
    // Smooth stochastic noise, without carrying light through opaque walls.
    auto s=volume[at(x,y,z)];
    auto a=s;
    float sum=1;
    for(int dx=-1;dx<=1;dx++)for(int dz=-1;dz<=1;dz++)for(int dy=-1;dy<=1;dy++){
      if(x+dx>=W||x+dx<0||z+dz>=D||z+dz<0||y+dy>=H||y+dy<0)continue;
      int n=dx*dx+dy*dy+dz*dz;
      if(n==0)continue;
      auto t=volume[at(x+dx,y+dy,z+dz)];
      float d=(t.sky-s.sky)*3.8f;
      float w=(n==1?.52f:n==2?.22f:.09f)/(1+d*d);
      a.sky+=w*t.sky;a.day+=w*t.day;a.evening+=w*t.evening;a.lamp+=w*t.lamp;
      if(interior){
        a.direction=a.direction+t.direction*w;
        a.access+=t.access*w;
      }
      sum+=w;
    }
    packed[at(x,y,z)]={encode(a.sky/sum/1.6f),encode(a.day/sum/.6f),encode(a.evening/sum/.6f),
      encode((s.lamp*.77f+.23f*a.lamp/sum)/7.f)};
    if(interior){
      // A broad field has a low first moment, a single lamp tends to a
      // unit vector. Do not normalise away this difference in the shader.
      V v=(s.direction*.68f+a.direction*(.32f/sum))*
        (.5f/std::max(.012f,.68f*s.lamp+.32f*a.lamp/sum));
      packed[COUNT+at(x,y,z)]={linear(.5f+v.x),linear(.5f+v.y),linear(.5f+v.z),
        linear(.64f*s.access+.36f*a.access/sum)};
    }
  }
  std::ofstream output(argv[2],std::ios::binary);
  output.write((char*)packed.data(),packed.size()*sizeof(Pixel));
  return output?0:5;
}
