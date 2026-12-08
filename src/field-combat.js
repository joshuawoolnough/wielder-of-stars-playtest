import {FIELD_TYPES,FIELD_GROUPS} from '../data/field-encounters.js';
import {safePoint,blocked} from './collision.js';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const emptySupplies=()=>({pens:0,antidote:0,poison:0,ward:0});
export function validateSupplies(state){
  if(!Object.hasOwn(state,'supplies')) state.supplies=emptySupplies();
  const s=state.supplies;
  if(!s||!Number.isInteger(s.pens)||s.pens<0||s.pens>3||!Number.isInteger(s.antidote)||s.antidote<0||s.antidote>2||
     !Number.isFinite(s.poison)||s.poison<0||s.poison>5||!Number.isFinite(s.ward)||s.ward<0||s.ward>6) throw Error('Invalid supply record.');
}
export const fieldMethods={
  spawnField(){
    this.field=[];
    if (!this.s.opening.bladeClaimed||this.inCeremony()) return;
    for (const [index,[type,x,y]] of (FIELD_GROUPS[this.s.scene]||[]).entries()){
      const p=safePoint(this.s.scene,{x,y});
      if (!p||distance(p,{x,y})>96) continue;
      const stats=FIELD_TYPES[type];
      this.field.push({id:'field-'+index,type,...p,home:p,hp:stats.hp,state:'idle',timer:0,followup:false});
    }
  },
  fieldTarget(range=360){
    return this.field.filter(e=>e.hp>0&&distance(e,this.s)<=range).sort((a,b)=>distance(a,this.s)-distance(b,this.s))[0];
  },
  tickField(dt){
    const s=this.s;
    for(const e of this.field){
      if(e.hp<=0||this.dead) continue;
      const stats=FIELD_TYPES[e.type], d=distance(s,e);
      if (e.state==='idle') {
        if(d<290)e.state='approach';
        continue;
      }
      e.timer-=dt;
      if(e.state==='approach'){
        if(d>440||distance(e,e.home)>255){e.x=e.home.x;e.y=e.home.y;e.state='idle';continue;}
        if(d>78){
          const dx=(s.x-e.x)/d*stats.speed*dt,dy=(s.y-e.y)/d*stats.speed*dt;
          if(!blocked(s.scene,e.x+dx,e.y,12))e.x+=dx;
          if(!blocked(s.scene,e.x,e.y+dy,12))e.y+=dy;
        }
        if(d<stats.range&&e.timer<=0&&!this.field.some(other=>other!==e&&other.hp>0&&other.state==='windup')){
          e.state='windup';e.timer=stats.tell;e.tx=s.x;e.ty=s.y;e.followup=false;
        }
      }else if(e.state==='windup'&&e.timer<=0){
        const defence=this.resolveEnemyHit(e,{x:e.tx,y:e.ty},stats.radius,stats.damage,false);
        if(stats.poison&&defence==='hit'&&!this.dead&&!s.supplies.ward&&!s.supplies.poison)s.supplies.poison=5;
        if(stats.combo&&!e.followup&&defence!=='parry'){e.timer=.68;e.tx=s.x;e.ty=s.y;e.followup=true;}
        else{e.state='recover';e.timer=stats.recovery;}
      }else if(e.state==='recover'&&e.timer<=0){e.state='approach';e.timer=.6;}
    }
  },
  fieldStrike(attack){
    for(const target of this.field){
      if(target.hp<=0||!this.strikeReaches(attack,target))continue;
      let damage=this.bladeDamage(attack);
      damage*=this.takeCounter(target);
      target.hp=Math.max(0,target.hp-damage);
      this.effects.push({x:target.x,y:target.y,life:.5,text:String(Math.round(damage))});
      this.present('hit');
    }
  },
  gatherSupplies(o){
    const s=this.s;
    if (!s.flags.crafted) {this.say('Supplies',['Ask Mr Del about making a stamina drink first.']);return;}
    if(o.kind==='berry-tree'){this.harvestMulberries(o.id);return;}
    const count=3-s.supplies.pens;
    if(!count){this.emit('notice',{text:'Discarded pen pouch is full (3/3).'});return;}
    this.transact(n=>{n.supplies.pens=3;});
    this.emit('notice',{text:'Received '+count+(count===1?' discarded pen':' discarded pens')});
  },
  harvestMulberries(id,first=false){
    if(this.harvestedTrees.has(id)){
      this.emit('notice',{text:'These mulberries will regrow when you leave and come back.'});
      return;
    }
    const count=3-this.s.inventory.berries;
    if(!count&&!first){this.emit('notice',{text:'Mulberry pouch is full (3/3). Use berries at a workbench to make room.'});return;}
    this.transact(n=>{
      n.inventory.berries=3;
      if(first){n.flags.berries=true;n.receipts.push('berries');}
    });
    this.harvestedTrees.add(id);
    this.emit('notice',{text:'Gathered '+count+(count===1?' mulberry':' mulberries')});
  },
  craftAntidote(stationId){
    const s=this.s;
    const station=this.nearbyStation(stationId);
    if(!station||!s.flags.crafted||s.supplies.pens<1||s.inventory.berries<2||s.supplies.antidote>=2||this.boss)return false;
    this.transact(n=>{n.supplies.pens--;n.inventory.berries-=2;n.supplies.antidote++;});
    this.craftOrigin={scene:s.scene,x:station.x,y:station.y};
    this.present('craftSuccess');
    this.emit('notice',{text:'Ink Antidote made'});
    return true;
  },
  useAntidote(){
    if(this.dead||this.pendingVictory||this.inCeremony()||!this.s.supplies.antidote||
       (this.s.supplies.ward&&!this.s.supplies.poison))return false;
    const use=state=>{state.supplies.antidote--;state.supplies.poison=0;state.supplies.ward=6;};
    if(this.boss)use(this.s);else this.transact(use);
    this.emit('notice',{text:'Ink Antidote · Protected for 6 seconds'});
    return true;
  },
  tickPoison(dt){
    const {supplies}=this.s;
    supplies.ward=Math.max(0,supplies.ward-dt);
    if(!supplies.poison)return;
    this.s.hp=Math.max(0,this.s.hp-4*Math.min(dt,supplies.poison));
    supplies.poison=Math.max(0,supplies.poison-dt);
    if(!this.s.hp){this.dead=true;this.present('defeat');this.emit('defeat');}
  }
};
