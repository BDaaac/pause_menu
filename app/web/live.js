// Live mode: real screenshot and windows, keyboard, mouse and gamepad.
import {L} from './lang.js';
import {hm,view as looks,wear,fonts} from './look.js';
await import('./main.js');
const {T,U,wm,sc,cam,ren,ui,M,S,menu,IT,its,capB,clock,mix,pr,cl,outX,io,back,setSlabs,TD,TR,cur}=X;
const {screen,hide,ORDER,hint,mus,edit}=SCR;
const stat=document.getElementById('stat'),bg=sc.children[0];
wm.forEach(m=>m.visible=false);cur.remove();
its.forEach(e=>{e.style.cursor='pointer';e.style.pointerEvents='auto'});M.querySelectorAll('div').forEach(e=>{if(!its.includes(e))e.style.pointerEvents='none'});
const tag=X.el(ui,'translate:-100% 0;top:1020px;font-size:22px;color:#fff;background:var(--h04155a);padding:2px 14px;line-height:30px;white-space:pre','','a sm');ui.insertBefore(tag,TR);
let nT=0,tip='';const note=s=>{if(!s)return;nT=performance.now()+2600;tag.textContent=s;tag.style.background='var(--red)'},calm=()=>{const s=view?SCR.tip(view):L('Tab скопированное','Tab copied things');if(performance.now()>nT&&(nT>=0||tip!=s)){nT=-1;tag.textContent=tip=s;tag.style.background='var(--h04155a)'}};
// an action in Windows. raw answers {note, ok, close}; do answers with a note to show, or 'close'
X.raw=async(what,i=0,a=0)=>{try{return await(await fetch(`do/${what}?i=${i}&a=${a}`,{method:'POST'})).json()}catch{return{note:L('Не получилось, попробуй ещё раз','That did not work, try again')}}};
// saves something written by the person
X.put=async(what,x)=>{try{return await(await fetch('put/'+what,{method:'POST',body:JSON.stringify(x)})).json()}catch{return{note:L('Не получилось, попробуй ещё раз','That did not work, try again')}}};
X.do=async(...a)=>{const r=await X.raw(...a);return r.close?'close':r.note};
const load=async p=>(await fetch(p)).json();
X.data=()=>load('data');X.reload=async id=>SCR.redo(id,await load('data'));
// another language: every section is drawn again, the person stays where they were
let turning=false;
X.turn=async n=>{if(turning)return;turning=true;try{const o=S0,r=await X.raw('lang',n);if(!r.ok)return r.note;const x=await load('data');if(S0===o){SCR.relang(x);hints();tip=''}return r.note}finally{turning=false}};
// the picture of a window for MAP
X.pic=id=>{const p=planes.find(p=>p.i==id);return p&&{x:p.m.material.uniforms.x.value,rc:p.m.material.uniforms.rc.value,w:p.w,h:p.h}};
let built=false,polled=0;
function poll(p){if(p-polled<1000||!built)return;polled=p;const o=S0;load('load').then(x=>{if(S0===o&&st=='open'){SCR.live(x)}}).catch(()=>{})}

/* key hints for keyboard or pad */
X.hints=()=>{hints();tip=''};
function hints(pad=hints.pad){hints.pad=pad;[...hint.querySelectorAll('b')].forEach((b,i)=>b.textContent=(pad?['A','B','LB RB']:['Enter','Esc','Q E'])[i]);
 const d=hint.style.display;hint.style.display='';let x=34;[...hint.children].forEach(e=>{e.style.left=x+'px';x+=e.offsetWidth+24});hint.style.width=x+24+'px';hint.style.left=1920-x-6+'px';tag.style.left=1920-x-18+'px';hint.style.display=d}

