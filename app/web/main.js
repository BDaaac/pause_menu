import * as T from 'three';
import {L,lang} from './lang.js';
import * as look from './look.js';
// The places that themes bring with them, in the order of THEMES: the first is SCENE 1, the sea is 0.
// SCENE is a define: the shader of a place is compiled only when its theme is chosen, so the sea starts as fast as before.
const PLACES=look.THEMES.map(x=>x[4]).filter(Boolean),each=f=>PLACES.map((s,i)=>`\n#if SCENE==${i+1}\n${f(s)}\n#endif\n`).join('');
const W=1920,H=1080,Q=new URLSearchParams(location.search);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k;
const pr=(t,a,d)=>cl((t-a)/d);
const outX=x=>x>=1?1:1-Math.pow(2,-10*x), io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const back=x=>{const c=1.5;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
await Promise.all(['900 italic 40px "Sofia Sans Extra Condensed"','900 40px "Sofia Sans Extra Condensed"','700 40px "Sofia Sans Extra Condensed"','600 20px "Sofia Sans"','400 20px "Sofia Sans"'].map(f=>document.fonts.load(f,'Aя1')));

/* ---------- mock desktop windows ---------- */
const F=(s,w=400)=>`${w} ${s}px "Sofia Sans"`;
function win(w,h,title,dark,body){const S=1.5,c=document.createElement('canvas');c.width=w*S;c.height=h*S;const g=c.getContext('2d');g.scale(S,S);
 g.beginPath();g.roundRect(1,1,w-2,h-2,10);g.clip();g.fillStyle=dark?'#1c1f27':'#fbfbfc';g.fillRect(0,0,w,h);
 g.fillStyle=dark?'#272b35':'#e9edf3';g.fillRect(0,0,w,38);g.fillStyle=dark?'#cfd5e2':'#333a48';g.font=F(15,600);g.fillText(title,16,25);
 g.strokeStyle=g.fillStyle;g.lineWidth=1.3;g.beginPath();g.moveTo(w-112,19);g.lineTo(w-101,19);g.rect(w-72,14,10,10);g.moveTo(w-32,14);g.lineTo(w-22,24);g.moveTo(w-22,14);g.lineTo(w-32,24);g.stroke();
 body(g,w,h);return c}
const bar=(g,x,y,w,h,c,r=3)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
const wins=[
 {w:900,h:600,c:win(900,600,'render.rs',1,(g,w,h)=>{g.fillStyle='#15181f';g.fillRect(0,38,190,h);for(let i=0;i<13;i++)bar(g,20+(i%4?16:0),62+i*30,70+R()*70,9,i==5?'#6fd3ff':'#4c556a');
   const C=['#6fd3ff','#c5a5ff','#ffd28a','#8fe3b0','#c8d0e0'];for(let i=0;i<24;i++){let x=250+[0,26,52,52,26][i%5];g.fillStyle='#4c556a';g.font=F(13);g.fillText(i+1,212,68+i*22);for(let k=0;k<2+R()*4;k++){const l=30+R()*110;bar(g,x,58+i*22,l,9,C[R()*5|0]);x+=l+10}}}),
  s:[-330,60,0,0,0,0],e:[570,-30,-300,-.35,-.5,.2]},
 {w:760,h:520,c:win(760,520,'Отчёт.docx',0,(g,w,h)=>{g.fillStyle='#dfe4ec';g.fillRect(0,38,w,h);g.fillStyle='#fff';g.fillRect(130,66,500,h);g.fillStyle='#1b2333';g.font=F(30,600);g.fillText('Итоги квартала',180,130);for(let i=0;i<4;i++)bar(g,180,156+i*22,i==3?240:400,8,'#c3cad6');[90,140,110,190,230].forEach((v,i)=>bar(g,190+i*78,h-20-v,50,v,i==4?'#1f5eff':'#a9c2ff'))}),
  s:[330,130,2,0,0,0],e:[330,330,-800,.4,.45,-.35]},
 {w:560,h:420,c:win(560,420,'Загрузки',0,(g,w,h)=>{for(let i=0;i<8;i++){const x=34+(i%4)*130,y=70+(i/4|0)*160;bar(g,x,y,84,66,['#ffcf5c','#7db7ff','#ffcf5c','#9be0c0'][i%4],8);bar(g,x+8,y+82,68,8,'#b9c1cf')}}),
  s:[590,-190,4,0,0,0],e:[230,-330,-420,.5,.3,.42]},
 {w:460,h:560,c:win(460,560,'Чат',1,(g)=>{[[0,240],[0,170],[1,210],[0,280],[1,150],[1,250]].forEach(([m,l],i)=>{bar(g,m?430-l:30,62+i*76,l,54,m?'#1f6bff':'#333947',14);bar(g,(m?430-l:30)+18,82+i*76,l-60,7,'#ffffffaa');bar(g,(m?430-l:30)+18,96+i*76,l-100,7,'#ffffff66')})}),
  s:[-640,-120,6,0,0,0],e:[700,-330,60,-.3,-.55,-.3]},
 {w:520,h:200,c:win(520,200,'Плеер',1,(g)=>{const q=g.createLinearGradient(20,60,140,180);q.addColorStop(0,'#ff8a5c');q.addColorStop(1,'#7a3cff');bar(g,24,58,118,118,q,8);bar(g,170,74,190,14,'#fff');bar(g,170,100,120,9,'#7d879c');bar(g,170,150,310,6,'#3b4252');bar(g,170,150,130,6,'#fff')}),
  s:[110,-300,8,0,0,0],e:[130,170,-900,.2,.6,.5]},
 {w:1920,h:56,bar:1,c:(()=>{const c=document.createElement('canvas');c.width=1920;c.height=56;const g=c.getContext('2d');g.fillStyle='#e8eef7';g.fillRect(0,0,1920,56);['#1f6bff','#ffcf5c','#1c1f27','#28b487','#ff6b4a','#7a3cff'].forEach((k,i)=>bar(g,790+i*56,12,32,32,k,8));g.fillStyle='#1b2333';g.font=F(16,600);g.fillText('23:47',1845,35);return c})(),
  s:[0,-512,10,0,0,0],e:[200,-980,-300,.3,.1,-.12]}];

/* ---------- GL ---------- */
const ren=new T.WebGLRenderer({canvas:document.getElementById('gl'),antialias:true,preserveDrawingBuffer:true});
const DPR=devicePixelRatio;ren.setPixelRatio(DPR);ren.setSize(W,H,false);ren.outputColorSpace=T.LinearSRGBColorSpace;
const U={scene:{value:0,set(n){sc.traverse(o=>{const m=o.material;if(m?.isShaderMaterial){m.defines={...m.defines,SCENE:n};m.needsUpdate=true}});
 // the pictures of the place, up to three; they are let go with the theme
 const art=PLACES[n-1]?.art||[];this.ready=Promise.all([0,1,2].map(async i=>{const a=U['art'+i];a.value?.dispose();a.value=null;if(!art[i])return;
  const x=await new T.TextureLoader().loadAsync(art[i]).catch(()=>null);if(U.scene.value!=n)return x?.dispose();if(x){x.anisotropy=4;ren.initTexture(x);a.value=x}}))}},art0:{value:null},art1:{value:null},art2:{value:null},t:{value:0},line:{value:-.3},tilt:{value:0},frz:{value:0},light:{value:0},hue:{value:new T.Matrix3()},night:{value:0},live:{value:0},shot:{value:null},dep:{value:0},moon:{value:new T.Vector3(.72,.72,.2)},par:{value:new T.Vector2()},res:{value:new T.Vector2(W*DPR,H*DPR)}};
const COM=`uniform float t,line,tilt,frz,light,night,dep,live;uniform sampler2D shot,art0,art1,art2;uniform vec2 res,par;uniform vec3 moon;uniform mat3 hue;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// integer corners: with float ones some GPUs hash a shared corner differently in neighbour cells, which shows as square seams
float hi(ivec2 i){return h21(vec2(i));}
float ns(vec2 p){ivec2 i=ivec2(floor(p));vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hi(i),hi(i+ivec2(1,0)),f.x),mix(hi(i+ivec2(0,1)),hi(i+ivec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
${each(s=>s.scene)}float surf(vec2 u){${each(s=>`return night>.5?9.:line+tilt*(u.x-.5)+${s.id}_edge(u.x);`)}return line+tilt*(u.x-.5)+.018*sin(u.x*9.+t*5.)+.011*sin(u.x*21.-t*7.)+.02*(ns(vec2(u.x*5.,t*2.))-.5);}
float caus(vec2 p){vec2 w=vec2(fb(p*.8+t*.15),fb(p*.8+9.-t*.12));float a=abs(ns(p*1.6+w*2.4+t*.2)-.5),b=abs(ns(p*2.3-w*2.+4.-t*.17)-.5);return pow(1.-min(1.,a*3.2),7.)+.7*pow(1.-min(1.,b*3.2),7.);}`;
const VS=`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({defines:{SCENE:0},uniforms:U,depthTest:false,depthWrite:false,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position,1.);}`,
fragmentShader:COM+`varying vec2 v;
vec3 wall(vec2 u){vec3 c=mix(vec3(.98,.72,.52),vec3(.33,.52,.82),smoothstep(.1,.95,u.y+.1*u.x));
 for(int i=0;i<4;i++){float f=float(i);float h=.62-f*.15+.09*sin(u.x*(2.2+f)+f*2.1)+.05*sin(u.x*(5.-f)+f);c=mix(c,mix(vec3(.93,.60,.50),vec3(.22,.17,.36),f/3.)*(.85+.25*smoothstep(h-.3,h,u.y)),smoothstep(h+.0015,h-.0015,u.y));}return c;}
void main(){vec2 u=v,as=vec2(res.x/res.y,1.);
 vec3 w=live>.5?texture2D(shot,u).rgb:wall(u);float l=dot(w,vec3(.3,.6,.1));w=mix(w,hue*mix(vec3(.02,.09,.3),vec3(.6,.9,1.),l),frz);
 float s=surf(u),d=s-u.y;

 // the picture of the desktop never moves, everything that is far away in the water moves a little with the look
 u+=par*.004;
 vec3 c=w;
${each(s=>`if(d>0.)c=mix(${s.id}_back(u,u.y-dep),vec3(1.),smoothstep(.02,.0,d)*.6);`)}
#if SCENE==0
 // costly parts are computed only where they can be seen
 if(night>0.){vec3 nk=mix(vec3(.03,.13,.42),vec3(.005,.02,.12),smoothstep(.35,1.,u.y));
 vec2 sg=u*as*46.;float sh=h21(floor(sg));nk+=step(.955,sh)*smoothstep(.10+.08*fract(sh*91.),.0,length(fract(sg)-.5))*vec3(.6,.85,1.)*(.6+.4*sin(t*2.+sh*90.));
 vec2 nm=(u-moon.xy)*as;float nr=length(nm);nk+=vec3(.05,.35,.75)*exp(-max(nr-moon.z,0.)*5.)*.8;
 {vec2 mm=nm/max(moon.z,.01);float cr=fb(mm*1.9+vec2(3.3,1.2))+.35*(fb(mm*6.+2.)-.5);nk=mix(nk,mix(vec3(.66,.88,.98),vec3(.95,.995,1.),smoothstep(.30,.62,cr)),smoothstep(moon.z+.0025,moon.z-.0025,nr));}
 w=mix(w,hue*nk,night);}c=w;
 if(d>0.){
  float y=u.y-dep;
  vec3 dk=mix(vec3(.005,.02,.13),vec3(.0,.16,.55),smoothstep(-.1,.75,y));dk=mix(dk,vec3(.03,.50,.90),smoothstep(.55,1.15,y+.18*(u.x-.5)));
  vec3 lt=mix(vec3(.20,.70,.95),vec3(.80,.965,1.),smoothstep(-.05,1.,y+.35*(.5-u.x)));
  vec3 wa=mix(dk,lt,light);
  // caustic net seen in perspective on the ceiling of water
  float pz=1./(1.25-y);vec2 cp=vec2((u.x-.5)*as.x*pz*2.2,pz*3.2);
  float ca=y>.5?caus(cp)*smoothstep(.5,1.,y):0.;wa+=ca*mix(vec3(.12,.5,.7)*.8,vec3(.3),light);
  // god rays
  vec2 o=vec2(moon.x,1.35),q=(u-o)*as;float an=atan(q.x,-q.y);
  float ry=pow(fb(vec2(an*9.,t*.18)),2.)*1.8*pow(ns(vec2(an*26.+3.,t*.3)),1.3);
  wa+=ry*mix(vec3(.10,.55,.95),vec3(.5,.5,.5),light)*smoothstep(-.25,1.,y)*1.1;
  // moon, bent by water
  vec2 m=(u-moon.xy)*as;m.x+=.0022*sin(u.y*85.+t*2.2)*smoothstep(-moon.z,moon.z,-m.y+.05);
  float r=length(m),md=smoothstep(moon.z+.0025,moon.z-.0025,r);
  vec3 mc=vec3(0.);if(md>0.){vec2 mm=m/max(moon.z,.01);float cr=fb(mm*1.9+vec2(3.3,1.2))+.35*(fb(mm*6.+2.)-.5);mc=mix(vec3(.66,.88,.98),vec3(.95,.995,1.),smoothstep(.30,.62,cr));
  for(int i=0;i<16;i++){float f=float(i);vec2 cc=(vec2(h21(vec2(f,2.3)),h21(vec2(f,7.9)))-.5)*1.7;float cq=.025+.075*pow(h21(vec2(f,4.4)),2.),dc=length(mm-cc);mc*=1.-.13*smoothstep(cq,cq*.55,dc);mc+=.07*smoothstep(cq*.35,0.,abs(dc-cq))*smoothstep(-.3,.6,dot(normalize(mm-cc+1e-4),vec2(-.6,-.8)));}
  mc*=mix(vec3(1.),vec3(.62,.86,1.),pow(min(1.,length(mm)),4.));}
  wa+=mix(vec3(.05,.5,.9)*.55,vec3(.0),light)*exp(-max(r-moon.z,0.)*7.)*(1.-night);wa+=night*vec3(.35,.75,.9)*exp(-abs(u.x-moon.x)*9.)*smoothstep(.0,.42,u.y)*pow(ns(vec2(u.x*14.,u.y*60.-t)),2.)*.9;
  wa=mix(wa,mc,md*mix(1.,.55,light)*(1.-night));
  // bubbles
  for(int i=0;i<3;i++){float f=float(i),sc=7.+f*6.;vec2 g=(u+par*(.020-.006*f))*as*sc+vec2(f*3.7,-t*(1.1+f*.5));vec2 id=floor(g);float k=h21(id+f*17.);if(k>.80){vec2 e=fract(g)-.5-vec2(.25*sin(t*2.+k*40.),(h21(id+3.)-.5)*.5);float rr=.03+.10*h21(id+9.),dd=length(e);
    float ring=smoothstep(rr,rr-.02,dd)*(.25+.75*smoothstep(rr*.45,rr,dd));wa+=ring*mix(vec3(.35,.75,.95),vec3(.45),light)*.55;}}
  c=max(hue*wa,0.);
  c=mix(c,hue*vec3(.45,.92,1.),smoothstep(.05,.0,d)*.8);
 }
#endif
 c=mix(c,vec3(1.),smoothstep(.006,.003,abs(d)));
 gl_FragColor=vec4(c+(h21(gl_FragCoord.xy)-.5)/200.,1.);}`}));
