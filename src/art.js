import {installActors} from './character-art.js';
import {materialTile,objectTile} from './material-art.js';
import {WORLD} from '../data/campus.js';
import {AVATARS} from '../data/avatars.js';
import {project,inside,boxPoly} from './geometry.js';
export const DIRS=['s','sw','w','nw','n','ne','e','se'];
const palette={real:{outside:'#283e35',grass:'#75905a',grass2:'#849c62',path:'#c3ad81',edge:'#6e7759',roof:'#737f7f',wall:'#b5a58a',water:'#a48c69',line:'#d4d7ac'},mirror:{outside:'#101e2b',grass:'#354f57',grass2:'#405d61',path:'#738384',edge:'#263c4b',roof:'#46556d',wall:'#a3a39b',water:'#234b69',line:'#a4beb6'}};
function path(g,poly,fill,stroke,width=2){g.beginPath();poly.forEach((p,i)=>{const v=project(p);i?g.lineTo(...v):g.moveTo(...v)});g.closePath();if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}}
function line(g,pts,color,width){g.beginPath();pts.forEach((p,i)=>{const v=project(p);i?g.lineTo(...v):g.moveTo(...v)});g.strokeStyle=color;g.lineWidth=width;g.lineJoin='round';g.lineCap='round';g.stroke();}
const rng=(seed)=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
function paintBuilding(g,b,world){const p=palette[world],mirror=world==='mirror';const h=b.floors===2?100:65;const base=b.poly.map(v=>[v[0],v[1]+20]);path(g,base,'#293d36',null);path(g,b.poly,p.wall,'#334a46',12);
  const roof=b.poly.map(v=>[v[0],v[1]-h/.78]);for(let i=0;i<4;i++)path(g,[b.poly[i],b.poly[(i+1)%4],roof[(i+1)%4],roof[i]],mirror?'#8c9185':'#9d9b88','#344844',4);path(g,roof,p.roof,'#243b3c',10);
  const centre=roof.reduce((a,v)=>[a[0]+v[0]/4,a[1]+v[1]/4],[0,0]);const r0=roof[0],r1=roof[1],r2=roof[2],r3=roof[3];
  if(mirror){const top=[centre[0],centre[1]-60];path(g,[r0,r1,top], '#637184','#263a47',5);path(g,[r2,r3,top],'#394d63','#263a47',5);line(g,[[(r0[0]+r3[0])/2,(r0[1]+r3[1])/2-45],[(r1[0]+r2[0])/2,(r1[1]+r2[1])/2-45]],'#a9b5ac',10);
   if(b.id==='cola'){const q=project(centre);g.fillStyle='#b0ae96';g.fillRect(q[0]-80,q[1]-220,160,200);g.fillStyle='#5f7890';g.beginPath();g.arc(q[0],q[1]-220,100,Math.PI,0);g.fill();g.strokeStyle='#d2bf7e';g.lineWidth=8;g.stroke();g.fillStyle='#ebd59b';g.fillRect(q[0]-5,q[1]-355,10,45);}
  }else{
   for(let t=.1;t<1;t+=.12){const p1=[r0[0]+(r1[0]-r0[0])*t,r0[1]+(r1[1]-r0[1])*t],p2=[r3[0]+(r2[0]-r3[0])*t,r3[1]+(r2[1]-r3[1])*t];line(g,[p1,p2],'#a0aaa3',5);}
   if(b.id==='cola'){g.save();path(g,roof);g.clip();for(let x=centre[0]-460;x<centre[0]+460;x+=66)for(let y=centre[1]*.78-250;y<centre[1]*.78+250;y+=92){g.fillStyle='#283f57';g.fillRect(x,y,50,70);g.strokeStyle='#b5c2c3';g.lineWidth=3;g.strokeRect(x,y,50,70);}g.restore();}
  }
  // Small lit windows on the projected front wall.
  const front=project(b.poly[2]);g.fillStyle=mirror?'#dfc87d':'#b4d0cd';for(let i=0;i<4;i++)g.fillRect(front[0]-i*38-20,front[1]-35,18,20);
}
export function mapCanvas(world,withBuildings=true,overview=false){const p=palette[world],mirror=world==='mirror',factor=.25;const c=document.createElement('canvas');c.width=Math.ceil(WORLD.width*factor);c.height=Math.ceil(WORLD.height*.78*factor);const g=c.getContext('2d');g.scale(factor,factor);g.fillStyle=p.outside;g.fillRect(0,0,WORLD.width,WORLD.height*.78);path(g,WORLD.boundary,p.grass,p.edge,26);
 g.save();path(g,WORLD.boundary);g.clip();g.fillStyle=g.createPattern(materialTile(mirror?'mirrorStone':'grass'),'repeat');g.fillRect(0,0,WORLD.width,WORLD.height*.78);const rand=rng(92);
 for(let i=0;i<14000;i++){const x=rand()*WORLD.width,y=rand()*WORLD.height;if(!inside([x,y],WORLD.boundary))continue;g.fillStyle=i%3?p.grass2:p.edge;g.globalAlpha=.26;g.fillRect(x,y*.78,4+rand()*10,3+rand()*5);}g.globalAlpha=1;
 for(const f of overview?[]:WORLD.fields){path(g,f,mirror?'#3b5759':'#6c8b50',p.line,7);const mid=f.map((pt,i)=>[(pt[0]+f[(i+1)%4][0])/2,(pt[1]+f[(i+1)%4][1])/2]);line(g,[mid[0],mid[2]],p.line,5);const cent=f.reduce((acc,v)=>[acc[0]+v[0]/4,acc[1]+v[1]/4],[0,0]);g.strokeStyle=p.line;g.lineWidth=5;g.beginPath();g.ellipse(cent[0],cent[1]*.78,160,125,0,0,Math.PI*2);g.stroke();}
 path(g,WORLD.green,mirror?'#4e6960':'#7f9a58',overview?null:p.line,9);
 for(const road of WORLD.paths){line(g,road.points,p.edge,road.width+18);line(g,road.points,p.path,road.width);line(g,road.points,mirror?'#8c9990':'#d0bc94',5);}
 // Water and dry basin share a stable perimeter.
 path(g,WORLD.lake,mirror?'#254d6b':'#ad9771',mirror?'#82a7ae':'#d3c09a',25);
 g.save();path(g,WORLD.lake);g.clip();for(let i=0;i<170;i++){const x=3700+rand()*3200,y=400+rand()*4000;g.strokeStyle=mirror?'#739caa':'#806e58';g.globalAlpha=mirror?.32:.45;g.lineWidth=4;g.beginPath();g.moveTo(x,y);g.lineTo(x+25+rand()*65,y+(mirror?0:rand()*34));if(!mirror)g.lineTo(x+38,y+50);g.stroke();}g.restore();g.globalAlpha=1;
 path(g,WORLD.ramp,mirror?'#a69c80':'#a6a596','#465653',8);const rc=WORLD.ramp.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4],[0,0]);for(let i=-3;i<=3;i++)line(g,[[rc[0]-50,rc[1]+i*18],[rc[0]+65,rc[1]+i*18]],'#777e70',4);
 for(const f of WORLD.fences){line(g,[f.a,f.b],mirror?'#899688':'#293d39',f.width);const d=Math.hypot(f.a[0]-f.b[0],f.a[1]-f.b[1]),n=Math.ceil(d/36);for(let i=0;i<=n;i++){const t=i/n,q=project([f.a[0]+(f.b[0]-f.a[0])*t,f.a[1]+(f.b[1]-f.a[1])*t]);g.fillStyle=mirror?'#b1aa8e':'#344c43';g.fillRect(q[0]-5,q[1]-30,10,34);}}
 // Each painted obstruction has the corresponding collider in data/model.
 if(withBuildings)for(const b of WORLD.buildings)paintBuilding(g,b,world);
 for(let i=0;i<WORLD.cars.length;i++){const car=WORLD.cars[i];path(g,car.poly,mirror?'#8b7860':['#c4cac3','#536e75','#9e5e48','#7b8194'][i%4],'#283f3b',8);const q=project(car.centre);g.fillStyle=mirror?'#bfa578':'#9ac0c7';g.fillRect(q[0]-19,q[1]-11,38,22);}
 // Owner-confirmed Green-facing balcony and stairs are marked on the ground approach.
 const stairs=WORLD.portals.find(p=>p.id==='balcony-stairs').pos,q=project(stairs);g.fillStyle=mirror?'#adb09a':'#c5bda7';g.fillRect(q[0]-60,q[1]-55,120,110);for(let i=0;i<7;i++){g.fillStyle=mirror?'#737f78':'#8f9587';g.fillRect(q[0]-60,q[1]-50+i*16,120,4);}
 g.restore();return c;}
