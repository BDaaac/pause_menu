// CALENDAR: the days of a month, the events of the chosen day and their reminders. Everything is kept on this computer.
import {L,loc,lang,pl} from './lang.js';
import {hm} from './look.js';
export function init(X,K){
const {el,NAVY,RED,pr,outX,back,mix,cl,IT}=X,{put,box,slab,zero,cut,lines,show,reg,E,hear,mk,edit}=K,INK='var(--h0b3f9c)',BL='var(--h0a49c4)';
const DAY=86400e3,CW=124,CH=86,noon=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate(),12),same=(a,b)=>a.toDateString()==b.toDateString(),far=d=>Math.round((noon(d)-noon(new Date))/DAY);
let list=[],cur=noon(new Date),lvl=0,act=0,lk=-9,ll=-9,was=[0,0],u=null,o=null,T=0;
const start=e=>new Date(e.time*1e3),of=d=>list.filter(e=>same(start(e),d)),first=()=>lang.n>2?0:1; // Japan and Korea start the week on Sunday
const grid=d=>{const a=new Date(d.getFullYear(),d.getMonth(),1,12),k=(a.getDay()-first()+7)%7;return Array.from({length:42},(_,i)=>new Date(a.getFullYear(),a.getMonth(),1-k+i,12))};
const when=e=>{const d=start(e),f=far(d),w=f==0?L('Сегодня','Today'):f==1?L('Завтра','Tomorrow'):d.toLocaleDateString(loc(),{day:'numeric',month:'short'}).replace('.','');return e.all?w:w+' '+hm(d)};

function build(data){list=data.events||[];const s=mk('calendar',{light:1,moon:[.3,.7,-1]});
 const t=Date.now()/1e3,next=list.find(e=>e.all?far(start(e))>=0:e.time>t-60);IT.find(i=>i[0]=='CALENDAR')[2]=next?`${when(next)} · ${next.title}`:L('Событий нет','No events');
 put(s,null,'left:60px;top:78px;font-size:250px;letter-spacing:-.03em;color:'+BL,'CALENDAR',{x:-1300,r:-5});
 const b=box(s,'left:120px;top:396px',{x:-1100,r:-5,d:.08});slab(b,-34,-44,CW*7+74,CH*6+176,'#ffffffb0');
 const name=el(b,`left:8px;top:-6px;font-size:66px;color:${NAVY}`),arrow=(x,c,d)=>{const e=el(b,`left:${x}px;top:-6px;width:70px;text-align:center;font-size:84px;line-height:80px;color:${NAVY};pointer-events:auto;cursor:pointer`,c);hear(e,'calendar','month',d)};arrow(CW*7-150,'‹',-1);arrow(CW*7-70,'›',1);
 const heads=Array.from({length:7},(_,i)=>el(b,`left:${i*CW}px;top:62px;width:${CW}px;text-align:center;font-size:24px;line-height:1;color:${INK}`,new Date(2027,1,i+first(),12).toLocaleDateString(loc(),{weekday:'short'}),'a sm'));
 const g=zero(b,'top:92px'),mark=zero(g);slab(mark,2,1,CW-6,CH-4,NAVY,1,9);
 const cells=Array.from({length:42},(_,i)=>{const e=el(g,`left:${i%7*CW}px;top:${Math.floor(i/7)*CH}px;width:${CW}px;height:${CH}px`),ring=el(e,`left:10px;top:7px;width:${CW-22}px;height:${CH-16}px;border:5px solid ${BL};transform:skewX(-8deg)`),n=el(e,`left:0;top:0;width:${CW}px;text-align:center;font-size:66px;line-height:${CH-8}px;font-variant-numeric:tabular-nums`),dots=el(e,`left:0;bottom:7px;width:${CW}px;display:flex;justify-content:center;gap:5px`);hear(e,'calendar','day',i);return{e,ring,n,dots}});
 const r=box(s,'left:1130px;top:330px',{x:1100,r:-5,d:.16});
 const big=el(r,`left:-8px;top:0;font-size:330px;letter-spacing:-.04em;color:${NAVY}`),wd=el(r,`left:0;top:48px;font-size:76px;color:${NAVY}`),rel=el(r,`left:0;top:128px;font-size:34px;color:${INK}`,'','a sm');
 u={name,cells,mark,big,wd,rel,g,list:zero(r,'top:310px'),rows:[]};
 o={n:1,flat:1,tip:()=>lvl?L('Enter открыть   ← к дням','Enter opens   ← to the days'):L('Enter события дня   колесо листает месяцы','Enter the events   wheel turns the months'),dir,enter,esc,wheel:d=>month(d),arrive(){lvl=0;act=0},point,frame};reg('calendar',o);o=X.N.calendar;month_();day_()}

// the days of the month
function month_(){const t=new Date;u.days=grid(cur);u.name.textContent=cur.toLocaleDateString(loc(),{month:'long',year:'numeric'}).replace(/ \u0433\.$/,'').toUpperCase();
 u.days.forEach((d,i)=>{const c=u.cells[i],n=of(d).length,end=d.getDay()%6==0;c.n.textContent=d.getDate();c.end=end;c.e.style.opacity=d.getMonth()==cur.getMonth()?1:.3;show(c.ring,same(d,t));if(c.has!=n){c.has=n;c.dots.replaceChildren();for(let k=0;k<Math.min(3,n);k++)el(c.dots,`position:relative;width:20px;height:8px;background:${RED};transform:skewX(-20deg)`)}})}
