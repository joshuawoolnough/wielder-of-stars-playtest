import {hasStep} from '../data/campaign.js';
import {AMBIENT_STUDENTS} from '../data/campus-life.js';
import {SCENE_CARDS,SPEAKER_PORTRAITS} from '../data/scene-cards.js';
import {constellationChart} from './constellation-ui.js';
import {BRANCHES,ARCHIVE_ADDRESS,REWARDS} from '../data/progression.js';
import { Model, initial, STEP } from "./model.js";
import { MAPS, HOUSES, BUILD } from "../data/world.js";
import { WorldScene } from "./render.js";
import { Input } from "./input.js";
import {
  writeSave,
  readSave,
  describe,
  downloadSave,
  importSave,
  writeDraft,readDraft,clearDraft,
} from "./storage.js";
import {ARCHETYPES,ROLES,STAT_KEYS,STAT_LABELS,STAT_DESCRIPTIONS,combatValues,ceremonyLines} from "../data/destiny.js";
import { rollPresentation } from "./creation-ui.js";
import { drawStudentFrame, ITEM_ART } from "./ui-assets.js";
import { archetypeBonusText, attributeFacts, attributeHighlights, inventoryRecords, drinkDescription, talentEffect } from "./ui-presentation.js";
import { CarouselPreview } from "./carousel-preview.js";
import { AVATARS } from "../data/avatars.js";
let selectedAvatar="stu1", draftName="Student", savePage=0, helpPage=0, pauseTab="journey";
const focusKey = () => page === "pause" ? `pause:${pauseTab}` : page;
const focusMemory = new Map();
let carouselPreview=null, carouselSelect=null;
const focusable=()=>[...$("modal").querySelectorAll('button:not(:disabled):not([hidden]):not([tabindex="-1"]),input:not([hidden]):not(:disabled),select:not(:disabled)')].filter(el=>el.getClientRects().length);
const $ = (id) => document.getElementById(id),
  esc = (x) =>
    String(x).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
const ctx = {
  frontend:true,
  model: new Model(),
  paused: true,
  started: false,
  input: null,
  accumulator: 0,
  ready: () => entryScreen(),
  update,
  presentation:()=>({page,sceneCard:page==='dialogue'?dialogue?.sceneCard:null,sceneBeat:dialogue?.index??0,speaker:page==='dialogue'?dialogue?.speaker:null,reduced:!settings.effects||matchMedia('(prefers-reduced-motion: reduce)').matches}),
};
ctx.model.persist=saveCheckpointState;
let page = "title",
  dialogue = null,
  toastTimer,
  settings = { large: false, effects: true };
