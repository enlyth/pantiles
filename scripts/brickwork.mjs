// Repack the CC0 1K Poly Haven scans. Requires curl, ffmpeg and cwebp.
// Run from the repository root. An optional directory caches the source PNGs.
import {execFileSync as run} from 'node:child_process'
import {existsSync,mkdirSync,mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'

const temp=mkdtempSync(join(tmpdir(),'pantiles-brick-'))
const dir=process.argv[2]||temp
try{
  mkdirSync(dir,{recursive:true})
  for(const name of ['brick_wall_006','brick_wall_07','brick_wall_09','red_bricks_04','yellow_brick']){
    const pixels=Buffer.alloc(1024*1024*3)
    for(const [i,[label,suffix]] of [['AO','ao'],['Displacement','disp'],['Rough','rough']].entries()){
      const path=join(dir,name+'_'+label+'.png')
      if(!existsSync(path)){
        const url='https://dl.polyhaven.org/file/ph-assets/Textures/png/1k/'+name+'/'+name+'_'+suffix+'_1k.png'
        run('curl',['--fail','--retry','3','-sSL','-o',path,url])
      }
      const plane=run('ffmpeg',['-loglevel','error','-i',path,'-pix_fmt','gray','-f','rawvideo','-'],{maxBuffer:2**21})
      if(3*plane.length!==pixels.length)throw Error('Unexpected resolution for '+path)
      for(let j=0;j<plane.length;j++)pixels[3*j+i]=plane[j]
    }
    const png=join(temp,name+'.png'),out='public/textures/'+name+'_relief.webp'
    run('ffmpeg',['-loglevel','error','-f','rawvideo','-pixel_format','rgb24','-video_size','1024x1024','-i','-',png],{input:pixels})
    run('cwebp',['-quiet','-sharp_yuv','-m','6','-q','88',png,'-o',out])
    console.log(out)
  }
}finally{
  rmSync(temp,{force:true,recursive:true})
}
