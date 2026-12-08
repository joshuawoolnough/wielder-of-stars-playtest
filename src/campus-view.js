import {drawField} from './field-view.js';
import {showOverview} from './campus-overview.js';
import {WeaponView,actionFacing} from './weapon-view.js';
import {animationState,animationFrame} from './animation-state.js';
import {WORLD} from '../data/campus.js';
import {MAPS} from '../data/world.js';
import {project,dist,direction} from './geometry.js';
import {buildingCanvas} from './art.js';
// Presentation only. Simulation, input, quests and saves stay in the existing Model/main.
export class CampusView{
 constructor(scene){this.scene=scene;this.items=[];this.key='';this.overview=false;}
 get overview(){return !!this._overview;}
 set overview(value){this._overview=!!value;if(!value){this.overviewPanel?.remove();this.overviewPanel=null;}}
 clear(){this.weapon?.destroy();this.weapon=null;for(const o of this.items)o.destroy();this.items=[];this.key='';this.overview=false;}
 create(model){const wantedOverview=this.overview;this.clear();this._overview=wantedOverview;const scene=this.scene,s=model.s,world=MAPS[s.scene].world==='MIRROR REDFIELD'?'mirror':'real';this.key=s.scene;
 const add=o=>{this.items.push(o);return o;};add(scene.add.image(0,0,'campus-'+world).setOrigin(0).setScale(4));this.trees=[];this.buildings=[];this.labels=[];
 for(const b of WORLD.buildings){const d=buildingCanvas(b,world),o=add(scene.add.image(d.x,d.y,'building-'+world+'-'+b.id).setOrigin(0).setScale(2).setDepth(d.depth));o.bounds={...d,canvas:null};this.buildings.push(o);}
 for(const t of WORLD.trees){const q=project(t.pos),o=add(scene.add.image(q[0],q[1],'tree-'+world).setOrigin(.5,.94).setScale(t.size/85).setDepth(q[1]+10));o.tree=t;this.trees.push(o);}
 for(const l of WORLD.landmarks){const q=project(l.pos),o=add(scene.add.text(q[0],q[1]+70,world==='real'?l.name:l.mirror,{fontFamily:'Georgia',fontSize:24,color:'#efe7cb',stroke:'#203d37',strokeThickness:6}).setOrigin(.5).setDepth(30000));this.labels.push(o);}
 this.shadow=add(scene.add.ellipse(0,0,30,12,0x0c252a,.4));this.player=add(scene.add.sprite(0,0,'crowd-'+(s.avatar||'stu1'),'idle-s-0').setOrigin(.5,.94).setScale(.725));this.weapon=new WeaponView(scene);this.markers=add(scene.add.graphics().setDepth(29000));this.signs=[];for(const o of model.objects()){const name=({'chapel-carpark-door':'CHAPEL · CAR PARK','grounds-gate':'SPORTS-GROUND EDGE','backfields-gate':'BACK-FIELD EDGE','lake-door':'LAKE','library-door':'LIBRARY','balcony-stairs':'BALCONY / GREEN','boat_ramp':'BOAT RAMP','countinghouse-path':'COUNTINGHOUSE'})[o.id];if(name){const p=project([o.x,o.y]);const t=add(scene.add.text(p[0],p[1]-77,name,{fontFamily:'Georgia',fontSize:18,color:'#f1dfb9',backgroundColor:'#243a3bd9',padding:{x:8,y:4}}).setOrigin(.5).setDepth(29000));this.signs.push(t);}}scene.cameras.main.setBounds(-60,-100,WORLD.width+120,WORLD.height*.78+200);
 }
 update(time,model,input={}){if(this.key!==model.s.scene)this.create(model);const s=model.s,scene=this.scene,q=project([s.x,s.y]),cam=scene.cameras.main;
 if(this.overview&&!this.overviewPanel)showOverview(this,model);
 const zoom=.95;cam.useBounds=true;cam.setZoom(zoom);cam.centerOn(q[0],q[1]-50);
 const f=model.facing;let facing=actionFacing(model,true);const frame=(input.x||input.y)&&!this.overview?Math.floor(time/(input.sprint?75:110))%6:0;
 (scene.ctx.presentation().page==='avatars'?this.player.setTexture('crowd-'+s.avatar,animationFrame(animationState(model,input,this.overview),facing,time,model,input)).setScale(.725):scene.actorLibrary.frame(this.player,s.avatar,animationFrame(animationState(model,input,this.overview),facing,time,model,input))).setPosition(...q).setDepth(q[1]+1);this.shadow.setPosition(q[0],q[1]+3).setDepth(q[1]).setScale((input.x||input.y)?.94:1);
 this.weapon.update(model,this.player,this.overview);
 for(const t of this.trees){const p=t.tree.pos;t.setAlpha(Math.abs(p[0]-s.x)<100&&s.y<p[1]&&p[1]-s.y<220?.35:1);}
 for(const b of this.buildings){const r=b.bounds;b.setAlpha(q[0]>r.x&&q[0]<r.x+r.width&&q[1]>r.y&&q[1]<r.depth?.4:1);}
 for(const t of this.signs)t.setVisible(!this.overview&&Math.hypot(q[0]-t.x,q[1]-t.y)<700);
 for(const l of this.labels){l.setVisible(this.overview||dist([l.x,l.y/.78],[s.x,s.y])<650);l.setScale(this.overview?Math.max(1,14/(24*zoom)):1);}
 const g=this.markers;g.clear();drawField(g,g,model,(x,y)=>project([x,y]),.78);for(const o of model.objects())scene.residents.object(o,model,time,scene.ctx.presentation().reduced,true);const near=model.nearby();for(const o of model.objects()){const p=project([o.x,o.y]);g.lineStyle(o===near?5:3,o===near?0xf5d99a:0xb0d3ca,.9);g.strokeEllipse(p[0],p[1],54,32);if(o.kind==='ambient-student'||o.kind==='resident-teacher')continue;g.fillStyle(0xd9cf9e);g.fillTriangle(p[0],p[1]-40,p[0]-9,p[1]-56,p[0]+9,p[1]-56);}if(this.overview){g.lineStyle(5/zoom,0xffdf91);g.strokeCircle(q[0],q[1],7/zoom);}
 }
}
