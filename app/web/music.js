// MUSIC: what is playing. A record with its cover, the song, three buttons and a tab for every player.
import {L} from './lang.js';
import {hex} from './look.js';
export function init(X,K){
const {el,NAVY,RED,CY,pr,outX,mix,cl,IT}=X,{mk,put,box,slab,zero,cut,lines,empty,show:vis,reg}=K,PALE='var(--hcdf4ff)',INK='var(--h0b3f9c)',CUT='polygon(12px 0,100% 0,calc(100% - 14px) 100%,0 100%)';
let list=[],who='',mine=false,got=0,T=0,kick=-9,busy=false,last=0,spin=0,u=null;
const set=(e,s)=>{if(e.textContent!=s)e.textContent=s},css=(e,k,v)=>{if(e.style[k]!=v)e.style[k]=v};
const hot=(e,f)=>{e.style.pointerEvents='auto';e.style.cursor='pointer';if(f)e.addEventListener('click',f);return e};
const note=()=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${hex('0a49c4')}"/><path d="M0 78L100 52v48H0z" fill="${hex('04155a')}"/><path d="M39 27l34-7v43a10 8 0 1 1-6-7V36l-22 4.5v31a10 8 0 1 1-6-7z" fill="${hex('5fe3ff')}"/></svg>`)}")`;
const pic=(e,c)=>{const n=note(),v=c?`url(${X.img('cover',c)}),${n}`:n;if(e.pic!=v){e.pic=v;e.style.backgroundImage=v}};
const ICON=['<path d="M22 14v52h11V14zM82 14v52L36 40z"/>','<path d="M28 12v56L82 40z"/>','<path d="M78 14v52H67V14zM18 14v52l46-26z"/>'],PAUSE='<path d="M26 12h18v56H26zM58 12h18v56H58z"/>';
const svg=p=>`<svg viewBox="0 0 100 80" width="100%" height="100%" fill="currentColor">${p}</svg>`;

const now=()=>list.find(x=>x.app==who)||list[0];
const can=(x,i)=>x&&(i==0?x.prev:i==2?x.next:x.toggle);
const time=s=>{s=Math.max(0,Math.floor(s));const p=v=>String(v).padStart(2,'0'),h=Math.floor(s/3600),m=Math.floor(s/60)%60;return h?`${h}:${p(m)}:${p(s%60)}`:`${m}:${p(s%60)}`};

function build(){const s=mk('music',{dep:.3,moon:[.235,.40,.36]});u=null;
 put(s,null,'left:74px;top:70px;font-size:260px;letter-spacing:-.03em','MUSIC',{x:-1100,r:-5});
 const none=zero(s.e);empty({e:none,an:s.an},'left:180px;top:480px',L('Ничего не играет','Nothing is playing'),L('Включи музыку в плеере или браузере, и она появится здесь','Start music in a player or a browser and it will show up here'));
 const all=zero(s.e),in_={e:all,an:s.an};
 const rec=box(in_,'left:170px;top:425px',{x:-900,r:-5,d:.1});
 // the record looks out from behind its cover
 const disc=el(rec,`left:205px;top:12px;width:456px;height:456px;border-radius:50%;transform-origin:50% 50%;background:radial-gradient(circle,${NAVY} 0 3%,${CY} 3.5% 17%,var(--h082a86) 17.5% 19%,transparent 19.5%),repeating-radial-gradient(circle,var(--h04155a) 0 7px,var(--h0a2c86) 8px 9px)`);
 el(disc,'left:0;top:0;width:456px;height:456px;border-radius:50%;background:conic-gradient(transparent 0 8%,var(--h5fe3ff55) 13%,transparent 18% 58%,var(--h5fe3ff55) 63%,transparent 68%)');
 el(disc,`left:218px;top:158px;width:20px;height:42px;background:${RED}`);
 const sleeve=el(rec,'left:0;top:0;width:480px;height:480px');el(sleeve,`left:20px;top:20px;width:480px;height:480px;background:${RED}`);
 const cov=el(sleeve,`left:0;top:0;width:456px;height:456px;border:12px solid #fff;background:${NAVY} center/cover`);
 const song=box(in_,'left:900px;top:425px',{x:1100,r:-5,d:.16});slab(song,0,0,930,284,'var(--paper)',1,18);
 const tt=lines(song,`left:56px;top:44px;font-size:92px;line-height:80px;padding-bottom:6px;color:${NAVY}`,680,2,''),ar=cut(song,`left:60px;top:206px;font-size:32px;line-height:40px;color:${INK}`,690,'','a sm');
 const bars=[0,1,2,3,4].map(i=>el(song,`left:${772+i*21}px;top:76px;width:13px;height:112px;background:${i==2?RED:NAVY};transform-origin:0 100%`));
 const line=box(in_,'left:930px;top:756px',{x:1100,r:-5,d:.24});
 const tm=el(line,'left:0;top:0;font-size:60px;color:#fff;font-variant-numeric:tabular-nums');
 const rail=el(line,'left:6px;top:66px;width:860px;height:24px;background:#ffffff55;transform:skewX(-24deg)'),fill=el(rail,`left:0;top:0;width:860px;height:24px;background:${CY};transform-origin:0 0`);
 const keys=box(in_,'left:930px;top:882px',{x:1100,r:-5,d:.32});
 const btn=[0,1,2].map(i=>{const e=hot(el(keys,`left:${[0,186,446][i]}px;top:0;width:${i==1?240:166}px;height:118px;clip-path:polygon(18px 0,100% 0,calc(100% - 18px) 100%,0 100%)`)),ic=el(e,`left:${i==1?66:30}px;top:16px;width:108px;height:86px`,svg(ICON[i]));
  return{e,ic,run:()=>run(i),look(on){css(e,'background',on?RED:'var(--paper)');css(e,'color',on?'#fff':NAVY);css(e,'opacity',can(now(),i)?'1':'.35')}}});
 const tabs=el(box(s,'left:1060px;top:196px',{x:900,r:-5,d:.2}),'left:0;top:0;display:flex;gap:12px');
 u={none,all,disc,sleeve,cov,tt,ar,bars,tm,rail,fill,btn,tabs};
 reg('music',{flat:1,actAxis:'x',first:1,acts:()=>btn,cross:d=>{next(d)},tip:()=>!now()?L('Здесь будет музыка','Music will be here'):L('← → кнопки   Пробел пауза','← → buttons   Space pause')+(list.length>1?L('   ↑ ↓ другой плеер','   ↑ ↓ other player'):''),frame:(v,q,t)=>draw(t)});
 s.pre=()=>{};fill_()}