bg.frustumCulled=false;bg.renderOrder=-1;
const sc=new T.Scene();sc.add(bg);
const fov=40,cam=new T.PerspectiveCamera(fov,W/H,10,8000);cam.position.z=H/2/Math.tan(fov/2*Math.PI/180);
const wm=wins.map(o=>{const x=new T.CanvasTexture(o.c);x.anisotropy=8;x.generateMipmaps=true;x.minFilter=T.LinearMipmapLinearFilter;
 const m=new T.Mesh(new T.PlaneGeometry(o.w,o.h),new T.ShaderMaterial({defines:{SCENE:0},transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{...U,x:{value:x},fog:{value:0},bl:{value:0},op:{value:1},uw:{value:0},rc:{value:new T.Vector4(0,0,1,1)}},vertexShader:VS,
 fragmentShader:COM+`uniform sampler2D x;uniform float fog,bl,op,uw;uniform vec4 rc;varying vec2 v;void main(){vec4 a=texture2D(x,rc.xy+v*rc.zw,bl);vec2 u=gl_FragCoord.xy/res;if(a.a<.01||(uw>.5&&surf(u)<=u.y))discard;vec3 c=a.rgb;float l=dot(c,vec3(.3,.6,.1));
 vec3 ic=mix(vec3(.03,.1,.32),vec3(.72,.94,1.),l);c=mix(c,hue*ic,frz);
 float d=surf(u)-u.y;${each(s=>s.scene.includes(s.id+'_uv(')?`a.rgb=mix(a.rgb,textureLod(x,rc.xy+${s.id}_uv(v,rc.zw*vec2(textureSize(x,0)))*rc.zw,2.).rgb,step(0.,d));l=dot(a.rgb,vec3(.3,.6,.1));`:'')}vec3 wc=mix(vec3(.01,.07,.34),vec3(.55,.93,1.),pow(l,1.15));wc+=caus(v*vec2(2.6,1.8)+fog)*.45*vec3(.4,.85,1.);wc*=mix(.75,1.12,u.y);
 vec2 e=min(v,1.-v);wc+=smoothstep(.012,.0,min(e.x,e.y))*vec3(.3,.6,.7);
 wc=max(hue*mix(wc,vec3(.01,.22,.62),fog),0.);${each(s=>`wc=${s.id}_glass(a.rgb,l,v,fog);`)}c=mix(c,wc,smoothstep(0.,.03,d));gl_FragColor=vec4(c,a.a*op);}`}));sc.add(m);return m});