// the chosen day
function day_(){const k=u.days.findIndex(d=>same(d,cur)),f=far(cur);u.at=[k%7,Math.floor(k/7)];u.cells.forEach((c,i)=>c.n.style.color=i==k?'#fff':c.end?RED:NAVY);
 u.big.textContent=cur.getDate();const x=u.big.offsetWidth+22;u.wd.style.left=u.rel.style.left=x+'px';u.wd.textContent=cur.toLocaleDateString(loc(),{weekday:'long'});u.wd.style.transform='';const w=u.wd.offsetWidth;if(w>720-x)u.wd.style.transform=`scale(${(720-x)/w})`;
 u.rel.textContent=f==0?L('сегодня','today'):f==1?L('завтра','tomorrow'):f==-1?L('вчера','yesterday'):f>0?L('через ','in ')+pl(f,'день','дня','дней','day'):pl(-f,'день','дня','дней','day')+L(' назад',' ago');
 u.list.replaceChildren();const ev=of(cur);u.ev=ev;act=cl(act,0,ev.length);
 u.rows=[...ev,null].map((e,i)=>{const g=zero(u.list),on=zero(g),off=zero(g);[[on,1],[off,0]].forEach(([p,a])=>{if(a)slab(p,-26,-12,730,94,'var(--paper)',1,11);if(!e){el(p,`left:0;top:12px;font-size:60px;color:${a?RED:NAVY}`,'+ '+L('Новое событие','New event'));return}
   const t=cut(p,`left:0;top:${e.all?20:10}px;font-size:${e.all?40:60}px;color:${a?RED:BL}`,180,e.all?L('весь день','all day'):hm(start(e)));cut(p,`left:${Math.max(150,t.offsetWidth+22)}px;top:10px;font-size:60px;line-height:.95;color:${NAVY}`,680-Math.max(150,t.offsetWidth+22),E(e.title))});hear(el(g,'left:-26px;top:-12px;width:730px;height:94px'),'calendar','row',i);return{g,on,off}})}

function pick(d,t){const m=d.getMonth()!=cur.getMonth()||d.getFullYear()!=cur.getFullYear();was=m?null:pos(T);cur=noon(d);act=0;if(m)month_();day_();if(!was)was=u.at;lk=t??T;sync()}
const pos=t=>{if(!was)return u.at;const k=back(pr(t,lk,.22));return[mix(was[0],u.at[0],k),mix(was[1],u.at[1],k)]};
const month=d=>{lvl=0;const a=new Date(cur.getFullYear(),cur.getMonth()+d,1,12),z=new Date(a.getFullYear(),a.getMonth()+1,0).getDate();pick(new Date(a.getFullYear(),a.getMonth(),Math.min(cur.getDate(),z),12))};
const into=(a,t)=>{lvl=1;act=a;ll=t;sync()};
const sync=()=>{const q=X.N.calendar.st;q.sel=cur.getDate();q.lvl=lvl;q.act=act};
const dir=(...a)=>{turn(...a);sync()};
function turn(dx,dy,t){if(!lvl){pick(new Date(+cur+(dx+dy*7)*DAY),t);return}if(dx<0){lvl=0;ll=t}else if(dy){const n=u.rows.length,a=act+dy;if(a>=0&&a<n){act=a;ll=t}}}
function enter(t){if(!lvl)return u.ev.length?into(0,t):form();return form(u.ev[act])}
function esc(t){if(!lvl)return false;lvl=0;ll=t;sync();return true}
function point(kind,i,ev,t){const click=ev=='click';if(kind=='month'){if(click)month(i)}
 else if(kind=='day'){const d=u.days[i],now_=same(d,cur)&&!lvl;if(!click)return;lvl=0;if(now_)return enter(t);pick(d,t)}
 else{if(!lvl||act!=i)into(i,t);if(click)return form(u.ev[i])}}
function form(e){const t=new Date,today=same(cur,t),d=new Date(cur);d.setHours(today?t.getHours()+1:10,0,0,0);if(!same(d,cur)){d.setTime(+cur);d.setHours(23,30,0,0)}
 edit.event({p:X.D.calendar.e,ev:e||{title:'',time:d/1e3,all:false,warn:10},
  save:async(x,end)=>{const r=await X.put('event',x);if(!r.ok)return r.note;end();lvl=0;act=0;was=null;cur=noon(new Date(x.time*1e3));await X.reload('calendar');const w=x.warn<0?L('Сохранено','Saved'):L('Сохранено, напомню','Saved, I will remind you');return w},
  drop:async end=>{const r=await X.raw('event',e.id);if(r.ok){end();lvl=0;act=0;await X.reload('calendar')}return r.note}})}

function frame(v,q,t){T=t;const [x,y]=was?pos(t):u.at;u.mark.style.transform=`translate(${x*CW}px,${y*CH}px)`;u.mark.style.opacity=lvl?.55:1;
 const n=u.rows.length,top=cl(act-3,0,Math.max(0,n-5)),k=outX(pr(t,ll,.22));u.rows.forEach((r,i)=>{const on=lvl&&i==act;show(r.on,on);show(r.off,!on);show(r.g,i>=top&&i<top+5);r.g.style.transform=`translate(${(on?22*k:0)-(i-top)*3}px,${(i-top)*104}px)`});
 sync()}
return{build,reset(){cur=noon(new Date);lvl=act=0;lk=ll=-9;was=null},get day(){return cur}}}
