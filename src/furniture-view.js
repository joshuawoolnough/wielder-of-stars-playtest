import {MODERN_PROP_BOUNDS} from '../data/modern-prop-bounds.js';
import {MAPS} from '../data/world.js';
import {PROP_BOUNDS} from './prop-layout.js';
import {FURNITURE} from '../data/interiors.js';
import {materialTile} from './material-art.js';
export function furnishedBackground(scene,map){const c=document.createElement('canvas');c.width=map.width;c.height=map.height;const g=c.getContext('2d'),mirror=map.world==='MIRROR REDFIELD';
 g.fillStyle=g.createPattern(materialTile(mirror?'mirrorStone':map.roomStyle==='staffroom'?'sandstone':'sandstone'),'repeat');g.fillRect(0,0,c.width,c.height);
 // Clear circulation stripe, bordered reading rugs, timber study bays, kitchenette tiles.
 if(map.roomStyle==='library'||map.roomStyle==='archives'){g.fillStyle=mirror?'#625774':'#637d79';g.fillRect(550,110,350,map.height-210);g.strokeStyle='#c2af79';g.lineWidth=4;g.strokeRect(565,125,320,map.height-240);}
 if(map.roomStyle==='plc'){g.fillStyle=mirror?'#373e58':'#a88c62';g.fillRect(170,200,760,620);g.strokeStyle=mirror?'#a39a88':'#cdb48a';for(let x=170;x<930;x+=40){g.beginPath();g.moveTo(x,200);g.lineTo(x,820);g.stroke();}}
 if(map.roomStyle==='staffroom'){g.fillStyle=mirror?'#575d69':'#8b9f9d';g.fillRect(150,110,560,135);for(let y=110;y<245;y+=26)for(let x=150;x<710;x+=26){g.strokeStyle='#c0c2ab66';g.strokeRect(x,y,26,26);}}
 if(map.roomStyle==='atrium'){g.fillStyle=mirror?'#5b536a':'#a99a73';g.fillRect(480,90,320,150);g.strokeStyle='#d8c395';g.lineWidth=3;g.beginPath();g.arc(640,410,100,0,Math.PI*2);g.stroke();}
 g.fillStyle=mirror?'#333344':'#53665e';g.fillRect(0,0,c.width,62);g.fillRect(0,0,26,c.height);g.fillRect(c.width-26,0,26,c.height);g.fillRect(0,c.height-18,c.width,18);
 for(let x=180;x<map.width-80;x+=210){g.fillStyle=mirror?'#9c9ebc':'#c5ded9';g.fillRect(x,15,95,30);g.fillStyle=mirror?'#4e4d69':'#718781';g.fillRect(x+45,15,5,30);}
 const key='furnished-room';if(scene.textures.exists(key))scene.textures.remove(key);scene.textures.addCanvas(key,c);return key;
}
export class FurnitureView{
 constructor(scene){this.scene=scene;this.items=new Map();}
 begin(){for(const s of this.items.values())s.setVisible(false);}
 update(model){const map=MAPS[model.s.scene];if(!map.furnished)return;
 for(const [i,o]of map.obstacles.entries()){
 const spec=FURNITURE[o.type]||FURNITURE.table,modern=map.world==='REAL REDFIELD',pose=modern?({shelf:0,table:map.roomStyle==='plc'?6:1,chair:2,counter:3,bench:5,board:4,desk:6})[o.type]:spec.pose,key=modern?'modern-school':'art-archives-objects',x=o.x,y=o.y+o.h,hidden=model.s.x>x-20&&model.s.x<x+o.w+20&&model.s.y<y&&model.s.y>y-spec.rise;
 if(o.type==='dais'){const g=this.scene.ground;g.fillStyle(0x887957,.8);g.fillRect(o.x,o.y,o.w,o.h);g.lineStyle(2,0xd7c694,.8);g.strokeRect(o.x,o.y,o.w,o.h);continue;}
 if(pose!==undefined){const b=(modern?MODERN_PROP_BOUNDS:PROP_BOUNDS)[pose],sx=o.w/b.w,sy=spec.rise/b.h;let item=this.items.get(i);if(!item){item=this.scene.add.image(0,0,key,String(pose));this.items.set(i,item);}item.setTexture(key,String(pose)).setOrigin(0).setPosition(x-b.x*sx,y-(b.y+b.h)*sy).setScale(sx,sy).setDepth(5+y/10000).setAlpha(hidden?.35:1).setVisible(true);
 }else{const g=this.scene.ground;g.fillStyle(0x4d3c30,.9);g.fillRect(x,y-26,o.w,24);g.fillStyle(0xab885f,.9);g.fillRect(x,y-35,o.w,12);g.fillRect(x+6,y-3,7,7);g.fillRect(x+o.w-14,y-3,7,7);}
 }
 for(const o of map.objects.filter(o=>o.dest)){const target=MAPS[o.dest],label=target?.campus?'CAMPUS':target?.name.split('·')[0].trim();if(!label)continue;const id='sign-'+o.id;let text=this.items.get(id);if(!text){text=this.scene.add.text(0,0,'',{fontFamily:'Georgia',fontSize:12,color:'#e6dcba',backgroundColor:'#152b35cc',padding:{x:5,y:3}}).setOrigin(.5).setDepth(6);this.items.set(id,text);}text.setText(label).setPosition(o.x,o.y-34).setVisible(true);}
 }
}
