import {emptyCampaign,hasStep,routeUnlocked} from '../data/campaign.js';
import {campaignMethods,validateCampaign,campaignVisible,campaignObjective,recordStep} from './campaign.js';
import {fieldMethods,emptySupplies,validateSupplies} from './field-combat.js';
import {STUDENT_IDS,SUPPLY_STUDENTS,TEACHER_GIFTS,residentHint,studentHint} from '../data/campus-life.js';
import {emptyProgression,emptyArchive,growthValues,growthSnapshot,validateGrowth,grantReward} from './progression.js';
import {TALENTS,REWARDS} from '../data/progression.js';
import {archiveMethods} from './archive.js';
import {newDraft,validateDraft,rolledDraft,acceptedIdentity,validateIdentity,random} from './destiny.js';
import {combatValues,ceremonyLines,ARCHETYPES,STAT_DESCRIPTIONS} from '../data/destiny.js';
import { HOUSES, MAPS, SPAWNS, BUILD } from "../data/world.js";
import { AVATARS } from "../data/avatars.js";
import { blocked, safePoint } from "./collision.js";
import { WORLD } from "../data/campus.js";
export const STEP = 1 / 60;
const clone = (x) => JSON.parse(JSON.stringify(x));
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function initial(house = "Castor", name = "Student") {
  return {
    schema: 3,
    build: BUILD,
    name: name.trim().slice(0, 24) || "Student",
    house,
    avatar: "stu1",
    creationOrigin: "legacy-foundation",
    identity:{kind:"legacy",source:"foundation",stats:null},
    ceremony:{phase:"complete",index:0,identityId:null},
    opening:{glimmerSeen:true,woolnoughMet:true,bladeClaimed:true},
    scene: "atrium",
    ...SPAWNS.atrium,
    hp: 100,
    stamina: 100,
    shards: [],
    receipts: [],
    flags: {
      warden: false,
      fractured: false,
      peter: false,
      berries: false,
      crafted: false,
    },
    inventory: { berries: 0, drink: 0 },
    campaign:emptyCampaign(),supplies:emptySupplies(),
    progression:emptyProgression(),archive:emptyArchive(),campusLife:{checked:[],gifts:[]},
    playTime: 0,
  };
}
export function validateSave(raw) {
  if(!raw||!((raw.schema===1&&['WOS-R001','WOS-R002'].includes(raw.build))||(raw.schema===2&&raw.build==='WOS-R004')||(raw.schema===3&&raw.build===BUILD)))throw Error('This save is not a compatible WOS-R007 or parent game save.');
  const s=clone(raw), migrating=s.schema<3, keys=['warden','fractured','peter','berries','crafted'];
  if(s.schema===1){const source=s.build;if(source==='WOS-R001')s.avatar='stu1';s.schema=2;s.build=BUILD;s.identity={kind:'legacy',source,stats:null};s.ceremony={phase:'complete',index:0,identityId:null};s.opening={glimmerSeen:true,woolnoughMet:true,bladeClaimed:true};s.creationOrigin='legacy-'+source.toLowerCase().replace('wos-','');}
  if(migrating){s.schema=3;s.build=BUILD;s.progression=emptyProgression();s.archive=emptyArchive();for(const id of ['warden','crafted'])if(s.flags?.[id])grantReward(s,id);}
  if(s.identity?.kind==='rolled'){
    validateIdentity(s.identity);
    if(s.house!==s.identity.result.house||s.name!==s.identity.profile.name)throw Error('Identity mismatch.');
    const c=s.ceremony,n=ceremonyLines(s.identity).length;
    if(!c||c.identityId!==s.identity.id||!['accepted','ceremony','complete'].includes(c.phase)||!Number.isInteger(c.index)||c.index<0||c.index>n||(c.phase==='complete'&&c.index!==n)||(c.phase!=='complete'&&c.index>=n)||(c.phase==='accepted'&&c.index!==0))throw Error('Invalid ceremony checkpoint.');
    if(c.phase!=='complete'&&(s.scene!=='atrium'||s.shards?.length||Object.values(s.flags||{}).some(Boolean)||Object.values(s.opening||{}).some(Boolean)))throw Error('Exploration cannot precede the ceremony.');
    if((c.phase==='complete')!==s.receipts?.includes('ceremony'))throw Error('Invalid ceremony receipt.');
    if(s.opening?.bladeClaimed!==s.receipts?.includes('blade')||(s.opening?.bladeClaimed&&!s.opening?.woolnoughMet)||(s.flags?.warden&&!s.opening?.bladeClaimed))throw Error('Invalid blade acquisition.');
  }else if(s.identity?.kind!=='legacy'||s.identity.stats!==null||!['foundation','WOS-R001','WOS-R002'].includes(s.identity.source)||s.ceremony?.phase!=='complete'||s.ceremony.identityId!==null)throw Error('Invalid legacy identity.');
  if(!s.opening||['glimmerSeen','woolnoughMet','bladeClaimed'].some(k=>typeof s.opening[k]!=='boolean'))throw Error('Missing opening progress.');
  const values=growthValues(s);
  if(!AVATARS.some(a=>a.id===s.avatar))throw Error("Invalid student appearance.");
  if (
    !Object.hasOwn(HOUSES,s.house) ||
    !Object.hasOwn(MAPS,s.scene) ||
    typeof s.name !== "string" ||
    s.name.length > 24
  )
    throw Error("Invalid character or location.");
  for (const k of ["x", "y", "hp", "stamina", "playTime"])
    if (!Number.isFinite(s[k])) throw Error("Invalid numeric save field.");
  if (!s.flags || keys.some((k) => typeof s.flags[k] !== "boolean"))
    throw Error("Missing story flags.");
  if (
    !Array.isArray(s.shards) ||
    new Set(s.shards).size !== s.shards.length ||
    s.shards.some((x) => !["rift-a", "rift-b", "rift-c"].includes(x))
  )
    throw Error("Invalid Rift Shards.");
  if (
    !Array.isArray(s.receipts) ||
    s.receipts.length > 20 ||
    s.receipts.some((x) => !["warden", "berries", "crafted", "ceremony", "blade", "tweedle-request", "archives-open", "archive-clue", "archivist", "archives-settled"].includes(x)) ||
    new Set(s.receipts).size !== s.receipts.length
  )
    throw Error("Invalid receipts.");
  if (
    !s.inventory ||
    ["berries", "drink"].some(
      (k) =>
        !Number.isInteger(s.inventory[k]) ||
        s.inventory[k] < 0 ||
        s.inventory[k] > 3,
    )
  )
    throw Error("Invalid inventory.");
  if (
    s.flags.warden !== s.receipts.includes("warden") ||
    (s.flags.warden && s.shards.length !== 3)
  )
    throw Error("Inconsistent Warden progress.");
  if (
    (s.flags.fractured && !s.flags.warden) ||
    (MAPS[s.scene].world === "MIRROR REDFIELD" && !s.flags.fractured) ||
    (s.flags.peter && !s.flags.fractured) ||
    (s.flags.berries && !s.flags.peter) ||
    (s.flags.crafted && !s.flags.berries)
  )
    throw Error("Inconsistent story progress.");
  if (
    s.flags.berries !== s.receipts.includes("berries") ||
    s.flags.crafted !== s.receipts.includes("crafted")
  )
    throw Error("Inconsistent reward receipts.");
  if (
    (!s.flags.crafted && s.inventory.berries !== (s.flags.berries ? 3 : 0)) ||
    s.inventory.drink > (s.flags.crafted ? 1 : 0)
  )
    throw Error("Inconsistent materials.");
  if (
    s.hp <= 0 ||
    s.hp > values.maxHp ||
    s.stamina < 0 ||
    s.stamina > values.maxStamina ||
    s.playTime < 0
  )
    throw Error("Invalid resources.");
  validateGrowth(s);
  validateCampaign(s);validateSupplies(s);
  if(!routeUnlocked(s,s.scene)) throw Error('That route has not been opened.');
  if(MAPS[s.scene].grounds&&!s.archive.settled)throw Error('Complete the Archives return before entering the grounds.');
  s.campusLife??={checked:[],gifts:[]};const life=s.campusLife;
  if(!life||['checked','gifts'].some(k=>!Array.isArray(life[k])||new Set(life[k]).size!==life[k].length||life[k].some(id=>!STUDENT_IDS.includes(id)))||life.gifts.some(id=>!life.checked.includes(id))||(life.checked.length&&!s.flags.crafted))throw Error('Invalid campus conversation record.');
  if(Object.hasOwn(life,'teacherGifts')){
    const gifts=life.teacherGifts;
    if(!Array.isArray(gifts)||new Set(gifts).size!==gifts.length||gifts.some(id=>!Object.hasOwn(TEACHER_GIFTS,id))||(gifts.length&&!s.flags.crafted))throw Error('Invalid teacher gift record.');
  }
  const point=safePoint(s.scene,s);if(!point)throw Error("No safe position exists in this scene.");Object.assign(s,point);
  return s;
}
export class Model {
  constructor(state = initial()) {
    this.s = validateSave(state);
    this.events = [];
    this.persist=()=>{};
    this.presentationClock=0;this.presentationEvents={};
    this.creation=null;
    this.harvestedTrees=new Set();
    this.rng=random;
    this.resetCombat();
  }
  values(){return growthValues(this.s);}
  growth(){return growthSnapshot(this.s);}
  transact(change,expected=this.s.progression.revision,persist=this.persist){
    if(this.boss||this.dead||this.inCeremony())throw Error('Finish the encounter or ceremony first.');
    if(expected!==this.s.progression.revision)throw Error('Your journey has changed. Review the current choices.');
    const next=clone(this.s);change(next);next.progression.revision++;validateSave(next);persist(next);this.s=next;this.entry=clone(next);return this.growth();
  }
  purchaseTalent(id,expected,persist=this.persist){return this.transact(s=>{
    const node=growthSnapshot(s).nodes.find(n=>n.id===id);if(!node||!node.canBuy)throw Error(node?.denial||'Unknown talent.');
    s.progression.ranks[id]=node.rank+1;
  },expected,persist);}
  respec(expected,persist=this.persist){return this.transact(s=>{
    if(!['atrium','chapel','library','mirror-library'].includes(s.scene))throw Error('Visit a safe college service to reshape your talents.');
    const g=growthSnapshot(s);if(!g.spent)throw Error('No talents have been learned.');if(g.fragments<g.respecCost)throw Error('You need '+g.respecCost+' Star Fragments.');
    s.progression.fragments-=g.respecCost;s.progression.fragmentSpent+=g.respecCost;s.progression.respecs++;s.progression.ranks={};
    const v=growthValues(s);s.hp=Math.min(s.hp,v.maxHp);s.stamina=Math.min(s.stamina,v.maxStamina);
  },expected,persist);}
  present(type){this.presentationEvents[type]=this.presentationClock;}
  advancePresentation(dt){this.presentationClock+=Math.min(dt,.1);}
  recentPresentation(type,duration){return Number.isFinite(this.presentationEvents[type])&&this.presentationClock-this.presentationEvents[type]<duration;}

