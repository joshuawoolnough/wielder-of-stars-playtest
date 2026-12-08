import {FIELD_TYPES} from '../data/field-encounters.js';

export function drawField(g, warning, model, project=(x,y)=>[x,y], yScale=1){
  for(const enemy of model.field){
    if(enemy.hp<=0)continue;
    const stats=FIELD_TYPES[enemy.type];
    const [x,y]=project(enemy.x,enemy.y);
    const size=stats.poison?33:stats.combo?22:26;
    if(enemy.state==='windup'){
      const [tx,ty]=project(enemy.tx,enemy.ty), r=stats.radius;
      warning.fillStyle(stats.poison?0xa750bb:0xe4a36b,.2);
      warning.fillEllipse(tx,ty,r*2,r*2*yScale);
      warning.lineStyle(3,stats.poison?0xefabfe:0xf7d39b,.95);
      warning.strokeEllipse(tx,ty,r*2,r*2*yScale);
      if(stats.poison){warning.strokeCircle(tx,ty,8);warning.lineBetween(tx,ty-5,tx,ty+5);}
    }
    g.fillStyle(0x12121e,.65);g.fillEllipse(x,y+4,size*2,12);
    g.fillStyle(enemy.state==='recover'?0x454153:stats.tint);
    if(stats.combo)g.fillTriangle(x-size,y,x+size,y,x,y-36);
    else g.fillEllipse(x,y-12,size*1.9,size*1.14);
    g.fillStyle(0xe8ddf7);g.fillCircle(x-6,y-16,2);g.fillCircle(x+6,y-16,2);
    g.fillStyle(0x282329);g.fillRect(x-size,y-43,size*2,4);
    g.fillStyle(0xcbade0);g.fillRect(x-size,y-43,size*2*enemy.hp/stats.hp,4);
    if(model.lock&&model.lockTarget()===enemy){g.lineStyle(2,0xffffff,.86);g.strokeEllipse(x,y-11,size*2.4,size*1.55);}
    if(model.counter?.target===enemy&&model.counter.expires>=model.s.playTime&&enemy.state==='recover'){
      g.lineStyle(3,0xf5daa2,1);g.strokeEllipse(x,y+4,size*2.5,18);
    }
  }
}
