import {STATES} from './actor-contract.js';
// Read-only event timestamps; animation never authorises a gameplay transition.
export function animationState(model,input={},paused=false){
 if(model.dead)return 'defeat';
 if(model.dodge>0)return 'dodge';
 if(model.recentPresentation?.('guardBreak',.35))return 'guardbreak';
 if(model.recentPresentation?.('blockSuccess',.24))return 'block';
 if(model.recentPresentation?.('hurt',.4))return 'hurt';
 if(model.recentPresentation?.('parrySuccess',.3))return 'parry';
 if(model.attack)return model.attack.heavy?'heavy':'light';
 if(model.guard)return 'guard';
 if(model.recentPresentation?.('celebrate',1.2))return 'celebrate';
 if(model.recentPresentation?.('guardLowered',.16))return 'release';
 if(!paused&&input.charging)return 'charge';
 if(!paused&&(input.x||input.y))return input.sprint&&!model.boss?'run':'walk';
 return 'idle';
}
export function animationFrame(state,dir,time,model,presentation={}){
 const n=STATES[state]||2;let f=Math.floor(time/(state==='walk'?100:state==='run'?65:200))%n;
 if(state==='charge')f=(presentation.chargeMs||0)>=420?1:0;
 if(state==='dodge'){const duration=model?.s?.house==='Castor'&&model.active>0?.3:.25,p=1-Math.max(0,Math.min(1,(model?.dodge||0)/duration));f=p<.12?0:p<.78?1:2;}
 if(state==='guard'){const age=(model?.presentationClock||0)-(model?.presentationEvents?.guardRaised??-100);f=age<.08?0:age<.5?1:2;}
 const event={block:'blockSuccess',guardbreak:'guardBreak',release:'guardLowered',defeat:'defeat',hurt:'hurt',parry:'parrySuccess',celebrate:'celebrate'}[state];
 if(event){const stamp=model?.presentationEvents?.[event];f=Number.isFinite(stamp)?Math.min(n-1,Math.floor((model.presentationClock-stamp)/({block:.08,guardbreak:.35/3,release:.08}[state]??.2))):state==='defeat'?n-1:0;}
 if(model?.attack&&['light','heavy'].includes(state)){const a=model.attack,hitAt=a.heavy?.25:.1;f=a.hit?(a.t<hitAt+(a.heavy?.18:.12)?2:3):(a.t<hitAt*.5?0:1);}
 return `${state}-${dir}-${f}`;
}
