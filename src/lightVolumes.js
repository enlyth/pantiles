// Baked coordinates are in world metres. Each room file contains two equal
// 12.5 cm grids, first energy, then lamp direction and local sky visibility.
// Pack the grids side by side so every material needs just one interior
// sampler. Positions in the atlas are voxel offsets, independent of the town.
export const street={origin:[-92,-1.8,-28],size:[416,36,228]}
export const rooms={
  taproom:{origin:[-34.5,-3.25,61],size:[152,60,96],slot:[0,88,0]},
  cameras:{origin:[61,.5,-21.625],size:[104,44,128],slot:[152,120,0]},
  mottram:{origin:[3,.5,2],size:[184,48,96],slot:[0,0,0]},
  hattons:{origin:[19,1.5,-23.25],size:[64,40,112],slot:[184,0,0]},
  market:{origin:[30,.125,3.5],size:[176,40,128],slot:[0,48,0]},
  bank:{origin:[98,-.875,4],size:[144,60,136],slot:[0,148,0]},
  clock:{origin:[52.5,.625,-22.875],size:[108,44,132],slot:[144,164,0]},
  lounge:{origin:[-85,1.5,-20.25],size:[80,72,128],slot:[176,48,0]},
  north:{origin:[7,1.5,-27],size:[112,40,144],slot:[0,208,0]},
  odey:{origin:[-2.5,1.5,-17.25],size:[88,40,64],slot:[112,208,56]},
  snug:{origin:[0,-1.25,6.5],size:[40,32,44],slot:[216,208,0]},
  cellar:{origin:[1.75,-1.25,10.5],size:[104,32,56],slot:[112,208,0]}
}
export const atlasSize=[0,1,2].map(i=>Math.max(...Object.values(rooms).map(r=>r.slot[i]+r.size[i])))
export const mobileAtlasSize=atlasSize.map(n=>n/2)
export const length=([x,y,z])=>x*y*z*4

// Keep the same source row order as the baker and copy each slab without
// transposing. A one-texel strip at an edge must never sample the next room.
export function placeVolume(atlas,data,{size:[w,h,d],slot:[u,v,t]},[W,H,D]=atlasSize){
  for(let k=0;k<2*d;k++){
    const z=t+(k>=d?D-d:0)+k
    let dst=((z*H+v)*W+u)*4
    let src=k*w*h*4
    for(let j=0;j<h;j++){
      atlas.set(data.subarray(src,src+w*4),dst)
      src+=w*4
      dst+=W*4
    }
  }
}

// A half-texel clamp isolates adjoining regions with trilinear filtering.
export function roomUV(name){
  const {origin,size,slot}=rooms[name]
  return 'roomCoord(roomSample,vec3('+origin+'),vec3('+size+'),vec3('+slot+'))'
}