// puts the song into the section and into the caption of the main menu
function fill_(){const x=now();IT.find(i=>i[0]=='MUSIC')[2]=x?x.title:L('Ничего не играет','Nothing is playing');if(!u)return;
 vis(u.none,!x);vis(u.all,!!x);
 const names=list.map(x=>x.app).join('\n')+'\n\n'+who;if(u.names!=names){u.names=names;u.tabs.replaceChildren();list.slice(0,4).forEach(p=>{const on=p==x,e=hot(cut(u.tabs,`position:relative;flex:none;box-sizing:border-box;font-size:54px;line-height:1.3;padding:0 26px 3px 20px;color:${on?NAVY:PALE};background:${on?'var(--paper)':'transparent'};clip-path:${CUT}`,300,''),()=>turn(p.app));e.textContent=p.app})}
 if(!x)return;set(u.tt,x.title);set(u.ar,[x.artist,x.album].filter((v,i,a)=>v&&a.indexOf(v)==i).join(' · '));pic(u.cov,x.cover);
 if(u.play!==x.play){u.play=x.play;u.btn[1].ic.innerHTML=svg(x.play?PAUSE:ICON[1])}}

function show(l){const was=now();list=l||[];got=performance.now();
 // the section follows the player that sounds, unless the person has chosen another one
 if(!mine||!list.some(x=>x.app==who)){mine=false;const x=list.find(x=>x.play&&x.cur)||list.find(x=>x.play)||list.find(x=>x.cur)||list[0];who=x?x.app:''}
 const x=now();if(x&&was&&was.title!=x.title)kick=T;fill_()}

function draw(t){const dt=cl(t-last,0,.1);last=T=t;const x=now();if(!x||!u)return;const c=1-outX(pr(t,kick,.5));
 if(x.play)spin+=dt*70;u.disc.style.transform=`translateX(${-190*c}px) rotate(${spin%360}deg)`;u.sleeve.style.transform=`rotate(${-4*c}deg)`;
 u.bars.forEach((e,i)=>e.style.transform=`scaleY(${x.play?.25+.75*Math.abs(Math.sin(t*(2.7+i*.9)+i*2)):.12})`);
 const s=x.dur>0?cl(x.pos+(x.play?(performance.now()-got)/1000:0),0,x.dur):0;set(u.tm,x.dur>0?`${time(s)} / ${time(x.dur)}`:x.play?L('играет','playing'):L('на паузе','paused'));css(u.rail,'display',x.dur>0?'':'none');u.fill.style.transform=`scaleX(${x.dur>0?s/x.dur:0})`}

const turn=app=>{if(app==who)return;who=app;mine=true;kick=T;show(list)};
const next=d=>{if(list.length>1)turn(list[(list.indexOf(now())+d+list.length)%list.length].app)};
async function run(i){const x=now();if(!x)return L('Ничего не играет','Nothing is playing');if(busy)return;if(!can(x,i))return L('Этот плеер так не умеет','This player cannot do that');
 busy=true;try{const r=await X.raw('track',list.indexOf(x),[1,0,2][i]);if(r.note)return r.note;
  for(const ms of [250,700]){await new Promise(r=>setTimeout(r,ms));try{show(await(await fetch('media')).json())}catch{}}}finally{busy=false}}
return{build,show,run,reset(){mine=false;kick=-9;last=0},get track(){return now()}}}
