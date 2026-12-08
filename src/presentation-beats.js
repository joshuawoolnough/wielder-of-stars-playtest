import{MAPS}from '../data/world.js';
export class PresentationBeats{
 constructor(scene){this.scene=scene;this.g=scene.add.graphics().setDepth(31000);this.bottle=scene.add.image(0,0,'craft-result').setDisplaySize(36,36).setDepth(31001).setVisible(false);this.planted=scene.add.image(0,0,'field-blade-intact').setOrigin(.5,.85).setScale(.85).setDepth(7).setVisible(false);}
 update(model){this.g.clear();this.planted.setVisible(false);this.bottle.setVisible(false);const ctx=this.scene.ctx,c=ctx.cinematic,clock=model.presentationClock,reduced=ctx.presentation().reduced;
 if(c?.kind==='blade'){
 const t=Math.max(0,clock-c.started),p=Math.min(1,t/.65),back=Math.max(0,(t-2.15)/.45),body=this.scene.playerRig,reach=43*p*(1-back);body.x=model.s.x+reach;
 this.scene.weapon.update(model,body,false);if(t<.7){this.scene.weapon.hide();this.planted.setPosition(560,430).setRotation(Math.PI).setVisible(true);}
 const cam=this.scene.cameras.main,blend=Math.min(1,t/.5)*(1-back),base=Math.min(1.15,this.scene.scale.width/1100,this.scene.scale.height/700);cam.useBounds=false;cam.setZoom(base+(reduced?.2:.8)*blend);cam.centerOn(model.s.x+28,model.s.y-32);
 const x=560,y=430;this.g.lineStyle(2,0xf6dc8c,.8);for(let i=0;i<8;i++){const a=i*Math.PI/4,r=24+(reduced?0:Math.sin(t*2+i)*4);this.g.lineBetween(x+Math.cos(a)*r,y+Math.sin(a)*r,x+Math.cos(a)*(r+9),y+Math.sin(a)*(r+9));}
 }
 const age=clock-(model.presentationEvents.craftSuccess??-100),o=model.craftOrigin;if(o?.scene===model.s.scene&&age>=0&&age<1.1){const x=o.x,y=MAPS[model.s.scene].campus?o.y*.78:o.y;
 this.bottle.setPosition(x,y-48-age*18).setAlpha(Math.min(1,age*4)*(1-age/1.3)).setVisible(true);
 for(let i=0;i<9;i++){const a=i*Math.PI*2/9,r=age*(reduced?10:32);this.g.fillStyle(i%2?0xc8c5eb:0x93d2ca,(1-age/1.1)*.55);this.g.fillCircle(x+Math.cos(a)*r,y-45+Math.sin(a)*r-age*20,(reduced?6:9)+age*6);}
 this.g.lineStyle(2,0xffe0a0,1-age/1.1);for(let i=0;i<4;i++){const xx=x-25+i*17,yy=y-55-age*22;this.g.lineBetween(xx-4,yy,xx+4,yy);this.g.lineBetween(xx,yy-4,xx,yy+4);}
 }
 }
}
