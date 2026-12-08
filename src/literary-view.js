import {hasStep} from '../data/campaign.js';
import {PROP_BOUNDS} from './prop-layout.js';
// R008 original raster actors/objects; every selector reads the continuing Model.
import {MAPS} from '../data/world.js';
export const BOSS_POSES={warden:{idle:0,advance:6,windup:12,impact:18,recover:24,hurt:30,phaseTwo:36,defeat:42},archivist:{sealed:0,hover:1,conjure:2,protected:3,open:4,hurt:5,defeat:6,quiet:7}};
export const LITERARY_SHEETS={'warden-motion':['bosses',160],archivist:['bosses',160],seep:['enemies',96],dee:['characters',96],dum:['characters',96],peter:['characters',96],'archives-objects':['objects',192],'battle-vfx':['vfx',128]};
export function preloadLiterary(scene){for(const [id,[folder]]of Object.entries(LITERARY_SHEETS))scene.load.image('art-'+id,`assets/${folder}/${id}.png`);scene.load.image('bound-blade','assets/items/blade-bound.png');}
export function registerLiterary(scene){for(const [id,[,size]]of Object.entries(LITERARY_SHEETS)){const t=scene.textures.get('art-'+id);for(let i=0;i<(id==='warden-motion'?48:8);i++)t.add(String(i),0,i%(id==='warden-motion'?6:4)*size,Math.floor(i/(id==='warden-motion'?6:4))*size,size,size);}}
export class LiteraryView{
 constructor(scene){this.scene=scene;this.sprites=new Map();this.labels=new Map();this.previousBoss=null;this.death=null;this.enemySeen=new Map();this.sceneId='';}
 begin(model){if(this.lastModel!==model){this.lastModel=model;this.motionBoss=null;this.motionState="";this.wardenHurtAt=-Infinity;this.previousBoss=null;this.death=null;this.enemySeen.clear();this.previousFractured=!!model.s.flags.fractured;this.fractureAt=-Infinity;}else if(!this.previousFractured&&model.s.flags.fractured){this.fractureAt=model.presentationClock;}this.previousFractured=!!model.s.flags.fractured;for(const s of this.sprites.values())s.setVisible(false);for(const s of this.labels.values())s.setVisible(false);if(this.sceneId!==model.s.scene){this.enemySeen.clear();this.death=null;this.previousBoss=null;this.sceneId=model.s.scene;}}
 shadow(id,x,y,width){const key='shadow-'+id;let s=this.sprites.get(key);if(!s){s=this.scene.add.ellipse(x,y+2,width,width*.24,0x0b1825,.25);this.sprites.set(key,s);}s.setPosition(x,y+2).setDisplaySize(width,width*.24).setDepth(4.999+y/10000).setVisible(true);}
 sprite(id,key,frame,x,y,width,height,depth=5+y/10000){if(['warden-motion','archivist','seep','dee','dum','peter'].includes(key))this.shadow(id,x,y,width*.65);let s=this.sprites.get(id);if(!s){s=this.scene.add.sprite(x,y,'art-'+key,String(frame)).setOrigin(.5,.94);this.sprites.set(id,s);}s.setTexture('art-'+key,String(frame)).setPosition(x,y).setDisplaySize(width,height).setDepth(depth).setVisible(true).setAlpha(1).setAngle(0).clearTint();return s;}
 label(id,text,x,y,colour='#e9d9ad'){let t=this.labels.get(id);if(!t){t=this.scene.add.text(x,y,'',{fontFamily:'Georgia',fontSize:13,color:colour,stroke:'#152732',strokeThickness:4,align:'center'}).setOrigin(.5).setDepth(10);this.labels.set(id,t);}return t.setText(text).setPosition(x,y).setVisible(true);}
 object(o,model,time,reduced){if(o.kind==='portal'&&model.s.flags.warden&&!reduced)this.sprite('threshold-wisp','battle-vfx',7,o.x,o.y-18,62,92,7).setAlpha(.35);if(o.kind==='archivist'){if(!model.boss&&!(this.death&&model.presentationClock-this.death.started<.8))this.sprite('quiet-archivist','archivist',model.s.archive.defeated?BOSS_POSES.archivist.quiet:BOSS_POSES.archivist.sealed,o.x,o.y,116,116);return true;}
 if(o.kind==='warden'){if(!model.boss)this.sprite('dormant-warden','warden-motion',0,o.x,o.y,108,108);return true;}
 if(o.kind==='rabbit'){this.sprite('peter','peter',!reduced&&Math.floor(time/900)%3===1?1:0,o.x,o.y,62,72);return true;}
 if(o.kind==='tweedle'){this.sprite('dee','dee',!reduced&&Math.floor(time/1300)%3===1?1:0,o.x-24,o.y,69,77);this.sprite('dum','dum',model.s.archive.delivered?1:0,o.x+24,o.y+3,69,77);this.label('twins','Dee                 Dum',o.x,o.y+23);return true;}
 const props={'catalogue':[2,86,92],'archive-basin':[3,72,90],'loose-pages':[4,76,70],'lower-archives':[5,100,120],'archives-door':[6,110,135],'archives-exit':[6,110,135]};const p=props[o.id];if(p){this.sprite('prop-'+o.id,'archives-objects',p[0],o.x,o.y,p[1],p[2]);if(o.id==='archives-door')this.label('archive-door-state',model.s.archive.delivered?'ARCHIVES · OPEN':'ARCHIVES · CLOSED',o.x,o.y+22);if(o.id==='archives-exit')this.label('archive-return','RETURN TO DEE & DUM',o.x,o.y+22);if(o.id==='lower-archives')this.label('sealed-stair',hasStep(model.s,'reunion')?'LOWER ARCHIVES':'SEALED',o.x,o.y-112);return true;}return false;}
 update(model,time,reduced,g,warnings){if(!MAPS[model.s.scene].furnished&&['archives-hall','mirror-library'].includes(model.s.scene))MAPS[model.s.scene].obstacles.forEach((o,i)=>{const pose=i%3===2?1:0,bounds=PROP_BOUNDS[pose],count=pose===0?2:1;for(let j=0;j<count;j++){const shelf=this.sprite('shelf-'+i+'-'+j,'archives-objects',pose,o.x+o.w*(j+.5)/count,o.y+o.h,o.w/count*192/bounds.w,(o.h+70)*192/bounds.h).setOrigin(.5,(bounds.y+bounds.h)/192);shelf.setAlpha(model.s.x>o.x-15&&model.s.x<o.x+o.w+15&&model.s.y<o.y+o.h&&model.s.y>o.y-60?.38:1);}});const b=model.boss,clock=model.presentationClock;const old=this.previousBoss;
 if(old&&!b&&((old.kind==='archivist'&&model.s.archive.defeated)||(old.kind==='warden'&&model.s.flags.warden)||(['echo','atrium'].includes(old.kind)&&hasStep(model.s,old.kind)))){this.death={...old,started:clock};}
 this.previousBoss=b?{x:b.x,y:b.y,kind:b.kind,hp:b.hp}:null;
 if(b){const hurt=old&&old.hp>b.hp;if(hurt)this.wardenHurtAt=clock;let pose=b.kind==='archivist'?(hurt?5:b.state==='recover'?4:Math.floor(time/700)%2):hurt?5:b.state==='windup'?(b.phase===2?6:2):b.state==='impact'?3:b.state==='recover'?4:Math.floor(time/230)%2;

 if(b.kind!=='archivist'){
  if(this.motionBoss!==b){this.motionBoss=b;this.wokeAt=clock;this.motionState='';}
  if(this.motionState!==b.state){this.motionState=b.state;this.motionDuration=Math.max(b.state==='windup'?(b.phase===1?1.05:.8):.01,b.timer);}
  let row=1,progress=(time%900)/900;
  if(b.state==='windup'){row=b.unblockable?6:2;progress=1-b.timer/this.motionDuration;}
  else if(b.state==='impact'){row=3;progress=1-b.timer/.22;}
  else if(b.state==='recover'){row=4;progress=1-b.timer/this.motionDuration;}
  else if(clock-this.wokeAt<.75){row=0;progress=(clock-this.wokeAt)/.75;}
  if(clock-this.wardenHurtAt<.24){row=5;progress=(clock-this.wardenHurtAt)/.24;}
  pose=row*6+Math.max(0,Math.min(5,Math.floor(progress*6)));
 }
 const bossSprite=this.sprite('boss',b.kind==='archivist'?'archivist':'warden-motion',pose,b.x,b.y,b.kind==='archivist'?126:146,b.kind==='archivist'?126:146);
 if(b.kind==='echo')bossSprite.setTint(0x936cbd);
 if(b.kind==='atrium')bossSprite.setTint(0xc9a985);

 if(model.lock&&model.lockTarget()===b){g.lineStyle(2,0xf2f2de,.9);g.strokeCircle(b.x,b.y-47,b.kind==='archivist'?58:52);}
 if(b.kind==='archivist'){for(let i=0;i<3;i++){const x=b.x-35+i*35,y=b.y-127,cleared=i<b.phase-1;g.lineStyle(2,cleared?0x9cc7c1:i===b.phase-1?0xe6c58a:0x748a98,.95);g.strokeRect(x-10,y-9,20,18);if(cleared){g.lineBetween(x-5,y,x,y+4);g.lineBetween(x,y+4,x+7,y-5);}else if(i===b.phase-1){g.fillStyle(b.state==='recover'?0x89d7ca:0xe3c48f,.85);g.fillCircle(x,y,4);}}
 this.label('binding',b.state==='recover'?`BINDING OPEN · ${Math.max(0,b.timer).toFixed(1)}s`:`SEALED · ${b.phase}/3`,b.x,b.y-152);}
 }
 if(this.death&&clock-this.death.started<.8){const d=this.death;this.sprite('boss-defeat',d.kind==='archivist'?'archivist':'warden-motion',d.kind==='archivist'?6:42+Math.min(5,Math.floor((clock-d.started)/.8*6)),d.x,d.y,122,122).setAlpha(1-(clock-d.started)/1.0);}
 for(const e of model.inks){const prev=this.enemySeen.get(e.id)||{hp:e.hp};if(prev.hp>e.hp){prev.hurt=clock;if(e.hp<=0)prev.fell=clock;}prev.hp=e.hp;this.enemySeen.set(e.id,prev);if(e.hp<=0&&!(clock-prev.fell<.5))continue;
 const pose=e.hp<=0?7:clock-prev.hurt<.16?6:e.state==='windup'?3:e.state==='recover'?(e.timer>1.25?4:5):1+Math.floor(time/180)%2;
 this.sprite('ink-'+e.id,'seep',pose,e.x,e.y,59,59);if(e.hp>0){g.lineStyle(3,0xbaa2cd);g.lineBetween(e.x-22,e.y+12,e.x-22+44*e.hp/65,e.y+12);if(model.lock&&model.lockTarget()===e){g.lineStyle(2,0xf7e8ce);g.strokeCircle(e.x,e.y-15,31);}}
 if(e.state==='windup'&&e.hp>0){warnings.lineStyle(3,0xf7d39b,1);warnings.beginPath();warnings.arc(e.tx,e.ty,76,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,Math.min(1,1-e.timer/.9)));warnings.strokePath();}}
 model.puddles.forEach((p,i)=>{if(p.life>3.8&&!reduced)this.sprite('ink-splat-'+i,'battle-vfx',6,p.x,p.y+12,100,70,7).setAlpha(.55);warnings.lineStyle(2,0xc5a8dc,.65);for(let j=0;j<12;j++){const a=j*Math.PI/6;warnings.lineBetween(p.x+Math.cos(a)*70,p.y+Math.sin(a)*70,p.x+Math.cos(a+.12)*70,p.y+Math.sin(a+.12)*70);}this.label('slow-'+i,'SLOW',p.x,p.y-52,'#d8c4e5');});
 // Decorative light/page movements have no command bindings.
 if(model.s.scene==='archives-hall'&&this.scene.ctx.presentation?.().page==='archiveAddress')for(let i=0;i<3;i++){this.sprite('address-page-'+i,'archives-objects',4,640+i*90,300+(reduced?0:Math.sin(time/800+i)*9),35,35,7).setAlpha(.6).setAngle(reduced?0:Math.sin(time/1100+i)*8);}
 const ev=model.presentationEvents||{};if(clock-ev.hit<.15&&!reduced&&model.effects.length){const hit=model.effects.at(-1);this.sprite('contact','battle-vfx',4,hit.x,hit.y-24,42,42,7).setOrigin(.5).setAlpha(.65);}if(clock-ev.parrySuccess<.3){this.sprite('parry-fx','battle-vfx',2,model.s.x+16,model.s.y-23,63,63,7).setOrigin(.5).setAlpha(reduced?.6:1);}