  beginCreation(profile={},persist=()=>{}){const d=newDraft(profile);persist(d);this.creation=d;return this.creationSnapshot();}
  restoreCreation(raw){this.creation=validateDraft(raw);return this.creationSnapshot();}
  editCreation(profile,persist=()=>{}){if(!this.creation||this.creation.history.length)throw Error('This profile is locked to its rolls. Start a new character to change it.');const d=validateDraft({...this.creation,profile});persist(d);this.creation=d;return this.creationSnapshot();}
  rollCreation(expected,persist=()=>{}){if(!this.creation)throw Error('Start a character first.');const d=rolledDraft(this.creation,expected,this.rng);persist(d);this.creation=d;return this.creationSnapshot();}
  creationSnapshot(){const d=this.creation;if(!d)return null;const result=d.history.at(-1);return {phase:d.phase,draft:clone(d.profile),archetypeLabel:ARCHETYPES[d.profile.archetype].name,stats:result?clone(result.stats):null,statDescriptions:STAT_DESCRIPTIONS,house:result?.house||null,rollsUsed:d.history.length,remainingAttempts:5-d.history.length,canRoll:!d.history.length,canReroll:d.history.length>0&&d.history.length<5,canAccept:!!result,rollId:result?.rollId||d.id,identityId:d.id};}
  acceptCreation(expected,persist=()=>{}){if(!this.creation)throw Error('This identity has already been accepted.');const identity=acceptedIdentity(this.creation,expected);const state={...initial(identity.result.house,identity.profile.name),avatar:identity.profile.avatar,creationOrigin:'destiny-r004',identity,ceremony:{phase:'accepted',index:0,identityId:identity.id},opening:{glimmerSeen:false,woolnoughMet:false,bladeClaimed:false}};const values=combatValues(identity.result.stats);state.hp=values.maxHp;state.stamina=values.maxStamina;validateSave(state);persist(state);this.s=state;this.creation=null;this.harvestedTrees.clear();this.resetCombat();return clone(state);}
  ceremonyCheckpoint(){return this.s.identity.kind==='rolled'&&this.s.ceremony.phase!=='complete'?`${this.s.identity.id}:${this.s.ceremony.phase}:${this.s.ceremony.index}`:null;}
  ceremonyCommand(command,expected,persist=()=>{}){if(!expected||expected!==this.ceremonyCheckpoint())throw Error('That ceremony moment has already changed.');const next=clone(this.s),c=next.ceremony,n=ceremonyLines(next.identity).length;
    if(command==='begin'&&c.phase==='accepted')c.phase='ceremony';
    else if(command==='advance'&&c.phase==='ceremony')c.index++;
    else if(command==='skip')c.index=n;
    else throw Error('That ceremony action is unavailable.');
    if(c.index===n){c.phase='complete';if(!next.receipts.includes('ceremony'))next.receipts.push('ceremony');}
    validateSave(next);persist(next);this.s=next;return c.phase;
  }
  inCeremony(){return this.s.ceremony.phase!=='complete';}
  resetCombat() {
    this.boss = null;
    this.inks=[];this.puddles=[];this.pendingVictory=false;this.presentationEvents={};
    this.attack = null;
    this.cooldown = 0;
    this.combo = 0;
    this.comboWindow = 0;
    this.dodge = 0;
    this.dodgeOrigin = null;
    this.counter = null;this.counterPresentation=null;
    this.invuln = 0;
    this.guard = false;
    this.parry = 0;
    this.active = 0;
    this.activeCooldown = 0;
    this.facing = { x: 1, y: 0 };
    this.effects = [];
    this.dead = false;
    this.lock = false;
    this.buffer = 0;
    this.spawnField();
    this.entry = clone(this.s);
  }
  emit(type, data = {}) {
    this.events.push({ type, ...data });
  }
  objective() {
    const s = this.s;
    if(this.inCeremony())return 'The Constellation Ceremony';
    if(!s.opening.glimmerSeen)return 'Step onto the Green-facing balcony';
    if(!s.opening.woolnoughMet)return 'Investigate the glimmer — find Mr Woolnough at the dry lake';
    if(!s.opening.bladeClaimed)return 'Retrieve the Starlight Blade from the basin';
    if (!s.flags.warden)
      return s.shards.length < 3
        ? `Gather Rift Shards at the lake (${s.shards.length}/3)`
        : "Awaken and defeat the Stone Warden";
    if (!s.flags.fractured) return "Approach the lake threshold";
    if (!s.flags.peter) return "Find Peter Rabbit in Mirror Redfield";
    if (!s.flags.berries) return "Gather mulberries beyond Peter";
    if (!s.flags.crafted) return "Return to Mr Del in the Library below the Atrium";
    if(!s.archive.requested)return 'Find Dee and Dum in the Mirror Library';
    if(!s.archive.delivered)return s.inventory.drink?'Bring the stamina drink to Dee in the Mirror Library':'Make a replacement drink with Mr Del; mulberries can be gathered again';
    if(!s.archive.clue)return 'Enter the Archives hall and read the west catalogue';
    if(!s.archive.defeated)return 'Approach the Archivist — clear Ink Seeps and strike its open binding';
    if(!s.archive.settled)return 'Return to Dee and Dum to settle the Archives journey';
    return campaignObjective(s);
  }
  objects() {
    return MAPS[this.s.scene].objects.filter(
      (o) =>
        campaignVisible(this.s,o)&&
        !(o.chapter3&&!this.s.archive.settled)&&
        !(o.id==='starlight-blade'&&this.s.opening.bladeClaimed)&&

        !(o.kind === "shard" && this.s.shards.includes(o.id)) &&
        !(o.id === "warden" && (this.s.flags.warden || this.boss)),
    );
  }
  nearby() {
    if (this.boss || this.dead || this.inCeremony()) return null;
    return (
      this.objects()
        .filter((o) => dist(o, this.s) < 85)
        .sort((a, b) => dist(a, this.s) - dist(b, this.s))[0] || null
    );
  }
  say(speaker, lines) {
    this.emit("dialogue", { speaker, lines });
  }
  checkpoint() {
    this.emit("checkpoint");
  }
  transition(scene, point = SPAWNS[scene]) {
    if(this.inCeremony()||this.boss)return false;
    if(MAPS[scene]?.grounds&&!this.s.archive.settled){this.say('The grounds',['Return to Dee and Dum after the Archivist before following this path.']);return false;}
    if(scene==='archives-hall'&&!this.s.archive.delivered){this.say('The Archives',['Help Dee and Dum before entering the catalogue hall.']);return false;}
    if (!MAPS[scene]) {
      this.emit("notice", { text: "This route is not ready." });
      return false;
    }
    if(!routeUnlocked(this.s,scene)) {this.say('Closed route',['Follow the current journal objective to open this route.']);return false;}
    if(hasStep(this.s,'warning')&&!hasStep(this.s,'boat')&&MAPS[this.s.scene].world!==MAPS[scene].world){
      this.say('The crossing',['The boat is missing. Search near the Mirror shore.']);return false;
    }
    const safe=safePoint(scene,point);if(!safe){this.emit("notice",{text:"The destination is obstructed. You remain on the safe side."});return false;}
    if(scene==='mirror-library'&&this.s.scene==='archives-hall')this.s.archive.salvaged=false;
    const crossing=MAPS[this.s.scene].world!==MAPS[scene].world;
    if(scene!==this.s.scene)this.harvestedTrees.clear();
    this.s.scene = scene;
    Object.assign(this.s, safe);
    this.resetCombat();
    this.checkpoint();
    if(crossing)this.emit('travel-transition');
    if(scene==='balcony'&&!this.s.opening.glimmerSeen){this.s.opening.glimmerSeen=true;this.checkpoint();this.say('A distant glimmer',['Beyond College Green, a light pulses from the dry lake basin. It is too steady to be sunlight.','Mr Woolnough is at the lake. Follow the stairs down to the Green-edge path and find him.']);}
    return true;
  }
  interact() {
    const o = this.nearby();
    if (!o) return;
    const s = this.s;
    if(this.campaignInteraction(o))return;
    if(o.kind==='pen-cache'||o.kind==='berry-tree'){this.gatherSupplies(o);return;}
    if(o.kind==='resident-teacher'){
      const gift=TEACHER_GIFTS[o.id];
      const addPens=s.flags.crafted&&gift&&s.supplies.pens<3;
      const canGive=s.flags.crafted&&gift&&!(s.campusLife.teacherGifts||[]).includes(o.id)&&
        (gift==='drink'?s.inventory.drink===0:s.supplies.antidote<2);
      if(addPens||canGive){
        const pens=addPens?3-s.supplies.pens:0;
        this.transact(n=>{
          if(addPens)n.supplies.pens=3;
          if(canGive){
            (n.campusLife.teacherGifts??=[]).push(o.id);
            if(gift==='drink')n.inventory.drink++;
            else n.supplies.antidote++;
          }
        });
        const bottle=gift==='drink'?'Stamina Drink':'Ink Antidote';
        const received=[...(canGive?['1 '+bottle]:[]),...(pens?[pens+(pens===1?' discarded pen':' discarded pens')]:[])];
        this.emit('notice',{text:'Received '+received.join(' and ')});
        this.say(o.name,[canGive?'Here, take this '+bottle+'. You might need it.':'Take these spare pens to a workbench. You can use the ink to make an antidote.']);
        return;
      }
      this.say(o.name,[s.archive.settled?campaignObjective(s):residentHint(s)]);return;
    }
    if(o.kind==='ambient-student'){
      let gift=null;
      const index=STUDENT_IDS.indexOf(o.id);
      const reliable=SUPPLY_STUDENTS.includes(o.id);
      const checked=s.campusLife.checked.includes(o.id);
      if(s.flags.crafted&&!s.campusLife.gifts.includes(o.id)&&(!checked||reliable)&&(!s.inventory.drink||s.inventory.berries<3)){
        if(reliable||this.rng()<.12)gift=s.inventory.drink?'berries':'drink';
        if(!checked||gift)this.transact(n=>{
          if(!checked)n.campusLife.checked.push(o.id);
          if(gift){n.inventory[gift]=gift==='berries'?3:1;n.campusLife.gifts.push(o.id);}
        });
      }
      const berries=3-s.inventory.berries;
      if(gift)this.emit('notice',{text:gift==='drink'?'Received 1 Stamina Drink':'Received '+berries+(berries===1?' mulberry':' mulberries')});
      this.say(o.speaker,gift==='drink'?['Here, take this Stamina Drink. I packed an extra.']:gift==='berries'?['Here, take some mulberries. I picked them earlier.']:[studentHint(this.s,index),...(!s.supplies.pens&&s.flags.crafted?['There are spare pens in the Library, Staffroom and Admin.']:[])]);
      return;
    }
    if(o.kind==='crafting-table'){if(!s.flags.crafted&&s.scene!=='library'){this.say('Crafting table',['A little star is carved into the worktop. Ask Mr Del in the Real Library to show you the mulberry recipe first.']);return;}this.emit('craft',{station:o.id});return;}
    if(o.card){this.emit('scene-dialogue',{id:o.card});return;}
    if(this.archiveInteraction(o))return;
    if(o.id==='woolnough'&&s.opening.bladeClaimed){this.say('Mr Woolnough',[residentHint(s)]);return;}
    if(o.id==='woolnough'){s.opening.woolnoughMet=true;this.checkpoint();this.say('Mr Woolnough',['Look at the cracks. The water is going down into the ground. That light appeared after the bank gave way.','Stay where I can see you, '+s.name+'. If anything moves, come straight back. I cannot tell yet what is beneath us.']);return;}
    if(o.id==='starlight-blade'){if(!s.opening.woolnoughMet){this.say('The glimmer',['Mr Woolnough watches from the edge of the basin. Speak to him before approaching the light.']);return;}this.transact(n=>{n.opening.bladeClaimed=true;if(!n.receipts.includes('blade'))n.receipts.push('blade');});this.spawnField();this.emit('dialogue',{cinematic:'blade',speaker:'The Starlight Blade',lines:['The hilt is cold. You pull—and for a moment the whole basin seems to hold its breath.','The blade rises from the mud. Starlight runs along its edge, answering the constellation that named you.','Across the lake-bed, three fallen lights stir. The stone figure turns its head.']});return;}
    if(o.kind==="crossing"){
      if(!s.flags.fractured){this.say("The lake threshold",["The Warden still seals the boundary. Investigate the dry lake basin first."]);return;}
      const target=MAPS[s.scene].world==="REAL REDFIELD"?"mirror-campus":"campus";
      this.transition(target,{x:o.x,y:o.y});return;
    }
    if(o.kind==="reservation"){this.say(MAPS[s.scene].world==="REAL REDFIELD"?"The COLA":"The Observatory",["The landmark is present. Its interior is reserved for a later chapter."]);return;}
    if(o.dest){this.transition(o.dest,o.spawn);return;}
    if (o.kind === "shard") {
      if(!s.opening.bladeClaimed){this.say("Rift Shard",["The fragment answers the light at the centre of the basin. Find the Starlight Blade first."]);return;}
      s.shards.push(o.id);
      this.emit("notice", {
        text: `Rift Shard ${s.shards.length}/3 recovered`,
      });
      this.checkpoint();
      return;
    }
    if (o.id === "lake-door") {
      this.transition("lake");
      return;
    }
    if (o.id === "court-door") {
      this.transition("atrium", { x: 1050, y: 410 });
      return;
    }
    if (o.id === "refuge") {
      s.hp = this.values().maxHp;
      s.stamina = this.values().maxStamina;
      this.checkpoint();
      this.say("Star basin", [
        "A quiet light restores your health and stamina. Your journey is recorded.",
      ]);
      return;
    }
    if (o.id === "warden") {
      if (s.shards.length < 3)
        this.say("Stone Warden", [
          "Three scattered lights remain. Gather them before facing the Warden.",
        ]);
      else this.startBoss();
      return;
    }
    if (o.id === "threshold") {
      if (!s.flags.warden) {
        this.say("The threshold", ["The Warden holds the boundary closed."]);
        return;
      }
      const first = !s.flags.fractured;
      s.flags.fractured = true;
      this.transition("mirror");
      if (first)
        this.say("At the threshold", [
          "The Warden falls, but the boundary still trembles. Crossing it fractures the Starlight Blade.",
          "A star-edge remains bound to the hilt. Your attacks and defences remain available.",
          "Beyond the glass, a familiar lake has become a stranger. Find someone who knows this place.",
        ]);
      return;
    }
    if (o.id === "return") {
      this.transition("lake", { x: 1200, y: 460 });
      return;
    }
    if (o.id === "peter") {
      s.flags.peter = true;
      this.checkpoint();
      this.say(
        "Peter Rabbit",
        s.flags.berries
          ? [
              "You have the mulberries. Take them through the threshold to Mr Del.",
            ]
          : [
              "You have come through as well? I am Peter. I was looking for a way back when the path changed beneath me.",
              "Those mulberries are safe. Mr Del made a drink from them before. If you can reach your Library, he may help us again.",
            ],
      );
      return;
    }
    if (o.id === 'berries') {
      if(s.flags.crafted){this.harvestMulberries(o.id);return;}
      if(!s.flags.peter){this.say('Mulberry bush',['Someone nearby may know what these berries are for.']);return;}
      if(!s.receipts.includes('berries')){
        this.harvestMulberries(o.id,true);
        this.say('Mulberries',['Take these through the threshold, then follow the lake path to Mr Del.']);
      }else this.say('Mulberries',['Take your mulberries to Mr Del in the Real Library.']);
      return;
    }
    if (o.id === "del") {
      if (s.flags.crafted && s.inventory.berries!==3) {
        this.say("Mr Del", [s.inventory.drink?"There you are. Take that to Dee and Dum in the other Library. Use the boat ramp to cross, and mind your footing.":"Already drank it? Bring me three more mulberries from beside Peter. We will make another.","A useful recipe is one you can make twice."]);return;
      }
      if (s.inventory.berries === 3) {
        this.emit("craft");
        return;
      }
      this.say("Mr Del", [
        "Slow down a moment. That blade looks older than anything in our cupboards. How did you come by it?",
        "Do not wear yourself out swinging at everything. Watch what is coming, then choose your moment.",
        "I saw the light over the lake. If you are going back, take the Green-edge path and keep clear of the broken bank.",
      ]);
    }
  }
  nearbyStation(id) {return id&&this.objects().find(o=>o.id===id&&o.kind==='crafting-table'&&dist(o,this.s)<85);}
  craft(stationId=null) {
    const station=this.nearbyStation(stationId);
    if(this.boss||(!(this.s.scene==='library')&&!(station&&this.s.flags.crafted))||this.s.inventory.berries!==3||this.s.inventory.drink)return false;
    this.transact(s=>{s.inventory.berries=0;s.inventory.drink=1;s.flags.crafted=true;if(!s.receipts.includes('crafted'))s.receipts.push('crafted');grantReward(s,'crafted');});
    this.craftOrigin={scene:this.s.scene,x:station?.x??this.s.x,y:station?.y??this.s.y};this.present('craftSuccess');
    this.say(station?'Crafting table':'Mr Del',['Three mulberries, one stamina drink. Dee is looking after Dum in the Mirror Library. They may have a use for it.','If you drink it first, gather more mulberries and I can make another. Your journey will not end for want of a bottle.']);return true;
  }
  drink() {
    const cap = this.values().maxStamina;
    if (this.s.inventory.drink < 1 || this.s.stamina >= cap ||
        this.dead || this.inCeremony() || this.pendingVictory) return false;
    const restored = cap - this.s.stamina;
    if (this.boss) {
      // Encounter retry restores the entry snapshot, including the bottle.
      this.s.inventory.drink--;
      this.s.stamina = cap;
    } else {
      const next = clone(this.s);
      next.inventory.drink--;
      next.stamina = cap;
      validateSave(next);
      this.persist(next);
      this.s = next;
    }
    this.emit("notice", {text: `Stamina restored (+${Number(restored.toFixed(1)) || '<0.1'})`});
    return true;
  }
  talentPreview(node) {
    const current = this.values()[node.effect];
    if (node.rank >= node.maxRank) return {current, next:null};
    const ranks = {...this.s.progression.ranks, [node.id]:node.rank+1};
    const preview = {...this.s, progression:{...this.s.progression,ranks}};
    return {current,next:growthValues(preview)[node.effect]};
  }
  startBoss() {
    if(this.inCeremony()||!this.s.opening.bladeClaimed)return;
    this.entry = clone(this.s);
    this.boss = {
      kind:"warden",name:"STONE WARDEN",
      x: 780,
      y: 460,
      hp: 960,
      maxHp: 960,
      phase: 1,
      state: "approach",
      timer: 1.5,
      cycle: 0,
      stagger: 0,
      shield: 0,
      tx: 780,
      ty: 460,
    };
    this.emit("notice", {
      text: "STONE WARDEN · Watch the ring. Step out or defend.",
    });
  }
  startCampaignBoss(kind) {
    const configs={atrium:{scene:'atrium',requires:'boat',name:'ATRIUM WARDENS',hp:660,x:645,y:370},
      echo:{scene:'echo-vault',requires:'supplies',name:'THE ECHO',hp:1320,x:750,y:425}};
    const config=configs[kind];
    if(!config||this.boss||this.dead||this.s.scene!==config.scene||!hasStep(this.s,config.requires)||hasStep(this.s,kind))return false;
    this.entry=clone(this.s);
    this.field=[];
    this.boss={kind,name:config.name,x:config.x,y:config.y,hp:config.hp,maxHp:config.hp,
      phase:1,state:'approach',timer:1.2,cycle:0,stagger:0,shield:0,tx:config.x,ty:config.y};
    return true;
  }
  retreat() {
    if (!this.boss || this.dead) return false;
    this.s.x = this.entry.x;
    this.s.y = this.entry.y;
    this.resetCombat();
    this.checkpoint();

    return true;
  }
  retry() {
    if (!this.entry) return;
    const kind=this.boss?.kind;
    this.s = clone(this.entry);
    this.resetCombat();
    if(kind==='archivist')this.startArchivist();
    else if(kind==='warden')this.startBoss();
    else if(kind==='atrium'||kind==='echo')this.startCampaignBoss(kind);
  }
  useActive() {
    if (this.dead || this.pendingVictory || this.activeCooldown > 0||this.inCeremony()||!this.s.opening.bladeClaimed) return;
    this.active = 5;
    this.s.hp=Math.min(this.values().maxHp,this.s.hp+this.values().activeHeal);
    this.activeCooldown = this.values().activeCooldown;
    if (this.s.house === "Hydrus") this.s.stamina = this.values().maxStamina;
    if (this.s.house === "Castor") {
      this.dodgeOrigin = null;
      this.invuln = 0.5;
      this.dodge = 0.3;
    }
    this.emit("notice", { text: HOUSES[this.s.house].active });
  }
  strike(heavy = false) {
    if (this.dead || this.dodge > 0||this.inCeremony()||!this.s.opening.bladeClaimed) return;
    if (this.attack || this.cooldown > 0) {
      this.buffer = heavy ? 2 : 1;
      this.bufferTime = 0.18;
      return;
    }
    this.combo = this.comboWindow > 0 ? (this.combo % 3) + 1 : 1;
    this.comboWindow = 0.9;
    this.guard = false;
    this.attack = {
      t: 0,
      heavy,
      hit: false,
      angle: Math.atan2(this.facing.y, this.facing.x),
      duration: heavy ? 0.7 : 0.36,
    };
  }
  evade() {
    if (this.dead || this.dodge > 0 ||this.inCeremony()|| this.s.stamina < this.values().dodgeCost) return;
    this.s.stamina -= this.values().dodgeCost;
    this.dodgeOrigin = {x:this.s.x,y:this.s.y};
    this.dodge = 0.25;
    this.invuln = 0.3;
    this.attack = null;
    this.buffer = 0;
  }
  dart() {
    const s=this.s;
    if(this.dead||this.pendingVictory||this.inCeremony()||!s.opening.bladeClaimed||this.dodge<=0||!this.dodgeOrigin||s.stamina<8)return false;
    const target=this.lockTarget();
    if(!target||target.hp<=0||dist(s,target)>220||!this.clearStrikePath(target))return false;
    s.stamina-=8;
    this.dodge=0;this.invuln=0;this.guard=false;this.buffer=0;
    this.attack={t:0,heavy:false,hit:false,dart:true,target,angle:Math.atan2(target.y-s.y,target.x-s.x),duration:.48};
    this.present('dart');
    this.emit('notice',{text:'DART THRUST'});
    return true;
  }
  clearStrikePath(target) {
    const s=this.s, steps=Math.ceil(dist(s,target)/12);
    for(let i=1;i<steps;i++){
      const t=i/steps;
      if(blocked(s.scene,s.x+(target.x-s.x)*t,s.y+(target.y-s.y)*t,10))return false;
    }
    return true;
  }
  strikeReaches(attack,target) {
    if(attack.dart && (attack.target!==target||!this.clearStrikePath(target)))return false;
    const angle=Math.atan2(target.y-this.s.y,target.x-this.s.x);
    const delta=Math.atan2(Math.sin(angle-attack.angle),Math.cos(angle-attack.angle));
    return dist(this.s,target)<(attack.dart?91:attack.heavy?140:116)&&Math.abs(delta)<(attack.dart?.9:1.55);
  }
  bladeDamage(attack) {
    const v=this.values();
    let damage=(attack.dart?33:attack.heavy?48:this.combo===3?30:20)*v.damage*(attack.heavy?1+v.heavyBonus:1);
    if(v.critical>0&&this.rng()<v.critical)damage*=1.25;
    if(this.active>0&&['Altair','Hydrus'].includes(this.s.house))damage*=1.5;
    return damage;
  }
  openCounter(target, type) {
    if (!target) return;
    this.counter = {target,type,expires:this.s.playTime+1.6};
    this.emit("notice", {text:`${type.toUpperCase()} · Counter now`});
  }
  takeCounter(target) {
    const counter = this.counter;
    if (target.state !== 'recover' || counter?.target !== target ||
        this.s.playTime > counter.expires) return 1;
    this.counterPresentation={target,type:counter.type,at:this.presentationClock};this.present('counterSuccess');
    this.counter = null;
    this.emit("notice", {text:"COUNTER"});
    return 1 + this.values()[counter.type + 'Counter'];
  }
  resolveEnemyHit(target, centre, radius, damage, unblockable) {
    const inRange = dist(this.s, centre) < radius;
    // A real dodge can pass through the hit or carry the player out of its radius.
    if (this.dodge > 0 && this.dodgeOrigin &&
        (inRange || dist(this.dodgeOrigin, centre) < radius)) {
      this.openCounter(target, 'dodge');
      return 'dodge';
    }
    if (inRange) return this.hitPlayer(damage, unblockable, target);
  }
  hitPlayer(damage, unblockable, source = this.boss) {
    if (this.invuln > 0 || this.dead) return;
    const b = this.boss;
    if (this.guard && !unblockable && this.parry > 0) {
      if(b?.kind!=="archivist"&&b){b.chain=0;b.state = "recover";b.timer = b.kind==='echo'?1.25:1.8;b.stagger = 0;}
      this.present("parrySuccess");
      this.parry = 0;
      this.openCounter(source, "parry");
      return 'parry';
    }
    const blockedHit=this.guard&&!unblockable&&this.s.stamina>=this.values().guardCost;
    if (blockedHit) {
      this.s.stamina -= this.values().guardCost;
      damage *= this.values().blockDamage;
      this.openCounter(source, "block");
      this.present("blockSuccess");
    } else if (this.guard && !unblockable) {
      this.counter = null;
      this.guard = false;
      this.present("guardBreak");
      this.emit("notice", { text: "Guard broken · Evade and recover" });
    } else {
      this.counter = null;
    }
    if (this.active > 0 && this.s.house === "Sirius") damage *= 0.35;
    damage*=1-this.values().mitigation;
    this.s.hp = Math.max(0, this.s.hp - damage);
    this.invuln = 0.6;
    this.attack = null;
    this.present("hurt");this.emit("hurt");
    if (this.s.hp === 0) {
      this.dead = true;this.present("defeat");
      this.emit("defeat");
    }
    return blockedHit?'block':'hit';
  }
  move(dx, dy) {
    const s=this.s,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/4));
    for(let i=0;i<n;i++){const x=clamp(s.x+dx/n,36,MAPS[s.scene].width-36),y=clamp(s.y+dy/n,36,MAPS[s.scene].height-36);if(!blocked(s.scene,x,s.y))s.x=x;if(!blocked(s.scene,s.x,y))s.y=y;}
  }

  tick(dt, input = {}) {
    if (this.dead||this.inCeremony()||this.pendingVictory) return;
    const s = this.s;
    s.playTime += dt;
    this.tickPoison(dt);if(this.dead)return;
    for (const key of [
      "cooldown",
      "comboWindow",
      "dodge",
      "invuln",
      "parry",
      "active",
      "activeCooldown",
    ])
      this[key] = Math.max(0, this[key] - dt);
    this.effects = this.effects.filter((e) => (e.life -= dt) > 0);
    if (this.buffer) {
      this.bufferTime -= dt;
      if (this.bufferTime <= 0) this.buffer = 0;
      else if (!this.attack && this.cooldown === 0) {
        const heavy = this.buffer === 2;
        this.buffer = 0;
        this.strike(heavy);
      }
    }
    if (input.guard && !this.guard && !this.attack && this.dodge === 0)
      this.parry = this.values().parryWindow;
    const wasGuarding=this.guard;
    this.guard = !!input.guard && !this.attack && this.dodge === 0;
    if(this.guard&&!wasGuarding)this.present("guardRaised");
    if(!this.guard&&wasGuarding&&!input.guard)this.present("guardLowered");
    if (!this.guard && this.dodge === 0)
      s.stamina = Math.min(this.values().maxStamina, s.stamina + this.values().staminaRegen * dt);
    let dx = input.x || 0,
      dy = input.y || 0;

    const n = Math.hypot(dx, dy);
    if (n > 1) {
      dx /= n;
      dy /= n;
    }
    // Campus projection compresses Y by .78: invert it after normalising screen input.
    if(MAPS[s.scene].campus)dy/=.78;
    if (n > 0 && this.dodge === 0)
      this.facing = {
        x: dx / (Math.hypot(dx, dy) || 1),
        y: dy / (Math.hypot(dx, dy) || 1),
      };
    const locked=this.lock&&this.lockTarget();
    if (locked) {
      const target=locked,d=dist(s,target)||1;
      this.facing={x:(target.x-s.x)/d,y:(target.y-s.y)/d};
    }
    const speed =
      this.dodge > 0
        ? 540
        : this.attack
          ? 75
          : this.guard
            ? 90
            : input.sprint && !this.boss
              ? (MAPS[s.scene].campus?520:260)
              : (MAPS[s.scene].campus?300:195);
    if (this.dodge > 0) {
      dx = this.facing.x;
      dy = this.facing.y;
    }
    const slow=this.puddles.some(p=>Math.hypot(s.x-p.x,s.y-p.y)<72)&&!this.dodge ? .7 : 1;
    if(this.attack?.dart&&!this.attack.hit){
      const lunge=Math.min(720*dt,Math.max(0,dist(s,this.attack.target)-44));
      this.move(Math.cos(this.attack.angle)*lunge,Math.sin(this.attack.angle)*lunge);
    }else this.move(dx * speed * dt*slow, dy * speed * dt*slow);
    if (this.attack) {
      const a = this.attack;
      a.t += dt;
      if (!a.hit && a.t >= (a.dart ? .20 : a.heavy ? 0.25 : 0.1)) {
        a.hit = true;
        const b = this.boss;
        if(b?.kind==='archivist'){this.archiveStrike(a);}
        else if (!b) this.fieldStrike(a);
        else if (this.strikeReaches(a,b)) {
            let dmg=this.bladeDamage(a);
            if (b.state !== "recover") dmg = Math.round(dmg * (b.kind==='echo'?.12:.3));
            dmg=Math.round(dmg*this.takeCounter(b)*10)/10;
            b.hp = Math.max(0, b.hp - dmg);
            this.effects.push({ x: b.x, y: b.y, life: 0.5, text: String(dmg) });
            if (b.shield <= 0&&b.kind!=='echo') {
              b.stagger += a.heavy ? 2 : 1;
              if (b.stagger >= 6) {
                b.state = "recover";
                b.timer = 1.5;
                b.stagger = 0;
                b.shield = 5;
              }
            }
            if (b.hp <= 0) {
              this.finishVictory();
            } else if (b.hp <= b.maxHp / 2 && b.phase === 1) {
              b.phase = 2;
              b.state = "recover";
              b.timer = 1.5;
              b.stagger = 0;
              this.emit("notice", {
                text: "PHASE II · Broken rings cannot be guarded. Leave the marked ground.",
              });
            }
        }
      }
      if (a.t >= a.duration) {
        this.attack = null;
        this.cooldown = 0.04;
      }
    }
    const b = this.boss;
    if(!b){this.tickField(dt);return;}
    if(this.pendingVictory)return;
    if(b.kind==='archivist'){this.tickArchivist(dt);return;}
    b.shield = Math.max(0, b.shield - dt);
    b.timer -= dt;
    if (b.state === "approach") {
      const d = dist(b, s) || 1;
      if (d > 125) {
        b.x += ((s.x - b.x) / d) * 90 * dt;
        b.y += ((s.y - b.y) / d) * 90 * dt;
      }
      if (b.timer <= 0 && d < 240) {
        b.state = "windup";
        b.timer = b.kind==='echo' ? (b.phase===1?.83:.63) : b.phase === 1 ? 1.05 : 0.8;
        b.tx = s.x;
        b.ty = s.y;
        b.unblockable = b.phase === 2 && b.cycle % 2 === 0;
        if(b.kind==='echo')b.chain=b.phase===2&&!b.unblockable?1:0;
      }
    } else if (b.state === "windup" && b.timer <= 0) {
      b.state = "impact";
      b.timer = 0.22;
      const centre = b.unblockable ? { x: b.tx, y: b.ty } : b;
      this.resolveEnemyHit(b, centre, b.unblockable ? 120 : 160, b.kind==='echo'?(b.unblockable?34:26):b.unblockable?30:22, b.unblockable);
    } else if (b.state === "impact" && b.timer <= 0) {
      if(b.chain){b.chain=0;b.state='windup';b.timer=.56;return;}
      b.state = "recover";
      b.timer = b.phase === 1 ? 1.4 : 1.1;
    } else if (b.state === "recover" && b.timer <= 0) {
      b.state = "approach";
      b.timer = 0.7;
      b.cycle++;
    }
  }
  lockTarget(){
    if(!this.boss)return this.fieldTarget();
    if(this.boss.kind==='archivist'&&this.boss.state==='ink')return this.inks.filter(e=>e.hp>0).sort((a,b)=>dist(this.s,a)-dist(this.s,b))[0]||null;
    return this.boss;
  }
  finishVictory(){
    if(!this.boss)return false;
    const id=this.boss.kind,next=clone(this.s);
    if(id==='atrium'&&!this.boss.second){
      const b=this.boss;
      Object.assign(b,{second:true,name:'ATRIUM WARDEN II',hp:560,maxHp:560,x:930,y:400,phase:2,
        state:'approach',timer:1.1,cycle:0,stagger:0,shield:0,chain:0});
      this.counter=null;
      this.emit('notice',{text:'A second Warden approaches. Watch for the broken ring.'});
      return true;
    }
    if(id==='echo'||id==='atrium')recordStep(next,id);
    else {
      if(id==='archivist')next.archive.defeated=true;else next.flags.warden=true;
      if(!next.receipts.includes(id))next.receipts.push(id);
      grantReward(next,id);
    }
    try{validateSave(next);this.persist(next);}catch(e){this.pendingVictory=true;this.emit('victory-save-failed',{text:e.message});return false;}
    this.s=next;this.entry=clone(next);this.boss=null;this.inks=[];this.puddles=[];this.pendingVictory=false;this.present('celebrate');
    if(id==='echo'||id==='atrium'){this.say(id==='echo'?'The quiet chamber':'The Atrium',[id==='echo'?'Two star fragments lie where the Echo fell.':'The tapestries are safe. Report to Mr Aldous in Admin.']);return true;}
    this.say(id==='archivist'?'The Archivist':'Stone Warden',id==='archivist'?['The binding opens. The scattered pages settle; the catalogue is quiet.','The lower stairs remain sealed. Return to Dee and Dum to tell them what you found.']:['The Warden bows and crumbles. The threshold to the east is open.']);return true;
  }
  archiveStrike(a){
    const b=this.boss,s=this.s;
    const targets=b.state==='ink'?this.inks.filter(e=>e.hp>0):[b];
    for(const target of targets){
      if(!this.strikeReaches(a,target))continue;
      let damage=this.bladeDamage(a);
      damage *= this.takeCounter(target);
      if(target===b){const floor=b.phase===1?360:b.phase===2?180:0;b.hp=Math.max(floor,b.hp-damage);}
      else target.hp=Math.max(0,target.hp-damage);
      this.present('hit');this.effects.push({x:target.x,y:target.y,life:.5,text:String(Math.round(damage))});
      if(target===b){if(b.hp<=0){this.finishVictory();return;}if(b.phase<3&&b.hp<=b.maxHp-b.phase*180){b.phase++;b.state='ink';this.spawnInk();this.emit('notice',{text:'SEAL '+b.phase+' · New Ink Seeps'});}}
    }
  }
  snapshot() {
    if (this.boss || this.dead)
      throw Error("Finish or leave the encounter before saving.");
    return validateSave(this.s);
  }
}

Object.assign(Model.prototype,archiveMethods,campaignMethods,fieldMethods);
