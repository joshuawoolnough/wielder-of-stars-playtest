import {MAPS} from '../data/world.js';
import {GROUNDS_PROP_BOUNDS} from '../data/grounds-prop-bounds.js';
import {materialTile} from './material-art.js';
import {SCENE_CARDS} from '../data/scene-cards.js';
export function groundsBackground(scene,map){
 const key='grounds-background';if(scene.textures.exists(key))scene.textures.remove(key);
 const c=document.createElement('canvas');c.width=map.width;c.height=map.height;const g=c.getContext('2d'),mirror=map.world==='MIRROR REDFIELD';
 g.fillStyle=g.createPattern(materialTile('grass'),'repeat');g.fillRect(0,0,c.width,c.height);
 if(mirror){g.fillStyle='#211e5080';g.fillRect(0,0,c.width,c.height);}
 g.fillStyle=mirror?'#55516a':'#a69b76';g.fillRect(755,200,90,900);g.fillRect(300,610,950,65);
 g.strokeStyle=mirror?'#b7a8b37a':'#d4d5b780';g.lineWidth=3;g.strokeRect(85,70,1430,960);g.beginPath();g.arc(800,440,180,0,Math.PI*2);g.stroke();
 for(let i=0;i<90;i++){const x=60+i*157%1480,y=40+i*233%1020;g.fillStyle=mirror?'#8292af50':'#233c2440';g.fillRect(x,y,3,7);g.fillRect(x+5,y+2,2,5);}
 scene.textures.addCanvas(key,c);return key;
}
export class GroundsView{
 constructor(scene){this.scene=scene;this.pool=new Map();this.pending=new Set();this.card='';this.started=0;}
 begin(){for(const o of this.pool.values())o.setVisible(false);}
 load(id){const s=this.scene,key='grounds-'+id;if(s.textures.exists(key))return key;if(this.pending.has(id))return null;this.pending.add(id);
 const image=new Image();image.onload=()=>{s.textures.addImage(key,image);const t=s.textures.get(key),h=['mole','ratty'].includes(id)?64:96;if(id==='props'){for(let i=0;i<8;i++)t.add(i,0,i%4*128,Math.floor(i/4)*128,128,128);}else for(let y=0;y<8;y++)for(let x=0;x<8;x++)t.add(y*8+x,0,x*64,y*h,64,h);this.pending.delete(id);};image.onerror=()=>this.pending.delete(id);image.src=id==='props'?'assets/objects/grounds-props.png':`assets/characters/${id}.png`;return null;}
 sprite(id,key,frame){let p=this.pool.get(id);if(!p){p=this.scene.add.sprite(0,0,key,frame);this.pool.set(id,p);}return p.setTexture(key,frame).setVisible(true);}
 prop(id,frame,x,y,width,depth,alpha=1){const key=this.load('props');if(!key)return;const b=GROUNDS_PROP_BOUNDS[frame],scale=width/b.w,scaleY=frame===5?44/b.h:frame===6?35/b.h:scale;this.sprite(id,key,frame).setOrigin(0,0).setPosition(x-b.x*scale,y-(b.y+b.h)*scaleY).setScale(scale,scaleY).setDepth(depth).setAlpha(alpha);}
 actor(id,actor,x,y,time,reduced,beat,moving=false){const key=this.load(actor);if(!key)return;const selected=beat?.actor===actor,frame=moving?24+2+Math.floor(time/160)%4:selected?(beat.pose??6):(reduced?0:Math.floor(time/900)%2);
 const g=this.scene.ground;g.fillStyle(0x071521,.3);g.fillEllipse(x,y+3,['mole','ratty'].includes(actor)?24:28,9);this.sprite(id,key,frame).setOrigin(.5,.94).setPosition(x,y).setScale(['mole','ratty'].includes(actor)?.95:.725).setDepth(5+y/10000);}
 object(o,model,time,reduced){if(!o.kind.startsWith('grounds-'))return false;
 const view=this.scene.ctx.presentation(),card=SCENE_CARDS[view.sceneCard],beat=card?.beats[view.sceneBeat];
 if(o.actor)this.actor(o.id,o.actor,o.x,o.y,time,reduced,beat);
 if(o.stageProp!==undefined)this.prop(o.id,o.stageProp,o.x-22,o.y+4,o.stageProp===7?44:o.stageProp===0?18:24,5+o.y/10000);
 if(o.kind==='grounds-entry'){const g=this.scene.ground;g.lineStyle(3,0xd3be83,.8);g.strokeEllipse(o.x,o.y,48,20);}return true;}
 update(model,time,reduced){const map=MAPS[model.s.scene];if(!map.grounds)return;
 const g=this.scene.ground,s=model.s;for(const [i,o]of map.obstacles.entries()){
 const behind=s.x>o.x-25&&s.x<o.x+o.w+25&&s.y<o.y+o.h&&s.y>o.y-100;
 const n=o.art===3||o.art===4?Math.ceil(o.w/90):1;for(let j=0;j<n;j++)this.prop('solid-'+i+'-'+j,o.art,o.x+j*o.w/n,o.y+o.h,o.w/n,5+(o.y+o.h)/10000,behind?.38:1);
 g.fillStyle(0x08121d,.2);g.fillEllipse(o.x+o.w/2,o.y+o.h,o.w,12);
 }
 const view=this.scene.ctx.presentation();if(view.sceneCard!==this.card){this.card=view.sceneCard;this.started=time;}
 if(view.sceneCard==='reunion'&&s.scene==='mirror-backfields'){
 const t=reduced||view.sceneBeat>0?1:Math.min(1,(time-this.started)/1800);this.actor('reunion-ratty','ratty',960-280*t,650-210*t,time,reduced,SCENE_CARDS.reunion.beats[view.sceneBeat],t<1);
 }
 }
}
