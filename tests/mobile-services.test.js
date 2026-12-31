import {it,expect,vi} from 'vitest';
import 'fake-indexeddb/auto';
import {openDB} from 'idb';
it('storage write failure keeps fallback achievements for the rest of the session',async()=>{
 vi.resetModules();const service=await import('../src/services/progress.js');const warn=vi.fn();service.onStorageWarning(warn);await service.loadProgress();
 const spy=vi.spyOn(IDBObjectStore.prototype,'put').mockImplementationOnce(()=>{throw new Error('quota');});
 await service.saveResult('catch',15);spy.mockRestore();await service.saveResult('workshop',7);const p=await service.loadProgress();expect(p.games.catch.best).toBe(15);expect(p.games.workshop.best).toBe(7);expect(warn).toHaveBeenCalled();await expect(service.saveResult('workshop',9)).rejects.toThrow('Invalid result');
 // Real persistent DB may be empty; no migration from RAM is attempted in degraded mode.
 const db=await openDB('snowy-stories',1);db.close();
});
it('audio respects foreground, mute, video mode and disposal',async()=>{
 vi.resetModules();const sounds=[];const mute=vi.fn(),unload=vi.fn();
 vi.doMock('howler',()=>({Howl:class{constructor(o){this.options=o;this.active=false;this.play=vi.fn(()=>{this.active=true;});this.pause=vi.fn(()=>{this.active=false;});this.stop=vi.fn();this.volume=vi.fn();this.playing=()=>this.active;sounds.push(this);}},Howler:{mute,unload,ctx:{state:'suspended',resume:vi.fn()}}}));
 const {audio}=await import('../src/services/audio.js');audio.unlock();expect(sounds).toHaveLength(4);expect(sounds[0].options.src).toEqual(['/audio/background.mp3']);expect(mute).toHaveBeenLastCalledWith(true);expect(audio.toggle()).toBe(true);expect(sounds[0].play).toHaveBeenCalled();audio.effect('catch');expect(sounds[1].play).toHaveBeenCalledTimes(1);audio.setForeground(false);expect(mute).toHaveBeenLastCalledWith(true);audio.effect('catch');expect(sounds[1].play).toHaveBeenCalledTimes(1);audio.setForeground(true);audio.setVideoMode(true);expect(sounds[0].active).toBe(true);expect(sounds[0].volume).toHaveBeenLastCalledWith(.06);audio.setVideoMode(false);expect(sounds[0].active).toBe(true);expect(sounds[0].volume).toHaveBeenLastCalledWith(.4);audio.setEnabled(true);expect(mute).toHaveBeenLastCalledWith(false);expect(audio.toggle()).toBe(false);audio.dispose();expect(unload).toHaveBeenCalledOnce();vi.doUnmock('howler');
});
