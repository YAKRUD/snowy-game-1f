import {it,expect} from 'vitest';
import {catchConfig} from '../src/games/catchConfig.js';
import {createCatch,updateCatch} from '../src/domain.js';
it('constant spawn interval and speed at every point in the round',()=>{
 for(const elapsed of [0,30,70,105]){
  const m=createCatch();m.elapsed=elapsed;
  updateCatch(m,.05,new Set(),()=>0);
  expect(m.spawn).toBeCloseTo(1.65);expect(m.gifts[0].y).toBeCloseTo(-21.5);
  updateCatch(m,.5,new Set(),()=>0);expect(m.gifts).toHaveLength(1);expect(m.gifts[0].y).toBeCloseTo(13.5);
 }
 expect(catchConfig.giftHalfWidth).toBe(26);expect(catchConfig.giftHalfHeight).toBe(26);
});
it('larger gift collider catches both horizontal and vertical near misses once',()=>{
 const m=createCatch();m.spawn=10;m.gifts=[{x:530,y:400,color:0}];
 updateCatch(m,.01,new Set(),()=>0);expect(m.caught).toBe(1);expect(m.gifts).toHaveLength(0);
 updateCatch(m,.01,new Set(),()=>0);expect(m.caught).toBe(1);
 m.gifts=[{x:532,y:410,color:0}];updateCatch(m,.01,new Set(),()=>0);expect(m.caught).toBe(1);
});
