// Drives the page with a fake desktop. Usage: node run.cjs W H outdir [part]
// PAUSE_DATA=file.json shows real data (PAUSE.exe -data file.json writes it), PAUSE_DATA=empty shows a computer with nothing on it.
// PAUSE_LANG=en shows the English menu and checks that no Russian text is left in it.
// part: base, keys, lists, lists2, mouse, lang; they do not depend on each other and can run at the same time. Without it all of them run.
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const [W,H,out,part]=[+process.argv[2],+process.argv[3],process.argv[4],process.argv[5]];const root=path.join(__dirname,'../web');fs.mkdirSync(out,{recursive:true});
const raw=(w,h,f)=>{const b=Buffer.alloc(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=f(x,h-1-y),i=(y*w+x)*4;b[i]=c[0];b[i+1]=c[1];b[i+2]=c[2];b[i+3]=255}return b};
const wins=[[.08,.12,.42,.55,[30,34,46],[240,120,90]],[.36,.2,.5,.6,[250,250,252],[40,90,220]],[0,0,1,.95,[235,238,243],[120,140,170]]].map(([x,y,w,h,c,a],id)=>({id,x:x*W|0,y:y*H|0,w:w*W|0,h:h*H|0,c,a}));
const px=(o,x,y)=>y<36?o.a:((y>>4)%3==1&&x>30&&x<o.w*.4+((y>>4)*97%200))?o.a:o.c;
const shot=raw(W,H,(x,y)=>{for(const o of wins)if(x>=o.x&&y>=o.y&&x<o.x+o.w&&y<o.y+o.h)return px(o,x-o.x,y-o.y);return [20,60,(y*200/H)|0]});
const now=Date.now()/1e3|0;
const EN=process.env.PAUSE_LANG=='en',L=(ru,en)=>EN?en:ru;
const act=(...l)=>l.map(label=>({label,kind:label==L('Закрыть','Close')?'close':'open'}));
const sample={lang:L('ru','en'),host:'NOTEBOOK',load:{cpu:12,cpuTop:'Firefox',cpuTopV:7,gpu:4,mem:9.7,memAll:15.4,memTop:'Firefox',memTopV:2.1,free:41,disk:476,ac:false,bat:17,left:4200,up:190000,threads:16,ready:true},
 sound:{ok:true,vol:62,mute:false,name:L('Динамики (Realtek)','Speakers (Realtek)')},mic:{ok:true,vol:90,mute:false,name:L('Микрофон','Microphone')},bright:80,net:'Home',
 files:[['<img src=x onerror=boom()>','html','doc'],[L('Очень длинное имя файла без сокращений и пробелов_в_конце','A very long file name without any cuts and without_spaces_at_the_end'),'pdf','doc'],['photo','png','pic'],['setup','exe',''],['archive','zip','zip'],['clip','mp4',''],['notes','txt','doc'],['photo 2','jpg','pic'],['table','xlsx','doc']].map(([name,ext,kind],i)=>({name,ext,kind,size:9**(i+2),time:now-i*30000})),
 devs:[{kind:'sound',name:L('Динамики (Realtek)','Speakers (Realtek)'),bus:'in',bat:-1},{kind:'mouse',name:'MX Master',bus:'bt',bat:18},{kind:'keyboard',name:'',bus:'in',bat:-1},{kind:'screen',name:'',bus:'in',bat:-1,size:'1920×1200',hz:60,count:1},{kind:'pad',name:'',bus:'',bat:-1}],
 apps:['Playnite','Steam','Arke',L('Терминал','Terminal'),'Obsidian','Firefox','Claude'].map((name,i)=>({name,mem:i%2?.3*i:0,run:!!(i%2),wins:i%2,acts:i%2?act(L('Перейти к окну','Switch to window'),L('Новое окно','New window'),L('Закрыть','Close')):act(L('Запустить','Start'))})),
 agents:[{name:'Claude',time:now-30,text:L('Собери проект и проверь, что все тесты проходят','Build the project and check that every test passes'),dir:'pause'},{name:'Codex',time:now-7200,text:L('Длинный вопрос ','A long question ').repeat(10),dir:'site'},{name:'Gemini',time:now-3e6,text:'',dir:L('домашняя папка','home folder')}],
 wins:[['Firefox',L('Страница','A page'),0],['Obsidian',L('Заметка','A note'),1],[L('Проводник','File Explorer'),L('Загрузки','Downloads'),2],['Steam','Steam',-1]].map(([app,title,pic])=>({app,title,pic,min:pic<0})),desks:[{name:L('Firefox, Obsidian, Терминал','Firefox, Obsidian, Terminal'),time:now-90000,count:5},null,null],back:L('Страница, которую читали перед паузой, Mozilla Firefox','The page that was being read before the pause, Mozilla Firefox'),backApp:'Firefox',took:[]};
