// The language of the menu. The Russian and the English version of a text stand together where it is used: L('Закрыть','Close').
// The Chinese, the Japanese and the Korean one are in texts.json, found by the English text.
// The program names the language in the address of the page and again in every set of data.
const TEXTS=new Map((await(await fetch('texts.json')).json()).map(x=>[x[0],x]));
export const lang={list:['ru','en','zh','ja','ko'],names:['Русский','English','简体中文','日本語','한국어'],n:0,get code(){return this.list[this.n]},set(c){this.n=Math.max(0,this.list.indexOf(c))}};
lang.set(new URLSearchParams(location.search).get('lang'));
const other=en=>TEXTS.get(en)?.[lang.n-1];
const fill=(s,a)=>a.length?s.replace(/\{(\d)\}/g,(_,i)=>a[i-1]):s;
// values go into {1}, {2}: L('{1} из {2}','{1} of {2}',a,b)
export const L=(ru,en,...a)=>fill(lang.n==0?ru:lang.n==1?en:other(en)??en,a);
// dates and numbers; British English, because the clock of the menu has 24 hours
export const loc=()=>['ru','en-GB','zh-CN','ja-JP','ko-KR'][lang.n];
// a number with its word: in Russian one, two to four, many; in English one and many; the others have one form
export const pl=(n,a,b,c,e)=>{if(lang.n>1){const s=other('#'+e);if(s)return fill(s,[n])}if(lang.n)return n+' '+e+(n==1?'':'s');const x=n%10,y=n%100;return n+' '+(x==1&&y!=11?a:x>1&&x<5&&(y<12||y>14)?b:c)};
