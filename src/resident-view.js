import {MAPS}from '../data/world.js';import{project}from './geometry.js';
export class ResidentView{
 constructor(scene){this.scene=scene;this.pool=new Map();}
 begin(){for(const p of this.pool.values())p.setVisible(false);}
 object(o,model,time,reduced,campus=false){if(!['ambient-student','resident-teacher','crafting-table'].includes(o.kind))return false;
 const s=this.scene,[x,y]=campus?project([o.x,o.y]):[o.x,o.y],base=campus?y:5+y/10000;
 if(o.kind==='crafting-table'){
 let item=this.pool.get(o.id);if(!item){item=s.add.image(0,0,MAPS[model.s.scene].world==='REAL REDFIELD'?'modern-school':'art-archives-objects',MAPS[model.s.scene].world==='REAL REDFIELD'?'7':'1').setOrigin(.5,.94);this.pool.set(o.id,item);}item.setPosition(x,y-25).setDisplaySize(104,58).setDepth(base).setVisible(true);
 const g=campus?s.campusView.markers:s.ground;g.lineStyle(2,0x9bdbd1,.8);g.strokeTriangle(x-8,y-48,x+8,y-48,x,y-61);return true;
 }
 const teacher=o.kind==='resident-teacher',key=teacher?'actor-'+o.actor:'crowd-'+o.avatar;
 let sprite=this.pool.get(o.id);if(!sprite){sprite=s.add.sprite(0,0,key,'idle-s-0').setOrigin(.5,.94);this.pool.set(o.id,sprite);}
 const talking=s.ctx.presentation?.().speaker===(o.name||o.speaker),frame=teacher?(talking?1:0):reduced?0:Math.floor(time/900+o.x)%2;
 sprite.setTexture(key,'idle-s-'+frame).setPosition(x,y+(reduced?0:Math.sin(time/750+o.x)*.35)).setScale(teacher?.825:.725).setDepth(base+.001).setVisible(!model.inCeremony());
 if(sprite.visible){
   const g=campus?s.campusView.markers:s.ground;
   const tip=sprite.y-sprite.displayHeight*sprite.originY-7;
   g.fillStyle(0xd9cf9e);
   g.fillTriangle(x,tip,x-7,tip-12,x+7,tip-12);
 }
 return true;
 }
}