export function treeCanvas(mirror=false){const c=document.createElement('canvas');c.width=96;c.height=112;const g=c.getContext('2d');g.imageSmoothingEnabled=false;const p=mirror?['#132c37','#254553','#3e6570','#6b8b8a']:['#294334','#3e6045','#628157','#8d9d69'];g.fillStyle='#172d2b';g.fillRect(45,76,10,31);g.fillStyle='#8e8261';g.fillRect(48,76,3,30);const blobs=[[48,34,29],[28,49,22],[64,50,27],[46,65,30],[37,27,20],[63,28,19]];blobs.forEach(([x,y,r],i)=>{g.fillStyle=p[i%3];g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.fillStyle=p[3];g.globalAlpha=.5;g.fillRect(x-r/2,y-r/2,r/2,4);g.globalAlpha=1;});return c;}
export function rigCanvas(avatar){const c=document.createElement('canvas');c.width=32*6;c.height=48*8;const g=c.getContext('2d');g.imageSmoothingEnabled=false;for(let d=0;d<8;d++)for(let f=0;f<6;f++){
 const x=f*32,y=d*48,back=[3,4,5].includes(d),side=[2,6].includes(d),left=[1,2,3].includes(d),bob=f%3===1?1:0,step=[0,1,2,0,-1,-2][f];const rect=(a,b,w,h,color)=>{g.fillStyle=color;g.fillRect(x+a,y+b+bob,w,h);};
 rect(8,27,7,8,'#525b61');rect(17,27,7,8,'#656d71');rect(9,35+step,5,6,'#202e45');rect(18,35-step,5,6,'#27344a');rect(8,41+step,7,3,'#594637');rect(18,41-step,8,3,'#594637');
 rect(side?10:7,14,side?13:19,15,'#17263b');rect(side?11:9,16,side?10:14,12,'#2d3d56');rect(5,17-step,4,13,'#24354c');rect(24,17+step,4,13,'#24354c');rect(5,29-step,4,3,avatar.skin);rect(24,29+step,4,3,avatar.skin);
 if(!back){rect(13,15,7,5,'#e5e8dc');rect(16,17,2,9,'#a03b3b');rect(left?11:20,21,3,4,'#b88448');rect(left?11:20,21,2,2,'#9e3740');}
 rect(10,4,14,12,avatar.shade);rect(11,4,12,11,avatar.skin);rect(9,4,3,7,avatar.hair);rect(10,1,13,5,avatar.hair);rect(11,1,9,2,avatar.light);
 if(back){rect(10,5,14,9,avatar.hair);rect(11,13,11,2,avatar.shade);}else{
  if(avatar.style===1){for(let k=0;k<5;k++)rect(9+k*3,1-(k%2),3,4,k%2?avatar.hair:avatar.light);}
  if(avatar.style===3){rect(left?10:17,5,6,3,avatar.hair);rect(left?11:18,7,4,3,avatar.hair);}
  if(avatar.style===4){rect(12,0,10,3,avatar.light);rect(18,-1,5,4,avatar.hair);}
  if(side){rect(left?10:22,9,2,2,'#1c2930');rect(left?9:23,11,2,2,avatar.skin);}else{rect(12,9,2,2,'#1c2930');rect(20,9,2,2,'#1c2930');rect(16,13,4,1,avatar.shade);}
 }
 }return c;}