try {
  settings = {
    ...settings,
    ...JSON.parse(localStorage.getItem("wos-r001:settings") || "{}"),
  };
} catch {}
document.body.classList.toggle("large", settings.large);
document.body.classList.toggle("reduced-effects", !settings.effects);
function toast(text) {
  $("toast").textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("toast").textContent = ""), 4200);
}
function setFrontend(value){
  ctx.frontend=value;document.body.classList.toggle('front-end',value);
  $('game').setAttribute('aria-hidden',String(value));
  if(value)for(const id of ['hud','objective','controls','bossHud','prompt'])$(id).hidden=true;
  else $('prompt').hidden=false;
}
function entryScreen(){
  setFrontend(true);ctx.started=false;page='entry';
  modal('Start', '<button id="enterTitle">Press E to Enter</button>', 'entry-card');
  bind('enterTitle',title);
}
function modal(title, body, cls = "") {
  carouselPreview?.stop();carouselPreview=null;carouselSelect=null;
  document.body.dataset.frontPage=ctx.frontend?page:"game";
  ctx.paused = true;
  ctx.input?.clear();
  $("modal").hidden = false;
  $("modal").innerHTML =
    `<div class="card ${ctx.frontend?'front-card':''} ${cls}"><h2 id="modalTitle">${title}</h2>${body}<footer class="menu-hints">↑ ↓ ← → / Tab · Navigate &nbsp; Enter · Select &nbsp; ${page==="dialogue"?"Esc · Previous line":page==="ceremony"?"Esc · Skip options":page==="pause"?"[ / ] · Tabs · Esc · Resume":page==="title"?"":"Esc · Back"}</footer></div>`;
  {
    const elements=focusable(),remembered=$(focusMemory.get(focusKey()));
    (elements.includes(remembered)?remembered:elements[0])?.focus();
  }
}
function bind(id, fn) {
  $(id)?.addEventListener("click", fn);
}
function close() {
  document.body.classList.remove('cinematic');ctx.cinematic=null;$('starlightVeil')?.remove();
  if (!ctx.started) return;
  setFrontend(false);carouselPreview?.stop();carouselPreview=null;carouselSelect=null;
  page = "game";
  $("modal").hidden = true;
  ctx.input?.clear();
  ctx.accumulator = 0;
  ctx.paused = false;
}
function attempt(fn) {
  try {
    return fn();
  } catch (e) {
    toast(e.message);
  }
}
function title() {
  setFrontend(true);ctx.started=false;page='title';let pending=null,autosave=null;
  try{pending=readDraft();}catch(e){toast(e.message);}
  try{autosave=readSave('auto');}catch{}
  if(pending&&autosave?.identity?.id===pending.id){try{clearDraft();}catch{}pending=null;}
  modal('Main Menu',`<img class="menu-logo" src="assets/ui-logo.webp" alt="Redfield College — Wielder of Stars"><nav class="title-actions" aria-label="Main Menu">${autosave?'<button id="continueJourney" class="primary">Continue</button>':''}${pending?'<button id="resumeCreation">Resume destiny</button>':''}<button id="new">New journey</button><button id="load">Load journey</button><button id="setup">Settings</button><button id="titleBack">Back</button></nav>`,'title-card');
  bind('titleBack',entryScreen);
  bind('continueJourney',()=>loadState(autosave));
  bind('resumeCreation',()=>attempt(()=>{ctx.model.restoreCreation(pending);selectedAvatar=pending.profile.avatar;draftName=pending.profile.name;pending.history.length?rollPreparation():avatarSelection(true);}));
  const start=()=>attempt(()=>{ctx.model.beginCreation({},writeDraft);selectedAvatar='stu1';draftName='Student';avatarSelection(true);});
  bind('new',()=>{if(pending)confirm('Start a different character?','This discards the unfinished destiny. Your journey save slots are kept.',start,title);else start();});
  bind('load',()=>saves(false));bind('setup',options);
}
function avatarSelection(fresh=true){
  page='avatars';const draft=fresh?ctx.model.creation?.profile:null;
  if(fresh&&!draft){title();return;}
  selectedAvatar=fresh?draft.avatar:ctx.model.s.avatar;
  const locked=fresh&&ctx.model.creation.history.length>0;
  modal(fresh?'Choose student':'Appearance',`<div id="avatarCarousel" class="carousel ${locked?'locked':''}" role="group" aria-label="Student carousel"><button id="carouselPrev" aria-label="Previous student" ${locked?'disabled':''}>‹</button><div class="carousel-cards">${AVATARS.map(a=>`<button class="avatar-card" id="avatar-${a.id}" tabindex="-1" ${locked?'disabled':''} aria-pressed="${selectedAvatar===a.id}" aria-label="${a.name}"><canvas class="portrait" data-avatar="${a.id}" width="320" height="480" aria-hidden="true"></canvas></button>`).join('')}<canvas id="studentPreview" width="320" height="480" aria-hidden="true"></canvas></div><button id="carouselNext" aria-label="Next student" ${locked?'disabled':''}>›</button><div class="carousel-caption"><strong id="studentName"></strong><span id="carouselIndex" aria-label="Student position"></span></div></div>${fresh?`<div class="profile-fields"><label class="field">Name<input id="name" maxlength="24" value="${esc(draft.name)}" ${locked?'disabled':''}></label><label class="field">Archetype<select id="archetype" aria-describedby="archetypeBonus" ${locked?'disabled':''}>${Object.entries(ARCHETYPES).map(([id,a])=>`<option value="${id}" ${id===draft.archetype?'selected':''}>${a.name}</option>`).join('')}</select></label><label class="field">Year<select id="year" ${locked?'disabled':''}>${['5','6','7','8','9','10','11','12'].map(y=>`<option ${y===draft.year?'selected':''}>${y}</option>`).join('')}</select></label><label class="field">School role<select id="role" ${locked?'disabled':''}>${ROLES.map(role=>`<option ${role===draft.role?'selected':''}>${role}</option>`).join('')}</select></label></div><p id="archetypeBonus" class="muted profile-note">${esc(archetypeBonusText(draft.archetype))}</p>${locked?'<p class="lock-note">Profile locked after the first draw.</p>':''}`:''}<div class="actions"><button id="acceptAvatar" class="primary">${fresh?(locked?'Return to destiny':'Roll for destiny'):'Apply appearance'}</button><button id="avatarBack">Back</button></div>`,'wide character-card');
  document.querySelectorAll('canvas[data-avatar]').forEach(c=>drawStudentFrame(c,AVATARS.find(a=>a.id===c.dataset.avatar),'preview'));
  function select(id,focus=true){
    if(locked&&id!==selectedAvatar)return;
    selectedAvatar=id;const index=AVATARS.findIndex(a=>a.id===id);
    for(const [i,a] of AVATARS.entries()){
      const button=$('avatar-'+a.id),offset=(i-index+12)%8-4;
      button.dataset.offset=offset;button.hidden=Math.abs(offset)>2;button.tabIndex=i===index?0:-1;
      button.setAttribute('aria-pressed',String(i===index));
    }
    const a=AVATARS[index];$('studentName').textContent=a.name;$('carouselIndex').textContent=`${index+1} / 8`;
    carouselPreview?.stop();carouselPreview=new CarouselPreview($('studentPreview'),a,()=>game.scene.getScene('World').actorLibrary,()=>!settings.effects||matchMedia('(prefers-reduced-motion: reduce)').matches);
    if(focus&&!locked)$('avatar-'+id).focus();
  }
  carouselSelect=direction=>select(AVATARS[(AVATARS.findIndex(a=>a.id===selectedAvatar)+direction+8)%8].id);
  for(const a of AVATARS)bind('avatar-'+a.id,()=>select(a.id));
  bind('carouselPrev',()=>carouselSelect(-1));bind('carouselNext',()=>carouselSelect(1));select(selectedAvatar,!locked);
  $('archetype')?.addEventListener('change',()=>{$('archetypeBonus').textContent=archetypeBonusText($('archetype').value);});
  const saveProfile=()=>{if(!locked)ctx.model.editCreation({name:$('name').value,avatar:selectedAvatar,archetype:$('archetype').value,year:$('year').value,role:$('role').value},writeDraft);};
  bind('acceptAvatar',()=>attempt(()=>{if(fresh){saveProfile();rollPreparation();}else{ctx.model.s.avatar=selectedAvatar;checkpoint();pauseRefresh();}}));
  bind('avatarBack',()=>{if(fresh)attempt(()=>{saveProfile();title();});else pauseRefresh();});
}
function housePower(house,cooldown,learned=false){
  const power=HOUSES[house];
  return `<div class="house-power"><strong>House Power · ${esc(power.active)} (Q)</strong><small>${esc(power.description)} ${Number(cooldown.toFixed(2))}s recharge.${learned?'':' Unlocks when you claim the blade.'}</small></div>`;
}
function rollPreparation(){
  page='rollPreparation';const snapshot=ctx.model.creationSnapshot();if(!snapshot){title();return;}
  modal('Roll for destiny',rollPresentation(snapshot)+(snapshot.stats?housePower(snapshot.house,combatValues(snapshot.stats).activeCooldown):''),'wide destiny-card');
  const roll=()=>attempt(()=>{ctx.model.rollCreation(snapshot.rollId,writeDraft);rollPreparation();});
  bind('rollInitial',roll);bind('rollAgain',roll);
  bind('rollAccept',()=>attempt(()=>{ctx.model.acceptCreation(snapshot.rollId,saveCheckpointState);try{clearDraft();}catch{}ctx.started=true;beginStory();}));
  bind('back',()=>avatarSelection(true));
  const detail=snapshot.stats?attributeFacts(combatValues(snapshot.stats)):STAT_DESCRIPTIONS;
  for(const k of STAT_KEYS){const el=$('stat-'+k);const show=()=>{document.querySelectorAll('.stat-grid button').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));$('statDetail').textContent=detail[k];};el?.addEventListener('focus',show);el?.addEventListener('click',show);if(document.activeElement===el)show();}
}
function saveCheckpointState(state){let prev;try{prev=readSave('auto');}catch{}if(prev)writeSave('previous',prev);writeSave('auto',state);}
function beginStory(){
  setFrontend(false);carouselPreview?.stop();carouselPreview=null;carouselSelect=null;
  ctx.started=true;ctx.paused=true;ctx.input.clear();page='fade';$('modal').hidden=true;
  for(const id of ['hud','objective','controls'])$(id).hidden=true;
  let cover=$('storyFade');if(!cover){cover=document.createElement('div');cover.id='storyFade';document.body.append(cover);}
  cover.innerHTML='<span class="eyebrow">CHAPTER ONE</span><h1>The Dry Basin</h1>';cover.hidden=false;cover.className='story-fade'+(settings.effects&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'':' reduced');
  setTimeout(()=>{try{if(ctx.model.s.ceremony.phase==='accepted')ctx.model.ceremonyCommand('begin',ctx.model.ceremonyCheckpoint(),saveCheckpointState);cover.hidden=true;drawCeremony();}catch(e){cover.hidden=true;modal('Could not record your journey',`<p>${esc(e.message)}</p><button id="retrySave">Retry saving</button>`);bind('retrySave',beginStory);}},settings.effects&&!matchMedia('(prefers-reduced-motion: reduce)').matches?850:0);
}
function drawCeremony(){
  if(!ctx.model.inCeremony()){showHUD();close();return;}
  page='ceremony';const state=ctx.model.s,checkpoint=ctx.model.ceremonyCheckpoint(),line=ceremonyLines(state.identity)[state.ceremony.index];
  modal(esc(line.speaker),`<div class="dialogue-content">${portraitMarkup(line.speaker)}<img class="house-banner" src="assets/${state.house.toLowerCase()}.png" alt="${state.house} house banner"><p>${esc(line.text)}</p></div><div class="ceremony-progress" aria-label="Ceremony progress">${state.ceremony.index+1} / 5</div><div class="actions"><button id="next" class="primary">${state.ceremony.index===4?'Step into Redfield':'Continue'}</button><button id="skipCeremony">Skip ceremony</button><button id="ceremonyTitle">Save & exit</button></div>`,'dialogue ceremony-card');
  bind('next',()=>attempt(()=>{ctx.model.ceremonyCommand('advance',checkpoint,saveCheckpointState);drawCeremony();}));
  bind('skipCeremony',()=>confirm('Skip the ceremony?','Your accepted house and identity are kept. Continue at the end of the assembly.',()=>attempt(()=>{ctx.model.ceremonyCommand('skip',checkpoint,saveCheckpointState);drawCeremony();}),drawCeremony));
  bind('ceremonyTitle',()=>{ctx.started=false;title();});
}
function showHUD() {
  for (const id of ["hud", "objective", "controls"]) $(id).hidden = false;
}
function checkpoint() {
  try {
    let prev;
    try {
      prev = readSave("auto");
    } catch {}
    if (prev) writeSave("previous", prev);
    const saved=ctx.model.snapshot();
    writeSave("auto", saved);
    ctx.model.entry=structuredClone(saved);
  } catch (e) {
    toast(
      `Could not save locally: ${e.message} Export a backup from the journal.`,
    );
  }
}
function portraitMarkup(speaker){
 const id=SPEAKER_PORTRAITS[speaker],student=AMBIENT_STUDENTS.find(o=>o.speaker===speaker);const path=id?`assets/portraits/${id}-dialogue.png`:student?`assets/portraits/${student.avatar}-roster.png`:null;
 return path?`<img class="scene-portrait" src="${path}" alt="${esc(speaker)}">`:'';
}
function beginCinematic(kind,after=null){
 document.body.classList.add('cinematic');ctx.input.clear();ctx.paused=true;ctx.accumulator=0;page='cinematic';$('modal').hidden=true;
 ctx.cinematic={kind,started:ctx.model.presentationClock,duration:kind==='blade'?2.6:ctx.presentation().reduced?.35:1.1,after};
 if(kind==='travel'){const veil=document.createElement('div');veil.id='starlightVeil';veil.className=ctx.presentation().reduced?'reduced':'';for(let i=0;i<20;i++){const p=document.createElement('i');p.style.cssText=`left:${(i*47)%100}%;top:${(i*31)%100}%;--delay:${i%5*.06}s`;veil.append(p);}document.body.append(veil);}
}
function showDialogue(speaker, lines) {
  const pages=lines.flatMap(line=>{
    const words=line.split(/\s+/), out=[];let chunk="";
    for(const word of words){if((chunk+" "+word).length>280){out.push(chunk);chunk="";}chunk+=(chunk?" ":"")+word;}
    if(chunk)out.push(chunk);return out;
  });
  dialogue = { speaker, lines:pages, index: 0, victory:ctx.model.recentPresentation("celebrate",1.2) };
  page = "dialogue";
  drawDialogue();
}
function showSceneDialogue(id){
 const card=SCENE_CARDS[id];if(!card)throw Error('Unknown scene card '+id);
 dialogue={speaker:card.beats[0].speaker,lines:card.beats.map(b=>b.text),index:0,sceneCard:id};page='dialogue';drawDialogue();
}
function drawDialogue() {
  const d = dialogue,card=SCENE_CARDS[d.sceneCard],beat=card?.beats[d.index];
  if(beat)d.speaker=beat.speaker;
  const illustration=portraitMarkup(d.speaker)||(card?.item?`<img class="scene-item" src="assets/items/${card.item}.png" alt="${esc(d.speaker)}">`:'');
  modal(
    esc(d.speaker),
    `<div class="dialogue-content">${illustration}${d.speaker==="The Constellation Ceremony"?`<img class="house-banner" src="assets/${ctx.model.s.house.toLowerCase()}.png" alt="${ctx.model.s.house} house banner">`:""}<p>${esc(d.lines[d.index])}</p></div><div class="row"><span class="muted">${d.index + 1} / ${d.lines.length}</span><button id="next" class="primary">${d.index === d.lines.length - 1 ? "Continue journey" : "Continue"} <kbd>Enter</kbd></button></div>`,
    d.victory?"dialogue victory-card":"dialogue",
  );
  bind("next", () => {
    if (++d.index < d.lines.length) drawDialogue();
    else {
      dialogue = null;
      close();
    }
  });
}
function pause() {
  if(!ctx.started||ctx.model.dead||['dialogue','ceremony','fade','craft','confirm','victorySave'].includes(page))return;
  if(page==='pause'){close();return;}
  renderPause(pauseTab);
}
function renderPause(tab=pauseTab){
  pauseTab=tab;page='pause';const s=ctx.model.s;
  const content={
    journey:`<div class="journey-content"><span class="section-label">Current objective</span><p class="objective-copy">${esc(ctx.model.objective())}</p><span class="muted">${esc(MAPS[s.scene].name)} · ${esc(MAPS[s.scene].world)}</span><button id="journeyRecord">Quest record</button></div>`,
    character:`<div class="pause-layout"><nav class="menu-rail" aria-label="Character actions"><button id="inventory">Inventory</button><button id="appearance">Appearance</button><button id="destiny">Destiny</button><button id="talents">Talents</button><button id="drink" ${!s.inventory.drink||s.stamina>=ctx.model.values().maxStamina?'disabled':''}>Drink · restore stamina</button>${s.inventory.drink?`<small class="muted drink-note">${esc(drinkDescription(ctx.model))}</small>`:''}</nav><div class="pause-identity"><img class="house-banner" src="assets/${s.house.toLowerCase()}.png" alt="${s.house} house banner"><p>${esc(s.house)}</p><span class="muted">${s.identity.kind==='rolled'?esc(ARCHETYPES[s.identity.profile.archetype].name):'Legacy journey'}</span>${housePower(s.house,ctx.model.values().activeCooldown,s.opening.bladeClaimed)}</div></div>`,
    system:`<div class="pause-layout"><nav class="menu-rail" aria-label="System actions"><button id="saves">Saves</button><button id="options">Settings</button><button id="help">Controls</button>${ctx.model.boss?'':'<button id="title">Return to title</button>'}</nav><div class="system-note"><p>Export saves to move devices.</p></div></div>`
  };
  modal('Journal',`<p class="profile-line">${esc(s.name)} <span>of ${s.house}</span></p><nav class="pause-tabs" role="tablist" aria-label="Journal sections">${['journey','character','system'].map(k=>`<button id="tab-${k}" role="tab" aria-selected="${tab===k}" aria-controls="pausePanel">${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</nav><section id="pausePanel" role="tabpanel" aria-labelledby="tab-${tab}">${content[tab]}</section><div class="actions pause-actions"><button id="resume" class="primary">Resume</button>${ctx.model.boss?'<button id="retreat">Retreat to checkpoint</button>':''}</div>`,'wide pause-card');
  for(const k of ['journey','character','system'])bind('tab-'+k,()=>renderPause(k));
  bind('resume',close);bind('journeyRecord',()=>questRecord(()=>renderPause('journey')));
  bind('inventory',()=>inventory());bind('appearance',()=>avatarSelection(false));bind('destiny',destinySheet);bind('talents',()=>settings.talentGuideSeen?talents():talentGuide(talents,pauseRefresh));
  bind('drink',()=>{useDrink(()=>renderPause('character'));});
  bind('saves',()=>saves(true));bind('options',options);bind('help',help);
  bind('title',()=>confirm('Return to title?','Manual saves and checkpoints remain available. Unsaved movement will be lost.',()=>{ctx.started=false;for(const id of ['hud','objective','controls','bossHud'])$(id).hidden=true;title();},pauseRefresh));
  bind('retreat',()=>confirm('Leave the encounter?','Return to the encounter-entry position with current health, stamina and inventory. The encounter resets.',()=>{ctx.model.retreat();processEvents();close();},pauseRefresh));
}
function questRecord(back,index=0){
 page='rewards';const s=ctx.model.s,labels={ceremony:'Welcomed into '+s.house,blade:'Starlight Blade claimed',warden:'Stone Warden defeated',berries:'Mulberries gathered',crafted:'Crafting lesson completed','tweedle-request':'A drink for Dum','archives-open':'Archives entry unlocked','archive-clue':'Catalogue read',archivist:'Archivist defeated','archives-settled':'Returned to the twins'};
 const rows=s.receipts, pages=Math.max(1,Math.ceil(rows.length/4));
 modal('Quest record',`<div class="milestones">${rows.slice(index*4,index*4+4).map(id=>`<p>✓ ${esc(labels[id]||REWARDS[id]?.label||'Blade Shard · '+id.slice(3).replaceAll('_',' '))}</p>`).join('')||'<p>No recorded milestones yet.</p>'}</div><div class="actions"><button id="recordPrev" ${index===0?'disabled':''}>Previous</button><span>${index+1} / ${pages}</span><button id="recordNext" ${index+1===pages?'disabled':''}>Next</button><button id="back">Back</button></div>`);
 bind('recordPrev',()=>questRecord(back,index-1));bind('recordNext',()=>questRecord(back,index+1));bind('back',back);
}
function talentGuide(continueToTalents,back){
  page='talentGuide';
  modal('Learn from every house',`<p>Your house gives you a special power. You can learn talents from all four houses and keep that power.</p><p>Each level gives you one point. Try Altair for a stronger blade, Castor for more Health, Sirius for Defence or Hydrus to get your Stamina back faster.</p><p>Changed your mind? Reshape your talents to get the points back. Your first reset is free. Later resets cost 10 Star Fragments.</p><div class="actions"><button id="talentGuideContinue" class="primary">See the constellations</button><button id="back">Back</button></div>`,'wide');
  bind('talentGuideContinue',()=>{
    settings.talentGuideSeen=true;
    attempt(()=>localStorage.setItem('wos-r001:settings',JSON.stringify(settings)));
    continueToTalents();
  });
  bind('back',back);
}
function talents(branch=ctx.model.s.house,selected=null){
 page='talents';const g=ctx.model.growth(),nodes=g.nodes.filter(n=>n.branch===branch),node=nodes.find(n=>n.id===selected)||nodes[0];
 const blocked=ctx.model.boss||ctx.model.dead||ctx.model.inCeremony();
 const preview=ctx.model.talentPreview(node);
 const effect=talentEffect(node.effect,preview.current,preview.next);
 const prerequisite=node.requires?g.nodes.find(n=>n.id===node.requires).name:'None';
 const respecReason=blocked?'Finish the encounter first.':!g.spent?'No learned ranks.':!['atrium','chapel','library','mirror-library'].includes(ctx.model.s.scene)?'Visit a safe college service.':g.fragments<g.respecCost?`Need ${g.respecCost} Star Fragments.`:null;
 modal('Talents',`<div class="growth-summary"><span>Level ${g.level} / ${g.cap}</span><span>XP ${g.xp}${g.nextXP===null?'':` / ${g.nextXP}`}</span><span>Points ${g.points}</span><span><img class="currency-icon" src="assets/items/star-fragment.png" alt=""> Star Fragments ${g.fragments}</span></div><nav class="growth-tabs" role="tablist" aria-label="Talent branches">${BRANCHES.map(b=>`<button id="branch-${b}" role="tab" aria-selected="${b===branch}" aria-pressed="${b===branch}">${b}</button>`).join('')}</nav><div class="growth-layout">${constellationChart(branch,nodes,node.id)}<article><h3>${node.name}</h3><p>${esc(effect)}</p><p class="muted">Rank ${node.rank} / ${node.maxRank} · Cost ${node.cost} point<br>Requires: ${prerequisite}</p><p id="talentReason" class="muted">${blocked?'Finish the encounter first.':node.denial||'Available'}</p><button id="learnTalent" ${blocked||!node.canBuy?'disabled':''}>Learn rank ${Math.min(node.maxRank,node.rank+1)}</button></article></div><div class="actions"><button id="respec" ${respecReason?'disabled':''}>Reshape · ${g.respecCost===0?'Free':g.respecCost+' Star Fragments'}</button><span class="muted">${respecReason||'Refunds earned talent points'}</span><button id="talentHelp">How talents work</button><button id="back">Back</button></div>`,'wide growth-card');
 for(const b of BRANCHES)bind('branch-'+b,()=>talents(b));for(const n of nodes)bind('node-'+n.id,()=>{talents(branch,n.id);$('node-'+n.id)?.focus();});
 bind('learnTalent',()=>confirm('Learn '+node.name+'?',`Spend 1 talent point on rank ${node.rank+1}. ${esc(effect)}`,()=>attempt(()=>{ctx.model.purchaseTalent(node.id,g.revision);talents(branch,node.id);}),()=>talents(branch,node.id)));
 bind('talentHelp',()=>talentGuide(()=>talents(branch,node.id),()=>talents(branch,node.id)));
 bind('respec',()=>confirm('Reshape earned talents?',`Refund ${g.spent} points for ${g.respecCost} Star Fragments. Available at the Atrium, Chapel or either Library. Starting destiny and story unlocks are kept.`,()=>attempt(()=>{ctx.model.respec(g.revision);talents(branch);}),()=>talents(branch,node.id)));bind('back',pauseRefresh);
}
function archiveOffer(command){
 const g=ctx.model.growth();
 confirm(command==='deliver'?'A drink for Dum':'Return to the twins',command==='deliver'?'Give Dum one stamina drink to open the Archives permanently. Mr Del can make replacements from fresh mulberries.':'Record the Archivist’s defeat with Dee and Dum. Receive 100 XP and 10 Star Fragments once.',()=>attempt(()=>{ctx.model.archiveCommand(command,g.revision);close();command==='settle'?showSceneDialogue('twins-settlement'):showDialogue('Dum',['That is better. A person can think with a drink inside him. Stand back, Dee. We promised him the door.']);}),close);
}
function archiveAddress(){
 const m=ctx.model,i=m.s.archive.address;if(i>=ARCHIVE_ADDRESS.length){close();m.startArchivist();processEvents();return;}
 page='archiveAddress';const line=ARCHIVE_ADDRESS[i],revision=m.growth().revision;
 modal(esc(line.speaker),`<div class="dialogue-content">${portraitMarkup(line.speaker)}<p>${esc(line.text)}</p></div><div class="actions"><span>${i+1} / 3</span><button id="addressNext">${i===2?'Face the Archivist':'Continue'}</button><button id="back">Leave for now</button></div>`,'dialogue');
 bind('addressNext',()=>attempt(()=>{m.archiveCommand('address',revision);archiveAddress();}));bind('back',close);
}
function inventory(category='equipment', selectedId=null){
  page='inventory';
  const model=ctx.model, records=inventoryRecords(model);
  const entries=records[category].filter(item=>item.quantity>0);
  const selected=entries.find(item=>item.id===selectedId)||entries[0];
  const names={equipment:'Equipment',materials:'Materials',consumables:'Consumables',quest:'Quest items'};
  const itemImage=selected?.id==='blade'&&model.s.flags.fractured&&!hasStep(model.s,'restored')?'boundBlade':selected?.id;
  const image={football:'assets/items/football.png',campaign:'assets/items/altair-real.png'}[itemImage]||ITEM_ART[itemImage];
  const use=selected?.id==='drink'||selected?.id==='antidote';
  const canUse=selected?.id==='drink'?model.s.stamina<model.values().maxStamina:!model.s.supplies.ward||model.s.supplies.poison>0;
  modal('Inventory',`<div class="inventory-layout"><nav class="inventory-categories menu-rail" aria-label="Item categories">${Object.keys(records).map(k=>`<button id="cat-${k}" aria-pressed="${category===k}">${names[k]}</button>`).join('')}</nav>
    <div class="inventory-list" aria-label="Carried items">${entries.map(item=>`<button id="item-${item.id}" aria-pressed="${selected===item}">${esc(item.name)}<small>Quantity ${item.quantity}</small></button>`).join('')||'<p class="muted empty-list">Nothing carried</p>'}</div>
    <article class="item-detail">${selected?`${image?`<img class="item-art" src="${image}" alt="${esc(selected.name)}">`:''}<div><h3 id="itemTitle">${esc(selected.name)}</h3><p id="itemDescription">${esc(selected.description)}</p></div>${use?`<div><button id="useItem" ${canUse?'':'disabled'}>${selected.id==='drink'?'Use drink':'Use antidote'}</button>${canUse?'':`<p class="muted">${selected.id==='drink'?'Stamina is full.':'Already protected.'}</p>`}</div>`:''}`:`<div class="empty-detail"><span class="section-label">${names[category]}</span><h3>Nothing here yet</h3></div>`}</article></div>
    <div class="actions"><button id="rewards">Quest record</button><button id="back">Back</button></div>`,'wide inventory-card');
  for(const k of Object.keys(records))bind('cat-'+k,()=>{inventory(k);$('cat-'+k).focus();});
  for(const item of entries)bind('item-'+item.id,()=>{inventory(category,item.id);$('item-'+item.id).focus();});
  bind('useItem',()=>attempt(()=>{
    const used=selected.id==='drink'?model.drink():model.useAntidote();
    if(used){inventory(category,selected.id);processEvents();if(!$('useItem'))$('cat-'+category).focus();}
  }));
  bind('rewards',()=>questRecord(()=>inventory(category,selectedId)));bind('back',pauseRefresh);
}
function useDrink(refresh) {
  attempt(()=>{
    if (!ctx.model.drink()) return;
    refresh();
    processEvents();
  });
}
function destinySheet(){
  page='destiny';const s=ctx.model.s,v=ctx.model.values(),facts=attributeFacts(v);
  const current=attributeHighlights(v);
  const extraFacts={
    ...facts,
    vigour:`${Math.ceil(s.hp)} Health now`,
    edge:`Charged attack bonus +${Number((v.heavyBonus*100).toFixed(1))}%`,
    guard:`Block costs ${v.guardCost} Stamina · Parry ${Number(v.parryWindow.toFixed(2))}s`,
    swift:`Dodge costs ${v.dodgeCost} · Recover ${v.staminaRegen} per second`,
    focus:v.activeHeal?`House Power restores ${v.activeHeal} Health`:'Time before you can use your power again'
  };
  modal('Destiny',`<div class="destiny-heading"><img class="house-banner" src="assets/${s.house.toLowerCase()}.png" alt="${s.house} house banner"><div><h3>${esc(s.name)}</h3><p>${s.house} · Level ${ctx.model.growth().level}</p>${housePower(s.house,v.activeCooldown,s.opening.bladeClaimed)}</div></div><div class="attribute-sheet" aria-label="Current combat stats">${STAT_KEYS.map(k=>`<div data-stat="${k}"><span>${STAT_LABELS[k]}</span><strong>${current[k]}</strong><small>${esc(extraFacts[k])}</small></div>`).join('')}</div><div class="actions"><button id="destinyTalents">Talent effects</button><button id="back">Back</button></div>`,'wide destiny-sheet');
  bind('destinyTalents',()=>destinyTalentEffects());
  bind('back',pauseRefresh);
}
function destinyTalentEffects(index=0){
  page='destinyEffects';
  const effects=[...new Set(ctx.model.growth().nodes.filter(node=>node.rank>0).map(node=>node.effect))];
  const values=ctx.model.values(),pages=Math.max(1,Math.ceil(effects.length/5));
  modal('Current talent effects',`<div class="milestones">${effects.slice(index*5,index*5+5).map(effect=>`<p>${esc(talentEffect(effect,values[effect],null))}</p>`).join('')||'<p>Learn a talent to see its current effect here.</p>'}</div><div class="actions"><button id="effectsPrev" ${index===0?'disabled':''}>Previous</button><span>${index+1} / ${pages}</span><button id="effectsNext" ${index+1>=pages?'disabled':''}>Next</button><button id="back">Back</button></div>`,'wide');
  bind('effectsPrev',()=>destinyTalentEffects(index-1));bind('effectsNext',()=>destinyTalentEffects(index+1));bind('back',destinySheet);
}
function pauseRefresh(){renderPause(pauseTab);}
function confirm(title, text, yes, no) {
  page = "confirm";
  modal(
    title,
    `<p>${text}</p><div class="row"><button id="confirm" class="primary">Confirm</button><button id="cancel">Cancel</button></div>`,
  );
  bind("confirm", yes);
  bind("cancel", no);
}
function help() {
  page="help";
  const sections=[
    ["Field controls", [["WASD / arrows","Move in eight directions"],["Shift","Sprint outside combat"],["E / Enter","Interact"],["I / Esc","Journal"],["M","Campus overview"]]],
    ["Combat", [["F","Tap: strike · Hold 0.42s: charge"],["G","Guard · Raise just before impact to parry"],["Space","Dodge · F + Space for a targeted thrust"],["Q / R","House ability / Lock-on"],["Warden","Amber: guard or evade · Pink X: leave the area"]]]
  ];
  const [heading,rows]=sections[helpPage];
  modal(heading,`<div class="control-list">${rows.map(([key,action])=>`<p><b>${key}</b><span>${action}</span></p>`).join("")}</div><div class="row"><button id="helpPrev" ${helpPage===0?"disabled":""}>Previous</button><span class="page-number">${helpPage+1} / 2</span><button id="helpNext" ${helpPage===1?"disabled":""}>Next</button></div><button id="back">Back</button>`);
  bind("helpPrev",()=>{helpPage--;help();});bind("helpNext",()=>{helpPage++;help();});bind("back",pauseRefresh);
}
function saves(inGame) {
  page = "saves";
  const allowed = inGame && !ctx.model.boss && !ctx.model.dead;
  modal(
    "Saves",
    `<p class="muted">Browser saves · Export a backup to move devices.</p>${["1", "2", "3", "auto", "previous"].slice(savePage*2,savePage*2+2).map((slot) => `<div class="row"><button id="read-${slot}">Load ${slot}<small>${esc(attempt(() => describe(slot)) || "Storage unavailable")}</small></button>${["1", "2", "3"].includes(slot) && inGame ? `<button id="write-${slot}" ${allowed ? "" : "disabled"}>Save slot ${slot}</button>` : ""}</div>`).join("")}<div class="row"><button id="savePrev" ${savePage===0?"disabled":""}>Previous</button><span class="page-number">${savePage+1} / 3</span><button id="saveNext" ${savePage===2?"disabled":""}>Next</button></div><div class="row">${inGame ? `<button id="export" ${allowed ? "" : "disabled"}>Export current save</button>` : ""}<button id="import">Import JSON save</button></div><input type="file" id="file" accept=".json,application/json" hidden>${inGame && !allowed ? '<p class="muted">Saving is disabled during an encounter. Finish it or retreat first.</p>' : ""}<button id="back">Back</button>`,
  );
  bind("savePrev",()=>{savePage--;saves(inGame);});
  bind("saveNext",()=>{savePage++;saves(inGame);});
  for (const slot of ["1", "2", "3", "auto", "previous"]) {
    bind(`read-${slot}`, () => {
      let state;
      try {
        state = readSave(slot);
      } catch (e) {
        toast(e.message);
        return;
      }
      confirm(
        `Load ${slot}?`,
        "This replaces the current journey in memory.",
        () => loadState(state),
        () => saves(inGame),
      );
    });
    bind(`write-${slot}`, () =>
      confirm(
        `Write slot ${slot}?`,
        "This replaces the save in this slot.",
        () => {
          attempt(() => writeSave(slot, ctx.model.snapshot()));
          saves(inGame);
        },
        () => saves(inGame),
      ),
    );
  }
  bind("export", () => attempt(() => downloadSave(ctx.model.snapshot())));
  bind("import", () => $("file").click());
  $("file").addEventListener("change", async (e) => {
    try {
      const s = await importSave(e.target.files[0]);
      confirm(
        "Import this journey?",
        `${esc(s.name)} of ${s.house}. This replaces the current journey in memory.`,
        () => loadState(s),
        () => saves(inGame),
      );
    } catch (e) {
      toast(e.message);
    }
  });
  bind("back", inGame ? pauseRefresh : title);
}
function loadState(state) {
  ctx.cinematic=null;$('starlightVeil')?.remove();game.scene.getScene('World').campusView.overview=false;
  setFrontend(false);carouselPreview?.stop();carouselPreview=null;carouselSelect=null;
  ctx.model = new Model(state);
  ctx.model.persist=saveCheckpointState;
  ctx.started = true;
  if(ctx.model.inCeremony()){ctx.model.s.ceremony.phase==='accepted'?beginStory():drawCeremony();}
  else{showHUD();close();if(state.scene==='archives-hall'&&ctx.model.s.archive.address>0&&ctx.model.s.archive.address<3)archiveAddress();}
  toast("Journey restored");
}
function options() {
  page = "options";
  modal(
    "Settings",
    `<label class="field">Text size<select id="textSize"><option value="normal">Normal</option><option value="large" ${settings.large ? "selected" : ""}>Large (130%)</option></select></label><label class="field">Impact effects<select id="effects"><option value="yes">Enabled</option><option value="no" ${!settings.effects ? "selected" : ""}>Reduced (no camera shake)</option></select></label><button id="offline">Prepare this browser for offline play</button><p id="offlineStatus" class="muted">Keep online until verification completes. Keep an exported save backup.</p><button id="back">Back</button>`,
  );
  for (const id of ["textSize", "effects"])
    $(id).addEventListener("change", () => {
      settings = {
        ...settings,
        large: $("textSize").value === "large",
        effects: $("effects").value === "yes",
      };
      document.body.classList.toggle("large", settings.large);
document.body.classList.toggle("reduced-effects", !settings.effects);
      attempt(() =>
        localStorage.setItem("wos-r001:settings", JSON.stringify(settings)),
      );
    });
  bind("offline", prepareOffline);
  bind("back", ctx.started ? pauseRefresh : title);
}
async function prepareOffline() {
  const status = $("offlineStatus");
  $("offline").disabled = true;
  status.textContent =
    "Verifying offline files…";
  try {
    if (!("serviceWorker" in navigator))
      throw Error("Offline caching requires HTTPS or localhost.");
    const registration = await navigator.serviceWorker.register("./sw.js");
    const reg = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((_, reject) =>
        setTimeout(
          () =>
            reject(
              Error("Installation did not finish. Keep online and try again."),
            ),
          20000,
        ),
      ),
    ]);
    if (registration.waiting)
      throw Error(
        "An update is ready. Close all game tabs and reopen online, then verify again.",
      );
    const channel = new MessageChannel();
    const check = new Promise((resolve, reject) => {
      const timer = setTimeout(
        () =>
          reject(Error("Cache check timed out. Stay online and try again.")),
        20000,
      );
      channel.port1.onmessage = (e) => {
        clearTimeout(timer);
        e.data.ready
          ? resolve(e.data)
          : reject(Error("The offline cache is incomplete."));
      };
    });
    reg.active.postMessage({ type: "VERIFY" }, [channel.port2]);
    const data = await check;
    status.textContent = `Offline ready — ${data.count} files verified. Reopen this address to play. Keep the local server running.`;
  } catch (e) {
    status.textContent = `Offline preparation failed: ${e.message}`;
  } finally {
    if ($("offline")) $("offline").disabled = false;
  }
}
function craft(event={}) {
  page='craft';
  const m=ctx.model, s=m.s, workbench=event.station&&s.flags.crafted;
  const drinkDisabled=s.inventory.berries!==3||s.inventory.drink;
  const antidoteDisabled=s.supplies.pens<1||s.inventory.berries<2||s.supplies.antidote>=2;
  modal(event.station?'Crafting table':'Mr Del’s crafting lesson',
    `<div class="craft-recipe">${portraitMarkup(event.station?'':'Mr Del')}<img src="assets/items/mulberries.png" alt="Mulberries"><span aria-hidden="true">→</span><img src="assets/items/stamina-drink.png" alt="Stamina drink"></div>
    <div class="notice">Stamina Drink · 3 mulberries · Restores full Stamina${workbench?'<br>Ink Antidote · 1 discarded pen + 2 mulberries · Clears ink poison and protects for 6 seconds.':''}</div>
    <div class="row"><button id="make" class="primary" ${drinkDisabled?'disabled':''}>Make stamina drink</button>${workbench?`<button id="makeAntidote" ${antidoteDisabled?'disabled':''}>Make ink antidote</button>`:''}<button id="cancel">Not yet</button></div>`);
  bind('make',()=>attempt(()=>{if(m.craft(event.station)){close();processEvents();}}));
  bind('makeAntidote',()=>attempt(()=>{if(m.craftAntidote(event.station)){close();processEvents();}}));
  bind('cancel',close);
}
function processEvents() {
  for (const e of ctx.model.events.splice(0)) {
    if (e.type === "checkpoint") checkpoint();
    if (e.type === "notice") toast(e.text);
    if(e.type==='scene-dialogue')showSceneDialogue(e.id);
    if(e.type==='travel-transition')beginCinematic('travel');
    if (e.type === "dialogue"){if(e.cinematic)beginCinematic(e.cinematic,e);else if(ctx.cinematic)ctx.cinematic.after=e;else showDialogue(e.speaker,e.lines);}
    if (e.type === "craft") craft(e);
    if(e.type==='archive-address')archiveAddress();
    if(e.type==='archive-delivery')archiveOffer('deliver');
    if(e.type==='archive-settle')archiveOffer('settle');
    if(e.type==='victory-save-failed'){
      page='victorySave';modal('Victory awaits recording',`<p>${esc(e.text)}</p><p>Your reward has not been committed. Free browser storage, then retry.</p><button id="retryVictory">Retry saving victory</button>`);
      bind('retryVictory',()=>{if(ctx.model.finishVictory()){close();processEvents();}else processEvents();});
    }
    if (e.type === "hurt" && settings.effects)
      game.scene.getScene("World").cameras.main.shake(90, 0.003);
    if (e.type === "defeat") {
      page = "defeat";
      modal(
        "Defeated",
        `<p>Retry restores your health, stamina and inventory to the encounter-entry checkpoint. Earlier completed quests remain settled.</p><div class="row"><button id="retry" class="primary">Retry encounter</button><button id="leave">Return to the checkpoint</button></div>`,
      );
      bind("retry", () => {
        ctx.model.retry();
        close();
      });
      bind("leave", () => {
        ctx.model.s = structuredClone(ctx.model.entry);
        ctx.model.resetCombat();
        close();
      });
    }
  }
}
function update(dt) {
  if(ctx.cinematic&&ctx.model.presentationClock-ctx.cinematic.started>=ctx.cinematic.duration){const after=ctx.cinematic.after;ctx.cinematic=null;$('starlightVeil')?.remove();close();if(after)showDialogue(after.speaker,after.lines);}

  const overview=MAPS[ctx.model.s.scene].campus&&game?.scene.getScene("World")?.campusView?.overview;
  if (!ctx.paused&&!overview) {
    ctx.accumulator += dt;
    while (ctx.accumulator >= STEP && !ctx.paused) {
      ctx.model.tick(STEP, ctx.input.sample());
      ctx.accumulator -= STEP;
      processEvents();
    }
  }
  const m = ctx.model,
    s = m.s;
  $("realm").textContent = MAPS[s.scene].world;
  $("location").textContent = m.boss ? MAPS[s.scene].name.split("·")[0].trim() : MAPS[s.scene].name;
  $("hero").textContent = `${s.name} · ${s.house} · Level ${m.growth().level}${s.supplies.poison>0?" · INK POISON":s.supplies.ward>0?" · INK WARD":""}`;
  $("hp").max=m.values().maxHp;
  $("stamina").max=m.values().maxStamina;
  $("hp").value = s.hp;
  $("hpText").textContent = Math.ceil(s.hp) + " / " +m.values().maxHp;
  $("stamina").value = s.stamina;
  $("active").textContent =
    `Q · ${HOUSES[s.house].active} · ${m.activeCooldown > 0 ? Math.ceil(m.activeCooldown) + "s" : "READY"}`;
  $("objective").textContent = m.boss ? (m.boss.kind==='archivist'?'Clear Seeps → Strike open binding':'Defeat the Stone Warden') : m.objective();
  const near = m.nearby();
  $("prompt").textContent = ctx.paused||!near ? "" : m.harvestedTrees.has(near.id) ? "Mulberries regrow when you leave and return" : `E · ${near.label}`;
  document.body.classList.toggle("in-combat",!!m.boss);
  $("bossHud").hidden = !m.boss || !ctx.started || ctx.frontend;
  if (m.boss) {
    $("bossName").textContent=m.boss.name||"STONE WARDEN";
    $("bossHp").max = m.boss.maxHp;
    $("bossHp").value = m.boss.hp;
    $('bossState').textContent=m.boss.kind==='archivist'?(m.boss.state==='recover'?`BINDING OPEN · ${Math.max(0,m.boss.timer).toFixed(1)}s`:`SEALED · ${m.boss.phase} / 3 · Clear Ink Seeps`):m.boss.state==='windup'?(m.boss.unblockable?'UNBLOCKABLE · Leave the X':'INCOMING · Guard or dodge'):m.boss.state==='recover'?'RECOVERY · Attack':`PHASE ${m.boss.phase}`;
    if(m.counter?.target.state==='recover'&&s.playTime<=m.counter.expires&&
       (m.counter.target===m.boss||m.inks.includes(m.counter.target))) {
      $('bossState').textContent += ` · ${m.counter.type.toUpperCase()} COUNTER READY`;
    }
  }
}
function mapOpen(){return !!game.scene.getScene("World").campusView?.overview;}
ctx.input = new Input(
  {
    strike: (heavy) => { if(!mapOpen())ctx.model.strike(heavy); },
    evade: () => { if(!mapOpen())ctx.model.evade(); },
    dart: () => !mapOpen()&&ctx.model.dart(),
    active: () => {
      if(mapOpen())return;
      ctx.model.useActive();
      processEvents();
    },
    interact: () => {
      if(MAPS[ctx.model.s.scene].campus&&game.scene.getScene("World").campusView.overview)return;
      attempt(()=>{ctx.model.interact();processEvents();});
    },
    pause: () => {
      const map=game.scene.getScene('World').campusView;if(map.overview){map.overview=false;return;}if (!ctx.paused) pause();
    },
    map:()=>{
      if(!MAPS[ctx.model.s.scene].campus){toast("The campus overview is available outside.");return;}
      const view=game.scene.getScene("World").campusView;view.overview=!view.overview;ctx.input.clear();
    },
    lock: () => {
      ctx.model.lock = !ctx.model.lock;
    },
  },
  () => ctx.paused,
);
bind("pause", pause);
document.addEventListener("focusin",e=>{if($("modal").contains(e.target)&&e.target.id)focusMemory.set(focusKey(),e.target.id);});
document.addEventListener("keydown", e => {
  if($("modal").hidden)return;
  // Modal owns this key even if its action closes the modal during this event.
  e.stopPropagation();
  if(e.repeat){if(["Enter","Space","Escape","KeyE"].includes(e.code))e.preventDefault();return;}
  const elements=focusable();
  if(ctx.cinematic){e.preventDefault();if(['Escape','Enter'].includes(e.code))ctx.cinematic.started=ctx.model.presentationClock-ctx.cinematic.duration;return;}
  const active=document.activeElement;
  if(page==='entry'&&e.code==='KeyE'){e.preventDefault();title();return;}
  if(page==='avatars'&&active?.closest('#avatarCarousel')&&['ArrowLeft','ArrowRight'].includes(e.code)){
    e.preventDefault();carouselSelect?.(e.code==='ArrowLeft'?-1:1);return;
  }
  if(page==='talents'&&active?.getAttribute('role')==='tab'&&['ArrowLeft','ArrowRight'].includes(e.code)){
    e.preventDefault();const index=BRANCHES.indexOf(active.id.replace('branch-','')),b=BRANCHES[(index+(e.code==='ArrowLeft'?-1:1)+4)%4];talents(b);$('branch-'+b).focus();return;
  }
  if(page==='pause'&&(e.code==='BracketLeft'||e.code==='BracketRight'||(active?.getAttribute('role')==='tab'&&['ArrowLeft','ArrowRight'].includes(e.code)))){
    e.preventDefault();const tabs=['journey','character','system'],direction=['BracketLeft','ArrowLeft'].includes(e.code)?-1:1;
    renderPause(tabs[(tabs.indexOf(pauseTab)+direction+3)%3]);$('tab-'+pauseTab).focus();return;
  }
  if(e.code==="Escape"){
    e.preventDefault();
    const back=$("cancel")||$("avatarBack")||$("back");
    if(back)back.click();else if(page==="title")entryScreen();else if(page==="pause")close();
    else if(page==="ceremony")$("skipCeremony")?.click();
    else if(page==="dialogue"&&dialogue.index>0){dialogue.index--;drawDialogue();}
    else if(page==="defeat")$("leave")?.click();
    return;
  }
  if(e.code==="Tab"){
    e.preventDefault();const i=elements.indexOf(active);elements[(i+(e.shiftKey?-1:1)+elements.length)%elements.length]?.focus();return;
  }
  if(active?.matches('input,select')){
    if(e.code==="Enter"&&active.tagName==="INPUT"){e.preventDefault();elements[(elements.indexOf(active)+1)%elements.length]?.focus();}
    return;
  }
  if(e.code==="Enter"||e.code==="Space"){e.preventDefault();active?.click();return;}
  if(e.code.startsWith("Arrow")){
    e.preventDefault();
    const r=active?.getBoundingClientRect();if(!r){elements[0]?.focus();return;}
    const dx=e.code==="ArrowRight"?1:e.code==="ArrowLeft"?-1:0,dy=e.code==="ArrowDown"?1:e.code==="ArrowUp"?-1:0;
    const cx=r.x+r.width/2,cy=r.y+r.height/2;
    const candidates=elements.filter(el=>el!==active).map(el=>{const b=el.getBoundingClientRect(),x=b.x+b.width/2-cx,y=b.y+b.height/2-cy;return{el,forward:x*dx+y*dy,side:Math.abs(x*dy-y*dx)};}).filter(c=>c.forward>4).sort((a,b)=>(a.forward+3*a.side)-(b.forward+3*b.side));
    candidates[0]?.el.focus();
  }
},true);
window.addEventListener("error", (e) => {
  toast("A runtime error occurred. Reload and use the last checkpoint.");
  console.error(e.error);
});
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  backgroundColor: "#101c28",
  scale: { mode: Phaser.Scale.RESIZE, width: innerWidth, height: innerHeight },
  render: { antialias: false, pixelArt: true, roundPixels: true },
  audio: { noAudio: true },
  scene: [new WorldScene(ctx)],
  banner: false,
});
// Test hook is absent unless explicitly enabled by the local QA URL.
if (new URLSearchParams(location.search).has("qa"))
  window.__wos = {
    ctx,
    game,
    loadState,
    processEvents,
    close,
    pause: pauseRefresh,
    showDialogue,
    rehearseScene(id){const card=SCENE_CARDS[id];if(!card?.rehearsable)throw Error('Not a rehearsal card');if(card.scene&&ctx.model.s.scene!==card.scene)throw Error('Load the registered staging location first');showSceneDialogue(id);},
  };
