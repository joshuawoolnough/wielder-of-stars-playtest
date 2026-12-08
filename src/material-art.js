// Editable original 16-bit material tiles and registered decorative objects.
export const MATERIALS=['grass','mown','gravel','tarmac','sandstone','timber','slate','silt','mirrorStone','mirrorWater','brick','parchment'];
const PAL=[['#688052','#7d965f','#566c49'],['#779753','#8ba668','#68854d'],['#ae9d81','#c4b59a','#897d69'],['#5d6870','#727c7f','#4b5961'],['#b3a285','#cdbb96','#8d846e'],['#80654a','#ab875b','#5d5142'],['#48586e','#69778b','#334355'],['#9b8768','#b5a07a','#786d56'],['#556a78','#788e92','#394d61'],['#244c65','#4e8193','#1c3a54'],['#997461','#ba9074','#6a5a50'],['#d0c29d','#e2d4b3','#a99c7d']];
export function materialTile(id){let k=MATERIALS.indexOf(id);if(k<0)k=0;const p=PAL[k],c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');g.fillStyle=p[0];g.fillRect(0,0,32,32);for(let i=0;i<18;i++){g.fillStyle=p[1+i%2];g.fillRect((i*17+3)%32,(i*11+7)%32,1+i%3,1);}
 if(['sandstone','mirrorStone','brick','slate'].includes(id)){g.fillStyle=p[2];for(let y=0;y<32;y+=8){g.fillRect(0,y,32,1);for(let x=(y%16?8:0);x<32;x+=16)g.fillRect(x,y,1,8);}}
 if(id==='timber'){for(let y=0;y<32;y+=8){g.fillStyle=p[2];g.fillRect(0,y,32,1);g.fillStyle=p[1];g.fillRect(3,y+2,20,1);}}
 if(id==='mirrorWater'){g.fillStyle=p[1];for(let i=0;i<4;i++)g.fillRect(i*7,3+i*8,6,1);}return c;}
export function objectTile(id,mirror=false){const c=document.createElement('canvas');c.width=64;c.height=80;const g=c.getContext('2d'),r=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};const wood=mirror?'#747c77':'#8e6c4a',light=mirror?'#b0b99f':'#b99a6a';
 if(id==='lectern'){r(21,33,24,39,'#343d3f');r(23,34,20,37,wood);r(14,26,39,11,'#303a3b');r(16,25,35,7,light);r(22,21,24,5,'#e3d3ab');r(30,41,5,12,'#cfb57b');r(16,70,36,5,'#353f40');}
 if(id==='bench'){r(5,49,54,9,wood);r(8,34,48,14,light);r(10,58,5,15,'#384643');r(49,58,5,15,'#384643');}
 if(id==='shelf'){r(5,16,54,57,wood);for(let y=23;y<66;y+=19){r(8,y+13,48,3,light);for(let x=9;x<54;x+=7)r(x,y,5,12,['#6b8b8c','#a95552','#c4ad70','#455b7b'][x%4]);}}
 if(id==='lamp'){r(29,26,6,46,'#37494b');r(22,13,20,18,'#273b42');r(25,16,14,12,mirror?'#a5dcd6':'#e1ca8c');r(22,72,20,4,'#394d4c');}
 if(id==='fence'){for(let x=5;x<64;x+=13)r(x,26,4,48,'#314a46');r(3,32,58,4,light);r(3,56,58,4,wood);}
 if(id==='stairs'){for(let i=0;i<7;i++){r(5,20+i*8,54,7,i%2?light:wood);r(5,26+i*8,54,1,'#455352');}}
 if(id==='ramp'){for(let i=0;i<7;i++){r(9,20+i*8,46,7,i%2?'#9a9c8d':'#aeb2a0');r(9,26+i*8,46,1,'#626f69');}}
 if(id==='stone'){r(13,45,39,26,'#3b5357');r(17,40,33,25,mirror?'#738a8c':'#969583');r(21,42,23,5,'#b6b9a0');}
 return c;}
