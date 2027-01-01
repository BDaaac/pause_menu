// Typing in the menu: a sheet of text and the form of an event. While one of them is open, it gets every key.
import {L,loc} from './lang.js';
import {hm,view} from './look.js';
export function init(X,K){
const {el,NAVY,RED}=X,{slab,zero,cut,show,E,btn,sure}=K,INK='var(--h0b3f9c)',INPUT='position:absolute;border:0;outline:0;background:transparent;user-select:text;-webkit-user-select:text;pointer-events:auto;cursor:text;resize:none;margin:0;';
let now=null;
const end=()=>{const n=now;now=null;n?.root.remove();document.activeElement?.blur?.()};
// the keyboard stays with the field while it is open
const hold=()=>{const f=now?.field();if(f&&document.activeElement!=f&&document.hasFocus())f.focus()};
const input=(p,tag,css,cls)=>{const e=document.createElement(tag);e.className=cls;e.style.cssText=INPUT+css;e.spellcheck=false;e.autocomplete='off';p.appendChild(e);return e};

/* a sheet: what is written is saved on every way out */
function text({p,css,value,save}){const root=zero(p),e=input(root,'textarea',css+`;color:${NAVY};caret-color:${RED};white-space:pre-wrap;overflow-wrap:anywhere;overflow:auto`,'sm');
 e.maxLength=20000;e.placeholder=L('Пиши здесь','Write here');e.value=value;e.setSelectionRange(value.length,value.length);
 const out=()=>{const v=e.value;end();return save(v,v!=value)};
 now={root,kind:'text',field:()=>e,tip:()=>L('Esc сохранит заметку','Esc saves the note'),leave:out,esc:out,enter:out,dir(){},key(k){if(k.code=='Escape'||k.code=='Enter'&&k.ctrlKey){k.preventDefault();return out()}}};e.focus()}

/* the form of an event */
const WARN=[-1,0,5,10,30,60,1440],WARN_DAY=[-1,0,1440];
const DAY=86400e3,noon=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate(),12);
function event({p,ev,save,drop}){
 const root=zero(p);el(root,`left:-960px;top:-540px;width:3840px;height:2160px;background:var(--h04155ae0);pointer-events:auto`);
 const b=zero(root,'left:330px;top:250px;transform:rotate(-4deg)');slab(b,0,0,1250,660,'var(--paper)',1,20);
 let day=noon(new Date(ev.time*1e3)),all=ev.all,mins=all?600:new Date(ev.time*1e3).getHours()*60+new Date(ev.time*1e3).getMinutes(),warn=ev.warn,at=0,btnAt=0,typed='';
 const title=input(b,'input',`left:70px;top:92px;width:1090px;height:96px;font:inherit;font-size:84px;line-height:96px;padding:0;color:${NAVY};caret-color:${RED}`,'');title.maxLength=200;title.value=ev.title;title.placeholder=L('Что будет?','What will happen?');
 el(b,`left:70px;top:50px;font-size:28px;color:${INK}`,ev.id?L('Событие','Event'):L('Новое событие','New event'),'a sm');const under=el(b,`left:70px;top:192px;width:1090px;height:6px`);
 const names=[[L('День','Day'),'day'],[L('Время','Time'),'time'],[L('Напомнить','Remind'),'warn']],rows=names.map(([n],i)=>{const g=zero(b,`left:${70-i*5}px;top:${228+i*92}px`),bg=el(g,`left:-24px;top:0;width:1140px;height:82px;background:${NAVY};clip-path:polygon(0 0,100% 0,98.5% 100%,1.2% 100%)`),a=el(g,'left:10px;top:26px;font-size:34px;line-height:1',n,'a sm'),v=el(g,'left:330px;top:0;width:740px;text-align:center;font-size:62px;line-height:82px'),
  arrow=(x,t,d)=>{const e=el(g,`left:${x}px;top:0;width:70px;text-align:center;font-size:62px;line-height:96px;pointer-events:auto;cursor:pointer`,t);e.addEventListener('click',()=>{go(i+1);change(d)})};
  arrow(290,'‹',-1);arrow(1040,'›',1);bg.style.pointerEvents='auto';bg.addEventListener('click',()=>go(i+1));return{g,bg,v}});
 const say=w=>w<0?L('не напоминать','no reminder'):all?(w?L('накануне в 9:00','the day before at 9:00'):L('в этот день в 9:00','that day at 9:00')):w==0?L('в момент начала','at the start'):w==60?L('за час','an hour before'):w==1440?L('за день','a day before'):L('за {1} минут','{1} minutes before',w);
 const finish=async()=>{const t=title.value.trim();if(!t){go(0);return L('Напиши, что это за событие','Write what the event is')}
  const d=new Date(day.getFullYear(),day.getMonth(),day.getDate(),all?0:Math.floor(mins/60),all?0:mins%60);return save({id:ev.id||0,title:t,time:Math.round(d/1e3),all,warn},end)};
 let x=60;const acts=[[L('Сохранить','Save'),finish],...(ev.id?[[L('Удалить','Delete'),sure(L('Нажми ещё раз, и событие удалится','Press again to delete the event'),()=>drop(end))]]:[]),[L('Отмена','Cancel'),()=>{end()}]].map(([l,f],i)=>{const o=btn(b,x,536,l,f,'#dff6ff');x+=o.e.offsetWidth+20;o.e.style.pointerEvents='auto';o.e.style.cursor='pointer';o.e.addEventListener('click',()=>{go(4);btnAt=i;draw();X.act(f(performance.now()/1e3))});return o});
 function change(d){typed='';if(at==1)day=new Date(+day+d*DAY),day=noon(day);
  else if(at==2){if(all){all=false;mins=d>0?0:1410}else{const m=d>0?Math.floor(mins/30)*30+30:Math.ceil(mins/30)*30-30;if(m<0||m>1410)all=true;else mins=m}const W=all?WARN_DAY:WARN;if(!W.includes(warn))warn=W[1]}
  else if(at==3){const W=all?WARN_DAY:WARN;warn=W[(Math.max(0,W.indexOf(warn))+d+W.length)%W.length]}
  else if(at==4)btnAt=Math.min(acts.length-1,Math.max(0,btnAt+d));draw()}
 function go(i){at=(i+5)%5;typed='';btnAt=0;at?title.blur():title.focus();draw()}
 // a click puts the cursor into the name without go()
 title.addEventListener('focus',()=>{if(at){at=btnAt=0;typed='';draw()}});
 function draw(){under.style.background=at?'var(--h9fe6ff)':RED;rows.forEach((r,i)=>{const on=at==i+1;r.bg.style.opacity=on?1:0;r.g.style.color=on?'#fff':NAVY});
  const far=Math.round((noon(day)-noon(new Date))/DAY);rows[0].v.textContent=day.toLocaleDateString(loc(),{weekday:'short',day:'numeric',month:'long',...(day.getFullYear()!=new Date().getFullYear()?{year:'numeric'}:{})})+(far==0?' · '+L('сегодня','today'):far==1?' · '+L('завтра','tomorrow'):'');
  rows[1].v.textContent=typed?(typed+'––––').slice(0,4).replace(/^(..)/,'$1:'):all?L('весь день','all day'):hm(new Date(2027,0,1,Math.floor(mins/60),mins%60));rows[2].v.textContent=say(warn);
  acts.forEach((a,i)=>a.look(at==4&&i==btnAt||at!=4&&!i))}
 const enter=()=>at==4?acts[btnAt].run(performance.now()/1e3):finish();
 now={root,kind:'event',field:()=>at?null:title,write(){if(at)go(0)},tip:()=>at==2?L('← → время, или набери цифры','← → the time, or type the digits'):at==0?L('Enter сохранит   ↓ день и время','Enter saves   ↓ day and time'):L('← → меняют значение','← → change the value'),leave(){end()},esc(){end()},enter,
  dir(dx,dy){if(dy)go(at+dy);else if(at)change(dx)},
  key(k){const c=k.code;if(c=='Escape'){k.preventDefault();end();return}if(c=='Enter'||c=='NumpadEnter'){k.preventDefault();if(!k.repeat)return enter();return}
   if(c=='ArrowDown'||c=='ArrowUp'||c=='Tab'){k.preventDefault();go(at+(c=='ArrowUp'||c=='Tab'&&k.shiftKey?-1:1));return}
   if(!at)return;
   // letters on any other row are meant for the name: the key goes on into the field
   const digit=/^\d$/.test(k.key),ctrl=k.ctrlKey||k.metaKey;if(ctrl?c=='KeyV':k.key.length==1&&k.key!=' '&&!(at==2&&digit)){go(0);return}
   k.preventDefault();if(c=='ArrowLeft')change(-1);else if(c=='ArrowRight')change(1);
   else if(at==2&&digit){typed+=k.key;if(typed.length==4){const h=+typed.slice(0,2),m=+typed.slice(2);typed='';if(h<24&&m<60){all=false;mins=h*60+m;if(!WARN.includes(warn))warn=0}else{draw();return L('Такого времени нет','There is no such time')}}draw()}
   else if(at==2&&c=='Backspace'){typed=typed.slice(0,-1);draw()}}};
 go(0)}

return{text,event,hold,get on(){return!!now},get kind(){return now?.kind},tip:()=>now.tip(),
 leave(){return now?.leave()},esc(){return now?.esc()},enter(){return now?.enter()},dir(...a){return now?.dir(...a)},
 // keys of the browser (reload, print, search) stay off; the keys of writing work as everywhere
 key(k){if(k.isComposing||k.keyCode==229){now.write?.();return}if(/^F\d/.test(k.code)||k.altKey&&!k.ctrlKey||k.ctrlKey&&!k.altKey&&!/^(Key[ACVXZY]|Arrow|Backspace|Delete|Home|End|Enter)/.test(k.code)){k.preventDefault();return}return now.key(k)},
 drop(){end()}}}
