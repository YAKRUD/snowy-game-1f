export const foldDirections=[{x:1,y:0,label:'вправо',arrow:'→'},{x:-1,y:0,label:'влево',arrow:'←'},{x:0,y:-1,label:'вверх',arrow:'↑'},{x:0,y:1,label:'вниз',arrow:'↓'}];
export function gestureProgress(dx,dy,step,distance){
 const d=foldDirections[step];if(!d||distance<=0)return 0;
 return Math.max(0,Math.min(1,(dx*d.x+dy*d.y)/distance));
}