export function buildingCanvas(b,world){const xs=b.poly.map(p=>p[0]),ys=b.poly.map(p=>p[1]*.78);const x=Math.floor(Math.min(...xs)-40),y=Math.floor(Math.min(...ys)-420),w=Math.ceil(Math.max(...xs)-x+80),h=Math.ceil(Math.max(...ys)-y+90);const c=document.createElement('canvas');c.width=Math.ceil(w/2);c.height=Math.ceil(h/2);const g=c.getContext('2d');g.scale(.5,.5);g.translate(-x,-y);paintBuilding(g,b,world);return {canvas:c,x,y,width:w,height:h,depth:Math.max(...ys)+1};}
export function installArt(scene){installActors(scene,AVATARS);for(const id of ['lectern','bench','shelf','lamp','fence','stairs','ramp','stone'])scene.textures.addCanvas('prop-'+id,objectTile(id));for(const world of ['real','mirror']){const c=mapCanvas(world,false);scene.textures.addCanvas('campus-'+world,c);scene.textures.addCanvas('tree-'+world,treeCanvas(world==='mirror'));for(const b of WORLD.buildings){const data=buildingCanvas(b,world);scene.textures.addCanvas('building-'+world+'-'+b.id,data.canvas);}}

}
export function drawRoom(scene,world,id,roomOverride){const room=roomOverride||WORLD.rooms[id],p=palette[world],c=document.createElement('canvas');c.width=room.width;c.height=Math.ceil(room.height*.78);const g=c.getContext('2d');const lake=id==='lake';g.fillStyle=lake?(world==='real'?'#aa9675':'#4c6967'):(world==='real'?'#c0ad86':'#657b7d');g.fillRect(0,0,c.width,c.height);g.fillStyle=g.createPattern(materialTile(lake?'silt':world==='mirror'?'mirrorStone':'sandstone'),'repeat');g.fillRect(0,0,c.width,c.height);g.strokeStyle=lake?'#bca87f':(world==='real'?'#ae9973':'#50666d');g.lineWidth=2;for(let y=0;y<c.height;y+=42){g.beginPath();g.moveTo(0,y);g.lineTo(c.width,y);g.stroke();}for(let x=0;x<c.width;x+=84){g.beginPath();g.moveTo(x,0);g.lineTo(x,c.height);g.stroke();}
 if(id==='archives-hall'){g.fillStyle='#3b333c';g.fillRect(0,0,c.width,20);g.strokeStyle='#a88c65';g.lineWidth=3;g.strokeRect(26,25,c.width-52,c.height-50);g.strokeStyle='#94859b';g.lineWidth=2;for(let i=0;i<3;i++){g.beginPath();g.ellipse(750,440*.78,170+i*24,105+i*16,0,0,Math.PI*2);g.stroke();}g.fillStyle='#6a5560';g.fillRect(680,700,140,75);}
 if(lake&&world==='mirror'){g.fillStyle='#244b68';g.beginPath();g.ellipse(1300,650,740,360,0,0,Math.PI*2);g.fill();}
 g.strokeStyle=world==='real'?'#495a4b':'#9eaa9a';g.lineWidth=40;g.strokeRect(12,12,c.width-24,c.height-24);
 for(const o of room.obstacles){if(id==='archives-hall'||(id==='library'&&world==='mirror')){g.fillStyle='#675442';g.fillRect(o.x,o.y*.78,o.w,o.h*.78);g.strokeStyle='#a88c65';g.lineWidth=2;g.strokeRect(o.x,o.y*.78,o.w,o.h*.78);continue;}const y=o.y*.78;g.fillStyle='#2c4443';g.fillRect(o.x+8,y+13,o.w,o.h*.78);g.fillStyle=world==='real'?'#7f694b':'#8c8d7e';g.fillRect(o.x,y,o.w,o.h*.78);g.fillStyle=world==='real'?'#cbb588':'#bcc1a7';g.fillRect(o.x,y,o.w,12);
 if(id==='library'||id==='plc'){for(let k=8;k<o.w-10;k+=12){g.fillStyle=['#973e3e','#d2af5a','#46777a','#465c84'][Math.floor(k/12)%4];g.fillRect(o.x+k,y+18,8,30);}}}
 if(id==='balcony'){for(let x=60;x<c.width-60;x+=64)g.drawImage(objectTile('fence',world==='mirror'),x,348);g.drawImage(objectTile('stairs',world==='mirror'),c.width-240,390,96,120);g.fillStyle=world==='real'?'#789257':'#3d5b5d';g.fillRect(50,445,c.width-100,c.height-445);g.strokeStyle='#d3d6a8';g.lineWidth=8;g.strokeRect(90,465,c.width-180,135);g.fillStyle='#203c34';g.font='26px Georgia';g.fillText('COLLEGE GREEN',590,520);}
 const key='room-'+world+'-'+id;if(scene.textures.exists(key))scene.textures.remove(key);scene.textures.addCanvas(key,c);return key;}
