import {hasStep} from '../data/campaign.js';
import {direction} from './geometry.js';
import {SOCKETS} from './weapon-sockets.js';
import {KEY_POSES,CELL} from './actor-contract.js';
const FACINGS={s:Math.PI/2,sw:Math.PI*.75,w:Math.PI,nw:-Math.PI*.75,n:-Math.PI/2,ne:-Math.PI/4,e:0,se:Math.PI/4};
// The weapon origin is the grip. Position comes from the painted hand in this frame.
export function weaponPose(avatar,frame,position,depth=5,compact=false){
 const [state,dir,index]=frame.split('-'),f=Number(index)||0;
 const pose=compact?(['walk','run'].includes(state)?f%2:0):KEY_POSES[state]?.[f]??0;
 let [x,y]=SOCKETS[avatar]?.[dir]?.[pose]||[43,49];
 if(!compact&&state==='idle'&&f===1&&y<60)y=1+y*59/60;
 if(!compact&&state==='run')x+=(y-90)*(dir==='w'||dir==='nw'?-.04:.04);
 let angle=(dir==='w'||dir==='nw'||dir==='n')?2.0:1.05;
 if(['charge','heavy'].includes(state))angle=pose===6?-Math.PI/2:FACINGS[dir]-.9;
 if(state==='light')angle=f<2?FACINGS[dir]-1.1:f===2?FACINGS[dir]+.1:angle;
 if(state==='heavy'&&f===2)angle=FACINGS[dir]+.4;
 if(['guard','parry','block','guardbreak','release'].includes(state))angle=(dir==='w'||dir==='nw'||dir==='sw')?-2.1:-1.0;
 if(state==='dodge')angle=FACINGS[dir]+.25;
 if(state==='hurt')angle=FACINGS[dir]+.8;
 if(state==='celebrate'&&f>0)angle=-Math.PI/2;
 const behind=['nw','n','ne'].includes(dir)&&!['light','heavy','parry','charge','celebrate'].includes(state);
 return{x:position[0]+(x-32)*CELL.scale,y:position[1]+(y-96*.94)*CELL.scale,angle,rotation:angle+Math.PI/2,depth:depth+(behind?-.001:.001),socket:[x,y],pose,visible:state!=='defeat'||f<2,state,dir};
}
export function actionFacing(model,projected=false){const a=model.attack?.angle,f=Number.isFinite(a)?{x:Math.cos(a),y:Math.sin(a)}:model.facing;return direction(f.x,projected?f.y*.78:f.y,true);}
export class WeaponView{
 constructor(scene){this.scene=scene;this.blade=scene.add.image(0,0,'field-blade-intact').setOrigin(.5,82/96).setScale(.60);this.hand=scene.add.image(0,0,'field-blade-intact').setVisible(false);this.tip={x:0,y:0};}
 update(model,body,hidden=false){
 const compact=body.texture.key.startsWith('crowd-'),name=String(body.frame.name),p=weaponPose(model.s.avatar,name,[body.x,body.y],body.depth,compact);this.pose=p;
 const visible=model.s.opening.bladeClaimed&&!hidden&&p.visible;
 this.blade.setVisible(visible).setTexture(model.s.flags.fractured&&!hasStep(model.s,'restored')?'field-blade-bound':'field-blade-intact').setOrigin(.5,82/96).setScale(.6).setPosition(p.x,p.y).setRotation(p.rotation).setDepth(p.depth).setAlpha(body.alpha);
 this.hand.setVisible(false);
 if(visible){const sx=Math.max(0,Math.min(60,Math.round(p.socket[0])-2)),sy=Math.max(0,Math.min(92,Math.round(p.socket[1])-2));
 // Crop the current rendered body frame; preserve its origin so pixels stay in place.
 this.hand.setTexture(body.texture.key,name).setOrigin(.5,.94).setScale(CELL.scale).setPosition(body.x,body.y).setCrop(sx,sy,4,4).setDepth(Math.max(body.depth,p.depth)+.002).setVisible(true).setAlpha(body.alpha);
 }

 this.tip={x:p.x+Math.cos(p.angle)*45,y:p.y+Math.sin(p.angle)*45};return p;
 }
 hide(){this.blade.setVisible(false);this.hand.setVisible(false);}
 destroy(){this.blade.destroy();this.hand.destroy();}
}
