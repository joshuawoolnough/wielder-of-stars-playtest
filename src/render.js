import {drawField} from './field-view.js';
import {ResidentView} from './resident-view.js';
import {PresentationBeats} from './presentation-beats.js';
import {FurnitureView,furnishedBackground} from './furniture-view.js';
import {GroundsView,groundsBackground} from './grounds-view.js';
import {WeaponView,actionFacing} from './weapon-view.js';
import {ActorLibrary} from './actor-library.js';
import {preloadLiterary,registerLiterary,LiteraryView} from './literary-view.js';
import {AssemblyStage} from './assembly-stage.js';
import {animationState,animationFrame} from './animation-state.js';
import {materialTile,objectTile} from './material-art.js';
import { MAPS } from "../data/world.js";
import { installArt, drawRoom } from "./art.js";
import { direction } from "./geometry.js";
import { CampusView } from "./campus-view.js";
export class WorldScene extends Phaser.Scene {
  constructor(context) {
    super("World");
    this.ctx = context;
    this.sceneId = "";
  }
  preload(){preloadLiterary(this);this.load.image('modern-school','assets/objects/modern-school.png');this.load.image('craft-result','assets/items/stamina-drink.png');this.load.image('field-blade-intact','assets/field/blade-intact.png');this.load.image('field-blade-bound','assets/field/blade-bound.png');for(const id of ['rift','berries'])this.load.image('world-'+id,`assets/objects/${id}-world.png`);for(let i=1;i<=8;i++)this.load.image('crowd-stu'+i,'assets/field/crowd/stu'+i+'.png');for(const id of ['mrw','corke','aldous','delrosario','vazquez','rawlings','mckinnon'])this.load.image('actor-'+id,'assets/npcs/'+id+'.png');this.load.image('opening-blade','assets/items/blade-intact.png');for(const id of ["castor","sirius","altair","hydrus"])this.load.image(id,"assets/"+id+".png");}
  create() {
    installArt(this);registerLiterary(this);for(let i=0;i<8;i++)this.textures.get('modern-school').add(String(i),0,i%4*192,Math.floor(i/4)*192,192,192);this.actorLibrary=new ActorLibrary(this);this.literary=new LiteraryView(this);this.groundsView=new GroundsView(this);this.furnitureView=new FurnitureView(this);this.residents=new ResidentView(this);
    this.campusView=new CampusView(this);this.assembly=new AssemblyStage(this);this.objectSprites=new Map();
    this.back = this.add.graphics();
    this.ground = this.add.graphics();
    this.actors = this.add.graphics();
    this.front = this.add.graphics().setDepth(8);this.warning=this.add.graphics().setDepth(9);this.actors.setDepth(6);
    this.labels = [];
    this.fxTexts = [];
    this.cameras.main.setBackgroundColor("#101c28");
    this.playerRig=this.add.sprite(0,0,"crowd-stu1","idle-s-0").setOrigin(.5,.94).setScale(.725).setDepth(5);
    this.weapon=new WeaponView(this);this.beats=new PresentationBeats(this);this.ctx.ready(this);
  }
  text(x, y, text, size = 13, color = "#dddece") {
    return this.add
      .text(x, y, text, {
        fontFamily: "Georgia",
        fontSize: size,
        color,
        align: "center",
        stroke: "#10212a",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(100);
  }
  rebuild() {
    const m = this.ctx.model.s,
      map = MAPS[m.scene];
    this.sceneId = m.scene;
    this.labels.forEach((t) => t.destroy());
    this.labels = [];
    this.bannerSprites?.forEach(s=>s.destroy());this.bannerSprites=[];
    this.roomBackground?.destroy();this.roomBackground=null;
    const g = this.back;
    g.clear();
    const mirror = m.scene === "mirror";
    const lake = m.scene === "lake";
    g.fillStyle(mirror ? 0x1d3449 : lake ? 0x444e4d : 0x3c5557);
    // Ground fill supplied by materialBackground below the existing geometry.
    // Original material tiles, constrained to existing surfaces and obstacle footprints.
    if(!map.furnished&&['atrium','lake','mirror'].includes(m.scene)){const c=document.createElement('canvas');c.width=map.width;c.height=map.height;const pg=c.getContext('2d');pg.fillStyle=pg.createPattern(materialTile(mirror?'mirrorStone':lake?'silt':'sandstone'),'repeat');pg.fillRect(0,0,c.width,c.height);const key='material-room';if(this.textures.exists(key))this.textures.remove(key);this.textures.addCanvas(key,c);this.materialBackground?.destroy();this.materialBackground=this.add.image(0,0,key).setOrigin(0).setDepth(-.5);g.setAlpha(1);}
    // Hand-staged paths and terraces: replace through the map contract.
    g.fillStyle(mirror ? 0x38516b : lake ? 0x6e7063 : 0x7b8273);
    g.fillRoundedRect(65, map.height / 2 - 65, map.width - 130, 130, 45);
    if (lake) {
      g.fillStyle(0x8b7d62,.38);
      g.fillEllipse(785, 465, 760, 590);
      g.lineStyle(1,0x655f4d,.55);for(let i=0;i<28;i++){const x=480+(i*137)%580,y=270+(i*89)%370;g.lineBetween(x,y,x+17,y+8);g.lineBetween(x+17,y+8,x+11,y+20);}
      g.lineStyle(4, 0xa7a084, 0.3);
      for (let i = 0; i < 3; i++)
        g.strokeEllipse(785, 465, 800 + i * 30, 620 + i * 25);
    }
    if (m.scene === "atrium") {
      g.fillStyle(0x99977c);
      g.fillRoundedRect(440, 240, 400, 370, 50);
      g.lineStyle(2, 0xc5c6a0, 0.25);
      for (let x = 465; x < 840; x += 40) g.lineBetween(x, 250, x, 595);
      for (let y = 255; y < 610; y += 40) g.lineBetween(450, y, 825, y);
      g.lineStyle(3, 0xd9c69a, 0.5);
      g.strokeCircle(640, 430, 130);
    }
    if (mirror) {
      g.fillStyle(0x132e48);
      g.fillEllipse(690, 650, 570, 190);
      g.lineStyle(2, 0x8bd7dd, 0.3);
      g.strokeEllipse(690, 650, 550, 170);
    }
    // Deterministic ground detail, no per-frame random flicker.
    for (let i = 0; i < 180; i++) {
      let x = ((i * 317 + 41) % (map.width - 60)) + 30,
        y = ((i * 197 + 83) % (map.height - 60)) + 30;
      g.fillStyle(mirror ? 0x87bcc7 : 0xb9b69a, 0.13);
      g.fillRect(x, y, 2 + (i % 4) * 2, 2);
    }
    for (const o of map.obstacles) {
      g.fillStyle(0x0c1b22, 0.3);
      g.fillRoundedRect(o.x + 9, o.y + 14, o.w, o.h, 12);
      g.fillStyle(mirror ? 0x53667e : 0x61716c);
      g.fillRoundedRect(o.x, o.y, o.w, o.h, 9);
      g.fillStyle(mirror ? 0x75839a : 0x9a9e85);
      g.fillRoundedRect(o.x + 6, o.y, o.w - 12, 12, 5);
      g.lineStyle(2, 0xc2cdb4, 0.18);
      g.strokeRoundedRect(o.x, o.y, o.w, o.h, 9);
    }
    g.lineStyle(25, 0x101e2c, 0.55);
    g.strokeRect(10, 10, map.width - 20, map.height - 20);
    const roomId=m.scene.replace(/^mirror-/,"");
    if(map.furnished){g.clear();this.materialBackground?.setVisible(false);const key=furnishedBackground(this,map);this.roomBackground=this.add.image(0,0,key).setOrigin(0).setDepth(-1);}
    else if(map.grounds){g.clear();this.materialBackground?.setVisible(false);const key=groundsBackground(this,map);this.roomBackground=this.add.image(0,0,key).setOrigin(0).setDepth(-1);}
    else if(!["atrium","lake","mirror"].includes(m.scene)){
      g.setAlpha(1);this.materialBackground?.setVisible(false);g.clear();const key=drawRoom(this,map.world==="MIRROR REDFIELD"?"mirror":"real",roomId,map);
      this.roomBackground=this.add.image(0,0,key).setOrigin(0).setDisplaySize(map.width,map.height).setDepth(-1);
    }
    if(["atrium","mirror-atrium"].includes(m.scene))for(const [i,h] of ["castor","sirius","altair","hydrus"].entries())this.bannerSprites.push(this.add.image(420+i*145,110,h).setDisplaySize(88,88).setDepth(2));
    this.cameras.main.setBounds(0, 0, map.width, map.height);
  }
  drawObject(g, o, time) {
    const model = this.ctx.model,
      s = model.s;
    const reduced=this.ctx.presentation?.().reduced;
    const pulse = reduced?0:Math.sin(time / 400) * 3;
    if(this.residents.object(o,model,time,reduced))return;
    if(this.groundsView.object(o,model,time,reduced))return;
    if(this.literary.object(o,model,time,reduced))return;
    if(['shard','berries'].includes(o.kind)){const key='world-'+(o.kind==='shard'?'rift':'berries');let item=this.objectSprites.get(o.id);if(!item){item=this.add.image(0,0,key).setOrigin(.5,.94);this.objectSprites.set(o.id,item);}item.setTexture(key).setPosition(o.x,o.y+(reduced?0:Math.sin(time/430)*2)).setDisplaySize(o.kind==='shard'?42:46,o.kind==='shard'?42:46).setDepth(5+o.y/10000).setVisible(true);g.fillStyle(0x081b26,.28);g.fillEllipse(o.x,o.y+5,29,9);return;}

    if(o.id==='archivist'&&model.boss)return;
    if(o.kind==='archivist'){
      g.fillStyle(0x25263f);g.fillTriangle(o.x,o.y-90,o.x-38,o.y+8,o.x+38,o.y+8);g.lineStyle(3,0xd4bc81);g.strokeRect(o.x-26,o.y-45,52,34);g.fillStyle(0xa5e0dd);g.fillCircle(o.x,o.y-62,9);return;
    }
    if(o.kind==='catalogue'||o.kind==='pages'){
      g.fillStyle(0xc6b996);g.fillRect(o.x-24,o.y-30,48,32);g.lineStyle(2,0x53495e);g.lineBetween(o.x,o.y-29,o.x,o.y);return;
    }
    if(o.kind==='tweedle'){
      for(const dx of [-18,18]){g.fillStyle(dx<0?0x465d86:0x824c69);g.fillEllipse(o.x+dx,o.y-18,28,38);g.fillStyle(0xd6b994);g.fillCircle(o.x+dx,o.y-44,12);g.fillStyle(0xd7bd76);g.fillRect(o.x+dx-13,o.y-56,26,5);}return;
    }
    if(o.kind==='npc'||o.kind==='blade'){
      const id=o.kind==='blade'?'opening-blade':o.id==='woolnough'?'actor-mrw':'actor-delrosario';
      let sprite=this.objectSprites.get(o.id);if(!sprite){sprite=this.add.sprite(o.x,o.y,id,o.kind==='npc'?'idle-s-0':undefined).setOrigin(.5,.94);this.objectSprites.set(o.id,sprite);}
      sprite.setVisible(true).setPosition(o.x,o.y).setDepth(5+o.y/10000);if(o.kind==='npc')sprite.setScale(.825).setFrame('idle-s-'+(reduced?0:Math.floor(time/800)%2));else sprite.setDisplaySize(62,62);
      g.fillStyle(0x081b26,.3);g.fillEllipse(o.x,o.y+7,32,12);return;
    }
    g.fillStyle(0x081b26, 0.35);
    g.fillEllipse(o.x, o.y + 8, 42, 15);
    if (o.kind === "portal") {
      g.lineStyle(7, 0x5fa3b4, 0.5);
      g.strokeEllipse(o.x, o.y - 20, 56, 84);
      g.lineStyle(2, 0xe7d5ab);
      g.strokeEllipse(o.x, o.y - 20, 42 + pulse, 72);
      g.fillStyle(0x8dd4dd, 0.35);
      g.fillEllipse(o.x, o.y - 20, 36, 65);
    } else if (o.kind === "blade") {
      g.fillStyle(0xb9e7ef,.18);g.fillCircle(o.x,o.y-20,26+pulse);g.lineStyle(5,0xe6f7ff);g.lineBetween(o.x,o.y-50,o.x,o.y-8);g.lineStyle(4,0xd9bc83);g.lineBetween(o.x-12,o.y-10,o.x+12,o.y-10);g.lineBetween(o.x,o.y-10,o.x,o.y+4);
    } else if (o.kind === "shard") {
      g.fillStyle(0xb0e7eb, 0.13);
      g.fillCircle(o.x, o.y - 15, 26 + pulse);
      g.fillStyle(0xc0f2e6);
      g.fillTriangle(
        o.x,
        o.y - 38 - pulse,
        o.x - 10,
        o.y - 14 - pulse,
        o.x + 10,
        o.y - 14 - pulse,
      );
      g.fillStyle(0x79babf);
      g.fillTriangle(
        o.x - 10,
        o.y - 14 - pulse,
        o.x + 10,
        o.y - 14 - pulse,
        o.x,
        o.y - pulse,
      );
    } else if (o.kind === "door") {
      g.lineStyle(3, 0xe4c98d, 0.6);
      g.strokeCircle(o.x, o.y, 23);
      g.fillStyle(0xe4c98d);
      g.fillTriangle(o.x + 9, o.y, o.x - 5, o.y - 8, o.x - 5, o.y + 8);
    } else if (o.kind === "refuge") {
      g.fillStyle(0x8c9c93);
      g.fillEllipse(o.x, o.y, 66, 35);
      g.fillStyle(0x8dd7d2);
      g.fillEllipse(o.x, o.y - 4, 49, 22);
      g.lineStyle(2, 0xe9d698);
      g.strokeCircle(o.x, o.y - 28, 13);
      g.lineBetween(o.x, o.y - 47, o.x, o.y - 10);
    } else if (o.kind === "warden") {
      g.fillStyle(0x7f8c86);
      g.fillRoundedRect(o.x - 28, o.y - 53, 56, 60, 10);
      g.fillStyle(0xa9b6a6);
      g.fillRoundedRect(o.x - 20, o.y - 65, 40, 26, 6);
      g.fillStyle(0xe5c186);
      g.fillRect(o.x - 10, o.y - 52, 20, 4);
    } else if (o.kind === "berries") {
      g.fillStyle(0x36625e);
      g.fillCircle(o.x, o.y - 12, 25);
      g.fillStyle(0xe4a0c1);
      for (let i = 0; i < 5; i++)
        g.fillCircle(o.x - 16 + i * 8, o.y - 15 + (i % 2) * 10, 4);
    } else {
      g.fillStyle(o.kind === "rabbit" ? 0x568fa3 : 0xa98759);
      g.fillRoundedRect(o.x - 12, o.y - 27, 24, 31, 6);
      g.fillStyle(o.kind === "rabbit" ? 0xd8ceb9 : 0xd8ba95);
      g.fillCircle(o.x, o.y - 36, 11);
      if (o.kind === "rabbit") {
        g.fillEllipse(o.x - 5, o.y - 52, 7, 25);
        g.fillEllipse(o.x + 5, o.y - 52, 7, 25);
      }
      g.fillStyle(0x152731);
      g.fillCircle(o.x + 4, o.y - 37, 2);
    }
  }
  drawCounter(model){
    const g=this.ground,c=model.counter,t=c?.target,now=model.s.playTime;
    if(t&&t.hp>0&&(t===model.boss||model.inks.includes(t))&&t.state==='recover'&&now<=c.expires){
      const colours={guard:0xe0b878,dodge:0x85d7ce,parry:0xd5b4ff};
      g.lineStyle(3,colours[c.type],.95);for(const dx of[-1,1]){g.lineBetween(t.x+dx*34,t.y-46,t.x+dx*44,t.y-46);g.lineBetween(t.x+dx*44,t.y-46,t.x+dx*44,t.y-30);}
      const remaining=Math.max(0,(c.expires-now)/1.6);g.fillStyle(colours[c.type],.9);g.fillRect(t.x-24,t.y+18,48*remaining,3);
    }
    const event=model.counterPresentation,age=model.presentationClock-(event?.at??-100);
    if(event&&age>=0&&age<.45){const p=event.target,r=18+age*65;g.lineStyle(4,0xe7c98d,1-age/.45);g.strokeRect(p.x-r,p.y-25-r,r*2,r*2);}
  }
  update(time, delta) {
    const ctx = this.ctx;
    if (!ctx.model) return;
    ctx.model.advancePresentation(delta/1000);
    ctx.update(Math.min(delta / 1000, 0.1));
    this.groundsView.begin();this.furnitureView.begin();this.residents.begin();this.beats.g.clear();this.beats.planted.setVisible(false);this.beats.bottle.setVisible(false);
    if(ctx.frontend){this.cameras.main.visible=false;this.weapon.hide();return;}
    this.cameras.main.visible=true;
    const model = ctx.model,
      s = model.s;
    this.literary.begin(model);
    if(MAPS[s.scene].campus){this.weapon.hide();this.assembly.clear();this.objectSprites.forEach(o=>o.setVisible(false));this.warning.clear();this.materialBackground?.setVisible(false);
      this.roomBackground?.setVisible(false);this.bannerSprites?.forEach(o=>o.setVisible(false));for(const g of [this.back,this.ground,this.actors,this.front,this.playerRig])g.setVisible(false);
      this.labels.forEach(t=>t.setVisible(false));this.fxTexts.forEach(t=>t.setVisible(false));
      const travelInput=ctx.input.sample();travelInput.charging=ctx.input.keys.has('KeyF');travelInput.chargeMs=travelInput.charging?performance.now()-ctx.input.started:0;this.campusView.update(time,model,ctx.paused?{}:travelInput);this.beats.update(model);return;
    }
    if(this.campusView.key){this.campusView.clear();this.sceneId="";}
    for(const g of [this.back,this.ground,this.actors,this.front,this.playerRig])g.setVisible(true);
    if (this.sceneId !== s.scene) this.rebuild();
    const cam = this.cameras.main;
    cam.setZoom(
      Math.max(
        0.6,
        Math.min(1.15, this.scale.width / 1100, this.scale.height / 700),
      ),
    );
    // R009 view-only battle composition: retain player/boss in the central safe area.
    cam.centerOn(model.boss?(s.x+model.boss.x)/2:s.x,model.boss?(s.y+model.boss.y)/2:s.y);
    this.objectSprites.forEach(o=>o.setVisible(false));
    const staging=this.assembly.update(time,ctx);if(!staging)cam.useBounds=true;
    const g = this.actors,
      ground = this.ground,
      front = this.front;
    g.clear();
    ground.clear();
    front.clear();this.warning.clear();
    const objects = model.objects(),
      near = model.nearby();
    if (near&&!ctx.cinematic) {
      ground.lineStyle(2, 0xe9d197, 0.8);
      ground.strokeEllipse(near.x, near.y + 6, 62, 28);
    }
    const boss = model.boss;
    if (boss && (boss.state === "windup" || boss.state === "impact")) {
      const x = boss.unblockable ? boss.tx : boss.x,
        y = boss.unblockable ? boss.ty : boss.y,
        r = boss.unblockable ? 120 : 160;
      this.warning.fillStyle(
        boss.unblockable ? 0xd06c97 : 0xe4a36b,
        boss.state === "impact" ? 0.14 : 0.035,
      );
      this.warning.fillCircle(x, y, r);
      this.warning.lineStyle(
        boss.unblockable ? 3 : 2,
        boss.unblockable ? 0xf7a2c6 : 0xf7d39b,
        0.95,
      );
      this.warning.strokeCircle(x, y, r);
      if (boss.unblockable) {
        this.warning.lineBetween(x - 35, y - 35, x + 35, y + 35);
        this.warning.lineBetween(x + 35, y - 35, x - 35, y + 35);
      }
    }
    for(const p of model.puddles){this.warning.fillStyle(0x704b91,.3);this.warning.fillCircle(p.x,p.y,72);this.warning.lineStyle(2,0xaa87c6,.65);this.warning.strokeCircle(p.x,p.y,72);}
    for(const e of model.inks.filter(e=>e.hp>0))if(e.state==='windup'){this.warning.fillStyle(0xe4a36b,.2);this.warning.fillCircle(e.tx,e.ty,72);this.warning.lineStyle(3,0xf7d39b,.9);this.warning.strokeCircle(e.tx,e.ty,72);}
    const actors = objects.map((o) => ({
      y: o.y,
      draw: () => this.drawObject(g, o, time),
    }));
    actors.push({
      y: s.y,
      draw: () => {
        const blink = !ctx.presentation?.().reduced && model.invuln > 0 && Math.sin(time / 35) > 0;
        const walking =
          ctx.input &&
          !ctx.paused &&
          Math.hypot(ctx.input.sample().x, ctx.input.sample().y) > 0;
        const bob = walking
          ? Math.sin(time / 90) * 2
          : Math.sin(time / 600) * 0.5;
        const claimAge=ctx.cinematic?.kind==='blade'?model.presentationClock-ctx.cinematic.started:0,claimShift=ctx.cinematic?.kind==='blade'?43*Math.min(1,claimAge/.65)*(1-Math.max(0,(claimAge-2.15)/.45)):0;
        g.fillStyle(0x071521, 0.4);
        g.fillEllipse(staging?640:s.x+claimShift, (staging?410:s.y) + 3, 28, 10);
        const facing=staging?'n':ctx.cinematic?.kind==='blade'?(model.presentationClock-ctx.cinematic.started<.8?'e':'s'):actionFacing(model),sample=ctx.input?.sample()||{};
        sample.charging=!!ctx.input?.keys.has('KeyF');sample.chargeMs=sample.charging?performance.now()-ctx.input.started:0;const state=ctx.cinematic?.kind==='blade'?(model.presentationClock-ctx.cinematic.started<.8?'charge':'celebrate'):animationState(model,sample,ctx.paused);if(ctx.cinematic?.kind==='blade')sample.chargeMs=0;
        (ctx.presentation().page==='avatars'?this.playerRig.setTexture('crowd-'+s.avatar,animationFrame(state,facing,time,model,sample)).setScale(.725):this.actorLibrary.frame(this.playerRig,s.avatar,(ctx.cinematic?.kind==='blade'&&state==='celebrate'?'celebrate-s-1':animationFrame(state,facing,time,model,sample)))).setPosition(staging?640:s.x+claimShift,staging?410:s.y).setDepth(5+s.y/10000).setAlpha(blink?.35:1);
        const a = model.attack
          ? model.attack.angle
          : Math.atan2(model.facing.y, model.facing.x);
        this.weapon.update(model,this.playerRig,staging);
        if (model.active > 0) {
          g.lineStyle(2, 0xd2b8ec, 0.7);
          g.strokeCircle(s.x, s.y, 30);
        }

      },
    });
    actors.sort((a, b) => a.y - b.y).forEach((a) => a.draw());
    drawField(g,this.warning,model);
    this.literary.update(model,time,ctx.presentation?.().reduced,g,this.warning);
    this.groundsView.update(model,time,ctx.presentation?.().reduced);this.furnitureView.update(model);
    this.drawCounter(model);this.beats.update(model);
    for (const t of MAPS[s.scene].props) {
      const fg = t.y > s.y;
      const tree = fg ? front : ground;
      if(s.scene==='atrium'){tree.fillStyle(0x454b44);tree.fillRoundedRect(t.x-15,t.y-4,30,20,4);tree.fillStyle(0x638269,.9);tree.fillCircle(t.x,t.y-29,23);tree.fillStyle(0x93a080,.9);tree.fillCircle(t.x-6,t.y-38,13);continue;}
      const alpha = Math.hypot(s.x - t.x, s.y - (t.y - 45)) < 90 ? 0.32 : 0.9;
      tree.fillStyle(0x091c25, 0.25);
      tree.fillEllipse(t.x + 17, t.y + 8, 95, 35);
      tree.fillStyle(0x5c6254);
      tree.fillRect(t.x - 6, t.y - 60, 12, 70);
      tree.fillStyle(s.scene === "mirror" ? 0x557493 : 0x426967, alpha);
      tree.fillCircle(t.x, t.y - 68, 49);
      tree.fillStyle(s.scene === "mirror" ? 0x6e89a7 : 0x60857a, alpha);
      tree.fillCircle(t.x - 17, t.y - 83, 30);
    }
    this.labels.forEach((t) => t.setVisible(false));
    let i = 0;
    for (const o of objects) {
      if(ctx.cinematic?.kind==='blade')break;
      if (!["npc", "rabbit", "refuge", "warden", "portal"].includes(o.kind))
        continue;
      let t = this.labels[i];
      if (!t) {
        t = this.text(o.x, o.y + 28, "");
        this.labels[i] = t;
      }
      t.setPosition(o.x, o.y + 28)
        .setText(
          {
            npc: o.id === "woolnough" ? "Mr Woolnough" : "Mr Del",
            rabbit: "Peter",
            refuge: o.id==='archive-basin'?"Reading lamp":"Star basin",
            warden: "Stone Warden",
            portal: "Threshold",
          }[o.kind]||o.label,
        )
        .setVisible(true);
      i++;
    }
    for (let j = 0; j < model.effects.length; j++) {
      const e = model.effects[j];
      if (!this.fxTexts[j])
        this.fxTexts[j] = this.text(0, 0, "", 20, "#ffdda4");
      this.fxTexts[j]
        .setPosition(e.x, e.y - 90 + e.life * 40)
        .setText(e.text)
        .setAlpha(e.life * 2)
        .setVisible(true);
    }
    for (let j = model.effects.length; j < this.fxTexts.length; j++)
      this.fxTexts[j].setVisible(false);
  }
}
