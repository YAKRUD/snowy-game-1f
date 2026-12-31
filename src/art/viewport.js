/** Match Canvas object-fit:contain, including side or top/bottom letterboxing. */
export function fitScene(width,height){
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)return {left:0,top:0,width:0,height:0};
 const scale=Math.min(width/960,height/540),w=960*scale,h=540*scale;
 return {left:(width-w)/2,top:(height-h)/2,width:w,height:h};
}
