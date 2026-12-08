import {registerStudent,registerCrowd,CELL} from './actor-contract.js';
// Full sheets are decoded only for the selected appearance. Crowd sheets remain compact.
export class ActorLibrary{
 constructor(scene){this.scene=scene;this.desired='';this.pending=new Map();this.errors=[];for(let i=1;i<=8;i++)registerCrowd(scene.textures.get('crowd-stu'+i));}
 ensure(id){this.desired=id;const key='actor-'+id;if(this.scene.textures.exists(key)||this.pending.has(id)||this.errors.includes(id))return;const img=new Image();this.pending.set(id,img);img.onload=()=>{this.pending.delete(id);if(this.desired!==id)return;const t=this.scene.textures.addImage(key,img);registerStudent(t);this.scene.time.delayedCall(80,()=>{for(const k of this.scene.textures.getTextureKeys())if(/^actor-stu[1-8]$/.test(k)&&k!=='actor-'+this.desired)this.scene.textures.remove(k);});};img.onerror=()=>{this.pending.delete(id);if(!this.errors.includes(id))this.errors.push(id);};img.src='assets/field/'+id+'.png';}
 frame(sprite,id,name){this.ensure(id);const key=this.scene.textures.exists('actor-'+id)?'actor-'+id:'crowd-'+id;return sprite.setTexture(key,name).setScale(CELL.scale);}
}
