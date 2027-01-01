// The looks of the menu: the theme, the accent colour, the tilt and the clock.
// The menu is drawn in blue. A theme is one matrix that turns this blue into another colour, the same one for the water in the shader
// and for the texts and plates, which take their colours from CSS variables: var(--h04155a) is #04155a in the chosen theme.
// A theme may also bring its own colours and its own place instead of the sea: see themes/neon.js.
import {loc} from './lang.js';
import neon from './themes/neon.js';
import pixel from './themes/pixel.js';
import fantasy from './themes/fantasy.js';
const BLUE='04155a 0a49c4 cdf4ff 0b3f9c a8e6ff 5fe3ff 1560e0 0b3fb8 9fe6ff 8fdcf5 5fe3ff55 0a2c86 083aa0 9cc6f5 8fd8f7 5fc4f2 2f7dff 0a49c455 0a2f8ce0 082a86 0a3fd0 46c4ff 6ed8ff 96ecff 04155ae0'.split(' ');
export const THEMES=[['Море','Sea'],['Сумерки','Dusk',48],['Лагуна','Lagoon',-48],['Роза','Rose',105],['Графит','Graphite',0,.12],['Неон','Neon',0,1,neon],['Пиксели','Pixels',0,1,pixel],['Фэнтези','Fantasy',0,1,fantasy]];
export const ACCENTS=[['Красный','Red','#ff2f55'],['Оранжевый','Orange','#f26a00'],['Розовый','Pink','#ec1e96'],['Зелёный','Green','#00995a'],['Фиолетовый','Violet','#7b3dff']];
export const CLOCKS=[['24 часа','24 hours'],['12 часов','12 hours'],['Скрыть','Hidden']];
export const view={theme:0,accent:0,tilt:50,clock:0};
const turn=(deg=0,sat=1)=>{const c=Math.cos(deg*Math.PI/180)*sat,s=Math.sin(deg*Math.PI/180)*sat,r=.213,g=.715,b=.072;
 return[r+c*(1-r)-s*r,g-c*g-s*g,b-c*b+s*(1-b),r-c*r+s*.143,g+c*(1-g)+s*.14,b-c*b-s*.283,r-c*r-s*(1-r),g-c*g+s*g,b+c*(1-b)+s*b]};
let m=turn(),own=null;
// the real value of one of the blue colours
export const hex=h=>{if(own)return own.colours[h]||'#'+h;const v=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));return'#'+[0,1,2].map(i=>Math.round(Math.min(255,Math.max(0,m[i*3]*v[0]+m[i*3+1]*v[1]+m[i*3+2]*v[2]))).toString(16).padStart(2,'0')).join('')+h.slice(6)};
export function wear(x,U){Object.assign(view,x);const t=THEMES[view.theme]||THEMES[0];m=turn(t[2],t[3]);own=t[4]||null;U.hue.value.set(...m);const n=own?THEMES.filter(x=>x[4]).indexOf(t)+1:0;if(U.scene.value!=n)U.scene.set(U.scene.value=n);
 const s=document.documentElement.style;s.setProperty('--paper',own?.paper||'#fff');s.setProperty('--title',own?.title||1);['--face','--face-sm'].forEach((k,i)=>own?.face?s.setProperty(k,`"${own.face[i]}","Sofia Sans${i?'':' Extra Condensed'}"`):s.removeProperty(k));BLUE.forEach(h=>s.setProperty('--h'+h,hex(h)));s.setProperty('--red',(ACCENTS[view.accent]||ACCENTS[0])[2])}
// the fonts of the theme: the menu measures its texts, so it is drawn again when they have changed and are loaded
export const face=()=>own?.face?.[0]||'';
export const fonts=()=>own?.face?Promise.all([`900 40px "${own.face[0]}"`,`500 20px "${own.face[1]}"`].map(f=>document.fonts.load(f,'Aя1'))).catch(()=>{}):Promise.resolve();
// the time of a day as the person likes to see it
export const hm=d=>d.toLocaleTimeString(loc(),{hour:view.clock==1?'numeric':'2-digit',minute:'2-digit',hour12:view.clock==1});