 const weapon=this.scene.weapon,wp=weapon?.pose;
 if(model.guard&&wp){const age=clock-(ev.guardRaised??clock-.1),strength=reduced?.85:.65+.15*Math.sin(time/180);const facing=Math.atan2(model.facing.y,model.facing.x),x=wp.x+Math.cos(facing)*7,y=wp.y+Math.sin(facing)*7;
  // An angular ward around the actual grip, distinct from impact/parry bursts.
  g.lineStyle(model.parry>0?3:2,model.parry>0?0xf5e8b8:0x81dce7,strength);const w=Math.min(1,age/.08)*21;
  g.beginPath();g.moveTo(x-w,y-22);g.lineTo(x+w,y-22);g.lineTo(x+w*.82,y+3);g.lineTo(x,y+15);g.lineTo(x-w*.82,y+3);g.closePath();g.strokePath();
  if(!reduced){g.lineStyle(1,0x9df2ed,.4);g.lineBetween(x-w*.65,y-16,x+w*.65,y-16);g.lineBetween(x,y-16,x,y+7);}
 }
 if(clock-ev.blockSuccess<.24){const age=(clock-ev.blockSuccess)/.24;this.sprite('block-fx','battle-vfx',3,wp?.x??model.s.x,wp?.y??model.s.y-23,38+age*20,38+age*20,7).setOrigin(.5).setAlpha(1-age*.7);}
 if(clock-ev.guardBreak<.35){const age=(clock-ev.guardBreak)/.35;this.label('broken-guard','GUARD BROKEN',model.s.x,model.s.y-80,'#efc3ab');if(!reduced)this.sprite('break-fx','battle-vfx',3,model.s.x,model.s.y-25,55+age*25,55+age*25,7).setOrigin(.5).setAngle(age*45).setTint(0xd79d87).setAlpha(1-age);}
 if(clock-ev.hurt<.22&&!(clock-ev.blockSuccess<.24)&&!reduced)this.sprite('hit-fx','battle-vfx',4,model.s.x,model.s.y-23,45,45,7).setOrigin(.5).setAlpha(.65);
 if(model.attack&&wp){const a=model.attack,age=a.t-(a.heavy?.25:.1),life=a.heavy?.22:.16,progress=Math.max(0,Math.min(1,age/life));
  this.sprite('blade-trail','battle-vfx',a.heavy?1:0,wp.x+Math.cos(wp.angle)*23,wp.y+Math.sin(wp.angle)*23,a.heavy?78:58,a.heavy?78:58,7).setOrigin(.5).setRotation(wp.angle+.3*progress).setAlpha(!a.hit?0:reduced?.35:(1-progress)*.95);
 }
 if(b&&b.kind!=='archivist'&&['windup','impact'].includes(b.state)){
  const x=b.unblockable?b.tx:b.x,y=b.unblockable?b.ty:b.y,r=b.unblockable?120:160,p=b.state==='impact'?1:Math.max(0,Math.min(1,1-b.timer/(this.motionDuration||1)));
  if(!reduced){g.lineStyle(b.state==='impact'?4:2,b.unblockable?0xcd8dd1:0xcba76a,b.state==='impact'?.8:.15+.45*p);
   for(let j=0;j<12;j++){const a=j*Math.PI/6,reach=r*(.3+.65*p),bend=a+(j%2?.08:-.08);g.beginPath();g.moveTo(x+Math.cos(a)*16,y+Math.sin(a)*16);g.lineTo(x+Math.cos(bend)*reach*.6,y+Math.sin(bend)*reach*.6);g.lineTo(x+Math.cos(a)*reach,y+Math.sin(a)*reach);g.strokePath();}
  }
  if(b.state==='impact'){const progress=1-b.timer/.22;this.sprite('stone-impact','battle-vfx',4,x,y+4,r*1.1,r*.6,7).setOrigin(.5).setAlpha(reduced?.25:.9*(1-progress*.5));if(!reduced)for(let j=0;j<8;j++){const a=j*Math.PI/4;g.fillStyle(0xb3a48b,(1-progress)*.8);g.fillRect(x+Math.cos(a)*r*progress,y+Math.sin(a)*r*progress-Math.sin(progress*Math.PI)*18,4,4);}}
 }
 if(clock-this.fractureAt<1.2&&!reduced)this.sprite('resonance','battle-vfx',5,model.s.x,model.s.y-25,70,70,7).setOrigin(.5).setAlpha(.4);
 }
}
