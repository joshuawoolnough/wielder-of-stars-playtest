import {ARCHIVE_ADDRESS} from '../data/progression.js';
import {grantReward} from './progression.js';
const receipt=(s,id)=>{if(!s.receipts.includes(id))s.receipts.push(id);};
export const archiveMethods={
 archiveCommand(command,expected=this.s.progression.revision,persist=this.persist){
  return this.transact(s=>{
   const a=s.archive;
   if(command==='request'){
    if(s.scene!=='mirror-library'||!s.flags.crafted||a.requested)throw Error('Finish Mr Del’s lesson before asking the twins.');
    a.requested=true;receipt(s,'tweedle-request');
   }else if(command==='deliver'){
    if(s.scene!=='mirror-library'||!a.requested||a.delivered||s.inventory.drink<1)throw Error('Bring one stamina drink to Dee.');
    s.inventory.drink--;a.delivered=true;receipt(s,'archives-open');grantReward(s,'archives-open');
   }else if(command==='clue'){
    if(s.scene!=='archives-hall'||!a.delivered||a.clue)throw Error('The catalogue is not available.');
    a.clue=true;receipt(s,'archive-clue');grantReward(s,'archive-clue');
   }else if(command==='address'){
    if(s.scene!=='archives-hall'||!a.clue||a.address>=ARCHIVE_ADDRESS.length)throw Error('That address has already ended.');
    a.address++;
   }else if(command==='settle'){
    if(s.scene!=='mirror-library'||!a.defeated||a.settled)throw Error('Return after defeating the Archivist.');
    a.settled=true;receipt(s,'archives-settled');grantReward(s,'archives-settled');
   }else if(command==='salvage'){
    if(s.scene!=='archives-hall'||!a.defeated||a.salvaged)throw Error('No loose fragments remain on this visit.');
    a.salvaged=true;s.progression.salvages++;s.progression.fragments+=5;
   }else throw Error('Unknown Archives action.');
  },expected,persist);
 },
 archiveInteraction(o){
  const s=this.s,a=s.archive;
  if(o.id==='dee'){
   if(!s.flags.crafted){this.say('Dee',['Dum has been keeping watch beside these doors. A drink from your world might put a little life back into him. Ask Mr Del in the Real Library about his mulberry recipe.']);return true;}
   if(!a.requested)this.archiveCommand('request');
   if(a.defeated&&!a.settled){this.emit('archive-settle');return true;}
   if(a.settled){this.emit('scene-dialogue',{id:'twins-lead'});return true;}
   if(a.delivered){this.say('Dee',['The catalogue hall is open. Read the page beside the west shelves before approaching the Archivist.','You can come back through this door whenever you need a rest.']);return true;}
   this.emit('archive-delivery');return true;
  }
  if(o.id==='archives-door'&&!a.delivered){this.say('The Archives',['Dee and Dum are keeping this door. Speak to them in the entrance room.']);return true;}
  if(o.id==='catalogue'){
   if(!a.clue)this.archiveCommand('clue');
   this.say('The unfinished catalogue',['Names fill the page. Beside each is a place for an ending, but the spaces are empty. Ink has soaked through from the other side.','Beneath three heavy seals, someone has scratched a line: “It cannot keep every page shut at once.”']);return true;
  }
  if(o.id==='archivist'){
   if(a.defeated){this.say('The quiet shelves',['The Archivist has yielded. Return to Dee and Dum to settle the journey.']);return true;}
   if(!a.clue){this.say('The Archivist',['The west catalogue has not yet been read.']);return true;}
   if(a.address<3){this.emit('archive-address');return true;}
   this.startArchivist();return true;
  }
  if(o.id==='archive-basin'){s.hp=this.values().maxHp;s.stamina=this.values().maxStamina;this.checkpoint();this.say('The reading lamp',['Its steady light restores your health and stamina. The path back to the twins remains open.']);return true;}
  if(o.id==='loose-pages'){
   if(!a.defeated){this.say('Loose pages',['The Archivist’s ink still holds these fragments.']);return true;}
   if(a.salvaged){this.say('Loose pages',['These pages are clear. On another visit, the shelves may shed more fragments.']);return true;}
   this.archiveCommand('salvage');this.say('Loose pages',['Five Star Fragments slip free of the ink. The writing beneath them is legible again.']);return true;
  }
  if(o.id==='lower-archives'&&!o.dest){this.say('The lower stairs',['A narrow stair descends beyond a sealed lattice. A drawing of an observatory is pinned beside it.','The next route is not yet open. Return to the twins after the Archivist.']);return true;}
  return false;
 },
 startArchivist(){
  if(this.boss||this.inCeremony()||this.s.scene!=='archives-hall'||!this.s.archive.clue||this.s.archive.address<3||this.s.archive.defeated)return false;
  this.entry=structuredClone(this.s);this.boss={kind:'archivist',name:'THE ARCHIVIST',x:750,y:460,hp:540,maxHp:540,phase:1,state:'ink',timer:0,cycle:0,stagger:0,shield:0,tx:0,ty:0};this.spawnInk();this.emit('notice',{text:'THE ARCHIVIST · Clear the Ink Seeps, then strike the open binding.'});return true;
 },
 spawnInk(){this.inks=[{id:'ink-left',x:510,y:510,hp:65,timer:1.3,state:'approach'},{id:'ink-right',x:990,y:510,hp:65,timer:2,state:'approach'}];this.puddles=[];},
 tickArchivist(dt){
  const b=this.boss;if(!b||b.kind!=='archivist')return;
  for(const p of this.puddles)p.life-=dt;this.puddles=this.puddles.filter(p=>p.life>0);
  const s=this.s;
  for(const e of this.inks){if(e.hp<=0)continue;e.timer-=dt;const d=Math.hypot(s.x-e.x,s.y-e.y)||1;
   if(e.state==='approach'){if(d>100){const x=e.x+(s.x-e.x)/d*75*dt,y=e.y+(s.y-e.y)/d*75*dt; // central arena remains clear
    e.x=Math.max(450,Math.min(1050,x));e.y=Math.max(300,Math.min(780,y));}
    if(e.timer<=0){e.state='windup';e.timer=.9;e.tx=s.x;e.ty=s.y;}
   }else if(e.state==='windup'&&e.timer<=0){this.puddles.push({x:e.tx,y:e.ty,life:4});this.resolveEnemyHit(e,{x:e.tx,y:e.ty},72,14,false);e.state='recover';e.timer=1.4;}
   else if(e.state==='recover'&&e.timer<=0){e.state='approach';e.timer=1.2;}
  }
  if(b.state==='ink'&&this.inks.every(e=>e.hp<=0)){b.state='recover';b.timer=8;this.emit('notice',{text:'BINDING OPEN · Strike the Archivist'});}
  else if(b.state==='recover'){b.timer-=dt;if(b.timer<=0){b.state='ink';this.spawnInk();}}
 },
};
