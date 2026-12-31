import {it,expect} from 'vitest';
import {fitScene} from '../src/art/viewport.js';
import {mediaConfig,resolveRewardVideo} from '../src/services/mediaConfig.js';
it('artboard matches contain in landscape, square, tall and invalid parents',()=>{
 for(const [w,h] of [[844,250],[2400,660],[667,240],[960,540],[600,800],[1920,300]]){
  const r=fitScene(w,h);expect(r.width/r.height).toBeCloseTo(16/9);expect(r.left).toBeGreaterThanOrEqual(0);expect(r.top).toBeGreaterThanOrEqual(0);expect(2*r.left+r.width).toBeCloseTo(w);expect(2*r.top+r.height).toBeCloseTo(h);
 }
 for(const v of [0,-1,NaN,Infinity])expect(fitScene(v,100)).toEqual({left:0,top:0,width:0,height:0});
});
it('all reward tiers use supplied single MP4 and music is supplied MP3',()=>{
 for(const tier of ['winter','magic','wonder'])expect(resolveRewardVideo('/video/'+tier+'.mp4')).toBe('/video/reward.mp4');
 expect(mediaConfig.music).toBe('/audio/background.mp3');expect(mediaConfig.duckVolume).toBeLessThan(mediaConfig.musicVolume);
});
