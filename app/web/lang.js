// The language of the menu. Both versions of a text stand together where it is used: L('Закрыть','Close').
// The program names the language in the address of the page and again in every set of data.
export const lang={en:new URLSearchParams(location.search).get('lang')=='en'};
export const L=(ru,en)=>lang.en?en:ru;
// dates and numbers; British English, because the clock of the menu has 24 hours
export const loc=()=>L('ru','en-GB');
// a number with its word: in Russian one, two to four, many; in English one and many
export const pl=(n,a,b,c,e)=>{if(lang.en)return n+' '+e+(n==1?'':'s');const x=n%10,y=n%100;return n+' '+(x==1&&y!=11?a:x>1&&x<5&&(y<12||y>14)?b:c)};
