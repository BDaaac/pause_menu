// The sections. SCR.build(data) draws them from what Windows reported; `reg` says what can be selected in each.
import {L,lang,loc,pl} from './lang.js';
import {init as calendar} from './calendar.js';
import {init as notebook} from './notes.js';
import {init as editor} from './edit.js';
import {view,wear,hm,face,fonts,THEMES,ACCENTS,CLOCKS} from './look.js';
import {init as player} from './music.js';
export function init(X){
const {T,U,wm,sc,cam,ren,ui,el,TR,cur,M,S,sr,IT,info,mix,pr,cl,outX,back,render,setSlabs,B,TD,RED,NAVY,CY}=X;
const D={},N={},BL='var(--h0a49c4)',PALE='var(--hcdf4ff)',INK='var(--h0b3f9c)',ICE='var(--ha8e6ff)';
let d={};

/* ---------- words ---------- */
// every text from the computer (file names, window titles) goes through E: it must never act as markup
const E=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const num=(v,k=1)=>(v<10?+v.toFixed(k):Math.round(v)).toLocaleString(loc());
const size=b=>b<1e3?b+L(' Б',' B'):b<1e6?num(b/1024,0)+L(' КБ',' KB'):b<1.05e9?num(b/1048576)+L(' МБ',' MB'):num(b/1073741824)+L(' ГБ',' GB');
const memo=g=>g<.95?[Math.max(1,Math.round(g*1024)),L('МБ','MB')]:[num(g),L('ГБ','GB')];
const day=t=>{const x=new Date(t*1e3),n=new Date,h=hm(x),k=Math.round((new Date(n.toDateString())-new Date(x.toDateString()))/864e5);return k==0?h:k==1?L('вчера','yesterday'):x.toLocaleDateString(loc(),{day:'numeric',month:'short',...(x.getFullYear()!=n.getFullYear()?{year:'numeric'}:{})}).replace('.','')};
const ago=t=>{const m=Math.max(0,Date.now()/6e4-t/60),was=L(' назад',' ago');return m<2?L('только что','just now'):m<60?pl(Math.floor(m),'минуту','минуты','минут','minute')+was:m<1440?pl(Math.floor(m/60),'час','часа','часов','hour')+was:m<43200?pl(Math.floor(m/1440),'день','дня','дней','day')+was:day(t)};

/* ---------- pieces ---------- */
const hint=el(ui,`left:1382px;top:1012px;height:46px;width:560px;background:${NAVY};clip-path:polygon(14px 0,100% 0,100% 100%,0 100%)`);ui.insertBefore(hint,TR);
['A','B','LB RB'].forEach(k=>el(hint,'top:0;font-size:24px;line-height:46px;color:#fff',`<b style="font-family:var(--ui);font-size:28px;color:${NAVY};background:var(--paper);padding:0 9px;margin-right:9px">${k}</b><span></span>`,'a sm')); // live.js places them
const words=()=>{X.words();[L('Выбрать','Select'),L('Назад','Back'),L('Раздел','Section')].forEach((w,i)=>hint.children[i].lastChild.textContent=w)};
const mk=(id,g)=>{const e=el(ui,'','','scr');ui.insertBefore(e,hint);return D[id]={e,an:[],g,up:null}};
// add element with entrance: from offset (x,y), final rotation r, delay d
const put=(s,p,css,html,o={},cls)=>{const e=el(p||s.e,css,html,cls);s.an.push({e,x:0,y:0,r:0,d:0,...o});return e};
const slab=(p,x,y,w,h,bg,red,off=14)=>{const c='polygon(0 0,100% 6%,97% 100%,2% 94%)';if(red)el(p,`left:${x+off}px;top:${y+off}px;width:${w}px;height:${h}px;background:${RED};clip-path:${c}`);return el(p,`left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${bg};clip-path:${c}`)};
const box=(s,css,o)=>put(s,null,css+';width:0;height:0;transform-origin:0 0','',o);
const zero=(p,css='')=>el(p,'left:0;top:0;width:0;height:0;transform-origin:0 0;'+css);
const show=(e,on)=>{const v=on?'':'none';if(e.style.display!=v)e.style.display=v};
const fit=(e,max)=>{const w=e.offsetWidth;if(w>max)e.style.transform=`scale(${max/w})`;return e};
// letters of Chinese, Japanese and Korean are taller than the line of the menu: room for them where a text is cut
const tall=()=>lang.n>1?';padding-top:.2em;margin-top:-.2em;padding-bottom:.1em':'';
// a text of several lines, cut with an ellipsis
const lines=(p,css,w,n,html,cls)=>el(p,css+`;width:${w}px;white-space:normal;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:${n};overflow:hidden`+tall(),html,cls);
const cut=(p,css,w,html,cls)=>el(p,css+`;max-width:${w}px;overflow:hidden;text-overflow:ellipsis`+tall(),html,cls);
const empty=(s,css,head,text)=>{const p=box(s,css,{x:-900,r:-5,d:.15});slab(p,0,0,1080,230,'var(--paper)',1,18);el(p,`left:56px;top:50px;font-size:104px;color:${NAVY}`,head);el(p,`left:60px;top:150px;font-size:30px;color:${INK}`,text,'a sm')};

/* ---------- selection inside a section ----------
 level 0: moving between items, level 1: moving between the actions of the selected item.
 reg: n items, axis they lie on, items [{h,g,on,off}], place(i,v,near,kick) -> {x,y,r,op},
 acts(i) -> actions of item i lying on actAxis, frame(v,q,t) for the rest of the screen.
 direct: the main button runs the first action at once; without it the button leads to level 1 */
const near=(i,v)=>{const a=cl(1-Math.abs(i-v));return a*a*(3-2*a)};
const stack=(i,v,on,off)=>{let y=0;for(let j=0;j<i;j++)y+=mix(off,on,near(j,v));return y};
// the same for lists longer than the screen: `vis` rows are seen, the rest fade out
const roll=(i,v,n,vis,on,off)=>{const f=cl(v-vis+1,0,Math.max(0,n-vis));return{y:stack(i,v,on,off)-off*f,op:cl(1-Math.max(f-i,i-f-vis+1))}};
const rows=(s,n,ent,make,css='left:0;top:0;width:0;height:0;transform-origin:0 0')=>Array.from({length:n},(_,i)=>{const h=put(s,null,css,'',ent(i)),g=zero(h),off=zero(g),on=zero(g);make(i,on,true);make(i,off,false);return{h,g,on,off}});
const reg=(id,o)=>{const old=N[id]?.st;N[id]={n:0,axis:'y',actAxis:'y',acts:()=>[],...o};N[id].st=fresh(N[id]);if(old&&o.keep){const s=cl(old.sel,0,Math.max(0,o.n-1));Object.assign(N[id].st,{sel:s,from:s})}hearAll(id)};
const fresh=o=>({sel:0,from:0,lk:-9,lvl:o.flat?1:0,ll:-9,act:o.first||0,al:-9});
const btn=(p,x,y,label,run,off='var(--paper)')=>({label,run,e:el(p,`left:${x}px;top:${y}px;font-size:42px;line-height:1.3;padding:0 30px 3px 24px;clip-path:polygon(12px 0,100% 0,calc(100% - 14px) 100%,0 100%)`,E(label)),look(on){this.e.style.color=on?'#fff':NAVY;this.e.style.background=on?RED:off}});
const row=(p,list)=>{let x=0;return list.map(([l,run])=>{const b=btn(p,x,0,l,run);b.e.style.transformOrigin='50% 50%';x+=b.e.offsetWidth+22;return b})};
// asks for a second press before something that cannot be undone from here
const sure=(text,run)=>{let t0=-9;return t=>{if(t-t0<4){t0=-9;return run()}t0=t;return text}};
const ask=(...a)=>X.do(...a);

function draw(id,t){const o=N[id];if(!o)return;const q=o.st,v=mix(q.from,q.sel,back(pr(t,q.lk,.24))),kick=1-outX(pr(t,q.lk,.35)),lv=outX(pr(t,q.ll,.25)),deep=o.flat?0:q.lvl?lv:1-lv;
 (o.items||[]).forEach((it,i)=>{const n=near(i,v),p=o.place(i,v,n,kick)||{};it.h.style.opacity=(i==q.sel?1:1-.5*deep)*(p.op??1);
  if(!it.g)return;const on=n>.5;show(it.h,(p.op??1)>.01);show(it.on,on);show(it.off,!on);if(it.flat){it.g.style.transform=`translate(${p.x}px,${p.y}px)`;return}if(o.lift)it.h.style.zIndex=on?5:1;
  it.g.style.transform=`translate(${p.x}px,${p.y}px) rotate(${p.r+(on?1.6*kick:0)}deg)`;
  it.on.style.transform=`scale(${mix(p.so||.94,1,n)})`;it.off.style.transform=`scale(${mix(1,1.06,n)})`});
 o.frame?.(v,q,t);
 o.acts(q.sel).forEach((b,i)=>{const on=q.lvl&&i==q.act;b.look(on||(!q.lvl&&!i));b.e.style.scale=on&&!o.flat||on&&q.al>0?mix(1,1.1,outX(pr(t,Math.max(q.al,q.ll),.2))):1})}

const select=(id,to,t)=>{const o=N[id],q=o.st;if(!o.n||to==q.sel)return;q.from=mix(q.from,q.sel,back(pr(t,q.lk,.24)));q.sel=to;q.lk=t;q.act=0};
const level=(id,l,t)=>{const o=N[id],q=o.st;if(o.flat||q.lvl==l||l&&!o.acts(q.sel).length)return false;q.lvl=l;q.ll=t;q.act=0;q.al=-9;return true};
const action=(id,i,t)=>{const q=N[id].st;if(i==q.act)return;q.act=i;q.al=t};
// an arrow; returns a note to show, if any
function dir(id,dx,dy,t){const o=N[id],q=o.st;if(o.dir)return o.dir(dx,dy,t);
 if(q.lvl){const a=o.actAxis=='x'?dx:dy,c=o.actAxis=='x'?dy:dx,to=q.act+a,n=o.acts(q.sel).length;
  if(c&&o.cross)return o.cross(c,t);if(c<0||a&&to<0)level(id,0,t);else if(a&&to<n)action(id,to,t);return}
 const a=o.axis=='x'?dx:dy,c=o.axis=='x'?dy:dx;
 if(a)select(id,(q.sel+a+o.n)%o.n,t);else if(o.adjust)return o.adjust(q.sel,c,t);else if(c>0){if(level(id,1,t)&&o.direct&&o.acts(q.sel).length>1)action(id,1,t)}else o.up?.(t)}
// the main button; returns 'close', 'menu' or a note, or a promise of one
function enter(id,t){const o=N[id];if(o.enter)return o.enter(t);const q=o.st,a=o.acts(q.sel);if(q.lvl)return a[q.act].run(t);if(o.direct&&a.length)return a[0].run(t);if(!level(id,1,t))return o.press?.(q.sel,t)}
const esc=(id,t)=>N[id].esc?N[id].esc(t):level(id,0,t);
const wheel=(id,a,t)=>{const o=N[id],q=o.st;if(o.wheel)return o.wheel(a);if(q.lvl){const to=q.act+a;if(to>=0&&to<o.acts(q.sel).length)action(id,to,t)}else select(id,(q.sel+a+o.n)%o.n,t)};
const arrive=id=>{const o=N[id],{sel}=o.st;o.st={...fresh(o),sel,from:sel};o.arrive?.()};

/* mouse: live.js sets SCR.point(id, 'item'|'act', index, 'move'|'click', event) */
const SCR=window.SCR={};
const hear=(e,...a)=>{e.style.pointerEvents='auto';e.style.cursor='pointer';e.addEventListener('mousemove',v=>SCR.point?.(...a,'move',v));e.addEventListener('click',v=>SCR.point?.(...a,'click',v))};
const hearAll=id=>{const o=N[id],seen=new Set;(o.items||[]).forEach((it,i)=>{const e=it.g||it.h;if(e.heard)return;e.heard=1;hear(e,id,'item',i)});for(let k=0;k<Math.max(1,o.n);k++)o.acts(k).forEach((x,i)=>{if(!seen.has(x))hear(x.e,id,'act',i);seen.add(x)})};

/* ---------- the sections ---------- */
const TIP={status:['Enter откроет диспетчер задач или настройки','Enter opens Task Manager or settings'],inventory:['↑ и Tab вкладки   ↓ другие действия','↑ and Tab tabs   ↓ more actions'],equipment:['Enter откроет настройки устройства','Enter opens the device settings'],skills:['↓ другие действия','↓ more actions'],party:['→ другие действия','→ more actions'],map:['→ другие действия','→ more actions'],music:['← → кнопки','← → buttons'],notes:['→ другие действия','→ more actions'],save:['→ другие действия','→ more actions'],return:['← → выбирают','← → choose']};
const Z={};

/* STATUS: drawn in main.js, here are the selection and the values */
sr.forEach(({g})=>{const w=zero(g);slab(w,-44,-6,892,160,'var(--paper)',1);g.prepend(w);g.sl=w});
// the last hour of every row and the value of this moment; for the disk it is how busy it was
const past=l=>{const h=d.hist||{};return[[h.cpu,l.ready?l.cpu:-1],[h.mem,l.memAll?Math.round(100*l.mem/l.memAll):-1],[h.gpu,l.gpu],[h.disk,l.busy??-1],[h.bat,l.bat]].map(([a,v])=>[...(a||[]),v])};
function stats(l){if(!l)return;const dur=s=>s<3600?Math.round(s/60)+L(' мин',' min'):Math.floor(s/3600)+L(' ч ',' h ')+Math.round(s%3600/60)+L(' мин',' min'),mem=l.memAll?Math.round(100*l.mem/l.memAll):0,dk=l.disk?Math.round(100*(1-l.free/l.disk)):0;
 [[l.ready?l.cpu:-1,l.ready&&l.cpuTop?`${l.cpuTop} ${l.cpuTopV}%`:pl(l.threads||0,'поток','потока','потоков','thread'),80],[mem,L('{1} из {2} ГБ','{1} of {2} GB',num(l.mem||0),num(l.memAll||0)),90],[l.gpu,L('без учёта меню','without this menu'),90],[dk,L('свободно {1} ГБ','{1} GB free',num(l.free||0)),90],[l.bat,l.bat<0?L('нет батареи','no battery'):l.ac?(l.bat>99?L('заряжена','charged'):L('от сети','plugged in')):l.left>0?L('ещё {1}','{1} left',dur(l.left)):L('от батареи','on battery'),-20]].forEach(([v,t,hot],i)=>sr[i].set(v,E(t),hot<0?v>=0&&v<=-hot&&!l.ac:v>hot));
 const H=past(l);sr.forEach((r,i)=>r.graph(H[i]));
 const h=Math.floor((l.up||0)/3600),dd=Math.floor(h/24);info(E(d.host||'WINDOWS'),dd,(dd?pl(dd,'день','дня','дней','day'):pl(h,'час','часа','часов','hour'))+L(' без перезагрузки',' since restart'));
 IT[ORDER.indexOf('status')][2]=`${l.ready?`CPU ${l.cpu}% · `:''}RAM ${mem}%`}
Z.status=()=>{stats(d.load);reg('status',{n:sr.length,items:sr.map(({g})=>({h:g})),place(i,v,n){const g=sr[i].g;g.style.translate=`${-26*n}px 0`;g.sl.style.transform=`scaleX(${n})`;show(g.sl,n>.01)},press:i=>ask('status',i),tip(i){const a=past(d.load||{})[i].filter(v=>v>=0);if(a.length<3)return L(...TIP.status);const x=Math.min(...a),y=Math.max(...a),r=x==y?x:x+'–'+y;return(i==3?L('Диск за час занят на {1}%','The disk was {1}% busy in the last hour',r):L('За час {1}%','{1}% in the last hour',r))+'   '+(i==4||i==3?L('Enter настройки','Enter settings'):L('Enter диспетчер задач','Enter Task Manager'))}})};

/* INVENTORY: a hand of cards. Three shelves: the newest downloads, files kept at hand, and MEMO, what was copied lately */
let kind=0,binned=new Set;const KINDS=[[['Все','All'],()=>1],[['Документы','Documents'],f=>f.kind=='doc'],[['Картинки','Pictures'],f=>f.kind=='pic'],[['Архивы','Archives'],f=>f.kind=='zip']],SHELF=4,MEMO=5;
const TYPE={text:['ТЕКСТ','TEXT'],link:['ССЫЛКА','LINK'],pic:['КАРТИНКА','PICTURE'],files:['ФАЙЛ','FILE'],secret:['ПАРОЛЬ?','PASSWORD?']};
const COLS=[BL,'var(--h1560e0)','var(--h0b3fb8)','var(--h1560e0)',BL,'var(--h083aa0)'];
// a file: its type in large letters, name, size and date
function fileCard(p,on,f,w0,h0){const x=f.kind=='dir'?L('ПАПКА','FOLDER'):(f.ext||'?').toUpperCase().slice(0,6);
 fit(el(p,`left:${on?30:24}px;top:${on?46:36}px;font-size:${on?230:165}px;letter-spacing:-.03em;color:${on?NAVY:'#fff'}`,E(x)),w0-50);
 const z=on?52:40,e=lines(p,`left:${on?34:26}px;top:0;font-size:${z}px;line-height:${z*.92}px;padding-bottom:4px;color:${on?NAVY:PALE}`,w0-60,2,E(f.name));e.style.top=h0-(on?92:68)-e.offsetHeight+'px';
 return f.lost?L('уже не на месте','no longer there'):f.kind=='dir'?L('папка','folder'):size(f.size)+' · '+day(f.time)}
// something copied
function memoCard(p,on,c,w0,h0){const l=on?34:26,pc=c.kind=='pic',n=c.len,w=w0-l-30;
 fit(el(p,`left:${l}px;top:${on?40:32}px;font-size:${on?84:62}px;color:${on?RED:'#fff'}`,c.kind=='files'?(n>1?pl(n,'ФАЙЛ','ФАЙЛА','ФАЙЛОВ','FILE'):E((c.ext||L('ПАПКА','FOLDER')).toUpperCase().slice(0,6))):L(...TYPE[c.kind])),w);
 const y=on?126:96;if(pc)el(p,`left:${l}px;top:${y}px;width:${w}px;height:${h0-y-(on?100:76)}px;background:${NAVY} url(${X.img('clip',c.id)}) center/contain no-repeat`);
 else if(c.kind=='files')lines(p,`left:${l}px;top:${y}px;font-size:${on?60:44}px;line-height:${on?56:41}px;padding-bottom:4px;color:${on?NAVY:PALE}`,w,4,E(c.text));
 else if(c.kind=='secret')el(p,`left:${l}px;top:${y+6}px;font-size:${on?60:44}px;color:${on?NAVY:PALE}`,'••••••••');
 else{const k=c.kind=='link'&&/^https?:\/\/(?:www\.)?([^/?#]+)(.*)$/s.exec(c.text);let t=y;if(k){const e=lines(p,`left:${l}px;top:${y}px;font-size:${on?54:40}px;line-height:${on?50:37}px;padding-bottom:4px;color:${on?NAVY:'#fff'}`,w,2,E(k[1]));t+=e.offsetHeight+8}
  const z=on?27:21,lh=on?34:27;lines(p,`left:${l}px;top:${t}px;font-size:${z}px;line-height:${lh}px;color:${on?INK:PALE}`,w,Math.max(1,Math.floor((h0-t-(on?100:76))/lh)),E(k?k[2]:c.text.trim()).replace(/\r?\n/g,'<br>'),'a sm')}
 return(pc?`${c.w}×${c.h} · `:c.kind=='text'?pl(n,'знак','знака','знаков','letter')+' · ':'')+day(c.time)+(c.from?' · '+E(c.from):'')}
const turn=k=>{kind=(k+6)%6;build('inventory');N.inventory.st=fresh(N.inventory)};
Z.inventory=()=>{const s=mk('inventory',{dep:.12,moon:[.9,.95,-1]}),all=(d.files||[]).map((f,i)=>({...f,i,out:binned.has(i)})),sh=(d.shelf||[]).map((f,i)=>({...f,i,lost:f.gone})),me=d.clips||[],memo_=kind==MEMO,fl=(memo_?me:kind==SHELF?sh:all.filter(KINDS[kind][1])).slice(0,memo_?24:18),n=fl.length;
 put(s,null,'left:70px;top:112px;font-size:calc(270px*var(--title,1));letter-spacing:-.03em',['SHELF','MEMO'][kind-SHELF]||'INVENTORY',{x:-1300,r:-6});
 const nw=all.filter(f=>Date.now()/1e3-f.time<86400).length;IT[ORDER.indexOf('inventory')][2]=nw?pl(nw,'новый файл','новых файла','новых файлов','new file')+L(' за сутки',' in 24 hours'):pl(all.length,'файл','файла','файлов','file')+L(' в загрузках',' in Downloads');
 const b=box(s,'left:1050px;top:205px;z-index:6',{x:900,r:-6,d:.1}),tabs=(y,z,list)=>list.reduce((x,[l,c,k,on])=>{const e=el(b,`left:${x}px;top:${y}px;pointer-events:auto;cursor:pointer;font-size:${z}px;line-height:1.3;padding:0 20px 2px 18px;${on?`background:var(--paper);color:${NAVY};clip-path:polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%)`:`color:${PALE}`}`,`${l} <span style="opacity:.65">${c}</span>`);e.addEventListener('click',()=>turn(k));return x+e.offsetWidth+4},0);
 tabs(-34,58,[[L('Загрузки','Downloads'),all.length,0,kind<SHELF],[L('Полка','Shelf'),sh.length,SHELF,kind==SHELF],['MEMO',me.length,MEMO,memo_]]);
 if(kind<SHELF)tabs(50,38,KINDS.map(([l,f],k)=>[L(...l),all.filter(f).length,k,k==kind]));
 else el(b,`left:22px;top:56px;font-size:26px;color:${PALE}`,memo_?L('Хранится только в памяти, после выхода из PAUSE стирается','Kept in memory only, erased when PAUSE quits'):L('Сами файлы остаются на своих местах','The files themselves stay where they are'),'a sm');
 if(!n){const [h,t]=memo_?[L('Пока ничего','Nothing yet'),L('Скопируй что-нибудь, и оно появится здесь','Copy something and it will appear here')]:kind==SHELF?[L('Полка пуста','The shelf is empty'),L('Клади сюда файлы из загрузок и из MEMO','Put files here from Downloads and from MEMO')]:[L('Здесь пусто','Nothing here'),kind?L('Таких файлов в загрузках нет','Downloads has no files of this type'):L('В папке «Загрузки» нет файлов','The Downloads folder is empty')];
  empty(s,'left:130px;top:560px',h,t);return reg('inventory',{axis:'x',up:()=>turn(kind+1)})}
 const cards=rows(s,n,i=>({y:900,d:.12+Math.min(i,6)*.05}),(i,p,on)=>{const f=fl[i],w0=on?370:285,h0=on?470:350;slab(p,0,0,w0,h0,on?'var(--paper)':COLS[i%6],on,18);
  const foot=(memo_?memoCard:fileCard)(p,on,f,w0,h0);cut(p,`left:${on?34:26}px;top:${h0-(on?84:62)}px;font-size:${on?28:22}px;line-height:1.3;color:${f.lost&&on?RED:on?INK:ICE}`,w0-60,foot,'a sm')});
 // an action that changes the shelf or the history draws the section again
 const fresh_=(...a)=>async()=>{const r=await X.raw(...a);if(r.ok)await X.reload?.('inventory');return r.note},onShelf=(...a)=>[L('На полку','To the shelf'),fresh_(...a)];
 const memoActs=c=>[[L('Вставить','Paste'),()=>ask('clip',c.id,0)],[L('Скопировать','Copy'),()=>ask('clip',c.id,1)],...(c.kind=='link'?[[L('Открыть','Open'),()=>ask('clip',c.id,3)]]:c.kind=='files'?[onShelf('clip',c.id,3)]:[]),[L('Убрать','Remove'),fresh_('clip',c.id,2)],[L('Стереть всё','Clear all'),sure(L('Нажми ещё раз, и история сотрётся','Press again to erase the history'),fresh_('clip',0,4))]];
 const shelfActs=f=>f.lost?[[L('Убрать с полки','Off the shelf'),fresh_('shelf',f.i,4)]]:[[L('Открыть','Open'),()=>ask('shelf',f.i,0)],[L('Вставить','Paste'),()=>ask('shelf',f.i,1)],[L('Скопировать','Copy'),()=>ask('shelf',f.i,2)],[L('Показать в папке','Show in folder'),()=>ask('shelf',f.i,3)],[L('Убрать с полки','Off the shelf'),fresh_('shelf',f.i,4)]];
 const fileActs=f=>{const exe=/^(exe|msi|bat|cmd|ps1|vbs|js|scr|reg|lnk)$/.test(f.ext),o=[L('Открыть','Open'),()=>ask('file',f.i,0)],w=[L('Показать в папке','Show in folder'),()=>ask('file',f.i,1)];
  return[...(exe?[w,o]:[o,w]),onShelf('file',f.i,3),[L('В корзину','Delete'),sure(L('Нажми ещё раз, и файл уйдёт в корзину','Press again to move the file to the Recycle Bin'),async()=>{const r=await X.raw('file',f.i,2);if(r.ok){f.out=1;binned.add(f.i)}return r.note})]]};
 const bar=box(s,'left:120px;top:985px',{x:-900,r:-6,d:.4}),sets=fl.map(f=>{const p=zero(bar);return{p,acts:row(p,(memo_?memoActs:kind==SHELF?shelfActs:fileActs)(f))}});
 reg('inventory',{n,axis:'x',actAxis:'x',items:cards,lift:1,direct:1,keep:1,up:()=>turn(kind+1),acts:i=>sets[i].acts,
  place(i,v,k){const f=cl(v-4,0,Math.max(0,n-6)),j=i-f;return{x:40+stack(i,v,400,305)-305*f-70*cl((v-2)/3),y:530-31*j-73*k,r:mix([-9,-3,-5,-8,-4,-9][i%6],-6,k),so:.85,op:(fl[i].out||fl[i].lost&&k<.5?.3:1)*cl(1.4-Math.max(-j,j-6))}},
  frame(v,q){sets.forEach((x,i)=>show(x.p,i==q.sel))}})};

/* EQUIPMENT: slots + big item */
const svg=(shape,detail)=>`<svg viewBox="0 0 840 840" width="840" height="840" style="overflow:visible"><g transform="translate(26 26)" fill="${RED}">${shape}</g><g fill="#fff">${shape}</g>${detail}</svg>`;
const keys=()=>{let o='';for(let r=0;r<4;r++)for(let c=0;c<12;c++){if(r==3&&c>3&&c<8)continue;o+=`<rect x="${50+c*62}" y="${300+r*62}" width="50" height="50" rx="8" fill="${r==1&&c>0&&c<4||r==0&&c==2?CY:NAVY}"/>`}return o+`<rect x="298" y="486" width="236" height="50" rx="8" fill="${NAVY}"/>`};
const PAD='M250 270h340q120 0 160 170q40 190-50 210q-60 10-110-80l-30-50h-280l-30 50q-50 90-110 80q-90-20-50-210q40-170 160-170z';
const DOTS=`<path d="M240 350h44v44h44v44h-44v44h-44v-44h-44v-44h44z" fill="${CY}"/><g fill="${RED}"><circle cx="600" cy="354" r="25"/><circle cx="600" cy="462" r="25"/><circle cx="546" cy="408" r="25"/><circle cx="654" cy="408" r="25"/></g>`;
const ART={
 phones:{r:12,x:1290,y:440,s:`<svg viewBox="0 0 840 840" width="840" height="840"><g transform="translate(26 26)" fill="none" stroke="${RED}" stroke-width="64"><path d="M150 520V400a270 270 0 0 1 540 0v120"/></g><g transform="translate(26 26)" fill="${RED}"><path d="M84 440l120-26 34 270-118 26q-70-120-36-270zM756 440l-120-26-34 270 118 26q70-120 36-270z"/></g><path d="M150 520V400a270 270 0 0 1 540 0v120" fill="none" stroke="#fff" stroke-width="64"/><path d="M176 420a244 244 0 0 1 488 0" fill="none" stroke="var(--h9fe6ff)" stroke-width="14"/><path d="M84 440l120-26 34 270-118 26q-70-120-36-270z" fill="#fff"/><path d="M756 440l-120-26-34 270 118 26q70-120 36-270z" fill="#fff"/><path d="M204 414l52 16 28 232-46 22zM636 414l-52 16-28 232 46 22z" fill="${NAVY}"/><path d="M112 470l62-13 22 180-60 13q-38-80-24-180zM728 470l-62-13-22 180 60 13q38-80 24-180z" fill="${CY}"/></svg>`},
 speaker:{r:8,x:1310,y:715,k:.8,s:svg('<path d="M120 320h130l200-150v500l-200-150H120z"/>',`<path d="M250 320v200" stroke="${NAVY}" stroke-width="14"/><g fill="none" stroke="${CY}" stroke-width="34" stroke-linecap="round"><path d="M530 330q60 90 0 180"/><path d="M610 270q110 150 0 300"/></g>`)},
 mouse:{r:12,x:1296,y:478,k:.78,ink:1,s:svg('<rect x="250" y="110" width="340" height="580" rx="170"/>',`<path d="M420 110v230M250 340h340" stroke="${NAVY}" stroke-width="12"/><rect x="392" y="170" width="56" height="112" rx="28" fill="${CY}" stroke="${NAVY}" stroke-width="12"/>`)},
 touch:{r:-6,x:1330,y:700,k:.8,s:svg('<rect x="110" y="170" width="620" height="420" rx="34"/>',`<path d="M110 480h620M420 480v110" stroke="${NAVY}" stroke-width="12"/><circle cx="470" cy="320" r="42" fill="${CY}"/><circle cx="470" cy="320" r="78" fill="none" stroke="${NAVY}" stroke-width="12"/>`)},
 keyboard:{r:-6,x:1350,y:690,k:.8,s:svg('<rect x="18" y="270" width="804" height="300" rx="30"/>',keys())},
 screen:{r:-6,x:1200,y:320,s:svg('<path d="M64 130h712q24 0 24 24v402q0 24-24 24H64q-24 0-24-24V154q0-24 24-24z"/><path d="M362 580h116l22 92h-160z"/><rect x="250" y="662" width="340" height="36" rx="10"/>',`<rect x="72" y="162" width="696" height="386" fill="${NAVY}"/><path d="M72 548l250-386h120L192 548z" fill="${BL}"/>`)},
 pad:{r:-6,x:1350,y:712,k:.7,s:svg(`<path d="${PAD}"/>`,DOTS)},
 nopad:{r:-6,x:1350,y:712,k:.7,s:`<svg viewBox="0 0 840 840" width="840" height="840"><path d="${PAD}" fill="var(--h0a49c455)" stroke="#fff" stroke-width="14" stroke-dasharray="46 26"/>${DOTS}</svg>`}};
function gear(x){const u=v=>`<span style="font-size:.5em">${v}</span>`,bus={usb:'USB',bt:'Bluetooth',in:L('встроено','built in')}[x.bus]||L('нет','none'),bat=x.bat>=0&&x.kind!='screen'?x.bat:-1,low=bat>=0&&bat<20,nm=E(x.name||''),ch=v=>bat>=0?[bat+'%',bat+u('%'),low?L('пора зарядить','charge it soon'):L('заряд','battery')]:[bus,x.bus=='bt'?'BT':x.bus=='usb'?'USB':'',v];
 if(x.kind=='sound'){const m=(x.name||'').match(/^(.*?)\s*\((.*)\)$/),n=m?m[1]:x.name||L('Нет звука','No sound'),hp=/науш|гарнит|head|bud|ear|phone/i.test(n),v=d.sound||{};return{slot:L('Звук','Sound'),name:E(n),art:hp?'phones':'speaker',val:bat>=0?bat+'%':v.mute?L('тихо','muted'):(v.vol??0)+'%',big:bat>=0?bat+u('%'):v.mute?L('ТИХО','MUTED'):(v.vol??0)+u('%'),sub:(bat>=0?L('заряд','battery'):L('громкость','volume'))+(m?', '+E(m[2]):''),low}}
 if(x.kind=='mouse'){const [val,big,sub]=ch(x.bus=='in'?L('часть ноутбука','part of the laptop'):L('мышь подключена','mouse connected'));return x.bus=='in'?{slot:L('Правая рука','Right hand'),name:L('Тачпад','Touchpad'),art:'touch',val,big:'',sub}:{slot:L('Правая рука','Right hand'),name:nm||L('Мышь','Mouse'),art:'mouse',val,big,sub,low}}
 if(x.kind=='keyboard'){const [val,big,sub]=ch(x.bus=='in'?L('часть ноутбука','part of the laptop'):L('клавиатура подключена','keyboard connected'));return{slot:L('Левая рука','Left hand'),name:x.bus!='in'&&nm||L('Клавиатура','Keyboard'),art:'keyboard',val,big,sub,low}}
 if(x.kind=='screen')return{slot:L('Глаза','Eyes'),name:x.bus=='in'?L('Экран ноутбука','Laptop screen'):x.count>1?L('Экраны: ','Screens: ')+x.count:L('Монитор','Monitor'),art:'screen',val:x.hz+L(' Гц',' Hz'),big:x.hz+u(L(' Гц',' Hz')),sub:x.size};
 if(!x.bus)return{slot:L('Запас','Spare'),name:L('Геймпад','Gamepad'),art:'nopad',val:L('нет','none'),big:L('ПУСТО','EMPTY'),sub:L('геймпад не подключён','no gamepad connected')};
 const [val,big,sub]=ch(L('геймпад подключён','gamepad connected'));return{slot:L('Запас','Spare'),name:nm||L('Геймпад','Gamepad'),art:'pad',val,big,sub,low}}
Z.equipment=()=>{const s=mk('equipment',{dep:.34,moon:[.72,1.1,-1]}),dv=d.devs||[],EQ=dv.map(gear),n=EQ.length;
 put(s,null,`left:-20px;top:915px;font-size:400px;letter-spacing:-.03em;color:${BL}`,'EQUIPMENT',{x:-1700,r:-5});
 IT[ORDER.indexOf('equipment')][2]=n?L('{1} из {2} на месте','{1} of {2} equipped',dv.filter(x=>x.bus).length,n):'';
 if(!n){empty(s,'left:130px;top:360px',L('Ничего не нашлось','Nothing found'),L('Windows не сообщила об устройствах','Windows reported no devices'));return reg('equipment',{})}
 const ph=box(s,'left:1010px;top:40px',{x:1000,d:.05}),arts=EQ.map(a=>el(ph,'left:0;top:0;width:840px;height:840px;transform-origin:50% 50%',ART[a.art].s)),b=box(s,'left:0;top:0',{x:700,d:.3});
 const at=EQ.map(q=>{const a=ART[q.art],p=el(b,`left:${a.x}px;top:${a.y}px;width:0;height:0;transform-origin:0 0;transform:rotate(-6deg)`),k=a.k||1;if(q.big)el(p,`left:0;top:0;font-size:${210*k}px;letter-spacing:-.03em;color:${q.low||a.ink?RED:'#fff'}`,q.big);cut(p,`left:6px;top:${178*k}px;font-size:30px;color:${a.ink?INK:PALE}`,540,q.sub,'a sm');return p});
 reg('equipment',{n,items:rows(s,n,i=>({x:-1200,d:.08+i*.06}),(i,g,on)=>{const q=EQ[i];
  if(on)slab(g,-40,-18,960,158,'var(--paper)',1);else el(g,'left:0;top:116px;width:860px;height:4px;background:var(--h2f7dff)');
  el(g,`left:4px;top:${on?14:12}px;font-size:26px;color:${on?INK:'var(--h8fdcf5)'}`,q.slot,'a sm');fit(el(g,`left:0;top:${on?54:52}px;font-size:${on?82:70}px;color:${on?NAVY:'#fff'}`,q.name),600);fit(el(g,`left:640px;top:${on?46:48}px;font-size:${on?88:72}px;color:${q.low?RED:on?NAVY:PALE}`,q.val),240)}),
  place:(i,v)=>({x:130-i*14,y:140+126*i+20*(stack(i,v,1,0)+(i?stack(i+1,v,1,0)-near(0,v):0)),r:-5}),press:i=>ask('device',i),
  frame(v,q,t){const p=q.lk<0?1:outX(pr(t,q.lk,.4));arts.forEach((e,i)=>{show(e,i==q.sel);show(at[i],i==q.sel);e.style.transform=`rotate(${ART[EQ[i].art].r+(1-p)*16}deg) scale(${mix(.8,1,p)})`;at[i].style.opacity=p})}})};

/* SKILLS: the programs of the taskbar as slanted strips */
Z.skills=()=>{const s=mk('skills',{dep:.05,moon:[.1,.8,-1]}),sk=d.apps||[],n=sk.length,on_=sk.filter(a=>a.run).length;IT[ORDER.indexOf('skills')][2]=n?L('Запущено {1} из {2}','{1} of {2} running',on_,n):'';
 if(!n){put(s,null,'left:150px;top:890px;font-size:330px;letter-spacing:-.03em;transform-origin:0 50%','SKILLS',{y:1200,r:-90});empty(s,'left:560px;top:480px',L('Панель задач пуста','The taskbar is empty'),L('Закрепи на ней программы, и они появятся здесь','Pin programs to it and they will appear here'));return reg('skills',{})}
 const w6=Math.max(1,n-1),pitch=v=>(176-18.5*cl(v/w6*6-4,0,2))*Math.min(1.5,6/w6),skx=(i,v)=>415+stack(i,v,666,pitch(v)),COL=['var(--h0b3fb8)','var(--h1560e0)',BL,BL,'var(--h1560e0)','var(--h0b3fb8)','var(--h083aa0)',BL];
 const strips=sk.map((a,i)=>{const h=put(s,null,'left:0;top:-80px;width:0;height:1240px;transform-origin:0 50%','',{y:i%2?1400:-1400,d:.04*i,sk:-12}),g=zero(h),off=zero(g),on=zero(g),[m,u]=memo(a.mem);
  const rd=el(on,`left:16px;top:0;height:1240px;background:${RED}`),wh=el(on,'left:0;top:0;height:1240px;background:var(--paper)'),bl=el(off,`left:0;top:0;height:1240px;background:${COL[i%8]};opacity:.93`);
  const nm=el(off,`top:900px;font-size:112px;transform:rotate(-90deg);transform-origin:0 50%;color:${a.run?'#fff':'var(--h9cc6f5)'}`,E(a.name.toUpperCase()));el(off,`left:28px;top:980px;font-size:${a.run?62:44}px;transform:skewX(12deg);color:${PALE}`,a.run?m:L('спит','asleep'));if(a.run)el(off,`left:32px;top:1034px;font-size:22px;transform:skewX(12deg);color:${ICE}`,u,'a sm');
  return{h,g,on,off,flat:true,size(w){rd.style.width=wh.style.width=bl.style.width=w+'px';nm.style.left=w/2+'px'}}}); // flat: a turn or a scale would open gaps between the strips
 const b=box(s,'left:0;top:250px;z-index:4',{x:500,d:.2}),sp=zero(b);
 const sd=sk.map((a,i)=>{const p=zero(sp),[m,u]=memo(a.mem);fit(el(p,`left:0;top:0;font-size:215px;letter-spacing:-.03em;color:${NAVY}`,E(a.name.toUpperCase())),545);
  const h=el(p,`left:-30px;top:235px;font-size:120px;color:${NAVY}`,a.run?m+' '+u:L('СПИТ','ASLEEP'));el(p,`left:${h.offsetWidth-6}px;top:262px;font-size:30px;line-height:1.25;color:${INK}`,a.run?L('памяти,<br>','of memory,<br>')+(a.wins?pl(a.wins,'окно','окна','окон','window'):L('работает в фоне','in the background')):L('сейчас<br>не запущена','not running<br>right now'),'a sm');
  return{p,acts:a.acts.map((x,j)=>btn(p,-86-j*18,420+j*78,x.label,x.kind=='close'?sure(L('Нажми ещё раз, чтобы закрыть ','Press again to close ')+a.name,()=>ask('app',i,j)):()=>ask('app',i,j),'transparent'))}});
 put(s,null,'left:150px;top:890px;font-size:330px;letter-spacing:-.03em;transform-origin:0 50%;pointer-events:none','SKILLS',{y:1200,r:-90});
 reg('skills',{n,axis:'x',items:strips,direct:1,acts:i=>sd[i]?.acts||[],place(i,v,k){const p=mix(pitch(v),666,k);strips[i].size(p-mix(10,26,k));return{x:skx(i,v),y:0,r:0,so:1}},
  frame(v,q,t){const p=q.lk<0?1:outX(pr(t,q.lk+.1,.3));sp.style.transform=`translateX(${skx(q.sel,v)+88+(1-p)*60}px)`;sp.style.opacity=p;sd.forEach((x,i)=>show(x.p,i==q.sel))}})};

/* PARTY: AI assistants, light, one voice speaks */
const wave=(r,n,seed,c)=>{let o='';for(let i=0;i<n;i++){const a=i/n*Math.PI*2,k=.16+.5*Math.pow(Math.abs(Math.sin(a*seed+1)*Math.cos(a*(seed+2))),.8);const x=Math.cos(a),y=Math.sin(a);o+=`<line x1="${x*r*.56}" y1="${y*r*.56}" x2="${x*r*(.6+k*.6)}" y2="${y*r*(.6+k*.6)}" stroke="${c}" stroke-width="${r*.045}"/>`}return `<svg viewBox="${-r} ${-r} ${2*r} ${2*r}" width="${2*r}" height="${2*r}"><circle r="${r*.46}" fill="${c}"/>${o}</svg>`};
Z.party=()=>{const s=mk('party',{light:1,moon:[.2,.6,-1]}),P=d.agents||[],n=P.length,live=a=>Date.now()/1e3-a.time<120;IT[ORDER.indexOf('party')][2]=n?`${P[0].name}, ${live(P[0])?L('сейчас работает','working now'):ago(P[0].time)}`:L('Пока никого','Nobody yet');
 put(s,null,'left:1225px;top:135px;font-size:calc(320px*var(--title,1));letter-spacing:-.03em;color:'+BL,'PARTY',{x:1200,r:-7});
 if(!n){empty(s,'left:130px;top:560px',L('Пока никого','Nobody yet'),L('Разговоры с Claude Code, Codex, Gemini и Qwen появятся здесь','Chats with Claude Code, Codex, Gemini and Qwen will appear here'));return reg('party',{})}
 const seed=a=>({Claude:3,Codex:2,Gemini:4,Qwen:5})[a.name]||3;
 const em=put(s,null,'left:560px;top:150px;width:760px;height:760px;transform-origin:50% 50%','',{y:900,d:.05});
 const ems=P.map(a=>{const e=el(em,'left:0;top:0;width:760px;height:760px;transform-origin:50% 50%',wave(380,72,seed(a),NAVY)),c=el(e,'left:0;top:318px;width:760px;text-align:center;color:#fff;transform:rotate(-7deg);transform-origin:50% 50%;font-size:150px'),w=el(c,'position:relative;display:inline-block',a.name.toUpperCase());c.style.fontSize=150*Math.min(1,330/w.offsetWidth)+'px';c.style.lineHeight='120px';return e});
 const pm=rows(s,n,i=>({x:-900,d:.1+i*.07}),(i,g,on)=>{const a=P[i];if(on)slab(g,-30,-22,540,190,'var(--paper)',1);el(g,'left:0;top:0',wave(72,28,seed(a),on?NAVY:INK));el(g,`left:164px;top:30px;font-size:88px;color:${NAVY}`,a.name);el(g,`left:166px;top:104px;font-size:28px;color:${on?RED:INK}`,live(a)?L('сейчас работает','working now'):ago(a.time),'a sm')});
 const b=box(s,'left:1130px;top:590px;z-index:3',{x:1000,r:-5,d:.3});
 el(b,`left:-70px;top:150px;width:120px;height:90px;background:${NAVY};clip-path:polygon(100% 0,100% 100%,0 20%)`);el(b,`left:0;top:0;width:720px;height:270px;background:${NAVY};clip-path:polygon(0 0,100% 6%,97% 100%,3% 94%)`);
 const pd=P.map((a,i)=>{const p=zero(b);el(p,'left:46px;top:36px;font-size:24px;color:var(--h9fe6ff)',a.text?L('Последний вопрос','Last question'):L('Последний вопрос не нашёлся','The last question was not found'),'a sm');if(a.text)lines(p,'left:46px;top:74px;font-size:46px;line-height:44px;padding-bottom:4px;color:#fff',620,3,E(a.text));cut(p,'left:46px;top:216px;font-size:24px;color:var(--h9fe6ff)',600,L('Папка: ','Folder: ')+E(a.dir),'a sm');
  return{p,acts:row(zero(p,'left:-60px;top:300px'),[...(a.text?[[L('Продолжить','Continue'),()=>ask('agent',i,0)]]:[]),[L('Новый разговор','New chat'),()=>ask('agent',i,1)],[L('Папка','Folder'),()=>ask('agent',i,2)]])}});
 reg('party',{n,actAxis:'x',items:pm,direct:1,acts:i=>pd[i].acts,place:i=>({x:90-i*22,y:200+i*230,r:-7}),
  frame(v,q,t){const p=q.lk<0?1:outX(pr(t,q.lk,.4));ems.forEach((e,i)=>{show(e,i==q.sel);e.style.transform=`rotate(${(1-p)*-30}deg) scale(${mix(.85,1,p)})`});pd.forEach((x,i)=>{show(x.p,i==q.sel);x.p.style.opacity=p})}})};

/* MAP: open windows as layers in GL, with their real pictures */
const grp=new T.Group();sc.add(grp);grp.visible=false;
const deskTex=sel=>{const c=document.createElement('canvas');c.width=1200;c.height=675;const g=c.getContext('2d');g.fillStyle=sel?'#3a78d8':'#1b3f86';g.fillRect(0,0,1200,675);g.strokeStyle=sel?'#fff':'#8fc4ee';g.lineWidth=sel?16:6;g.strokeRect(8,8,1184,659);return new T.CanvasTexture(c)};
const DT=[deskTex(0),deskTex(1)],plane=new T.PlaneGeometry(1,1),link=m=>Object.assign(m.uniforms,{t:U.t,line:U.line,tilt:U.tilt,frz:U.frz,light:U.light,hue:U.hue,night:U.night,dep:U.dep,moon:U.moon,res:U.res,shot:U.shot,live:U.live});
const mat=()=>{const m=wm[0].material.clone();link(m);for(const [k,v] of [['x',DT[0]],['fog',0],['bl',0],['op',1],['uw',0],['rc',new T.Vector4(0,0,1,1)]])m.uniforms[k]={value:v};return m};
let layers=[];
Z.map=()=>{const s=mk('map',{dep:.22,moon:[.1,1.1,-1]}),W=(d.wins||[]).slice(0,8),n=W.length;IT[ORDER.indexOf('map')][2]=n?pl(n,'окно открыто','окна открыто','окон открыто','window')+L('',' open'):L('Окон нет','No windows');
 layers.forEach(l=>{grp.remove(l.g);l.base.dispose();l.pic.dispose()});
 layers=W.map((w,i)=>{const g=new T.Group(),base=mat(),pic=mat(),a=new T.Mesh(plane,base),b=new T.Mesh(plane,pic);a.renderOrder=20-i*2;b.renderOrder=21-i*2;a.scale.set(1100,640,1);b.position.z=4;g.add(a,b);grp.add(g);return{g,base,pic,a,b,n:0,id:w.pic}});
 put(s,null,'left:64px;top:165px;font-size:430px;letter-spacing:-.03em','MAP',{x:-1000,r:-7});
 if(!n){empty(s,'left:120px;top:580px',L('Чистый стол','A clean desk'),L('Открытых окон нет','No windows are open'));return reg('map',{})}
 const it=rows(s,n,i=>({x:-900,d:.2+Math.min(i,4)*.07}),(i,g,on)=>{const w=W[i];if(on)slab(g,-20,0,560,164,'var(--paper)',1);fit(el(g,`left:${on?28:0}px;top:${on?34:0}px;font-size:${on?92:78}px;color:${on?NAVY:PALE}`,E(w.app)),470);cut(g,`left:${on?32:4}px;top:${on?108:70}px;font-size:${on?27:26}px;color:${on?INK:'var(--h8fdcf5)'}`,460,(w.min?L('свёрнуто · ','minimized · '):'')+E(w.title),'a sm')});
 const b=box(s,'left:0;top:0;z-index:4',{x:-900,r:0,d:.35}),pd=W.map((w,i)=>{const p=zero(b),dim=k=>r=>{if(k)it[i].g.style.filter='opacity(.35)';return r};return{p,acts:[[L('Перейти','Switch'),()=>ask('window',i,0)],[L('Свернуть','Minimize'),()=>ask('window',i,1)],[L('Закрыть','Close'),sure(L('Нажми ещё раз, чтобы закрыть окно','Press again to close the window'),()=>ask('window',i,2).then(dim(1)))]].map(([l,f],j)=>btn(p,-10*j,68*j,l,f))}});
 const Y=(i,v)=>roll(i,v,n,3,208,132);
 reg('map',{n,items:it,direct:1,acts:i=>pd[i].acts,place(i,v,k){const r=Y(i,v),j=i-cl(v-2,0,Math.max(0,n-3));return{x:mix(122-16*j,90-10*j,k),y:540+r.y,r:-7,op:r.op}},
  frame(v,q,t){const p=q.lk<0?1:outX(pr(t,q.lk+.05,.3));layers.forEach((l,i)=>l.n=near(i,v));pd.forEach((x,i)=>{show(x.p,i==q.sel);x.p.style.opacity=p;x.p.style.transform=`translate(${670-(1-p)*40}px,${470+Y(q.sel,v).y}px) rotate(-7deg)`})}});
 s.up=(q,t)=>{grp.visible=true;grp.position.set(430,-40,-420);grp.rotation.set(-.98,.0,.62+.02*Math.sin(t*.6));const gap=Math.min(370,1000/Math.max(1,n-1));
  layers.forEach((l,i)=>{const p=outX(pr(q,.1+i*.07,.9)),k=l.n,f=(1-k)*Math.min(.6,(i+1)*.12),u=X.pic?.(l.id);
   l.g.position.set(0,0,(n>1?330:0)-gap*i+60*k+(1-p)*(i?-900:1300)+8*Math.sin(t*1.1+i));l.base.uniforms.x.value=DT[k>.5?1:0];l.base.uniforms.fog.value=l.pic.uniforms.fog.value=f;l.base.uniforms.op.value=mix(u?.8:.5,.95,k);
   l.b.visible=!!u;if(u){l.pic.uniforms.x.value=u.x;l.pic.uniforms.rc.value=u.rc;l.pic.uniforms.op.value=mix(.7,1,k);const z=Math.min(1100/u.w,640/u.h);l.b.scale.set(u.w*z,u.h*z,1);l.a.scale.set(u.w*z+26,u.h*z+26,1)}})}};

/* SAVE: workplaces, at the night surface */
Z.save=()=>{const s=mk('save',{line:.36,night:1,moon:[.80,.74,.2]}),SV=d.desks?.length?d.desks:[null,null,null],last=Math.max(0,...SV.map(x=>x?.time||0));IT[ORDER.indexOf('save')][2]=last?L('Сохранено: ','Saved: ')+ago(last):L('Ещё не сохранялось','Nothing saved yet');
 put(s,null,'left:74px;top:118px;font-size:330px;letter-spacing:-.03em','SAVE',{x:-1100,r:-6});
 const sv=rows(s,3,i=>({x:-1700,d:.1+i*.08}),(i,g,on)=>{const x=SV[i],h=on?224:158,wd=on?1330:1130;
  slab(g,0,0,wd,h,on?'var(--paper)':x?BL:'var(--h0a2f8ce0)',on,16);el(g,`left:44px;top:${on?44:32}px;font-size:${on?190:130}px;letter-spacing:-.03em;color:${on?NAVY:'#fff'}`,'0'+(i+1));
  if(x)el(g,`left:${on?250:205}px;top:${on?26:20}px;width:${on?275:190}px;height:${on?172:119}px;background:${NAVY} url(${X.img('thumb',i+'?t='+x.time)}) center/cover;${on?'':'filter:saturate(.35) brightness(.85)'}`);
  const l=x?(on?585:474):on?260:205;fit(el(g,`left:${l}px;top:${on?(x?54:80):x?42:52}px;font-size:${on?88:66}px;color:${on?NAVY:PALE}`,x?E(x.name):L('Свободный слот','Empty slot')),wd-l-70);if(x)el(g,`left:${l+3}px;top:${on?146:104}px;font-size:${on?30:25}px;color:${on?INK:ICE}`,`${ago(x.time)} · ${pl(x.count,'окно','окна','окон','window')}`,'a sm')});
 const b=box(s,'left:1420px;top:0',{x:800,d:.35}),put_=i=>async()=>{const r=await X.raw('save',i);if(r.ok)await X.reload?.('save');return r.note};
 const sb=SV.map((x,i)=>{const p=el(b,`left:0;top:${[640,800,590][i]}px;width:0;height:0;transform-origin:0 0;transform:rotate(-5deg)`);return{p,acts:(x?[[L('Вернуть окна','Restore'),()=>ask('restore',i)],[L('Перезаписать','Overwrite'),sure(L('Нажми ещё раз, чтобы перезаписать слот','Press again to overwrite the slot'),put_(i))]]:[[L('Сохранить сюда','Save here'),put_(i)]]).map(([l,f],j)=>btn(p,-8*j,72*j,l,f))}});
 reg('save',{n:3,keep:1,items:sv,direct:1,acts:i=>sb[i].acts,place:(i,v)=>({x:150-i*26,y:430+stack(i,v,258,188),r:-5}),
  frame(v,q,t){const p=q.lk<0?1:outX(pr(t,q.lk+.08,.3));sb.forEach((x,i)=>{show(x.p,i==q.sel);x.p.style.opacity=p})}})};

/* MUSIC: in music.js */
const K={mk,put,box,slab,zero,cut,lines,empty,show,reg,rows,roll,row,fit,btn,sure,ago,E,hear};X.N=N;X.D=D;
const mus=player(X,K);Z.music=mus.build;

/* CALENDAR, NOTES and the fields for typing: in calendar.js, notes.js and edit.js */
const edit=K.edit=editor(X,K),cal=calendar(X,K),pad_=notebook(X,K);Z.calendar=()=>cal.build(d);Z.notes=()=>pad_.build(d);

/* SYSTEM: rows are the sliders, abyss */
let sy=[],sysQ=9,waiting=0;
// the programs whose volume is worth a row: everything that sounds now, and a few of the silent ones
const mixers=()=>(d.mix||[]).map((m,i)=>({...m,i})).filter((m,i)=>i<(m.live?8:4));
// one row: key, name, value now (-1: not available), text(value), kind, how to apply, sub: belongs to the row above
// kinds: 0 a slider, 1 a switch, 2 leads to the settings, 3 one of `list` (pick applies it), 4 the key of the menu, 5 updates
// two pages: what sounds and shines, and the menu itself
let page=0;const PAGES=[['Звук и экран','Sound and screen'],['Меню','Menu']];
const looks=(i,v)=>{const was=face();wear({[['theme','accent','tilt','clock'][i]]:v},U);d.view={...view};if(face()!=was)fonts().then(()=>{if(view.theme==v){SCR.relang(d);X.hints?.()}});return ask('view',i,v)};
const sysRows=()=>{const s=d.sound||{},m=d.mic||{},u=d.upd||{},no=v=>v<0?L('нет','none'):v,sw=v=>v<0?L('нет','none'):v?L('вкл','on'):L('выкл','off'),one=(key,name,i,list)=>({key,name,v:100,kind:3,at:view[key],list,text:()=>L(...list[view[key]]),pick:n=>looks(i,n)});return page?[
 one('theme',L('Тема','Theme'),0,THEMES.map(x=>x.slice(0,2))),one('accent',L('Цвет','Colour'),1,ACCENTS.map(x=>x.slice(0,2))),
 {key:'tilt',name:L('Наклон за мышью','Tilt with the mouse'),v:view.tilt,text:v=>v||L('выкл','off'),kind:0,run:v=>looks(2,v)},
 one('clock',L('Часы','Clock'),3,CLOCKS),
 {key:'lang',name:L('Язык / Language','Language'),v:100,text:()=>lang.names[lang.n],kind:3,at:lang.n,list:lang.names,pick:n=>X.turn?.(n)},
 {key:'key',name:L('Клавиша меню','Menu key'),v:100,text:()=>waiting?L('жду сочетание…','press the keys…'):d.key||L('не назначена','not set'),kind:4},
 {key:'upd',name:L('Обновления','Updates'),v:u.auto===false?0:100,text:v=>u_new()?L('вышла ','new: ')+u_new():sw(v),kind:5,run:v=>ask('updates',v?1:0)}]:[
 {key:'vol',name:L('Громкость','Volume'),v:s.ok?s.vol:-1,text:no,kind:0,run:v=>ask('volume',v)},
 ...mixers().map(x=>({key:'app '+x.name,name:E(x.name),v:x.vol,text:no,kind:0,sub:1,run:v=>ask('appvol',x.i,v)})),
 {key:'bright',name:L('Яркость','Brightness'),v:d.bright??-1,text:no,kind:0,run:v=>ask('bright',v)},
 {key:'mute',name:L('Звук','Sound'),v:s.ok?(s.mute?0:100):-1,text:sw,kind:1,run:v=>ask('mute',v?0:1)},
 {key:'mic',name:L('Микрофон','Microphone'),v:m.ok?(m.mute?0:100):-1,text:sw,kind:1,run:v=>ask('mic',v?0:1)},
 {key:'net',name:L('Сеть','Network'),v:d.net?100:0,text:v=>v?d.net:L('нет','none'),kind:2}]};
const u_new=()=>d.upd?.new||'';
// the next keys of the keyboard become the key of the menu
const newKey=()=>{if(!X.grab||waiting)return;waiting=performance.now()+9000;const end=()=>{waiting=0;return true};
 return new Promise(done=>{const stop=setTimeout(()=>{if(waiting){X.grab(null);end();done(L('Клавиша осталась прежней','The key stays the same'))}},9000),out=x=>{clearTimeout(stop);done(x);return end()};
  X.grab(e=>{if(!e||e.code=='Escape')return out(L('Клавиша осталась прежней','The key stays the same'));
   if([16,17,18,91,92,93,20,144].includes(e.keyCode))return false;
   return out(X.raw('hotkey',(e.altKey?1:0)|(e.ctrlKey?2:0)|(e.shiftKey?4:0),e.keyCode).then(async r=>{if(r.ok)d.key=(await X.data()).key;return r.note}))})})};
const update=async()=>{const r=await X.raw('update');if(r.close)return'close';if(r.ok)d.upd=(await X.data()).upd;return r.note};
const leaf=k=>{page=(k+2)%2;build('system');N.system.st=fresh(N.system)};
// another value of a row with a list; the row stays, so the person sees the change at once
const next=(i,a)=>{const y=sy[i],n=y.list.length;y.at=(y.at+a+n)%n;return y.pick(y.at)};
Z.system=()=>{const s=mk('system',{dep:.62,moon:[.5,1.3,-1]}),SY=sysRows(),n=SY.length;IT[ORDER.indexOf('system')][2]=u_new()?L('Вышла версия ','New version ')+u_new():d.sound?.ok?(d.sound.mute?L('Звук выключен','Sound is off'):L('Громкость ','Volume ')+d.sound.vol):'';
 put(s,null,'left:74px;top:104px;font-size:260px;letter-spacing:-.03em','SYSTEM',{x:-1100,r:-5});waiting=0;
 {const b=box(s,'left:1010px;top:150px;z-index:6',{x:900,r:-5,d:.1});let x=0;PAGES.forEach((p,k)=>{const on=k==page,e=el(b,`left:${x}px;top:0;pointer-events:auto;cursor:pointer;font-size:54px;line-height:1.3;padding:0 22px 2px 20px;${on?`background:var(--paper);color:${NAVY};clip-path:polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%)`:`color:${PALE}`}`,L(...p));e.addEventListener('click',()=>k!=page&&leaf(k));x+=e.offsetWidth+6})}
 const pos=put(s,null,`left:1740px;top:110px;font-size:64px;color:${PALE}`,'',{x:500,r:-5,d:.3});
 sy=SY.map(r=>({...r,from:Math.max(0,r.v),lk:-9,set:-9,nums:[],fills:[]}));
 const ys=rows(s,n,i=>({x:1900,d:.08+Math.min(i,6)*.06}),(i,g,on)=>{const sub=SY[i].sub,wd=(on?1640:1480)-(sub?150:0),h=on?138:94,cp='polygon(0 0,100% 0,98.5% 100%,1.2% 100%)';
  if(sub)g=zero(g,'left:86px');
  if(on)el(g,`left:14px;top:14px;width:${wd}px;height:${h}px;background:${RED};clip-path:${cp}`);
  const lay=(p,bg,fg)=>{const e=el(p,`left:0;top:0;width:${wd}px;height:${h}px;background:${bg};clip-path:${cp}`);cut(e,`left:46px;top:${on?(sub?46:40):(sub?30:25)}px;font-size:${on?(sub?80:92):(sub?54:64)}px;color:${fg}`,wd-(SY[i].kind?760:330),SY[i].name);sy[i].nums.push(el(e,`right:60px;top:${on?36:25}px;font-size:${on?102:64}px;color:${fg}`))};
  lay(g,on?'var(--h0b3fb8)':'var(--h0a2c86)',PALE);const f=el(g,`left:0;top:0;width:${wd}px;height:${h}px`);lay(f,on?'var(--paper)':sub?'var(--h8fd8f7)':'var(--h5fc4f2)',NAVY);sy[i].fills.push(f)});
 const set=(i,v,t)=>{const y=sy[i];if(y.v<0)return L('Этим нельзя управлять с этого устройства','This cannot be controlled from this device');v=cl(v,0,100);if(v==y.v)return;y.from=mix(y.from,y.v,outX(pr(t,y.lk,.3)));y.v=v;y.lk=t;y.set=performance.now();if(y.kind==5)d.upd={...d.upd,auto:v>0};
  // while a key is held only the last value matters
  if(y.busy){y.next=1;return}y.busy=1;return(async()=>{let r;do{y.next=0;r=await y.run(y.v)}while(y.next);y.busy=0;return r})()};
 reg('system',{n,keep:1,items:ys,keys:SY.map(r=>r.key),place(i,v){const r=roll(i,v,n,6,164,108);return{x:130-13*r.y/108,y:336+r.y,r:-5,op:r.op}},
  tip:i=>({4:L('Enter, затем новое сочетание','Enter, then the new keys'),5:u_new()?L('Enter откроет страницу загрузки','Enter opens the download page'):L('Enter проверит сейчас   ← → автопроверка','Enter checks now   ← → check daily'),2:L('Enter откроет настройки сети','Enter opens the network settings')})[SY[i].kind]||L('← → меняют значение   Tab другая страница','← → change the value   Tab other page'),
  adjust(i,a,t){const k=SY[i].kind;return k==3?next(i,a):k==4?newKey():k==2?(a>0?ask('net'):undefined):set(i,k?(a>0?100:0):(a>0?Math.floor(sy[i].v/5+1):Math.ceil(sy[i].v/5-1))*5,t)},
  press(i,t){const k=SY[i].kind;return k==3?next(i,1):k==4?newKey():k==5?update():k==2?ask('net'):k?set(i,sy[i].v?0:100,t):L('Стрелки влево и вправо меняют значение','The left and right arrows change the value')},
  frame(v,q,t){const c=n>6?`${q.sel+1} / ${n}`:'';if(pos.textContent!=c)pos.textContent=c;
   sy.forEach((y,i)=>{const x=mix(y.from,Math.max(0,y.v),outX(pr(t,y.lk,.3)))*outX(pr(sysQ,.3+Math.min(i,6)*.07,.9)),txt=String(y.text(y.v));y.nums.forEach(e=>{if(e.txt!=txt){e.txt=e.textContent=txt;e.style.transform='';const m=y.kind?560:260;if(e.offsetWidth>m){e.style.transformOrigin='100% 50%';e.style.transform=`scale(${m/e.offsetWidth})`}}});y.fills.forEach(f=>f.style.clipPath=`polygon(0 0,${x+(x?1:0)}% 0,${x}% 100%,0 100%)`)})}});
 s.pre=q=>sysQ=q};
// fresh numbers while the menu is open; a row the person has just changed is left alone
function live(x){Object.assign(d,{load:x.load,sound:x.sound,mic:x.mic,bright:x.bright});(x.mix||[]).forEach(m=>{const o=(d.mix||[]).find(o=>o.name==m.name);if(o)o.vol=m.vol});stats(x.load);mus.show(x.media);
 for(const {key,v,kind} of sysRows()){const y=sy.find(y=>y.key==key);if(y&&kind<2&&!y.busy&&performance.now()-y.set>1500&&v!=y.v){y.from=Math.max(0,v);y.v=v}}}

/* RETURN: right under the light */
let timer=null;
Z.return=()=>{const s=mk('return',{light:1,dep:-.25,moon:[.5,.62,-1]});
 put(s,null,`left:60px;top:225px;font-size:600px;letter-spacing:-.04em;color:${NAVY}`,'RETURN',{x:-1900,r:-7});
 let b=box(s,'left:180px;top:640px;z-index:3',{x:-1500,r:-7,d:.15});
 slab(b,0,0,1240,220,'var(--paper)',1,18);el(b,`left:56px;top:34px;font-size:32px;color:${INK}`,d.back?L('Здесь прервались: ','You stopped here: ')+E(d.backApp):L('Открытого окна не было','No window was open'),'a sm');lines(b,`left:52px;top:84px;font-size:62px;line-height:56px;padding-bottom:6px;color:${NAVY}`,1110,2,E(d.back||L('Рабочий стол','Desktop')));
 const a=row(zero(b,'left:40px;top:254px'),[[L('Вернуться к работе','Back to work'),()=>'close'],[L('Заблокировать','Lock'),()=>ask('lock')],[L('Усыпить ноутбук','Sleep'),()=>ask('sleep')]]);
 b=box(s,'left:1500px;top:690px',{x:800,r:-7,d:.3});el(b,`left:0;top:0;font-size:30px;color:${NAVY}`,L('Пауза длится','Paused for'),'a sm');timer=el(b,`left:-4px;top:50px;font-size:150px;color:${NAVY}`,'0:00');
 reg('return',{flat:1,actAxis:'x',acts:()=>a})};
const clock=sec=>{const x=Math.floor(sec),m=Math.floor(x/60),h=Math.floor(m/60),p=v=>String(v).padStart(2,'0'),t=h?`${h}:${p(m%60)}:${p(x%60)}`:`${m}:${p(x%60)}`;if(timer&&timer.textContent!=t)timer.textContent=t;IT[ORDER.indexOf('return')][2]=L('Пауза ','Paused ')+t};

function build(id){D[id]?.e.remove();const g=grp.visible,was=S.style.display;
 // texts are measured while they are built, so the screen of STATUS must be laid out
 S.style.display='';Z[id]();S.style.display=was;if(D[id]&&hidden)D[id].e.style.display='none';grp.visible=g}
const learn=x=>{d=x||{};if(d.lang)lang.set(d.lang);if(d.view)wear(d.view,U);words()};
function buildAll(x){learn(x);kind=page=0;binned=new Set;edit.drop();cal.reset();mus.show(d.media);for(const id of ORDER){delete N[id];build(id)}hide()}

let hidden=true;
// the section that is about to be drawn is not hidden even for a moment: a hidden field loses the keyboard
const hide=keep=>{hidden=true;Object.values(D).forEach(x=>x!=keep&&show(x.e,false));grp.visible=false;U.night.value=0;U.dep.value=0;hint.style.display='none'};
let NT=0;X.sub=id=>draw(id,NT);
function screen(id,q,t){hide(D[id]);hidden=false;edit.hold();NT=t;if(id=='status'){render(B+TD*.55+Math.min(q,2.4))}
 else{const x=D[id],g=x.g;M.style.display=S.style.display=cur.style.display='none';show(x.e,true);wm.forEach(m=>m.visible=false);
  U.t.value=t;U.line.value=g.line??1.6;U.tilt.value=g.line?-.05:0;U.frz.value=1;U.light.value=g.light||0;U.night.value=g.night||0;U.dep.value=g.dep||0;U.moon.value.set(...g.moon);
  x.an.forEach(a=>{const p=outX(pr(q,a.d,.62));a.e.style.transform=`translate(${a.x*(1-p)}px,${a.y*(1-p)}px) rotate(${a.r}deg)`+(a.sk?` skewX(${a.sk}deg)`:'')});
  x.pre?.(q);draw(id,t);if(x.up)x.up(q,t);ren.render(sc,cam)}
 hint.style.display=edit.on?'none':''}
const ORDER=['status','inventory','equipment','skills','party','map','music','calendar','notes','save','system','return'];
Object.assign(SCR,{mus,edit,cal,page:()=>leaf(page+1),screen,hide,ORDER,hint,D,N,tip:id=>edit.on?edit.tip():N[id]?.tip?.(N[id].st.sel)||L(...TIP[id]),
 // the next shelf of INVENTORY, or with 0 the copied things
 shelf(k){turn(!k?MEMO:kind<SHELF?SHELF:kind+1)},build:buildAll,
 // the same sections in another language
 relang(x){learn(x);mus.show(d.media);ORDER.forEach(build)},
 // draws one section again from new data
 redo(id,x){if(x)d=x;build(id)},live,clock,dir,enter,esc,wheel,arrive,
 focus(id,i,t){level(id,0,t);select(id,i,t)},focusAct(id,i,t){level(id,1,t);action(id,i,t)}});
buildAll({});
}