/* fit the 1920x1080 design into any screen */
let asp=16/9,sW=1920,sH=1080,q=1;
function fitUI(){const iw=innerWidth,ih=innerHeight,k=Math.min(iw/1920,ih/1080);ui.style.transform=`translate(${(iw-1920*k)/2}px,${(ih-1080*k)/2}px) scale(${k})`}
addEventListener('resize',fitUI);
function fit(w,h){sW=w;sH=h;asp=w/h;fitUI();cam.aspect=asp;cam.updateProjectionMatrix();quality(1)}
function quality(v){q=v;const w=Math.round(sW*v),h=Math.round(sH*v);ren.setPixelRatio(1);ren.setSize(w,h,false);U.res.value.set(w,h)}

/* depth: the camera follows the mouse or the right stick, so near things move more than far ones */
const look={x:0,y:0,tx:0,ty:0,calm:matchMedia('(prefers-reduced-motion: reduce)'),z:cam.position.z};
addEventListener('mousemove',v=>{look.tx=cl(v.clientX/innerWidth)*2-1;look.ty=cl(v.clientY/innerHeight)*2-1});
document.documentElement.addEventListener('mouseleave',()=>{look.tx=look.ty=0});
function turn(dt){const k=look.calm.matches?0:looks.tilt/50,s=1-Math.exp(-dt/170);look.x+=(look.tx*k-look.x)*s;look.y+=(look.ty*k-look.y)*s}
const far=(e,x,y)=>{const v=`${x.toFixed(2)}px ${y.toFixed(2)}px`;if(e.far!=v)e.style.translate=e.far=v};
// r: 0 on the untouched desktop, 1 under water
function lean(r){const x=look.x*r,y=look.y*r;U.par.value.set(x,-y);cam.position.set(x*140,-y*80,look.z);if(x||y)cam.lookAt(0,0,-1500);else cam.rotation.set(0,0,0);
 const p=view?SCR.D[view]?.e:M,e=view=='status'?S:p;if(!e)return;
 e.style.transform=x||y?`translate(${(-x*12).toFixed(2)}px,${(-y*8).toFixed(2)}px) perspective(2400px) rotateX(${(-y*1.3).toFixed(3)}deg) rotateY(${(x*1.9).toFixed(3)}deg)`:'';
 if(view){const h=view=='status'?X.title:SCR.D[view].an[0]?.e;if(h)far(h,x*16,y*10)}else{far(X.cap,-x*16,-y*10);far(clock,x*9,y*6)}}

