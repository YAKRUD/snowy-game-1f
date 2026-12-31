/** Local, shared artwork cache. No game clock runs until all images are ready. */
const paths = {
 courtyard:'/images/courtyard.png',room:'/images/room.png',
 moroz:'/images/ded-moroz.png',mama:'/images/mama.png',
};
const images = {};
let loading;
export function loadArtwork(){
 if(!loading)loading=Promise.all(Object.entries(paths).map(([key,path])=>new Promise((resolve,reject)=>{
  const image=new Image();image.onload=()=>{images[key]=image;resolve();};
  image.onerror=()=>reject(new Error(`Не удалось загрузить ${path}. Обнови страницу.`));image.src=path;
 })));
 return loading;
}
export function drawBackground(c,key){
 const image=images[key];if(!image)return;
 // Contain 1920×1024 inside 16:9. No cropping or aspect distortion.
 const scale=Math.min(960/image.width,540/image.height);
 const w=image.width*scale,h=image.height*scale;
 c.fillStyle=key==='courtyard'?'#14213b':'#252436';c.fillRect(0,0,960,540);
 c.drawImage(image,(960-w)/2,(540-h)/2,w,h);
}
export function drawCharacter(c,key,x,feet,height,hidden=false,walk=0){
 const image=images[key];if(!image)return;
 const width=image.width/image.height*height;
 const bob=hidden?0:Math.round(Math.sin(walk*7)*1.2);
 c.save();c.globalAlpha=hidden?.28:1;
 c.drawImage(image,Math.round(x-width/2),Math.round(feet-height+bob),Math.round(width),height);
 c.restore();
}
export function drawThumbnail(c,type){
 if(type==='moroz'||type==='corridor'){
  drawCharacter(c,'moroz',50,97,94);return true;
 }
 const image=images.courtyard;if(!image)return false;
 const crop=type==='catch'?[675,276,585,654]:type==='workshop'?[200,388,480,432]:null;
 if(!crop)return false;
 const [x,y,w,h]=crop,scale=Math.min(90/w,90/h),dw=w*scale,dh=h*scale;
 c.drawImage(image,x,y,w,h,(100-dw)/2,(100-dh)/2,dw,dh);return true;
}
