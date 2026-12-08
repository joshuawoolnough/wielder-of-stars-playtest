import {MAPS,SPAWNS} from '../data/world.js';
import {WORLD} from '../data/campus.js';
import {inside,touches,segmentDistance,dist} from './geometry.js';
export function blocked(scene,x,y,r=17){const m=MAPS[scene];if(!m||!Number.isFinite(x)||!Number.isFinite(y))return true;const p=[x,y];
 if(m.campus){if(m.obstacles.some(o=>x>o.x-r&&x<o.x+o.w+r&&y>o.y-r&&y<o.y+o.h+r))return true;if(!inside(p,WORLD.boundary)||WORLD.boundary.some((a,i)=>segmentDistance(p,a,WORLD.boundary[(i+1)%WORLD.boundary.length])<r))return true;
 if(WORLD.buildings.some(o=>touches(p,r,o.poly))||WORLD.cars.some(o=>touches(p,r,o.poly))||WORLD.trees.some(o=>dist(p,o.pos)<r+o.radius)||WORLD.fences.some(o=>segmentDistance(p,o.a,o.b)<r+o.width/2))return true;
 if(m.world==='MIRROR REDFIELD'&&touches(p,r,WORLD.lake))return true;return false;}
 return x<36||y<36||x>m.width-36||y>m.height-36||m.obstacles.some(o=>x>o.x-r&&x<o.x+o.w+r&&y>o.y-r&&y<o.y+o.h+r)||m.props.some(o=>Math.hypot(x-o.x,y-o.y)<r+10);
}
export function safePoint(scene,p){if(!MAPS[scene])return null;if(!blocked(scene,p.x,p.y))return {x:p.x,y:p.y};const centre=MAPS[scene].campus?p:SPAWNS[scene];if(!blocked(scene,centre.x,centre.y))return {...centre};for(let r=24;r<=480;r+=24)for(let i=0;i<32;i++){const a=i*Math.PI/16,q={x:centre.x+r*Math.cos(a),y:centre.y+r*Math.sin(a)};if(!blocked(scene,q.x,q.y))return q;}return null;}