/* ---------- UI helpers ---------- */
const ui=document.getElementById('ui');
const el=(p,css,html='',cls='a')=>{const e=document.createElement('div');e.className=cls;e.style.cssText=css;e.innerHTML=html;p.appendChild(e);return e};
const scr=()=>el(ui,'','','scr');
const RED='var(--red)',NAVY='var(--h04155a)',CY='var(--h5fe3ff)';

/* main */
const CAPS={STATUS:['Характеристики','Vitals'],INVENTORY:['Загрузки','Downloads'],EQUIPMENT:['Устройства','Devices'],SKILLS:['Программы','Programs'],PARTY:['ИИ-помощники','AI assistants'],MAP:['Открытые окна','Open windows'],MUSIC:['Сейчас играет','Now playing'],CALENDAR:['События','Events'],NOTES:['Заметки','Notes'],SAVE:['Рабочее место','Workspaces'],SYSTEM:['Звук и настройки','Sound and settings'],RETURN:['Назад к работе','Back to work']};
const M=scr(),IT=Object.keys(CAPS).map(n=>[n,'','']); // name, caption, and a text that comes from the data
// the texts that are not drawn again with every set of data
const words=()=>{IT.forEach(x=>x[1]=L(...CAPS[x[0]]));document.documentElement.lang=lang.code};words();
const stack=el(M,'left:0;top:0;width:0;height:0;transform-origin:300px 540px');
const wedgeR=el(stack,`width:2300px;height:240px;background:${RED};clip-path:polygon(0 12%,26% 12%,100% 44%,100% 50%,26% 100%,0 100%)`),wedge=el(stack,'width:2500px;height:240px;background:var(--paper);clip-path:polygon(0 0,24% 0,100% 46%,24% 94%,0 94%)');
const its=IT.map(([n])=>el(stack,'left:0;top:0;font-size:100px;letter-spacing:-.02em',n));
const cap=el(M,'left:1130px;top:700px;transform-origin:0 0');
const capA=el(cap,'left:-14px;top:-12px;font-size:84px;color:#fff;background:var(--h04155a);padding:14px 34px 12px 20px;clip-path:polygon(16px 0,100% 0,calc(100% - 20px) 100%,0 100%)'),capB=el(cap,'left:-28px;top:84px;font-size:44px;line-height:1.25;color:var(--h04155a);background:var(--paper);max-width:620px;overflow:hidden;text-overflow:ellipsis;padding:0 26px 2px 20px;clip-path:polygon(12px 0,100% 0,calc(100% - 14px) 100%,0 100%)');
const clock=el(M,'left:1390px;top:70px;transform-origin:100% 0');
el(clock,`left:0;top:0;font-size:230px;letter-spacing:-.03em;color:${NAVY};font-variant-numeric:tabular-nums`,'23:47');

