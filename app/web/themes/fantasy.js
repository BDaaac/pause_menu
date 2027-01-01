// Fantasy: a castle on a floating island instead of the sea, a cave for the lower sections and an old map for the light ones.
// How a theme is made is told in neon.js and pixel.js. This one brings pictures, art: they are art0, art1 and art2 in the scene. The fonts are ones that Windows has; elsewhere the usual ones are taken.
export default {
 id:'fantasy',
 paper:'#f4e4bc',
 face:['PAUSE Tale','PAUSE Tale Text'],
 title:.86,
 art:['art/fantasy-vista.webp','art/fantasy-cave.webp','art/fantasy-map.webp'],
 colours:{
  '04155a':'#2b1420','04155ae0':'#2b1420e0',                                 // dark text and dark plates
  '0b3f9c':'#7a2e22','0a49c4':'#7d2335','0b3fb8':'#1f5a50','1560e0':'#a8641a', // smaller text on paper and on light
  '0a2c86':'#3a1c3f','082a86':'#3a1c3f','083aa0':'#4d2a52','0a2f8ce0':'#3a1c3fe0','0a49c455':'#7d233555', // deep plates
  'cdf4ff':'#fbeecb','a8e6ff':'#f3cf7a','9fe6ff':'#f3cf7a','8fdcf5':'#9fe0c4','9cc6f5':'#cdb6d6',         // text on dark
  '5fe3ff':'#e8b64c','5fe3ff55':'#e8b64c55','2f7dff':'#e0a030','0a3fd0':'#1f5a50',                         // bright parts
  '5fc4f2':'#d9a441','8fd8f7':'#ecd08a',                                     // the rows of SYSTEM
  '46c4ff':'#f0c05a','6ed8ff':'#8fe3c0','96ecff':'#fbeecb'},                 // the words of the main menu
 scene:`
vec2 fantasy_at(vec2 u,float y,float low,float tall){ // the place in a picture that is so tall and begins at low
 float s=max(tall,res.x/res.y/1.7778);return vec2((u.x-.5)*res.x/res.y/1.7778/s+.5,(y-low)/tall);}
vec3 fantasy_back(vec2 u,float y){
 if(light>.5){vec2 q=fantasy_at(u,y,-.03,1.06)+par*.004;return mix(textureLod(art2,q,6.).rgb,texture2D(art2,q).rgb,.5);} // the ink is pale, so that texts stay clear
 float A=res.x/res.y;vec2 p=vec2(u.x*A,y),q=fantasy_at(u,y,-.17,1.16)+par*.008;vec3 c=vec3(0.);
 if(y>-.12){ // the clouds drift: two copies take turns, so that the picture never runs away
  float k=smoothstep(.26,.10,q.y),f=fract(t*.035),g=fract(f+.5);vec2 w=vec2(.045,.004)*k*(.6+.8*ns(vec2(p.x*2.,y*7.)));
  c=mix(texture2D(art0,q+w*(f-.5)).rgb,texture2D(art0,q+w*(g-.5)).rgb,abs(f-.5)*2.);
  float sky=smoothstep(.55,.85,y);c*=1.+sky*.18*(ns(vec2(p.x*22.+t*.25,y*1.5+t*.12))-.5);                                       // the lights in the sky
  {vec2 g2=p*46.,i=floor(g2);float s=h21(i);vec2 o=fract(g2)-.5-(vec2(h21(i+1.),h21(i+2.))-.5)*.7;c+=vec3(1.,.93,.8)*step(.86,s)*smoothstep(.09,.0,length(o))*sky*(.35+.35*sin(t*(1.+s*2.)+s*60.));}
  if(moon.z>0.){vec2 m=vec2(p.x-moon.x*A,y-moon.y+dep);float r=length(m),z=moon.z;c+=vec3(.50,.36,.24)*exp(-max(r-z,0.)*7.)*.6;
   float n=fb(m/z*2.2+4.);vec3 mo=mix(vec3(1.,.96,.84),vec3(.90,.78,.62),smoothstep(.34,.70,n))*(.90+.14*m.x/z);c=mix(c,mo,smoothstep(.0015,-.0015,r-z));}}
 if(y<.12){float n=fb(vec2(p.x*2.6+t*.03,y*6.-t*.02)),d=smoothstep(.09,-.07,y+.14*(n-.5));                                       // down through the mist into the cave
  vec3 k=texture2D(art1,fantasy_at(u,y,-.90,1.02)+par*.012).rgb;k*=1.+.22*sin(t*.9+p.x*5.+y*9.)*smoothstep(.25,.7,max(k.r,max(k.g,k.b)));c=mix(c,k,d);
  c=mix(c,vec3(.34,.22,.42),.45*smoothstep(.13,.0,abs(y-.01))*n);}
 {vec2 g=p*vec2(9.,8.)+vec2(0.,-t*.10),i=floor(g);float s=h21(i+9.);vec2 f=fract(g)-.5-.3*vec2(sin(t*.6+s*30.),cos(t*.5+s*50.)); // sparks in the air
  if(s>.60)c+=vec3(1.,.78,.42)*exp(-dot(f,f)*1300.)*(.4+.4*sin(t*1.4+s*70.))*smoothstep(.72,.45,y);}
 return c*mix(1.,.62,smoothstep(.50,.06,u.x));}
vec3 fantasy_glass(vec3 c,float l,vec2 v,float fog){ // a magic mirror in a golden frame
 vec3 g=mix(vec3(.13,.07,.20),vec3(.98,.88,.66),smoothstep(.05,.95,l));g=mix(g,vec3(.28,.60,.52),.28*(1.-l))+vec3(.35,.80,.62)*.10*pow(ns(v*3.+t*.25),3.);
 vec2 e=min(v,1.-v)/max(fwidth(v),vec2(1e-5));float m=min(e.x,e.y),w=res.y/190.;
 if(m<w)return mix(vec3(.50,.28,.10),vec3(1.,.86,.48),.5+.5*sin(m/w*3.14*1.5+(v.x+v.y)*5.))*(1.-.45*fog);
 return mix(g,vec3(.16,.09,.22),fog*.75);}
float fantasy_edge(float x){return .022*sin(x*7.+t*3.)+.012*sin(x*17.-t*4.)+.02*(ns(vec2(x*6.,t))-.5);}
`};