const D=!process.env.PAUSE_DATA?sample:process.env.PAUSE_DATA=='empty'?{lang:L('ru','en'),host:'',load:{cpu:0,gpu:-1,mem:4,memAll:8,free:9,disk:100,bat:-1,ac:true,up:4000,threads:4},sound:{},mic:{},bright:-1,net:'',files:[],devs:[],apps:[],agents:[],wins:null,desks:[null,null,null],back:''}:JSON.parse(fs.readFileSync(process.env.PAUSE_DATA,'utf8'));
const done=[];const doIt=(what,i,a)=>{done.push(what+' '+i+' '+a);const o={volume:{},bright:{},mute:{},mic:{},file:a==2?{note:'bin',ok:true}:{close:true},window:a?{note:'done'}:{close:true},save:{note:'slot '+(i+1),ok:true},lang:{note:'',ok:true}}[what]||{close:true};
 if(what=='lang')D.lang=i?'en':'ru';
 if(what=='volume')D.sound.vol=i;if(what=='bright')D.bright=i;if(what=='mute')D.sound.mute=!!i;if(what=='mic')D.mic.mute=!!i;if(what=='save')D.desks[i]={name:'Firefox',time:now,count:3};return o};
const T={js:'text/javascript',html:'text/html',woff2:'font/woff2'};
const srv=http.createServer((q,r)=>{const p=q.url.slice(1);const s=(b,w,h)=>{r.writeHead(200,{'X-Size':w+'x'+h});r.end(b)};if(p=='shot')return s(shot,W,H);if(p.startsWith('win/')){const o=wins[+p[4]];if(o.id==1){r.writeHead(204);return r.end()}return s(raw(o.w,o.h,(x,y)=>px(o,x,y)),o.w,o.h)}
 const json=o=>{r.writeHead(200,{'content-type':'application/json'});r.end(JSON.stringify(o))},u=new URL(q.url,'http://x');if(p=='data')return json(D);if(p=='load')return json({load:D.load,sound:D.sound,mic:D.mic,bright:D.bright});if(p.startsWith('do/')&&q.method=='POST')return json(doIt(u.pathname.slice(4),+u.searchParams.get('i'),+u.searchParams.get('a')));if(p.startsWith('thumb/')){r.writeHead(200,{'content-type':'image/svg+xml'});return r.end('<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270"><rect width="480" height="270" fill="#38c"/></svg>')}
 const f=path.join(root,u.pathname);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'text/plain'});r.end(fs.readFileSync(f))}).listen(0,'127.0.0.1',async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:W,height:H}});const log=[];pg.on('pageerror',e=>log.push('PAGEERR '+e.message));pg.on('console',m=>/error/i.test(m.type())&&log.push(m.text().slice(0,300)));
 await pg.addInitScript(()=>{window.chrome=window.chrome||{};window.msgs=[];window.chrome.webview={postMessage:s=>msgs.push(s)}});
 await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html?lang=${D.lang||'ru'}`);const until=(f,a)=>pg.waitForFunction(f,a,{timeout:20000}),snap=n=>pg.screenshot({path:`${out}/${n}.png`}),st=()=>pg.evaluate(()=>live.state);
 const AGAIN=L('Нажми ещё раз','Press again'),fail=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m)};
 await until(()=>msgs.includes('ready'));
 const cycle=async id=>{await pg.evaluate(o=>live.open(o),{id,w:W,h:H,capMs:20,wins:wins.map(o=>({id:o.id,rect:{L:o.x,T:o.y,R:o.x+o.w,B:o.y+o.h}}))});await until(i=>msgs.includes('shown:'+i),id)};
 const same=async n=>{const d=await pg.evaluate(async()=>{const c=document.getElementById('gl'),g=c.getContext('webgl2');const p=new Uint8Array(c.width*c.height*4);g.readPixels(0,0,c.width,c.height,g.RGBA,g.UNSIGNED_BYTE,p);const s=new Uint8Array(await(await fetch('shot')).arrayBuffer());if(p.length!=s.length)return 'size '+c.width+'x'+c.height;let mx=0;for(let i=0;i<p.length;i++)mx=Math.max(mx,Math.abs(p[i]-s[i]));return mx});fail(d<=2,n+' equals the screenshot, max diff '+d)};
 // walks through every section with the keyboard, then mouse and gamepad
 const sections=async()=>{const key=async(...k)=>{for(const x of k)await pg.keyboard.press(x)},want=async(o,m)=>{const s=await st();fail(Object.keys(o).every(k=>o[k] instanceof RegExp?o[k].test(s[k]):s[k]===o[k]),m+' '+JSON.stringify(Object.fromEntries(Object.keys(o).map(k=>[k,s[k]]))))},
  to=async id=>{while((await st()).view!=id){const v=(await st()).view;await key('KeyE');await until(v=>live.state.view!=v&&!live.state.moving,v)}},shot=async n=>{await pg.waitForTimeout(700);await snap(n)};
  const run=p=>!part||part==p,did=async(x,m)=>{await until(()=>1);for(let k=0;k<40&&!done.includes(x);k++)await pg.waitForTimeout(50);fail(done.includes(x),m+' ('+x+')')},note=async(x,m)=>{try{await pg.waitForFunction(x=>live.state.note.includes(x),x,{timeout:3000});fail(1,m)}catch{fail(0,m+' '+JSON.stringify((await st()).note))}},text=s=>pg.evaluate(s=>document.querySelector(s)?.textContent||'',s);
  // closes the menu through an action and opens it again in the same section
  const again=async id=>{await until(()=>live.state.st=='idle');const n=300+done.length;await cycle(n);await pg.evaluate(()=>live.shown(80));await until(()=>live.state.t>1.3);await key('Enter');await until(()=>live.state.view&&!live.state.moving);if(id)await to(id)};
  if(run('keys')){
  await to('system');await key('ArrowRight','ArrowRight');await did('volume 70 0','right arrow raises the volume 62, 65, 70');await want({view:'system',item:0},'arrows do not leave the section');
  await key('ArrowDown','ArrowDown','Enter');await did('mute 1 0','Enter mutes the sound');await pg.waitForTimeout(1300);await want({view:'system',item:2},'fresh values do not move the selection');await shot('s-system');
  await to('status');await pg.waitForTimeout(700);fail(await pg.evaluate(()=>X.sr[0].num.textContent=='12%'&&X.sr[4].num.textContent=='17%'),'STATUS shows the values from Windows');await key('ArrowUp');await want({item:4},'STATUS wraps to the last row');await shot('s-status');
  await to('inventory');fail(!(await pg.evaluate(()=>document.querySelector('img'))),'a file name with markup stays plain text');await shot('s-inventory0');for(let k=0;k<8;k++)await key('ArrowRight');await want({item:8},'INVENTORY: last card');await shot('s-inventory8');
  await key('ArrowUp','ArrowUp');await want({item:0},'the filter starts from the first card');fail(await pg.evaluate(()=>SCR.N.inventory.n==2),'pictures only');await key('ArrowDown','ArrowRight','Enter');await note(AGAIN,'the bin asks first');fail(!done.some(x=>/^file/.test(x)),'nothing is removed by one press');await key('Enter');await did('file 2 2','the second press removes the right file');await pg.waitForTimeout(300);fail(await pg.evaluate(()=>+SCR.N.inventory.items[0].h.style.opacity<.4),'the removed file fades');
  await key('Escape');await want({view:'inventory',lvl:0},'Esc leaves the actions first');await key('Enter');await did('file 2 0','Enter opens the file');await again();
  await to('return');await key('ArrowRight');await want({lvl:1,act:1},'RETURN: second button');await shot('s-return');await key('Enter');await did('lock 0 0','the second button locks the computer');await until(()=>live.state.st=='idle');await cycle(77);await pg.evaluate(()=>live.shown(80));await until(()=>live.state.t>1)}
  if(run('lists')){
  await to('equipment');for(let k=0;k<5;k++){await want({view:'equipment',item:k},'equipment');await shot('s-equipment'+k);await key('ArrowDown')}
  await to('skills');for(let k=0;k<7;k++){if(k==0||k==5||k==6){await want({view:'skills',item:k},'skills');await shot('s-skills'+k)}await key('ArrowRight')}
  await key('ArrowRight','ArrowDown');await want({item:1,lvl:1,act:1},'down goes to the second action');await key('ArrowDown','Enter');await note(AGAIN,'closing a program asks first')}
  if(run('lists2')){
  await to('party');for(let k=0;k<3;k++){await want({view:'party',item:k},'party');await shot('s-party'+k);await key('ArrowDown')}
  await key('Enter');await did('agent 0 0','Enter continues the talk');await again('map');
  for(let k=0;k<4;k++){await want({view:'map',item:k},'map');await shot('s-map'+k);await key('ArrowDown')}
  await key('ArrowRight','Enter');await did('window 0 1','right, Enter minimizes the window');await key('Escape','Enter');await did('window 0 0','Enter switches to the window');await again('save');
  await shot('s-save0');await key('ArrowDown','Enter');await did('save 1 0','an empty slot saves');await until(()=>SCR.N.save.acts(1).length==2);await want({view:'save',item:1},'the slot fills and stays selected');await shot('s-save1');
  await key('ArrowRight','Enter');await note(AGAIN,'overwriting asks first');fail(done.filter(x=>/^save/.test(x)).length==1,'nothing is overwritten by one press')}
  if(run('mouse')){
  const at=async(id,i)=>{const p=await pg.evaluate(([id,i])=>{const o=SCR.N[id].items[i],r=(o.on.style.display=='none'?o.off:o.on).querySelector('.sm').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},[id,i]);await pg.mouse.move(...p,{steps:3});return p};
  await to('party');await pg.waitForTimeout(600);await at('party',1);await want({item:1,lvl:0},'hover selects an assistant');
  await pg.waitForTimeout(400);const bt=await pg.evaluate(()=>{const r=SCR.N.party.acts(1)[1].e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]});await pg.mouse.move(...bt);await want({lvl:1,act:1},'hover selects an action');await pg.mouse.click(...bt);await did('agent 1 1','click runs it');await again('party');
  await pg.evaluate(()=>{const g={connected:true,axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false}))};window.gp=g;navigator.getGamepads=()=>[g]});
  const press=async i=>{for(const v of [true,false]){await pg.evaluate(([i,v])=>new Promise(r=>{gp.buttons[i].pressed=v;requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))}),[i,v])}};
  await press(15);await want({view:'party',lvl:1,act:1},'pad right opens the actions');await press(1);await want({view:'party',lvl:0},'pad B leaves them');await press(13);await want({item:1},'pad down');await press(5);await until(()=>live.state.view=='map');fail(1,'pad RB goes to MAP');
  await pg.evaluate(()=>{navigator.getGamepads=()=>[]});await until(()=>!live.state.moving)}
  if(run('lang')){
  // every text of the page, shown or not, without the made-up names of the sample
  const words=()=>pg.evaluate(()=>{const o=[],w=document.createTreeWalker(document.getElementById('ui'),4);while(w.nextNode())o.push(w.currentNode.data.trim());return o.concat(X.IT.flat(),SCR.ORDER.map(SCR.tip)).filter(Boolean)}),cyr=l=>l.filter(x=>/[А-Яа-яЁё]/.test(x));
  if(EN){const c=cyr(await words());fail(!c.length,'no Russian in the English menu '+JSON.stringify(c))}
  await to('system');const first=await text('html')&&await pg.evaluate(()=>document.documentElement.lang);fail(first==L('ru','en'),'the menu starts in '+first);
  await key('ArrowUp');await want({view:'system',item:5},'the language is the last row');await pg.waitForTimeout(500);await snap('s-lang-a');
  await key('ArrowRight');await did(`lang ${L(1,0)} 0`,'an arrow asks for the other language');await pg.waitForFunction(x=>document.documentElement.lang==x,L('en','ru'),{timeout:5000});
  await want({view:'system',item:5,note:''},'the person stays on the same row');await pg.waitForTimeout(500);await snap('s-lang-b');
  const w=await words();fail(w.includes(L('Brightness','Яркость'))&&!w.includes(L('Яркость','Brightness'))&&w.includes(L('Select','Выбрать')),'the texts and the key hints change at once');
  await key('KeyE');await until(()=>live.state.view=='return'&&!live.state.moving);fail((await words()).includes(L('Back to work','Вернуться к работе')),'the other sections change too');await key('KeyQ');await until(()=>live.state.view=='system'&&!live.state.moving);
  await want({item:5},'the row is remembered');await key('Enter');await did(`lang ${L(0,1)} 0`,'Enter switches back');await pg.waitForFunction(x=>document.documentElement.lang==x,L('ru','en'),{timeout:5000});
  if(EN){const c=cyr(await words());fail(!c.length,'no Russian after switching back '+JSON.stringify(c))}}
  if(part=='look')for(const id of ['inventory','equipment','skills','party','map','save','system','return','status']){await to(id);await pg.waitForTimeout(700);await shot('l-'+id)}};
 await cycle(1);await same('first frame');
 await pg.evaluate(()=>live.shown(80));await until(()=>live.state.t>.55);await snap('1-flood');await until(()=>live.state.t>2.6);await snap('2-menu');fail(await pg.evaluate(()=>X.capB.textContent!=''),'the menu has captions with data: '+await pg.evaluate(()=>X.IT.map(x=>x[2]).join(' | ')));
 if(part&&part!='base'){await pg.keyboard.press('Enter');await until(()=>live.state.view&&!live.state.moving);await sections()}else{
 for(let i=0;i<4;i++)await pg.keyboard.press('ArrowDown');fail((await st()).sel==4,'arrows select PARTY');
 await pg.keyboard.press('ArrowUp');await pg.keyboard.press('ArrowUp');await pg.keyboard.press('ArrowUp');await pg.waitForTimeout(500);await snap('3-moved');
 await pg.keyboard.press('Enter');await until(()=>live.state.view=='inventory');await pg.waitForTimeout(1800);await snap('4-inventory');
 await pg.keyboard.press('KeyQ');await until(()=>live.state.view=='status');fail(1,'Q goes to STATUS');await pg.waitForTimeout(1300);await snap('5-status');
 await pg.keyboard.press('Escape');await until(()=>live.state.view===null);fail(1,'Esc returns to the menu');await until(()=>!live.state.moving);await pg.waitForTimeout(1200);
 const box=await pg.evaluate(()=>{const r=X.its[6].getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]});await pg.mouse.move(...box);const h0=Date.now();try{await pg.waitForFunction(()=>live.state.sel==6,null,{timeout:4000})}catch{}fail((await st()).sel==6,'hover selects SAVE after '+(Date.now()-h0)+' ms, item '+(await st()).sel);await pg.waitForTimeout(700);fail((await st()).sel==6,'hover: the choice stays, item '+(await st()).sel);
 const b2=await pg.evaluate(()=>{const r=X.its[6].getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]});await pg.mouse.click(...b2);await until(()=>live.state.view=='save');fail(1,'click opens SAVE');await pg.waitForTimeout(1500);await snap('6-save');
 if(!part)await sections()}
 await until(()=>live.state.st=='open');await pg.evaluate(()=>live.close());await until(()=>live.state.st=='idle');await same('last frame');await snap('7-closed');
 await cycle(9999);await pg.evaluate(()=>live.shown(80));await pg.keyboard.press('Escape');await until(()=>live.state.st=='idle');await same('second cycle, early Esc');
 const er=await pg.evaluate(()=>msgs.filter(m=>m.startsWith('error')));fail(!er.length&&!log.length,'no errors '+er+log);console.log('quality',(await st()).q);
 await b.close();srv.close()});