/* status */
const S=scr();const sT=el(S,'left:-24px;top:770px;font-size:calc(405px*var(--title,1));letter-spacing:-.04em;color:#fff;transform-origin:0 50%','STATUS');
const sl=el(S,'left:110px;top:120px;transform-origin:0 0');
const sHost=el(sl,`left:0;top:0;font-size:92px;color:${NAVY}`,'WINDOWS');el(sl,`left:-4px;top:112px;font-size:120px;color:${NAVY}`,'LV');const sLv=el(sl,`left:112px;top:92px;font-size:400px;letter-spacing:-.04em;color:${NAVY}`),
 sUp=el(sl,`left:-26px;top:442px;font-size:46px;line-height:1.25;color:#fff;background:${NAVY};padding:0 30px 2px 24px;clip-path:polygon(12px 0,100% 0,calc(100% - 14px) 100%,0 100%)`);
const put=(e,h)=>{if(e.html!=h)e.innerHTML=e.html=h};
const info=(host,lv,up)=>{if(sHost.html!=host||sHost.face!=look.face()){sHost.face=look.face();put(sHost,host);sHost.style.transform='';const w=sHost.offsetWidth;if(w>560)sHost.style.transform=`scale(${560/w})`}put(sLv,String(lv));put(sUp,up)};
const sr=['CPU','MEMORY','GPU','STORAGE','BATTERY'].map((n,i)=>{const g=el(S,`left:${1010-i*34}px;top:${96+i*180}px;width:800px;height:150px`);
 el(g,`left:0;top:20px;font-size:88px;color:${NAVY}`,n);const de=el(g,'left:2px;top:101px;font-size:28px;color:var(--h0b3f9c);max-width:290px;overflow:hidden;text-overflow:ellipsis','','a sm');
 const num=el(g,'right:0;top:0;font-size:168px;letter-spacing:-.03em;font-variant-numeric:tabular-nums');
 el(g,'left:300px;top:100px;width:270px;height:26px;background:#ffffffb0;transform:skewX(-24deg)');const b=el(g,'left:300px;top:100px;height:26px;transform:skewX(-24deg)');
 // the last hour: a line on a fixed scale from 0 to 100%, the newest value at the right edge; gaps where there is no data
 const gr=el(g,'left:294px;top:10px;width:270px;height:84px;transform:skewX(-10deg);transform-origin:50% 100%','<svg viewBox="0 0 270 84" width="270" height="84" style="overflow:visible;display:block"><path fill="var(--h1560e0)" opacity=".28"/><path fill="none" stroke="var(--h04155a)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle r="5" fill="var(--h04155a)"/></svg>').firstChild.children;
 return{g,num,b,v:-1,w:0,graph(a){const n=180,l=a.slice(-n),x=i=>270-(l.length-1-i)*270/(n-1),y=v=>82-v*.8;let line='',area='',run=[];const end=()=>{if(run.length>1){const p=run.map(i=>`${x(i).toFixed(1)} ${y(l[i]).toFixed(1)}`).join('L');line+='M'+p;area+=`M${x(run[0]).toFixed(1)} 84L${p}L${x(run.at(-1)).toFixed(1)} 84Z`}run=[]};
  l.forEach((v,i)=>v<0?end():run.push(i));const last=l.at(-1);end();gr[0].setAttribute('d',area);gr[1].setAttribute('d',line);gr[2].style.display=line&&last>=0?'':'none';gr[2].setAttribute('cx',270);gr[2].setAttribute('cy',y(last??0))},set(v,text,hot){this.v=v;put(de,text);num.style.color=b.style.background=hot?RED:NAVY}}});

