// UI frame registry. A&D supplies original art by replacing nulls with local paths.
// Preserve IDs, frame ratios and fallbacks. See docs/ART_EXPORT_CONTRACT.md.
import { rigCanvas } from './art.js';
export const STUDENT_ART = {
  stu1:{portrait:'assets/portraits/stu1-roster.png',preview:'assets/portraits/stu1-preview.png'},stu2:{portrait:'assets/portraits/stu2-roster.png',preview:'assets/portraits/stu2-preview.png'},
  stu3:{portrait:'assets/portraits/stu3-roster.png',preview:'assets/portraits/stu3-preview.png'},stu4:{portrait:'assets/portraits/stu4-roster.png',preview:'assets/portraits/stu4-preview.png'},
  stu5:{portrait:'assets/portraits/stu5-roster.png',preview:'assets/portraits/stu5-preview.png'},stu6:{portrait:'assets/portraits/stu6-roster.png',preview:'assets/portraits/stu6-preview.png'},
  stu7:{portrait:'assets/portraits/stu7-roster.png',preview:'assets/portraits/stu7-preview.png'},stu8:{portrait:'assets/portraits/stu8-roster.png',preview:'assets/portraits/stu8-preview.png'}
};
export const ITEM_ART={starFragments:'assets/items/star-fragment.png',blade:'assets/items/blade-intact.png',boundBlade:'assets/items/blade-bound.png',berries:'assets/items/mulberries.png',drink:'assets/items/stamina-drink.png',rift:'assets/items/rift-shards.png'};
const pending = new WeakMap();
export function drawStudentFrame(canvas,avatar,kind='portrait'){
  const g=canvas.getContext('2d'),token={};pending.set(canvas,token);
  g.clearRect(0,0,canvas.width,canvas.height);g.imageSmoothingEnabled=false;
  // Same uniform, face and hair as the authoritative appearance's field rig.
  canvas.dataset.artStatus="loading";
  const source=STUDENT_ART[avatar.id]?.[kind];
  if(!source)return;
  const image=new Image();
  image.onload=()=>{
    if(pending.get(canvas)!==token||!canvas.isConnected)return;
    const scale=Math.min(canvas.width/image.width,canvas.height/image.height);
    const w=image.width*scale,h=image.height*scale;
    g.clearRect(0,0,canvas.width,canvas.height);g.drawImage(image,(canvas.width-w)/2,canvas.height-h,w,h);canvas.dataset.artStatus="ready";canvas.dataset.source=source;
  };
  // A missing optional portrait leaves the working rig preview in place.
  image.onerror=()=>{if(pending.get(canvas)===token)canvas.dataset.artStatus="unavailable";};
  image.src=source;
}
