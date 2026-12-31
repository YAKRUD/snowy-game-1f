import {it,expect} from 'vitest';
import {gestureProgress,foldDirections} from '../src/games/packingGesture.js';
import {createCatch,updateCatch} from '../src/domain.js';
it('gift centers stay 150px away from both scene edges',()=>{
 for(const r of [0,.001,.25,.5,.99,1]){const m=createCatch();updateCatch(m,.01,new Set(),()=>r);expect(m.gifts[0].x).toBeGreaterThanOrEqual(150);expect(m.gifts[0].x).toBeLessThanOrEqual(810);}
});
it('directional gestures clamp progress and reject reversed swipes and clicks',()=>{
 foldDirections.forEach((d,i)=>{expect(gestureProgress(d.x*70,d.y*70,i,100)).toBe(.7);expect(gestureProgress(-d.x*70,-d.y*70,i,100)).toBe(0);expect(gestureProgress(d.x*200,d.y*200,i,100)).toBe(1);expect(gestureProgress(0,0,i,100)).toBe(0);});
 expect(gestureProgress(1,1,9,100)).toBe(0);expect(gestureProgress(1,1,0,0)).toBe(0);
});
