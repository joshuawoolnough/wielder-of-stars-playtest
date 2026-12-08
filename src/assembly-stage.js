// Ceremony is a view of the saved checkpoint; never writes Model or receipts.
export const STAGE={corke:[640,260],aldous:[755,270],lectern:[640,297],player:[640,410],audience:[[300,430],[430,430],[850,430],[980,430],[300,510],[430,510],[850,510],[980,510]]};
export class AssemblyStage{
 constructor(scene){this.scene=scene;this.items=[];this.key='';}
 clear(){this.items.forEach(x=>x.destroy());this.items=[];this.key='';}
 update(time,ctx){const s=ctx.model.s,c=s.ceremony,active=ctx.started&&s.scene==='atrium'&&c&&c.phase==='ceremony';
 if(!active){if(this.items.length)this.clear();return false;}
 const scene=this.scene,reduced=ctx.presentation?.().reduced,beat=c.index;
 if(!this.items.length){const add=o=>{this.items.push(o);return o;};this.students=STAGE.audience.map((p,i)=>add(scene.add.sprite(...p,'crowd-stu'+(i+1),'idle-n-0').setOrigin(.5,.94).setScale(.725).setDepth(4)));
 this.corke=add(scene.add.sprite(...STAGE.corke,'actor-corke','idle-s-0').setOrigin(.5,.94).setScale(.825).setDepth(4));this.aldous=add(scene.add.sprite(...STAGE.aldous,'actor-aldous','idle-s-0').setOrigin(.5,.94).setScale(.825).setDepth(4));
 this.lectern=add(scene.add.image(...STAGE.lectern,'prop-lectern').setOrigin(.5,.94).setScale(1.1).setDepth(5));this.halo=add(scene.add.graphics().setDepth(3));this.route=add(scene.add.graphics().setDepth(6));
 this.caption=add(scene.add.text(640,30,'',{fontFamily:'Georgia',fontSize:19,color:'#f3e3bb',stroke:'#182d35',strokeThickness:4,align:'center'}).setOrigin(.5).setDepth(8));}
 const house=['castor','sirius','altair','hydrus'].indexOf(s.house.toLowerCase()),bannerX=420+house*145;
 this.halo.clear();if(beat===2||beat===3){this.halo.lineStyle(4,0xe8d7a1,beat===3?.95:.6);this.halo.strokeRoundedRect(bannerX-49,61,98,98,8);if(!reduced&&beat===3){for(let i=0;i<5;i++){this.halo.fillStyle(0xebddae,.55);this.halo.fillCircle(bannerX-37+i*18,162+Math.sin(time/500+i)*5,2);}}}
 this.students.forEach((o,i)=>{const dispersing=beat===4;o.setPosition(STAGE.audience[i][0]+(dispersing?(i<4?-28:28):0),STAGE.audience[i][1]+(dispersing?35:0));o.setFrame((dispersing?'walk-s-':'idle-n-')+(reduced?0:Math.floor(time/(dispersing?130:800)+i)% (dispersing?6:2)));});
 this.corke.setAlpha(beat===1?1:.85);this.aldous.setAlpha(.95);
 this.caption.setText(['The assembly settles','Mr Corke welcomes '+s.name,s.house+' · your accepted house','A welcome from '+s.house,'The College Green awaits'][beat]||'Assembly');
 this.route.clear();if(beat===4){this.route.lineStyle(3,0xe8d2a0,.85);this.route.lineBetween(640,470,640,610);this.route.fillStyle(0xe8d2a0);this.route.fillTriangle(640,626,630,607,650,607);}
 // Upper world view reserves lower 45% for the existing command-owned UI.
 const cam=scene.cameras.main,z=Math.min(scene.scale.width/1280,scene.scale.height*.53/590);cam.useBounds=false;cam.setZoom(z);cam.centerOn(640,310+scene.scale.height*.225/z);return true;
 }
}