/* poses for sunk windows, front to back: x,y,z,rx,ry,rz,width */
const POSE=[[600,-20,-240,-.35,-.5,.2,800],[260,-330,-420,.5,.3,.42,520],[330,320,-760,.4,.45,-.35,760],[760,-380,-560,-.3,-.55,-.3,560],[900,330,-900,.35,-.4,.3,760],[90,150,-1000,.2,.6,.5,520],[560,-520,-1100,-.4,.2,-.2,600]];
let shotTex=null,planes=[],S0=null,st='idle',raf=0,tO=0,tC=0,wantClose=false,sel=0,from=0,lk=-9,view=null,vT=0,sw=null,m={},ft=[],last=0,clockT='';
const tex=(buf,w,h,mip)=>{const t=new T.DataTexture(new Uint8Array(buf),w,h,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=mip?T.LinearMipmapLinearFilter:T.LinearFilter;t.generateMipmaps=!!mip;t.anisotropy=8;t.needsUpdate=true;return t};
const get=async p=>{const r=await fetch(p);if(r.status!=200)return null;const [w,h]=r.headers.get('X-Size').split('x').map(Number);return{b:await r.arrayBuffer(),w,h}};
function drop(){planes.forEach(p=>{sc.remove(p.m);p.m.geometry.dispose();p.m.material.dispose();p.own?.dispose()});planes=[];shotTex?.dispose();shotTex=null;U.shot.value=null}

async function open(o){
 S0=o;m={cap:o.capMs};const t0=performance.now();drop();cancelAnimationFrame(raf);
 built=false;const make=x=>{if(S0===o&&!built){SCR.build(x);hints();built=true}},data=load('data').then(async x=>{if(x.view)wear(x.view,U);await Promise.all([fonts(),U.scene.ready]);return built||S0!==o?0:x});
 const s=await get('shot');if(!s||S0!==o)return;
 fit(s.w,s.h);shotTex=tex(s.b,s.w,s.h);U.shot.value=shotTex;U.live.value=1;
 const k=1080/s.h;
 o.wins.forEach((w,i)=>{const r=w.rect,rw=r.R-r.L,rh=r.B-r.T,mt=wm[0].material.clone(),u=mt.uniforms;
  for(const n of ['t','line','tilt','frz','light','hue','night','live','shot','dep','moon','res'])u[n]=U[n];
  u.x={value:shotTex};u.fog={value:0};u.bl={value:0};u.uw={value:1};u.rc={value:new T.Vector4(r.L/s.w,1-r.B/s.h,rw/s.w,rh/s.h)};
  const mesh=new T.Mesh(new T.PlaneGeometry(rw*k,rh*k),mt);mesh.renderOrder=o.wins.length-i;sc.add(mesh);
  const e=POSE[i%7],p={m:mesh,i,w:rw,h:rh,s:[((r.L+r.R)/2-s.w/2)*k,(s.h/2-(r.T+r.B)/2)*k],e,sc:Math.min(1.1,e[6]/(rw*k),620/(rh*k))};planes.push(p);
  get('win/'+w.id).then(g=>{if(!g||S0!==o||!planes.includes(p))return;p.own=tex(g.b,g.w,g.h,1);u.x.value=p.own;u.rc.value.set(0,0,1,1)}).catch(()=>{})});
 sel=from=0;lk=-9;view=null;sw=null;mus.reset();grab=null;wantClose=false;nT=0;tip='';
 // the data usually arrives before the picture; if not, the menu opens without waiting for it
 const early=await Promise.race([data,new Promise(r=>setTimeout(r,200))]);if(S0!==o)return;if(early)make(early);else data.then(x=>x&&make(x)).catch(()=>make({}));
 st='ready';
 clockT=hm(new Date).replace(/^(\D*?)\s*(\d+:\d+)\s*(.*)$/,(_,a,t,b)=>t+(a||b?`<span style="font-size:.34em;letter-spacing:0"> ${a||b}</span>`:''));clock.firstChild.innerHTML=clockT;
 hide();[M,S,tag].forEach(e=>e.style.display='none');setSlabs(-1);hints(false);
 pose(0);look.x=look.y=0;lean(0);gl(-.35,0,0);ren.render(sc,cam);m.prep=Math.round(performance.now()-t0);
 // two frames later the frozen picture is really on the (hidden) window
 requestAnimationFrame(()=>requestAnimationFrame(()=>say('shown:'+o.id)));
}
function shown(ms){if(st!='ready')return;m.open=ms;st='open';tO=last=performance.now();ft=[];raf=requestAnimationFrame(loop)}
function close(){if(st=='open'){edit.leave();wantClose=true}}
function gl(line,tilt,frz){U.line.value=line;U.tilt.value=tilt;U.frz.value=frz;U.light.value=U.night.value=U.dep.value=0;U.moon.value.set(.815,.80,.235)}
function pose(kf,t=0){planes.forEach(p=>{const k=typeof kf=='function'?kf(p.i):kf,e=p.e,f=t*.55+p.i*1.7,g=mix(1,p.sc,k);p.m.visible=true;
 p.m.position.set(mix(p.s[0],e[0]*Math.min(1.25,asp/(16/9)),k)+k*14*Math.sin(f),mix(p.s[1],e[1],k)+k*18*Math.cos(f*.8),e[2]*k);p.m.rotation.set(e[3]*k+k*.05*Math.sin(f*.7),e[4]*k+k*.07*Math.cos(f*.6),e[5]*k+k*.03*Math.sin(f*.5));p.m.scale.setScalar(g);
 p.m.material.uniforms.fog.value=k*cl(-e[2]/1500,0,.6);p.m.material.uniforms.bl.value=p.own?k*cl((-e[2]-300)/400,0,1.6):0})}

function drawMenu(t){hide();S.style.display='none';tag.style.display='none';
 U.t.value=t;gl(mix(-.35,1.35,io(pr(t,.12,1.05))),.42*Math.sin(Math.PI*io(pr(t,.12,1.05))),outX(pr(t,0,.22)));
 pose(i=>io(pr(t,.35+i*.05,1.6)),t);lean(io(pr(t,.35,1.6)));
 const on=t>.7;M.style.display=on?'':'none';hint.style.display=t>1.3?'':'none';
 if(on){const tm=t+.75;menu(tm,mix(from,sel,back(pr(t,lk,.24))),sel,lk<0?-9:lk+.75)}
 if(t>1.3){calm();tag.style.display=''}
 ren.render(sc,cam)}
function drawView(id,t){planes.forEach(p=>p.m.visible=false);lean(1);window.WT=t;const v=t-vT;
 screen(id,v,t);wm.forEach(w=>w.visible=false);calm();tag.style.display='';M.style.display='none'}
function go(id){ // slab transition to a section, or null for the menu
 if(st!='open'||sw||now()<1||!built)return;if(id){SCR.arrive(id);nT=0}sw={to:id,at:now(),dir:id?1:-1,cut:false}}
const now=()=>(performance.now()-tO)/1000;

function loop(p){
 const t=(p-tO)/1000,dt=p-last;last=p;if(t<0){raf=requestAnimationFrame(loop);return}
 if(dt>0&&t>.15){ft.push(dt);if(ft.length>90)ft.shift();
  // too slow for this GPU: lower the water resolution, text stays sharp
  if(st=='open'&&t>1.2&&ft.length>=24&&q>.45){const a=ft.reduce((x,y)=>x+y)/ft.length;if(a>21){quality(q*.75);ft=[]}}}
 turn(dt);if(st=='open'){
  pad();SCR.clock(t);poll(p);capB.style.display=IT[sel][2]?'':'none';clock.style.display=looks.clock==2?'none':'';
  if(wantClose&&t>1&&!sw){wantClose=false;st='closing';tC=p;m.view=view}
  else{
   if(sw){const s=t-sw.at;if(!sw.cut&&s>=TD/2){sw.cut=true;view=sw.to;vT=t}if(s>TD+.1)sw=null}
   view?drawView(view,t):drawMenu(t);sw?setSlabs(t-sw.at,sw.dir):setSlabs(-1)}
 }
 if(st=='closing'){
  const c=(p-tC)/1000;U.t.value=t;hide();tag.style.display='none';
  // from a section the slabs cover the cut back to the water
  const c0=m.view?TD/2:0,d=c-c0;
  if(d<0){drawView(m.view,t);setSlabs(c,-1)}
  else{if(q<1&&d>.1)quality(1);S.style.display='none';
   if(!m.view&&d<.22){M.style.display='';ui.style.opacity=1-d/.22}else{M.style.display='none';ui.style.opacity=1}
   const k=io(pr(d,.05,.85)),l=io(pr(d,.2,.85));gl(mix(1.35,-.35,l),-.42*Math.sin(Math.PI*l),1-pr(d,.98,.14));pose(1-k,t);lean(1-k);ren.render(sc,cam);setSlabs(m.view?c:-1,-1);
   if(d>1.16){gl(-.35,0,0);pose(0);lean(0);ren.render(sc,cam);ui.style.opacity=1;st='idle';stat.style.display='none';
    requestAnimationFrame(()=>requestAnimationFrame(()=>{say('closed');setTimeout(()=>{if(st=='idle')drop()},300)}));return}}
 }
 if(ft.length>10&&(!loop.s||p-loop.s>400)){loop.s=p;const a=ft.reduce((x,y)=>x+y)/ft.length,w=Math.max(...ft);
  stat.style.display=showStat?'block':'none';stat.textContent=L(`${Math.round(1000/a)} FPS, худший кадр ${w.toFixed(0)} мс\nОт клавиши до меню: ${m.open} мс (снимок ${m.cap}, подготовка ${m.prep})\n${sW}×${sH}, качество воды ${Math.round(q*100)}%, окон ${planes.length}, скопировано ${planes.filter(p=>p.own).length}\n${gpu}\nF3 скрыть`,`${Math.round(1000/a)} FPS, worst frame ${w.toFixed(0)} ms\nFrom key to menu: ${m.open} ms (screenshot ${m.cap}, preparation ${m.prep})\n${sW}×${sH}, water quality ${Math.round(q*100)}%, windows ${planes.length}, copied ${planes.filter(p=>p.own).length}\n${gpu}\nF3 hides this`)}
 raf=requestAnimationFrame(loop)}
let showStat=false;const gpu=(()=>{const g=ren.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL).replace(/^ANGLE \([^,]*, ?/,'').replace(/ ?\(0x.*| Direct3D.*/,''):''})();

/* input */
function move(n,abs){if(st!='open'||view||sw)return;const t=now();if(t<.9)return;const to=abs?n:(sel+n+ORDER.length)%ORDER.length;if(to==sel)return;from=mix(from,sel,back(pr(t,lk,.24)));sel=to;lk=t}
// inside a section input works as soon as the slabs have covered the change
const busy=()=>st!='open'||(sw&&!sw.cut),act=async r=>{r=await r;if(st!='open')return;if(r=='close')close();else if(r=='menu')go(null);else note(r)};
// the next keys go to grab(event) until it returns true
let grab=null;X.grab=f=>grab=f;
X.act=act;const enter=()=>{if(busy())return;if(edit.on)return act(edit.enter());if(view)return act(SCR.enter(view,now()));if(sw)return;const id=ORDER[sel];id=='return'?close():go(id)};
const esc=()=>{if(busy())return;if(edit.on)return act(edit.esc());if(grab){grab(null);grab=null;return}if(view){if(!SCR.esc(view,now()))go(null)}else close()};
const dir=(dx,dy,rep)=>{if(busy())return;if(edit.on)return act(edit.dir(dx,dy));if(view)act(SCR.dir(view,dx,dy,now()));else if(dy)move(dy);else if(dx>0&&!rep)enter()};
// Tab: the next shelf of INVENTORY; from the main screen straight to what was copied
const shelf=()=>{if(busy()||grab||edit.on)return;if(view=='inventory')SCR.shelf(1);else if(view=='system')SCR.page();else if(!view&&now()>.9&&!sw&&built){SCR.shelf(0);sel=from=ORDER.indexOf('inventory');go('inventory')}};
const tab=d=>{if(!view||sw||edit.on)return;const i=(ORDER.indexOf(view)+d+ORDER.length)%ORDER.length;sel=from=i;go(ORDER[i])};
const ARR={ArrowDown:[0,1],KeyS:[0,1],ArrowUp:[0,-1],KeyW:[0,-1],ArrowRight:[1,0],KeyD:[1,0],ArrowLeft:[-1,0],KeyA:[-1,0]};
addEventListener('keydown',e=>{const k=e.code;if(edit.on){if(busy())e.preventDefault();else act(edit.key(e));return}if(grab){e.preventDefault();if(st=='open'&&!e.repeat&&grab(e))grab=null;return}if(e.altKey&&k!='Space')return;
 if(k=='F3'){showStat=!showStat;stat.style.display=showStat?'block':'none'}
 else if(ARR[k])dir(...ARR[k],e.repeat);
 else if(k=='Enter'){if(!e.repeat)enter()}
 else if(k=='Escape'||k=='Backspace'){if(!e.repeat)esc()}
 else if(k=='Tab')e.repeat||shelf();else if(k=='Space'){if((!view||view=='music')&&!e.repeat&&!busy()&&mus.track)act(mus.run(1))}
 else if(k=='KeyE'||k=='PageDown')tab(1);else if(k=='KeyQ'||k=='PageUp')tab(-1);
 hints(false);e.preventDefault()});
let wh=0;addEventListener('wheel',e=>{const t=performance.now(),d=Math.sign(e.deltaY);if(t-wh<90||e.ctrlKey||!d||edit.on)return;wh=t;if(!view)move(d);else if(!busy())SCR.wheel(view,d,now())},{passive:true});
let mx=-1,my=-1;const still=v=>{if(v.screenX==mx&&v.screenY==my)return true;mx=v.screenX;my=v.screenY;return false};
its.forEach((e,i)=>{e.addEventListener('mousemove',v=>{if(!still(v))move(i,1)});e.addEventListener('click',()=>{if(sel==i)enter();else move(i,1)})});
// in a section: hover selects, a click on the selected item goes deeper, a click on an action runs it
SCR.point=(id,kind,i,ev,v)=>{if(view!=id||busy()||edit.on)return;const t=now(),q=SCR.N[id].st,own=SCR.N[id].point;
 if(own){if(ev!='move'||!still(v))act(own(kind,i,ev,t));return}
 if(ev=='move'){if(!still(v))kind=='act'?SCR.focusAct(id,i,t):SCR.focus(id,i,t)}
 else if(kind=='act'){SCR.focusAct(id,i,t);enter()}else if(q.sel==i&&!q.lvl)enter();else SCR.focus(id,i,t)};
addEventListener('contextmenu',e=>{e.preventDefault();if(!edit.on)esc()});
let pb={},pr0=0;function pad(){const g=[...navigator.getGamepads()].find(x=>x&&x.connected);if(!g)return;const t=performance.now(),x=g.axes[0]||0,y=g.axes[1]||0,B=i=>!!g.buttons[i]?.pressed,v=Math.abs(y)>=Math.abs(x);
 const b={a:B(0),b:B(1),l:B(4),r:B(5),s:B(9),y:B(3),u:B(12)||v&&y<-.55,d:B(13)||v&&y>.55,w:B(14)||!v&&x<-.55,e:B(15)||!v&&x>.55};
 const rx=g.axes[2]||0,ry=g.axes[3]||0;if(Math.hypot(rx,ry)>.16){look.tx=rx;look.ty=ry;pad.look=1}else if(pad.look){look.tx=look.ty=pad.look=0}
 const hit=k=>b[k]&&!pb[k];if(Object.values(b).some(Boolean)&&!pad.on){pad.on=1;hints(true)}
 if(hit('a'))enter();if(hit('b'))esc();if(hit('s'))close();if(hit('y'))shelf();if(hit('l'))tab(-1);if(hit('r'))tab(1);
 for(const [k,dx,dy] of [['u',0,-1],['d',0,1],['w',-1,0],['e',1,0]])if(hit(k)){dir(dx,dy);pr0=t+380}else if(b[k]&&t>pr0){dir(dx,dy,true);pr0=t+130}
 pb=b}

window.live={open:o=>open(o).catch(e=>say('error:'+e.message)),shown,close,get state(){const n=view&&SCR.N[view].st;return{st,view,sel,q,moving:!!sw,item:n?n.sel:-1,lvl:n?n.lvl:0,act:n?n.act:0,edit:edit.kind||'',note:nT>0?tag.textContent:'',t:st=='open'?now():0,own:planes.filter(p=>p.own).length}}};
// warm up: compile every shader before the first real use
hide();M.style.display=S.style.display=tag.style.display='none';setSlabs(-1);
for(const id of ORDER)screen(id,2,2);hide();[M,S,tag].forEach(e=>e.style.display='none');wm.forEach(w=>w.visible=true);ren.render(sc,cam);wm.forEach(w=>w.visible=false);
say('ready');
