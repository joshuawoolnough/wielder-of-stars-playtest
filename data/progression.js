// Earned growth never rewrites the accepted starting roll.
export const LEVEL_CAP = 25;
export const xpForLevel = level => 100 * (level - 1) + 25 * (level - 1) * (level - 2);
export function levelForXP(xp) { let level = 1; while (level < LEVEL_CAP && xp >= xpForLevel(level + 1)) level++; return level; }
export const REWARDS = {
  warden: { xp: 120, fragments: 10, label: 'Stone Warden' },
  crafted: { xp: 80, fragments: 5, label: 'Crafting lesson' },
  'archives-open': { xp: 100, fragments: 5, label: 'Help for Dum' },
  'archive-clue': { xp: 60, fragments: 5, label: 'The unfinished catalogue' },
  archivist: { xp: 300, fragments: 15, label: 'The Archivist' },
  'archives-settled': { xp: 100, fragments: 10, label: 'Return to the twins' },
  'football-returned': {xp:65, fragments:3, label:'Football delivered'},
  'friends-reunited': {xp:160, fragments:6, label:'Mole and Ratty reunited'},
  'stars-aligned': {xp:100, fragments:4, label:'Altair alignment observed'},
  'atrium-defended': {xp:240, fragments:8, label:'Atrium defended'},
  'del-rescued': {xp:165, fragments:6, label:'Mr Del rescued'},
  'supplies-recovered': {xp:125, fragments:5, label:'Supplies recovered'},
  'echo-defeated': {xp:480, fragments:12, label:'Echo defeated'},
  'blade-restored': {xp:280, fragments:8, label:'Starlight Blade restored'},
};
export const BRANCHES = ['Castor', 'Sirius', 'Altair', 'Hydrus'];
// All branches are available to all houses. Every chart star has one talent. Existing talents keep two ranks; new talents have one.
export const TALENTS = [
 {id:'castor-vitality',branch:'Castor',name:'Steady Heart',maxRank:2,cost:1,requires:null,effect:'maxHp',amount:8,description:'+8 maximum health per rank.'},
 {id:'castor-reserve',branch:'Castor',name:'Second Wind',maxRank:2,cost:1,requires:'castor-vitality',effect:'maxStamina',amount:8,description:'+8 maximum stamina per rank.'},
 {id:'castor-step',branch:'Castor',name:'Light Foot',maxRank:2,cost:1,requires:'castor-reserve',effect:'dodgeCost',amount:-2,description:'Dodge costs 2 less stamina per rank.'},
 {id:'sirius-ward',branch:'Sirius',name:'Quiet Resolve',maxRank:2,cost:1,requires:null,effect:'mitigation',amount:.025,description:'Reduce incoming damage by 2.5 more percentage points per rank.'},
 {id:'sirius-guard',branch:'Sirius',name:'Firm Guard',maxRank:2,cost:1,requires:'sirius-ward',effect:'guardCost',amount:-2,description:'A successful block costs 2 less stamina per rank.'},
 {id:'sirius-parry',branch:'Sirius',name:'Clear Moment',maxRank:2,cost:1,requires:'sirius-guard',effect:'parryWindow',amount:.02,description:'Extend the parry window by 0.02 seconds per rank.'},
 {id:'altair-edge',branch:'Altair',name:'Tempered Edge',maxRank:2,cost:1,requires:null,effect:'damage',amount:.05,description:'+5 percentage points to blade damage multiplier per rank.'},
 {id:'altair-charge',branch:'Altair',name:'Patient Strike',maxRank:2,cost:1,requires:'altair-edge',effect:'heavyBonus',amount:.08,description:'+8% charged-strike damage per rank.'},
 {id:'altair-fortune',branch:'Altair',name:'Guiding Spark',maxRank:2,cost:1,requires:'altair-charge',effect:'critical',amount:.02,description:'+2 percentage points to critical chance per rank. Never affects quest drops.'},
 {id:'hydrus-flow',branch:'Hydrus',name:'Returning Tide',maxRank:2,cost:1,requires:null,effect:'staminaRegen',amount:3,description:'+3 stamina regenerated per second per rank.'},
 {id:'hydrus-focus',branch:'Hydrus',name:'Attunement',maxRank:2,cost:1,requires:'hydrus-flow',effect:'activeCooldown',amount:-.75,description:'House ability recharges 0.75 seconds sooner per rank.'},
 {id:'hydrus-renewal',branch:'Hydrus',name:'Living Current',maxRank:2,cost:1,requires:'hydrus-focus',effect:'activeHeal',amount:5,description:'Using your house ability restores 5 health per rank.'},
 {"id": "castor-footwork", "branch": "Castor", "name": "Fleet Step", "maxRank": 1, "cost": 1, "requires": "castor-step", "effect": "dodgeCost", "amount": -1, "description": "Dodges cost 1 less stamina."},
 {"id": "castor-sidestep", "branch": "Castor", "name": "Clean Escape", "maxRank": 1, "cost": 1, "requires": "castor-step", "effect": "dodgeCounter", "amount": 0.08, "description": "Dodge counters deal 8 percentage points more bonus damage."},
 {"id": "castor-endurance", "branch": "Castor", "name": "Long Breath", "maxRank": 1, "cost": 1, "requires": "castor-reserve", "effect": "staminaRegen", "amount": 1, "description": "Recover 1 more stamina per second."},
 {"id": "castor-vital-spark", "branch": "Castor", "name": "Second Pulse", "maxRank": 1, "cost": 1, "requires": "castor-vitality", "effect": "maxHp", "amount": 4, "description": "Gain 4 maximum health."},
 {"id": "sirius-brace", "branch": "Sirius", "name": "Stonebrace", "maxRank": 1, "cost": 1, "requires": "sirius-guard", "effect": "blockDamage", "amount": -0.04, "description": "Blocks let through 4 percentage points less of the incoming hit, before Defence."},
 {"id": "sirius-riposte", "branch": "Sirius", "name": "Bright Riposte", "maxRank": 1, "cost": 1, "requires": "sirius-parry", "effect": "parryCounter", "amount": 0.08, "description": "Parry counters deal 8 percentage points more bonus damage."},
 {"id": "sirius-answer", "branch": "Sirius", "name": "Firm Answer", "maxRank": 1, "cost": 1, "requires": "sirius-guard", "effect": "blockCounter", "amount": 0.08, "description": "Guard counters deal 8 percentage points more bonus damage."},
 {"id": "altair-edgework", "branch": "Altair", "name": "Fine Edge", "maxRank": 1, "cost": 1, "requires": "altair-edge", "effect": "damage", "amount": 0.02, "description": "Adds 2 percentage points to base blade damage."},
 {"id": "altair-followthrough", "branch": "Altair", "name": "Follow Through", "maxRank": 1, "cost": 1, "requires": "altair-charge", "effect": "heavyBonus", "amount": 0.03, "description": "Adds 3 percentage points to bonus charged damage."},
 {"id": "altair-answer", "branch": "Altair", "name": "Returning Blade", "maxRank": 1, "cost": 1, "requires": "altair-edge", "effect": "blockCounter", "amount": 0.05, "description": "Guard counters deal 5 percentage points more bonus damage."},
 {"id": "altair-spark", "branch": "Altair", "name": "Lucky Break", "maxRank": 1, "cost": 1, "requires": "altair-fortune", "effect": "critical", "amount": 0.01, "description": "Adds 1 percentage point to critical hit chance."},
 {"id": "hydrus-undertow", "branch": "Hydrus", "name": "Quiet Current", "maxRank": 1, "cost": 1, "requires": "hydrus-flow", "effect": "staminaRegen", "amount": 1, "description": "Recover 1 more stamina per second."},
 {"id": "hydrus-deep-breath", "branch": "Hydrus", "name": "Deep Breath", "maxRank": 1, "cost": 1, "requires": "hydrus-flow", "effect": "maxStamina", "amount": 4, "description": "Gain 4 maximum stamina."},
 {"id": "hydrus-attuned", "branch": "Hydrus", "name": "Quick Current", "maxRank": 1, "cost": 1, "requires": "hydrus-focus", "effect": "activeCooldown", "amount": -0.35, "description": "House ability recharges 0.35 seconds sooner."},
 {"id": "hydrus-mend", "branch": "Hydrus", "name": "Wellspring", "maxRank": 1, "cost": 1, "requires": "hydrus-renewal", "effect": "activeHeal", "amount": 2, "description": "Using your house ability restores 2 more health."},
 {"id": "hydrus-balance", "branch": "Hydrus", "name": "Centred Step", "maxRank": 1, "cost": 1, "requires": "hydrus-flow", "effect": "dodgeCost", "amount": -1, "description": "Dodges cost 1 less stamina."},
];
export const ARCHIVE_ADDRESS = [
 {speaker:'The Interlocutor',text:'Every shelf has its place. Every character has a part. Yet you have stepped across the margin carrying a broken star.'},
 {speaker:'The Interlocutor',text:'Listen to the pages before you judge their author. Some voices were never given an ending.'},
 {speaker:'The Archivist',text:'No further. Every name on these shelves is in my keeping. Yours will be no exception.'},
];