/* transition slabs */
const TR=scr();const slabs=[CY,'var(--paper)','var(--h0a3fd0)',NAVY].map(c=>el(TR,`background:${c}`,'','slab'));
const cur=el(ui,'left:0;top:0;width:26px;height:38px;background:#fff;filter:drop-shadow(0 0 1px #000) drop-shadow(0 2px 3px #0008);clip-path:polygon(0 0,0 82%,24% 64%,42% 100%,58% 92%,41% 58%,72% 58%)');

/* ---------- timeline ---------- */
export const DUR=9.7;
const T0=.8,B=4.9,C=7.6,TD=.62;
const KEYS=[[2.7,1],[2.95,2],[3.18,1],[3.4,0]];
function menu(t,sel,si,lk){
 const sz=IT.map((_,i)=>58+140*Math.exp(-Math.pow(i-sel,2)/.42)),hs=sz.map(s=>s*.80+13);
 let acc=0;const ys=hs.map(h=>{const y=acc+h/2;acc+=h});let yc=0,y0=0;hs.forEach((h,i)=>{ys[i]=y0+h/2;y0+=h});
 const y1=540-y0/2;
 stack.style.transform=`rotate(${mix(-26,-9,outX(pr(t,1.45,1)))+.5*Math.sin(t*.9)}deg)`;
 its.forEach((e,i)=>{const near=Math.exp(-Math.pow(i-sel,2)/.42),p=outX(pr(t,1.45+i*.05,.6)),tilt=(i%2?1.6:-1.3)*(1-near);
  const x=150+[10,64,0,80,30,64,8,52,20,70,44,0][i]*(1-near)+near*40;
  e.style.transform=`translate(${mix(-1000,x,p)}px,${y1+ys[i]-40}px) rotate(${tilt}deg) scale(${sz[i]/100}) skewX(${mix(-40,0,p)}deg)`;
  e.style.color=near>.5?NAVY:['var(--h46c4ff)','var(--h6ed8ff)','var(--h96ecff)'][i%3];e.style.zIndex=near>.5?3:1});
 const fl=Math.floor(cl(sel,0,IT.length-1)),yy=y1+mix(ys[fl],ys[Math.min(IT.length-1,fl+1)],sel-fl),pw=outX(pr(t,2,.5)),kick=1-outX(pr(t,lk,.35));
 wedge.style.transform=`translate(${-660}px,${yy-116}px) scaleX(${pw*(1-.25*kick)})`;wedgeR.style.transform=`translate(-660px,${yy-88}px) rotate(${2.2+4*kick}deg) scaleX(${pw*.93})`;
 wedge.style.zIndex=2;wedgeR.style.zIndex=1;
 capA.textContent=IT[si][1];capB.textContent=IT[si][2];const pc=outX(pr(t,Math.max(2.1,lk),.4));cap.style.transform=`translate(${(1-pc)*160}px,${-(1-pc)*24}px) rotate(-9deg)`;cap.style.opacity=pc;
 clock.style.transform=`translateX(${(1-outX(pr(t,1.9,.6)))*700}px) rotate(-9deg)`;
}
function render(t){
 const at=t<B+TD/2?0:t<C+TD/2?2:3;
 const back_=pr(t,C+TD/2,.95);
 // GL
 const up=io(pr(t,T0+.12,1.05)),dn=io(back_);
 U.t.value=window.WT??(t<T0?0:t);U.line.value=at==3?mix(1.35,-.35,dn):mix(-.35,1.35,up);U.tilt.value=(at==3?-1:1)*.42*Math.sin(Math.PI*(at==3?dn:up));
 U.frz.value=at==3?1-pr(t,C+1.15,.12):outX(pr(t,T0,.22));U.light.value=at==2?1:0;
 const mv=U.moon.value;if(at==2)mv.set(.2,.6,-1.);else mv.set(.815,.80+.0*t,.235);
 wm.forEach((m,i)=>{const o=wins[i];let k=at==3?1-io(pr(t,C+TD/2+.02*i,.85)):io(pr(t,T0+.25+i*.06,1.7));if(o.bar&&at!=3)k=io(pr(t,T0+.2,1.2));
  const f=t*.55+i*1.7,dr=k*(at==3?1-dn:1);const p=o.s.map((s,j)=>mix(s,o.e[j],k));
  m.position.set(p[0]+dr*14*Math.sin(f),p[1]+dr*(18*Math.cos(f*.8)-(at==0?Math.max(0,t-2.4)*9:0)),p[2]);m.rotation.set(p[3]+dr*.05*Math.sin(f*.7),p[4]+dr*.07*Math.cos(f*.6),p[5]+dr*.03*Math.sin(f*.5));
  const uf=m.material.uniforms;uf.fog.value=k*cl(-o.e[2]/1300,0,.75);uf.bl.value=k*Math.abs(o.e[2]+260)/260;m.visible=at==0||at==3});
 ren.render(sc,cam);
 // main menu
 M.style.display=at==0&&t>1.4?'':'none';
 let sel=0,si=0,lk=0;KEYS.forEach(([a,n])=>{sel+=back(pr(t,a,.24));if(t>=a){si=n;lk=a}});
 menu(t,sel,si,lk);
 // status
 S.style.display=at==2?'':'none';const s=t-B-TD*.55;
 sT.style.transform=`translateX(${mix(-1400,0,outX(pr(s,0,.7)))-s*9}px) rotate(-9deg)`;sl.style.transform=`translateY(${mix(-700,0,outX(pr(s,.08,.6)))}px) rotate(-9deg)`;
 sr.forEach((r,i)=>{const {g,num,b}=r;r.w+=(Math.max(0,r.v)-r.w)*.2;const p=outX(pr(s,.12+i*.07,.6)),c=outX(pr(s,.25+i*.07,1));g.style.transform=`translateX(${mix(1100,0,p)}px) rotate(-4deg)`;put(num,r.v<0?'—':Math.round(s<1.4?r.v*c:r.v)+'<span style="font-size:.45em">%</span>');b.style.width=270*(s<1.4?Math.max(0,r.v)*c:r.w)/100+'px'});
 if(at==2)X.sub?.('status');
 // slabs
 let ts=-1;[B,C].forEach(a=>{if(t>=a&&t<a+TD+.25)ts=t-a});const dir=t>C?-1:1;
 slabs.forEach((e,i)=>{const p=pr(ts,i*.045,TD-.09);e.style.display=ts<0||p<=0||p>=1?'none':'';e.style.transform=`translateX(${dir*mix(-3300,3300,p<.5?.5*(1-Math.pow(1-2*p,2.4)):.5+.5*Math.pow(2*p-1,2.4))}px) skewX(-16deg)`});
 const cm=outX(pr(t,.05,.7));cur.style.display=t<T0+.25||back_>=1?'':'none';cur.style.transform=`translate(${mix(1300,1010,cm)}px,${mix(760,520,cm)}px)`;
}

function setSlabs(ts,dir=1){slabs.forEach((e,i)=>{const p=pr(ts,i*.045,TD-.09);e.style.display=ts<0||p<=0||p>=1?'none':'';e.style.transform=`translateX(${dir*mix(-3300,3300,p<.5?.5*(1-Math.pow(1-2*p,2.4)):.5+.5*Math.pow(2*p-1,2.4))}px) skewX(-16deg)`})}
const X={title:sT,stack,cap,menu,words,IT,its,capB,clock,T,W,H,U,wins,wm,sc,cam,ren,ui,el,scr,TR,cur,M,S,sr,info,mix,pr,cl,outX,io,back,render,setSlabs,B,C,TD,RED,NAVY,CY,VS,COM};
const m2=await import('./screens.js');m2.init(X);
X.img=(kind,id)=>kind+'/'+id;look.wear({theme:+Q.get('theme')||0},U);window.X=X; // the saved theme is in the address: its place is compiled before the first press of the key
window.render=render;window.DUR=DUR;window.ready=true;render(+Q.get('t')||0);
