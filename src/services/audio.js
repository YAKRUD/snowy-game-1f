import {Howl,Howler} from 'howler';
import {mediaConfig} from './mediaConfig.js';
let enabled=false,music,foreground=true,videoMode=false;
const effects={};
function sync(){
 Howler.mute(!enabled||!foreground);
 if(!music)return;
 music.volume(videoMode?mediaConfig.duckVolume:mediaConfig.musicVolume);
 if(enabled&&foreground){if(!music.playing())music.play();}else music.pause();
}
function init(){
 if(music)return;
 music=new Howl({src:[mediaConfig.music],loop:true,volume:mediaConfig.musicVolume});
 for(const name of ['catch','warning','complete'])effects[name]=new Howl({src:['/audio/'+name+'.wav'],volume:.45});
}
export const audio={
 unlock(){init();if(Howler.ctx?.state==='suspended')void Howler.ctx.resume();sync();},
 setEnabled(value){enabled=!!value;this.unlock();return enabled;},
 toggle(){return this.setEnabled(!enabled);},
 setForeground(value){foreground=!!value;if(!foreground)Object.values(effects).forEach(e=>e.stop());sync();},
 setVideoMode(value){videoMode=!!value;sync();},
 effect(name){if(enabled&&foreground){init();effects[name]?.play();}},
 dispose(){Howler.unload();music=null;videoMode=false;},
};
