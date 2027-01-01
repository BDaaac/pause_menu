// NOTES: a list of notes and a sheet of paper. They are kept on this computer.
import {L} from './lang.js';
export function init(X,K){
const {el,NAVY,RED,pr,outX,IT}=X,{mk,put,box,slab,zero,cut,lines,show,reg,rows,roll,row,fit,sure,ago,E,edit}=K,INK='var(--h0b3f9c)',PALE='var(--hcdf4ff)';
const SW=840,SH=640,PAPER=`left:60px;top:66px;width:${SW-120}px;height:${SH-130}px;font-size:36px;line-height:46px`;
let list=[],u=null;
const head=n=>n.text.split('\n').map(x=>x.trim()).find(Boolean)||L('Пустая заметка','Empty note');
function build(data){list=data.notes||[];const n=list.length+1,s=mk('notes',{dep:.2,moon:[.9,.9,-1]});
 IT.find(i=>i[0]=='NOTES')[2]=list.length?head(list[0]):L('Пока пусто','Empty so far');
 put(s,null,'left:70px;top:88px;font-size:280px;letter-spacing:-.03em','NOTES',{x:-1100,r:-5});
 const it=rows(s,n,i=>({x:-900,d:.08+Math.min(i,6)*.05}),(i,g,on)=>{const x=list[i-1];if(on)slab(g,-34,-20,760,134,'var(--paper)',1);
  if(!x){fit(el(g,`left:0;top:22px;font-size:${on?84:72}px;color:${on?RED:'#fff'}`,'+ '+L('Новая заметка','New note')),660);return}
  cut(g,`left:0;top:${on?6:10}px;font-size:${on?72:60}px;line-height:.95;color:${on?NAVY:'#fff'}`,670,E(head(x)));el(g,`left:2px;top:${on?76:68}px;font-size:26px;color:${on?(x.pin?RED:INK):PALE}`,(x.pin?L('закреплена · ','pinned · '):'')+ago(x.time),'a sm')});
 const b=box(s,'left:985px;top:225px;z-index:3',{x:1100,r:-4,d:.16});slab(b,0,0,SW,SH,'var(--paper)',1,20);
 const pages=Array.from({length:n},(_,i)=>{const x=list[i-1],p=zero(b),t=x?lines(p,PAPER+`;color:${NAVY}`,SW-120,11,E(x.text).replace(/\r?\n/g,'<br>'),'a sm'):lines(p,PAPER+`;color:${INK};opacity:.7`,SW-120,3,L('Enter, и можно писать. Заметка сохранится сама.','Press Enter and write. The note saves itself.'),'a sm');t.style.lineHeight='46px';
  const change=f=>async()=>{const r=await f();if(r.ok)await X.reload('notes');return r.note};
  const acts=row(zero(p,`left:-100px;top:${SH+44}px`),x?[[L('Открыть','Open'),()=>write(x,p,t)],[L('Скопировать','Copy'),()=>X.do('note',x.id,1)],[x.pin?L('Открепить','Unpin'):L('Закрепить','Pin'),async()=>{const r=await X.raw('note',x.id,3);if(r.ok)await again(x.id);return r.note}],[L('Удалить','Delete'),sure(L('Нажми ещё раз, и заметка удалится','Press again to delete the note'),change(()=>X.raw('note',x.id,2)))]]:[[L('Написать','Write'),()=>write(null,p,t)]]);return{p,acts}});
 u={pages};
 reg('notes',{n,keep:1,actAxis:'x',direct:1,items:it,acts:i=>pages[i].acts,place(i,v,k){const r=roll(i,v,n,6,156,104);return{x:130-11*r.y/104,y:390+r.y+16*k,r:-5,op:r.op}},
  frame(v,q,t){const p=q.lk<0?1:outX(pr(t,q.lk,.3));pages.forEach((x,i)=>{show(x.p,i==q.sel);x.p.style.opacity=p})}})}
// after a change the same note stays chosen, wherever it has moved
async function again(id){await X.reload('notes');const i=list.findIndex(n=>n.id==id)+1,q=X.N.notes.st;q.sel=q.from=i}
function write(x,p,t){show(p,true);t.style.display='none'; // the page of a note chosen this very moment may still be hidden, and a hidden field gets no keys
 edit.text({p,css:PAPER,value:x?.text||'',save:async(v,changed)=>{t.style.display='-webkit-box';if(!changed)return;if(!v.trim())return x?L('Пустую заметку не сохраняю, прежний текст на месте','An empty note is not saved, the old text stays'):undefined;
  const r=await X.put('note',{id:x?.id||0,text:v});if(!r.ok)return r.note;await again(r.id);return L('Сохранено','Saved')}})}
return{build}}
